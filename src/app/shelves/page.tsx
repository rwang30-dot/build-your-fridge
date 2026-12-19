"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChefHat,
  Minus,
  MoreHorizontal,
  Plus,
  ShoppingBasket,
  Sun,
  Trash2,
} from "lucide-react";
import { FoodCharacterKind } from "@/types/fridge";
import { FoodCharacter } from "@/components/FoodCharacter";
import { BasketItem } from "@/components/StorybookRedBasket";
import { FRIDGE_COLORS, INITIAL_DRESSUP_STATE } from "@/data/dressupCatalog";
import { SelectedCookIngredient } from "@/data/recipeGenerator";
import {
  estimateShelfLife,
  FreshnessMeta,
  FreshnessTier,
  getFreshnessMeta,
  isRescueEligible,
} from "@/data/shelfLifeRules";

const STORAGE_DRESSUP_KEY = "build-your-fridge-dressup-v2";
const STORAGE_BASKET_KEY = "build-your-fridge-basket-v3";
const STORAGE_SHELFLIFE_KEY = "build-your-fridge-shelflife-v1";
const STORAGE_COOK_KEY = "build-your-fridge-cook-selection-v1";

interface FridgeShelfItem {
  id: string;
  name: string;
  kind: FoodCharacterKind | "custom";
  quantity: number;
  daysLeft: number | null;
  source: "auto" | "manual";
  freshness: FreshnessMeta;
}

const DEFAULT_SHOWCASE_BASKET: BasketItem[] = [
  { id: "b-1", name: "Greens", kind: "greens", quantity: 1 },
  { id: "b-7", name: "Chicken", kind: "chicken", quantity: 1 },
  { id: "b-6", name: "Mushroom", kind: "mushroom", quantity: 2 },
  { id: "b-2", name: "Tomato", kind: "tomato", quantity: 2 },
  { id: "b-3", name: "Broccoli", kind: "broccoli", quantity: 1 },
  { id: "b-4", name: "Carrot", kind: "carrot", quantity: 3 },
  { id: "b-5", name: "Eggs", kind: "eggs", quantity: 6 },
];

const SHELF_SECTIONS: Array<{
  tier: FreshnessTier;
  title: string;
  subtitle: string;
  dotColor: string;
  accentText: string;
  emptyHint: string;
  isCrisper?: boolean;
}> = [
  {
    tier: "soon",
    title: "Top Shelf",
    subtitle: "Eat first · 0–3d",
    dotColor: "#F04E3E",
    accentText: "#D93C27",
    emptyHint: "Nothing expiring soon",
  },
  {
    tier: "week",
    title: "Middle Shelf",
    subtitle: "This week · 4–7d",
    dotColor: "#F2A922",
    accentText: "#A66208",
    emptyHint: "Nothing queued for this week",
  },
  {
    tier: "fresh",
    title: "Crisper Drawer",
    subtitle: "Super fresh · 8d+",
    dotColor: "#249A47",
    accentText: "#249A47",
    emptyHint: "Add hardy veggies to fill drawer",
    isCrisper: true,
  },
];

