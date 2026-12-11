"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChefHat,
  Edit3,
  Heart,
  Minus,
  Plus,
  ShoppingBasket,
  Sparkles,
  Sun,
  Award,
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
  badgeClass: string;
  emptyHint: string;
  isCrisper?: boolean;
}> = [
  {
    tier: "soon",
    title: "Top Shelf · Eat First",
    subtitle: "0–3d left",
    badgeClass: "bg-[#FDECEB] text-[#D93C27] border-[#F5C5C0]",
    emptyHint: "Nothing expiring soon — nice!",
  },
  {
    tier: "week",
    title: "Middle Shelf · This Week",
    subtitle: "4–7d left",
    badgeClass: "bg-[#FFF4DF] text-[#B96D09] border-[#F4D9A2]",
    emptyHint: "No items queued for this week",
  },
  {
    tier: "fresh",
    title: "Crisper Drawer · Super Fresh",
    subtitle: "8d+ left",
    badgeClass: "bg-[#EBF9ED] text-[#2B7C3A] border-[#B3E8BC]",
    emptyHint: "Add hardy veggies to stock the crisper",
    isCrisper: true,
  },
];

function ShelfItemCard({
  item,
  picked,
  editing,
  onTogglePick,
  onToggleEdit,
  onAdjustDay,
  onEatOne,
}: {
  item: FridgeShelfItem;
  picked: boolean;
  editing: boolean;
  onTogglePick: () => void;
  onToggleEdit: () => void;
  onAdjustDay: (delta: number) => void;
  onEatOne: () => void;
}) {
  const { freshness } = item;
  const daysText =
    item.daysLeft === null
      ? "Set?"
      : item.daysLeft === 0
      ? "Today!"
      : `${item.daysLeft}d`;

  return (
    <div
      className={`rounded-2xl border-2 p-2 transition-all relative ${
        picked
          ? "bg-[#F1FBF3] border-[#4CD462] ring-2 ring-[#4CD462]/25"
          : "bg-[#FFFDF9] border-[#E8D5C5] hover:border-[#CCA387]"
      }`}
    >
      {/* Multi-select Cook Today indicator + Edit trigger */}
      <div className="flex items-center justify-between gap-1 mb-0.5">
        <button
          type="button"
          onClick={onTogglePick}
          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full border text-[10px] font-extrabold transition-colors ${
            picked
              ? "bg-[#4CD462] border-[#4CD462] text-white"
              : "bg-[#FFF7DF] border-[#E5C9B5] text-[#7E6857]"
          }`}
        >
          {picked ? <Check className="w-2.5 h-2.5" /> : null}
          {picked ? "Picked" : `×${item.quantity}`}
        </button>

        <div className="flex items-center gap-1">
          <span
            className="px-1.5 py-0.5 rounded-full border text-[10px] font-extrabold"
            style={{
              backgroundColor: freshness.badgeBg,
              color: freshness.badgeText,
              borderColor: freshness.badgeBorder,
            }}
          >
            {daysText}
          </span>
          <button
            type="button"
            onClick={onToggleEdit}
            aria-label={`Adjust ${item.name}`}
            className={`w-5 h-5 rounded-full border flex items-center justify-center ${
              editing
                ? "bg-[#5D4232] border-[#5D4232] text-white"
                : "bg-[#FFFDF7] border-[#E5C9B5] text-[#8E7462]"
            }`}
          >
            <Edit3 className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onTogglePick}
        aria-pressed={picked}
        className="w-full text-left flex flex-col items-center gap-1"
      >
        <div className="pt-0.5">
          {item.kind === "custom" ? (
            <div className="w-12 h-12 rounded-2xl bg-[#FFF7DF] border border-[#E5C9B5] flex items-center justify-center text-xs font-extrabold text-[#EE4330]">
              {item.name.slice(0, 4)}
            </div>
          ) : (
            <FoodCharacter
              kind={item.kind}
              mood={freshness.mood}
              className="w-14 h-14"
            />
          )}
        </div>

        <p className="w-full text-center text-xs font-extrabold text-[#5D4232] truncate">
          {item.name}
        </p>

        {/* Freshness HP Bar (Health Bar) */}
        <div className="w-full space-y-0.5">
          <div className="flex items-center justify-between text-[10px] font-extrabold leading-none">
            <span
              className="inline-flex items-center gap-0.5"
              style={{ color: freshness.badgeText }}
            >
              <Heart className="w-2.5 h-2.5 fill-current" />
              HP
            </span>
            <span style={{ color: freshness.badgeText }}>
              {item.daysLeft === null ? "??%" : `${freshness.hpPercent}%`}
            </span>
          </div>

          <div
            className="relative h-2.5 w-full rounded-full overflow-hidden border border-[#DEC7B4]"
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
            {/* Subtle RPG bar segments */}
            <div className="absolute inset-0 grid grid-cols-4 pointer-events-none">
              <div className="border-r border-white/45" />
              <div className="border-r border-white/45" />
              <div className="border-r border-white/45" />
              <div />
            </div>
          </div>
        </div>
      </button>

      {/* Quick Actions when edit icon is toggled */}
      {editing && (
        <div className="mt-2 pt-1.5 border-t border-[#F0E1D4] flex items-center justify-between gap-1 animate-pop">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onAdjustDay(-1)}
              aria-label={`Decrease shelf life for ${item.name}`}
              className="w-6 h-6 rounded-full bg-[#FFF1EB] border border-[#F5C5C0] text-[#D93C27] flex items-center justify-center"
            >
              <Minus className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onAdjustDay(1)}
              aria-label={`Increase shelf life for ${item.name}`}
              className="w-6 h-6 rounded-full bg-[#EBF9ED] border border-[#B3E8BC] text-[#2B7C3A] flex items-center justify-center"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
          <button
            type="button"
            onClick={onEatOne}
            className="h-6 px-2 rounded-full bg-[#4CD462] text-white text-[10px] font-extrabold flex items-center gap-0.5"
          >
            <Check className="w-2.5 h-2.5" />
            Ate 1
          </button>
        </div>
      )}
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
  const [editingId, setEditingId] = useState<string | null>(null);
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
    setToast(`Used 1 ${item.name}!`);
    if (item.quantity <= 1) {
      setEditingId(null);
      setPickedIds((prev) => prev.filter((id) => id !== item.id));
    }
  };

  const togglePickForCooking = (id: string) => {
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
    setToast(`Picked ${chosen.length} for today!`);
  };

  const pickedItems = useMemo(
    () => items.filter((i) => pickedIds.includes(i.id)),
    [items, pickedIds]
  );

  const handleGenerateRecipe = () => {
    if (pickedItems.length === 0) {
      setToast("Pick at least 1 ingredient first!");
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
    setToast("1 day passed — HP bars updated!");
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
    <div className="tile-wall-bg flex-1 flex flex-col h-full min-h-0 text-[#5D4232] overflow-hidden">
      {/* Header */}
      <header className="px-4 pt-4 pb-2 flex items-center justify-between z-20">
        <Link
          href="/shelf-life"
          aria-label="Back to Shelf Life"
          className="w-9 h-9 rounded-full bg-[#FFFDF7] border-[1.5px] border-[#DFC1AA] flex items-center justify-center text-[#5D4232] hover:border-[#4CD462]"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div className="text-center">
          <h1 className="font-hand-brush text-[33px] leading-none text-[#4CD462]">
            Fridge Shelves
          </h1>
          <p className="font-hand-pen text-[15px] leading-none text-[#7E6857] mt-0.5">
            grouped by expiry &amp; freshness HP
          </p>
        </div>

        <button
          type="button"
          onClick={handlePassOneDay}
          title="Simulate 1 day passing"
          className="h-9 px-2.5 rounded-full bg-[#FFFDF7] border-[1.5px] border-[#DFC1AA] text-xs font-bold text-[#C97810] hover:border-[#F2A922] flex items-center gap-1"
        >
          <Sun className="w-3.5 h-3.5" />
          +1 Day
        </button>
      </header>

      {/* Overall Fridge HP Strip */}
      <div className="px-4 pb-2 flex items-center gap-2 z-10">
        <div className="flex-1 rounded-full bg-[#FFFDF7]/95 border border-[#DFC1AA] px-3 py-1.5 flex items-center gap-2">
          <span className="text-xs font-extrabold text-[#5D4232] shrink-0">
            Fridge HP
          </span>
          <div className="flex-1 h-2.5 rounded-full bg-[#F2E7DC] overflow-hidden border border-[#DFC1AA]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${avgHp}%`,
                backgroundColor:
                  avgHp >= 65 ? "#4CD462" : avgHp >= 38 ? "#F2A922" : "#EE4330",
              }}
            />
          </div>
          <span className="text-xs font-extrabold text-[#2B7C3A] shrink-0">
            {avgHp}%
          </span>
        </div>

        {toast && (
          <button
            type="button"
            onClick={() => setToast(null)}
            className="shrink-0 h-8 px-2.5 rounded-full bg-[#EBF9ED] border border-[#4CD462] text-xs font-bold text-[#2B7C3A] animate-pop"
          >
            {toast}
          </button>
        )}
      </div>

      {/* Food Rescue Entrance (below Fridge HP bar, above fridge shelves) */}
      <div className="px-4 pb-2 z-10">
        <div className="rounded-2xl bg-[#FFFDF7] border-2 border-[#F5C5C0] px-3 py-2 flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-xl bg-[#FFF1EB] flex items-center justify-center shrink-0">
            <FoodCharacter
              kind={rescueLeadKind}
              mood={rescueEligibleItems.length > 0 ? "pout" : "happy"}
              className="w-10 h-10"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-extrabold text-[#5D4232] leading-tight">
              {rescueEligibleItems.length === 1
                ? "1 friend needs help!"
                : `${rescueEligibleItems.length} friends need help!`}
            </p>
            <p className="text-[11px] font-medium text-[#7E6857] truncate mt-0.5">
              Use them before they expire.
            </p>
          </div>
          <Link
            href="/rescue"
            className="shrink-0 h-8 px-3 rounded-full bg-[#F04E3E] hover:bg-[#D93C27] text-white text-xs font-extrabold inline-flex items-center gap-1 transition-colors"
          >
            <span>Rescue Food</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Visual Open Cartoon Refrigerator Cabinet */}
      <main className="flex-1 min-h-0 px-3 pb-3 flex flex-col z-20">
        <div
          className="flex-1 min-h-0 rounded-[30px] border-[3px] p-2.5 pb-3 flex flex-col relative overflow-hidden"
          style={{
            backgroundColor: fridgeTheme.body,
            borderColor: fridgeTheme.border,
          }}
        >
          {/* Open Door Edge Accent on Right */}
          <div
            className="absolute top-3 bottom-3 right-0 w-2 rounded-l-full opacity-60 pointer-events-none"
            style={{ backgroundColor: fridgeTheme.handle }}
          />

          {/* Inner Chilled Cavity */}
          <div
            className="flex-1 min-h-0 rounded-[22px] border-2 px-2.5 pt-2 pb-2.5 flex flex-col gap-2 overflow-y-auto no-scrollbar"
            style={{
              backgroundColor: fridgeTheme.inner,
              borderColor: fridgeTheme.border,
            }}
          >
            {/* Top Fridge Dome Light & Cook Prompt */}
            <div className="flex items-center justify-between px-1 shrink-0 gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2 h-2 rounded-full bg-[#9DE7AB] shrink-0" />
                <span className="text-[11px] font-bold text-[#8E7462] truncate">
                  Tap veggies to cook today
                </span>
              </div>
              <button
                type="button"
                onClick={handlePickExpiring}
                className="shrink-0 px-2 py-0.5 rounded-full bg-[#FFF7DF] border border-[#E5CF7A] text-[10px] font-extrabold text-[#B96D09] hover:border-[#F2A922]"
              >
                Pick Expiring
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                <p className="text-base font-extrabold text-[#5D4232]">
                  Your fridge shelves are empty!
                </p>
                <p className="text-xs text-[#7E6857] mt-1">
                  Go fill your red basket with fresh veggies first.
                </p>
                <Link
                  href="/groceries"
                  className="mt-3 h-10 px-5 rounded-full bg-[#4CD462] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <ShoppingBasket className="w-4 h-4" />
                  Fill My Basket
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
                        ? "rounded-2xl border-2 p-2.5 flex flex-col gap-2"
                        : "flex flex-col gap-2"
                    }
                    style={
                      section.isCrisper
                        ? {
                            backgroundColor: "#EBF9EE",
                            borderColor: "#9FDCAF",
                          }
                        : undefined
                    }
                  >
                    {/* Shelf Tier Label */}
                    <div className="flex items-center justify-between gap-2 px-0.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-extrabold ${section.badgeClass}`}
                      >
                        {section.title}
                      </span>
                      <span className="text-xs font-bold text-[#8E7462]">
                        {shelfItems.length}{" "}
                        {shelfItems.length === 1 ? "item" : "items"} ·{" "}
                        {section.subtitle}
                      </span>
                    </div>

                    {/* Items Sitting on This Shelf */}
                    {shelfItems.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#DEC7B4] bg-white/60 py-2.5 px-3 text-center text-xs font-semibold text-[#8E7462]">
                        {section.emptyHint}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {shelfItems.map((item) => (
                          <ShelfItemCard
                            key={item.id}
                            item={item}
                            picked={pickedIds.includes(item.id)}
                            editing={editingId === item.id}
                            onTogglePick={() => togglePickForCooking(item.id)}
                            onToggleEdit={() =>
                              setEditingId((prev) =>
                                prev === item.id ? null : item.id
                              )
                            }
                            onAdjustDay={(delta) => adjustItemDays(item, delta)}
                            onEatOne={() => handleEatOne(item)}
                          />
                        ))}
                      </div>
                    )}

                    {/* Physical Fridge Shelf Board / Crisper Handle */}
                    {section.isCrisper ? (
                      <div className="mx-auto w-20 h-2 rounded-full bg-[#B9E8C4] border border-[#84CD96]" />
                    ) : (
                      <div
                        className="h-2.5 w-full rounded-full border"
                        style={{
                          backgroundColor: fridgeTheme.shelf,
                          borderColor: fridgeTheme.border,
                        }}
                      />
                    )}
                  </section>
                );
              })
            )}
          </div>

          {/* Selected Cook Today Tray + Generate Recipe CTA */}
          <div className="pt-2 space-y-2">
            {pickedItems.length > 0 && (
              <div className="rounded-2xl bg-[#FFFDF7]/95 border border-[#DFC1AA] px-2.5 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar animate-pop">
                <span className="text-[11px] font-extrabold text-[#359E47] shrink-0">
                  Cook today:
                </span>
                {pickedItems.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePickForCooking(p.id)}
                    className="shrink-0 px-2 py-0.5 rounded-full bg-[#EBF9ED] border border-[#B3E8BC] text-[11px] font-bold text-[#2B7C3A]"
                  >
                    {p.name} ×
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <Link
                href="/groceries"
                title="Add Groceries"
                aria-label="Add Groceries"
                className="w-10 h-10 shrink-0 rounded-full bg-[#FFFDF7] border-[1.5px] border-[#DFC1AA] text-[#EE4330] flex items-center justify-center"
              >
                <ShoppingBasket className="w-4 h-4" />
              </Link>
              <Link
                href="/fridge"
                title="Dress Up Fridge"
                aria-label="Dress Up Fridge"
                className="w-10 h-10 shrink-0 rounded-full bg-[#FFFDF7] border-[1.5px] border-[#DFC1AA] text-[#5D4232] flex items-center justify-center"
              >
                <Sparkles className="w-4 h-4" />
              </Link>
              <Link
                href="/streak"
                title="Fresh Streak Rewards"
                aria-label="Fresh Streak Rewards"
                className="w-10 h-10 shrink-0 rounded-full bg-[#FFFDF7] border-[1.5px] border-[#DFC1AA] text-[#F04E3E] flex items-center justify-center"
              >
                <Award className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleGenerateRecipe}
                className={`flex-1 h-10 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                  pickedItems.length > 0
                    ? "bg-[#4CD462] hover:bg-[#3CC052] text-white active:scale-[0.98]"
                    : "bg-[#E6F5E8] border-[1.5px] border-[#9CDFA6] text-[#2B7C3A]"
                }`}
              >
                <ChefHat className="w-4 h-4" />
                <span>
                  {pickedItems.length > 0
                    ? `Generate Recipe (${pickedItems.length})`
                    : "Pick Veggies to Cook"}
                </span>
                {pickedItems.length > 0 && <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