function ShelfItemSlot({
  item,
  picked,
  menuOpen,
  onTogglePick,
  onToggleMenu,
  onCloseMenu,
  onAdjustDay,
  onEatOne,
  onRemove,
}: {
  item: FridgeShelfItem;
  picked: boolean;
  menuOpen: boolean;
  onTogglePick: () => void;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onAdjustDay: (delta: number) => void;
  onEatOne: () => void;
  onRemove: () => void;
}) {
  const { freshness } = item;
  const daysText =
    item.daysLeft === null
      ? "Set?"
      : item.daysLeft === 0
      ? "Today!"
      : `${item.daysLeft}d left`;

  return (
    <div
      className={`relative rounded-3xl px-2 pt-2 pb-2.5 transition-all ${
        picked ? "bg-[#E6F8E9]/90 ring-2 ring-[#4CD462]" : "hover:bg-white/45"
      }`}
    >
      {/* Top Corners: Subtle Pick/Qty Tag (Left) + Three-Dot Menu Trigger (Right) */}
      <div className="flex items-center justify-between px-0.5">
        {picked ? (
          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#249A47] text-white text-[10px] font-bold">
            <Check className="w-2.5 h-2.5" />
            Picked
          </span>
        ) : item.quantity > 1 ? (
          <span className="text-[11px] font-extrabold text-[#7E6857]">
            ×{item.quantity}
          </span>
        ) : (
          <span className="w-4" />
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleMenu();
          }}
          aria-label={`More actions for ${item.name}`}
          aria-expanded={menuOpen}
          className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
            menuOpen
              ? "bg-[#1B2B22] text-white"
              : "text-[#7E6857] hover:bg-white/80"
          }`}
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Upper-Right Three-Dot Popover Menu */}
      {menuOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-1 top-9 z-40 w-40 rounded-2xl bg-[#FFFDF8] shadow-lg ring-1 ring-[#E4D5C1] p-2 space-y-1.5 animate-pop"
        >
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-bold text-[#7E6857]">Shelf life</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onAdjustDay(-1)}
                aria-label={`Decrease shelf life for ${item.name}`}
                className="w-6 h-6 rounded-full bg-[#FCE7E3] text-[#D93C27] flex items-center justify-center"
              >
                <Minus className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => onAdjustDay(1)}
                aria-label={`Increase shelf life for ${item.name}`}
                className="w-6 h-6 rounded-full bg-[#E5F6E8] text-[#249A47] flex items-center justify-center"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onEatOne();
              onCloseMenu();
            }}
            className="w-full px-2.5 py-1.5 rounded-xl bg-[#FBF8F1] hover:bg-[#E5F6E8] text-left text-xs font-bold text-[#1B2B22] transition-colors"
          >
            Used 1 ({item.quantity} left)
          </button>

          <button
            type="button"
            onClick={() => {
              onRemove();
              onCloseMenu();
            }}
            className="w-full px-2.5 py-1.5 rounded-xl hover:bg-[#FCE7E3] text-left text-xs font-bold text-[#D93C27] inline-flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove
          </button>
        </div>
      )}

      {/* Main Visual Focus: Enlarged Expressive Food Character */}
      <button
        type="button"
        onClick={onTogglePick}
        aria-pressed={picked}
        className="w-full flex flex-col items-center text-center pt-0.5"
      >
        <div className="transition-transform active:scale-95">
          {item.kind === "custom" ? (
            <div className="w-20 h-20 rounded-full bg-[#FFF7DF] flex items-center justify-center text-sm font-extrabold text-[#F04E3E]">
              {item.name.slice(0, 5)}
            </div>
          ) : (
            <FoodCharacter
              kind={item.kind}
              mood={freshness.mood}
              className="w-22 h-22"
            />
          )}
        </div>

        <p className="w-full text-[13px] font-extrabold text-[#1B2B22] truncate mt-0.5">
          {item.name}
        </p>

        {/* Simplified Clean HP Bar & Expiry Indicator */}
        <div className="w-full max-w-[116px] mt-1 space-y-1">
          <div
            className="h-2 w-full rounded-full overflow-hidden"
            style={{ backgroundColor: freshness.barBg }}
            role="progressbar"
            aria-label={`${item.name} freshness ${freshness.hpPercent}%`}
            aria-valuenow={freshness.hpPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${freshness.hpPercent}%`,
                backgroundColor: freshness.barColor,
              }}
            />
          </div>
          <p
            className="text-[11px] font-bold leading-none"
            style={{ color: freshness.badgeText }}
          >
            {daysText}
          </p>
        </div>
      </button>
    </div>
  );
}

export default function FridgeShelvesPage() {
  const router = useRouter();
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [overrides, setOverrides] = useState<
    Record<string, { daysLeft: number | null; source: "auto" | "manual" }>
  >({});
  const [fridgeColorId, setFridgeColorId] = useState(INITIAL_DRESSUP_STATE.color);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const rawDress = window.localStorage.getItem(STORAGE_DRESSUP_KEY);
      if (rawDress) {
        const parsedDress = JSON.parse(rawDress);
        if (parsedDress?.color) setFridgeColorId(parsedDress.color);
      }

      const rawBasket = window.localStorage.getItem(STORAGE_BASKET_KEY);
      const parsedBasket: BasketItem[] = rawBasket
        ? JSON.parse(rawBasket)
        : DEFAULT_SHOWCASE_BASKET;
      const resolved =
        Array.isArray(parsedBasket) && parsedBasket.length > 0
          ? parsedBasket
          : DEFAULT_SHOWCASE_BASKET;
      setBasket(resolved);
      setPickedIds(resolved.slice(0, 2).map((b) => b.id));

      const rawOverrides = window.localStorage.getItem(STORAGE_SHELFLIFE_KEY);
      if (rawOverrides) {
        setOverrides(JSON.parse(rawOverrides));
      }
    } catch {
      setBasket(DEFAULT_SHOWCASE_BASKET);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_BASKET_KEY, JSON.stringify(basket));
      window.localStorage.setItem(STORAGE_SHELFLIFE_KEY, JSON.stringify(overrides));
    } catch {
      // Ignore storage errors
    }
  }, [basket, overrides, hydrated]);

  const fridgeTheme = useMemo(
    () => FRIDGE_COLORS.find((c) => c.id === fridgeColorId) ?? FRIDGE_COLORS[0],
    [fridgeColorId]
  );

  const items: FridgeShelfItem[] = useMemo(() => {
    return basket
      .map((item) => {
        const est = estimateShelfLife(item.name);
        const saved = overrides[item.name.toLowerCase()];
        const daysLeft = saved ? saved.daysLeft : est.days;
        const source: "auto" | "manual" = saved ? saved.source : est.known ? "auto" : "manual";
        return {
          id: item.id,
          name: item.name,
          kind: item.kind,
          quantity: item.quantity,
          daysLeft,
          source,
          freshness: getFreshnessMeta(daysLeft),
        };
      })
      .sort((a, b) => (a.daysLeft ?? -1) - (b.daysLeft ?? -1));
  }, [basket, overrides]);

  const grouped = useMemo(() => {
    return {
      soon: items.filter((i) => i.freshness.tier === "soon"),
      week: items.filter((i) => i.freshness.tier === "week"),
      fresh: items.filter((i) => i.freshness.tier === "fresh"),
    };
  }, [items]);

  const adjustItemDays = (item: FridgeShelfItem, delta: number) => {
    const nextDays = Math.max(0, (item.daysLeft ?? 1) + delta);
    setOverrides((prev) => ({
      ...prev,
      [item.name.toLowerCase()]: { daysLeft: nextDays, source: "manual" },
    }));
  };

  const handleEatOne = (item: FridgeShelfItem) => {
    setBasket((prev) =>
      prev
        .map((b) => (b.id === item.id ? { ...b, quantity: b.quantity - 1 } : b))
        .filter((b) => b.quantity > 0)
    );
    setToast(`Used 1 ${item.name}`);
    if (item.quantity <= 1) {
      setPickedIds((prev) => prev.filter((id) => id !== item.id));
    }
  };

  const handleRemoveItem = (item: FridgeShelfItem) => {
    setBasket((prev) => prev.filter((b) => b.id !== item.id));
    setPickedIds((prev) => prev.filter((id) => id !== item.id));
    setToast(`Removed ${item.name}`);
  };

  const togglePickForCooking = (id: string) => {
    setOpenMenuId(null);
    setToast(null);
    setPickedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handlePickExpiring = () => {
    const urgent = items
      .filter((i) => i.freshness.tier === "soon" || i.freshness.tier === "week")
      .slice(0, 3)
      .map((i) => i.id);
    const chosen = urgent.length > 0 ? urgent : items.slice(0, 2).map((i) => i.id);
    setPickedIds(chosen);
    setToast(`Picked ${chosen.length} urgent`);
  };

  const pickedItems = useMemo(
    () => items.filter((i) => pickedIds.includes(i.id)),
    [items, pickedIds]
  );

  const handleGenerateRecipe = () => {
    if (pickedItems.length === 0) {
      setToast("Tap ingredients to pick!");
      return;
    }
    const payload: SelectedCookIngredient[] = pickedItems.map((i) => ({
      id: i.id,
      name: i.name,
      kind: i.kind,
      daysLeft: i.daysLeft,
      quantity: i.quantity,
    }));
    try {
      window.localStorage.setItem(STORAGE_COOK_KEY, JSON.stringify(payload));
      window.localStorage.removeItem("build-your-fridge-rescue-context-v1");
    } catch {
      // Ignore storage errors
    }
    router.push("/recipes");
  };

  const handlePassOneDay = () => {
    const nextOverrides: Record<string, { daysLeft: number | null; source: "auto" | "manual" }> = {
      ...overrides,
    };
    items.forEach((item) => {
      if (item.daysLeft !== null) {
        nextOverrides[item.name.toLowerCase()] = {
          daysLeft: Math.max(0, item.daysLeft - 1),
          source: "manual",
        };
      }
    });
    setOverrides(nextOverrides);
    setToast("1 day passed");
  };

  const avgHp = useMemo(() => {
    if (items.length === 0) return 100;
    return Math.round(
      items.reduce((sum, i) => sum + i.freshness.hpPercent, 0) / items.length
    );
  }, [items]);

  const rescueEligibleItems = useMemo(
    () => items.filter((i) => isRescueEligible(i.daysLeft)),
    [items]
  );

  const rescueLeadKind: FoodCharacterKind = useMemo(() => {
    const first = rescueEligibleItems.find((i) => i.kind !== "custom");
    return first && first.kind !== "custom" ? first.kind : "greens";
  }, [rescueEligibleItems]);

  return (
    <div
      onClick={() => openMenuId && setOpenMenuId(null)}
      className="tile-wall-bg flex-1 flex flex-col h-full min-h-0 text-[#1B2B22] overflow-hidden"
    >
      {/* Airy Top Header */}
      <header className="px-5 pt-3.5 pb-1.5 flex items-center justify-between gap-2 shrink-0">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1B2B22] leading-none">
            My Fridge
          </h1>
          <div className="mt-1 flex items-center gap-2">
            <div className="w-20 h-2 rounded-full bg-white/90 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${avgHp}%`,
                  backgroundColor:
                    avgHp >= 65 ? "#249A47" : avgHp >= 38 ? "#F2A922" : "#F04E3E",
                }}
              />
            </div>
            <span className="text-[11px] font-bold text-[#5C6B62]">
              {avgHp}% fresh
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {toast && (
            <span className="px-2.5 py-1 rounded-full bg-[#E5F6E8] text-[11px] font-bold text-[#249A47] animate-pop">
              {toast}
            </span>
          )}
          <button
            type="button"
            onClick={handlePassOneDay}
            title="Simulate 1 day passing"
            className="h-8 px-3 rounded-full bg-white/90 text-xs font-bold text-[#B96D09] hover:bg-white inline-flex items-center gap-1 transition-colors"
          >
            <Sun className="w-3.5 h-3.5" />
            +1 Day
          </button>
        </div>
      </header>

      {/* Clean Borderless Food Rescue Nudge */}
      <div className="px-4 pb-2 shrink-0">
        <Link
          href="/rescue"
          className="rounded-3xl bg-[#FFF0EB]/95 px-3.5 py-2 flex items-center gap-2.5 hover:bg-[#FCE7E3] transition-colors"
        >
          <FoodCharacter
            kind={rescueLeadKind}
            mood={rescueEligibleItems.length > 0 ? "sad" : "happy"}
            className="w-13 h-13 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="font-display text-sm font-bold text-[#1B2B22] leading-tight">
              {rescueEligibleItems.length === 0
                ? "All friends are fresh!"
                : rescueEligibleItems.length === 1
                ? "1 friend needs help!"
                : `${rescueEligibleItems.length} friends need help!`}
            </p>
            <p className="text-xs font-semibold text-[#7E6857] truncate">
              Use them before they expire.
            </p>
          </div>
          <span className="shrink-0 h-8 px-3 rounded-full bg-[#F04E3E] text-white text-xs font-bold inline-flex items-center gap-1">
            Rescue
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>
      </div>

      {/* Illustrated Refrigerator Cabinet Interior */}
      <main className="flex-1 min-h-0 px-3.5 pb-2 flex flex-col">
        <div
          className="flex-1 min-h-0 rounded-[32px] p-2.5 flex flex-col relative overflow-hidden"
          style={{
            backgroundColor: fridgeTheme.body,
          }}
        >
          {/* Inner Chilled Cavity */}
          <div
            className="flex-1 min-h-0 rounded-[24px] px-3 pt-2.5 pb-3 flex flex-col gap-4 overflow-y-auto no-scrollbar"
            style={{
              backgroundColor: fridgeTheme.inner,
            }}
          >
            {/* Subtle Prompt Strip inside Fridge */}
            <div className="flex items-center justify-between px-0.5 shrink-0">
              <span className="text-xs font-bold text-[#7E6857]">
                Tap food to cook · ⋯ to edit
              </span>
              <button
                type="button"
                onClick={handlePickExpiring}
                className="text-xs font-extrabold text-[#D93C27] hover:underline"
              >
                Pick Expiring
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                <FoodCharacter kind="tomato" mood="worried" className="w-24 h-24" />
                <p className="font-display text-lg font-bold text-[#1B2B22] mt-2">
                  Your fridge is empty!
                </p>
                <p className="text-xs text-[#5C6B62] mt-1">
                  Add veggies, fruits, or meats to your red basket.
                </p>
                <Link
                  href="/groceries"
                  className="mt-3 h-10 px-5 rounded-full bg-[#249A47] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <ShoppingBasket className="w-4 h-4" />
                  Fill Basket
                </Link>
              </div>
            ) : (
              SHELF_SECTIONS.map((section) => {
                const shelfItems = grouped[section.tier];
                return (
                  <section
                    key={section.tier}
                    className={
                      section.isCrisper
                        ? "rounded-3xl bg-[#EAF8ED] px-2.5 pt-2.5 pb-3 flex flex-col gap-2"
                        : "flex flex-col gap-1.5"
                    }
                  >
                    {/* Borderless Clean Section Header */}
                    <div className="flex items-baseline justify-between px-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: section.dotColor }}
                        />
                        <h2 className="font-display text-[15px] font-bold text-[#1B2B22]">
                          {section.title}
                        </h2>
                      </div>
                      <span
                        className="text-[11px] font-bold"
                        style={{ color: section.accentText }}
                      >
                        {section.subtitle}
                      </span>
                    </div>

                    {/* Large Food Friends Sitting Directly on the Shelf */}
                    {shelfItems.length === 0 ? (
                      <p className="py-3 text-center text-xs font-semibold text-[#8E8172]">
                        {section.emptyHint}
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 gap-1.5">
                        {shelfItems.map((item) => (
                          <ShelfItemSlot
                            key={item.id}
                            item={item}
                            picked={pickedIds.includes(item.id)}
                            menuOpen={openMenuId === item.id}
                            onTogglePick={() => togglePickForCooking(item.id)}
                            onToggleMenu={() =>
                              setOpenMenuId((prev) =>
                                prev === item.id ? null : item.id
                              )
                            }
                            onCloseMenu={() => setOpenMenuId(null)}
                            onAdjustDay={(delta) => adjustItemDays(item, delta)}
                            onEatOne={() => handleEatOne(item)}
                            onRemove={() => handleRemoveItem(item)}
                          />
                        ))}
                      </div>
                    )}

                    {/* Physical Shelf Board or Crisper Handle */}
                    {section.isCrisper ? (
                      <div className="mx-auto mt-1 w-20 h-1.5 rounded-full bg-[#A8DFB5]" />
                    ) : (
                      <div
                        className="h-3 w-full rounded-full mt-0.5"
                        style={{ backgroundColor: fridgeTheme.shelf }}
                      />
                    )}
                  </section>
                );
              })
            )}
          </div>

          {/* Generate Recipe Action Bar */}
          <div className="pt-2 px-0.5 shrink-0">
            <button
              type="button"
              onClick={handleGenerateRecipe}
              className={`w-full h-11 rounded-full text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                pickedItems.length > 0
                  ? "bg-[#249A47] hover:bg-[#1D823B] active:scale-[0.98] text-white"
                  : "bg-white text-[#249A47]"
              }`}
            >
              <ChefHat className="w-4 h-4" />
              <span>
                {pickedItems.length > 0
                  ? `Cook with ${pickedItems.length} Pick${
                      pickedItems.length > 1 ? "s" : ""
                    }`
                  : "Pick Ingredients to Cook"}
              </span>
              {pickedItems.length > 0 && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
