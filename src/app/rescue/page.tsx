"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChefHat,
  Heart,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";
import { FoodCharacterKind } from "@/types/fridge";
import { FoodCharacter } from "@/components/FoodCharacter";
import { BasketItem } from "@/components/StorybookRedBasket";
import { SelectedCookIngredient } from "@/data/recipeGenerator";
import {
  estimateShelfLife,
  FreshnessMeta,
  getFreshnessMeta,
  isPastShelfLife,
  isRescueEligible,
} from "@/data/shelfLifeRules";

const STORAGE_BASKET_KEY = "build-your-fridge-basket-v3";
const STORAGE_SHELFLIFE_KEY = "build-your-fridge-shelflife-v1";
const STORAGE_COOK_KEY = "build-your-fridge-cook-selection-v1";
const STORAGE_RESCUE_CONTEXT_KEY = "build-your-fridge-rescue-context-v1";
const STORAGE_RESCUE_CELEBRATION_KEY = "build-your-fridge-rescue-celebration-v1";

interface RescueItem {
  id: string;
  name: string;
  kind: FoodCharacterKind | "custom";
  quantity: number;
  daysLeft: number | null;
  freshness: FreshnessMeta;
}

interface RescueCelebrationData {
  recipeTitle: string;
  savedItems: Array<{ name: string; kind: FoodCharacterKind | "custom" }>;
}

const DEFAULT_FALLBACK_BASKET: BasketItem[] = [
  { id: "b-1", name: "Greens", kind: "greens", quantity: 1 },
  { id: "b-7", name: "Chicken", kind: "chicken", quantity: 1 },
  { id: "b-6", name: "Mushroom", kind: "mushroom", quantity: 2 },
  { id: "b-2", name: "Tomato", kind: "tomato", quantity: 2 },
  { id: "b-3", name: "Broccoli", kind: "broccoli", quantity: 1 },
  { id: "b-4", name: "Carrot", kind: "carrot", quantity: 3 },
  { id: "b-5", name: "Eggs", kind: "eggs", quantity: 6 },
];

export default function FoodRescuePage() {
  const router = useRouter();
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [overrides, setOverrides] = useState<
    Record<string, { daysLeft: number | null; source: "auto" | "manual" }>
  >({});
  const [celebration, setCelebration] = useState<RescueCelebrationData | null>(
    null
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const rawBasket = window.localStorage.getItem(STORAGE_BASKET_KEY);
      const parsedBasket: BasketItem[] = rawBasket
        ? JSON.parse(rawBasket)
        : DEFAULT_FALLBACK_BASKET;
      setBasket(
        Array.isArray(parsedBasket) && parsedBasket.length > 0
          ? parsedBasket
          : DEFAULT_FALLBACK_BASKET
      );

      const rawOverrides = window.localStorage.getItem(STORAGE_SHELFLIFE_KEY);
      if (rawOverrides) setOverrides(JSON.parse(rawOverrides));

      const rawCelebration = window.localStorage.getItem(
        STORAGE_RESCUE_CELEBRATION_KEY
      );
      if (rawCelebration) {
        const parsedCel: RescueCelebrationData = JSON.parse(rawCelebration);
        if (parsedCel?.recipeTitle) setCelebration(parsedCel);
        window.localStorage.removeItem(STORAGE_RESCUE_CELEBRATION_KEY);
      }
    } catch {
      setBasket(DEFAULT_FALLBACK_BASKET);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_BASKET_KEY, JSON.stringify(basket));
    } catch {
      // Ignore storage errors
    }
  }, [basket, hydrated]);

  const allItems: RescueItem[] = useMemo(() => {
    return basket.map((item) => {
      const est = estimateShelfLife(item.name);
      const saved = overrides[item.name.toLowerCase()];
      const daysLeft = saved ? saved.daysLeft : est.days;
      return {
        id: item.id,
        name: item.name,
        kind: item.kind,
        quantity: item.quantity,
        daysLeft,
        freshness: getFreshnessMeta(daysLeft),
      };
    });
  }, [basket, overrides]);

  // Only safe, approaching-expiration items (1-3 days left), sorted by urgency
  const eligibleItems = useMemo(() => {
    return allItems
      .filter((i) => isRescueEligible(i.daysLeft))
      .sort((a, b) => (a.daysLeft ?? 99) - (b.daysLeft ?? 99));
  }, [allItems]);

  // Past shelf-life estimate items (<= 0 days) are NEVER recommended in recipes
  const pastItems = useMemo(() => {
    return allItems.filter((i) => isPastShelfLife(i.daysLeft));
  }, [allItems]);

  const startRescueWithItems = (targets: RescueItem[]) => {
    if (targets.length === 0) return;
    const payload: SelectedCookIngredient[] = targets.map((t) => ({
      id: t.id,
      name: t.name,
      kind: t.kind,
      daysLeft: t.daysLeft,
      quantity: t.quantity,
    }));
    try {
      window.localStorage.setItem(STORAGE_COOK_KEY, JSON.stringify(payload));
      window.localStorage.setItem(
        STORAGE_RESCUE_CONTEXT_KEY,
        JSON.stringify({
          active: true,
          items: targets.map((t) => ({ id: t.id, name: t.name, kind: t.kind })),
        })
      );
    } catch {
      // Ignore storage errors
    }
    router.push("/recipes");
  };

  const handleDiscardPastItem = (id: string) => {
    setBasket((prev) => prev.filter((b) => b.id !== id));
    setSelectedIds((prev) => prev.filter((x) => x !== id));
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedItems = useMemo(
    () => eligibleItems.filter((i) => selectedIds.includes(i.id)),
    [eligibleItems, selectedIds]
  );

  const dismissCelebration = () => {
    setCelebration(null);
  };

  return (
    <div className="tile-wall-bg flex-1 flex flex-col h-full min-h-0 text-[#5D4232] font-sans overflow-hidden">
      {/* Header */}
      <header className="px-4 pt-4 pb-2 flex items-center justify-between z-20">
        <Link
          href="/shelves"
          aria-label="Back to Fridge Shelves"
          className="w-9 h-9 rounded-full bg-[#FFFDF7] border-[1.5px] border-[#DFC1AA] flex items-center justify-center text-[#5D4232] hover:border-[#4CD462]"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div className="text-center">
          <h1 className="text-xl font-extrabold tracking-tight text-[#1B2B22]">
            Food Rescue
          </h1>
          <p className="text-xs font-semibold text-[#7E6857]">
            Save ingredients before they expire
          </p>
        </div>

        <span
          className={`h-8 px-2.5 rounded-full border text-xs font-extrabold inline-flex items-center ${
            eligibleItems.length > 0
              ? "bg-[#FFF1EB] border-[#F5C5C0] text-[#D93C27]"
              : "bg-[#EBF9ED] border-[#B3E8BC] text-[#2B7C3A]"
          }`}
        >
          {eligibleItems.length} urgent
        </span>
      </header>

      {/* Visual Shelf-Life Disclaimer */}
      <div className="px-4 pb-2.5 z-10">
        <div className="rounded-2xl bg-[#FFFDF7]/95 border border-[#DFC1AA] px-3 py-1.5 flex items-center gap-2 text-[11px] font-semibold text-[#7E6857]">
          <AlertTriangle className="w-3.5 h-3.5 text-[#E59318] shrink-0" />
          <span>
            HP is a visual shelf-life estimate, not a food safety measurement.
          </span>
        </div>
      </div>

      {/* Main Warm Cream Tabletop Stage */}
      <main className="flex-1 min-h-0 rounded-t-[28px] bg-[#FBF8F1] border-t-2 border-[#DFC1AA] px-4 pt-4 pb-5 flex flex-col gap-3 z-20 overflow-y-auto no-scrollbar">
        {celebration ? (
          /* Post-Cooking Rescue Celebration Screen */
          <section className="flex-1 flex flex-col items-center justify-center text-center py-6 px-3 animate-pop">
            <div className="relative w-full max-w-[290px] py-6 rounded-3xl bg-[#EBF9ED] border-2 border-[#9FDCAF] flex flex-col items-center">
              {/* Twinkling Celebration Stars */}
              <Star className="w-6 h-6 text-[#F8CF46] fill-[#F8CF46] absolute top-4 left-6 animate-bounce" />
              <Star className="w-5 h-5 text-[#F58220] fill-[#F58220] absolute top-5 right-7 animate-pulse" />
              <Sparkles className="w-6 h-6 text-[#4CD462] absolute bottom-16 left-5 animate-pulse" />
              <Star className="w-5 h-5 text-[#F8CF46] fill-[#F8CF46] absolute bottom-14 right-6 animate-bounce" />

              {/* Happy Rescued Characters */}
              <div className="flex items-end justify-center gap-2 pt-2">
                {(celebration.savedItems.length > 0
                  ? celebration.savedItems
                  : [
                      { name: "Greens", kind: "greens" as const },
                      { name: "Tomato", kind: "tomato" as const },
                    ]
                )
                  .slice(0, 3)
                  .map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className={idx === 1 ? "-translate-y-2" : ""}
                    >
                      {item.kind !== "custom" ? (
                        <FoodCharacter
                          kind={item.kind}
                          mood="happy"
                          className="w-20 h-20 animate-bounce"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-white border-2 border-[#4CD462] flex items-center justify-center text-xs font-extrabold text-[#249A47] animate-bounce">
                          {item.name.slice(0, 4)}
                        </div>
                      )}
                    </div>
                  ))}
              </div>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#1B2B22]">
                You saved me!
              </h2>
              <p className="mt-1 px-4 text-xs font-semibold text-[#2B7C3A]">
                Cooked <span className="font-extrabold">{celebration.recipeTitle}</span>{" "}
                and updated your fridge inventory.
              </p>
            </div>

            <div className="w-full max-w-[290px] mt-5 space-y-2">
              <Link
                href="/shelves"
                className="w-full h-12 rounded-full bg-[#249A47] hover:bg-[#1D823B] text-white text-sm font-extrabold flex items-center justify-center"
              >
                Back to Fridge Shelves
              </Link>
              <button
                type="button"
                onClick={dismissCelebration}
                className="w-full h-10 rounded-full bg-white border border-[#DFC1AA] text-xs font-bold text-[#5D4232]"
              >
                Check Remaining Items
              </button>
            </div>
          </section>
        ) : eligibleItems.length === 0 && pastItems.length === 0 ? (
          /* All Fresh Empty State */
          <section className="flex-1 flex flex-col items-center justify-center text-center py-6 px-3">
            <div className="w-full max-w-[300px] rounded-3xl bg-[#EBF9ED] border-2 border-[#B3E8BC] py-7 px-4 flex flex-col items-center">
              <div className="flex items-end justify-center gap-1">
                <FoodCharacter kind="greens" mood="happy" className="w-16 h-16" />
                <FoodCharacter kind="tomato" mood="happy" className="w-20 h-20" />
                <FoodCharacter kind="carrot" mood="happy" className="w-16 h-16" />
              </div>
              <h2 className="mt-3 text-xl font-extrabold tracking-tight text-[#1B2B22]">
                Everyone is feeling fresh!
              </h2>
              <p className="mt-1 text-xs font-medium text-[#2B7C3A]">
                No fridge friends are close to expiring right now.
              </p>
            </div>

            <Link
              href="/shelves"
              className="mt-5 w-full max-w-[300px] h-12 rounded-full bg-[#4CD462] hover:bg-[#3CC052] text-white text-sm font-extrabold flex items-center justify-center"
            >
              Back to Fridge Shelves
            </Link>
          </section>
        ) : (
          /* Eligible Rescue List + Any Past-Estimate Warning */
          <>
            {eligibleItems.length === 0 ? (
              <section className="rounded-3xl bg-[#EBF9ED] border-2 border-[#B3E8BC] py-5 px-4 text-center flex flex-col items-center">
                <div className="flex items-end justify-center gap-1">
                  <FoodCharacter kind="greens" mood="happy" className="w-16 h-16" />
                  <FoodCharacter kind="tomato" mood="happy" className="w-20 h-20" />
                  <FoodCharacter kind="apple" mood="happy" className="w-16 h-16" />
                </div>
                <h2 className="mt-2 text-lg font-extrabold text-[#1B2B22]">
                  Everyone is feeling fresh!
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#2B7C3A]">
                  No safe rescuing candidates left right now.
                </p>
              </section>
            ) : (
              <>
                {/* Selection Toolbar + Primary Rescue CTA */}
                <div className="space-y-2 shrink-0">
                  <div className="flex items-center justify-between px-0.5">
                    <span className="text-xs font-bold text-[#7E6857]">
                      {selectedItems.length > 0
                        ? `${selectedItems.length} selected to cook together`
                        : "Tap ingredients to rescue together"}
                    </span>
                    {eligibleItems.length >= 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedIds(
                            selectedItems.length === eligibleItems.length
                              ? []
                              : eligibleItems.map((i) => i.id)
                          )
                        }
                        className="text-xs font-extrabold text-[#249A47] hover:underline"
                      >
                        {selectedItems.length === eligibleItems.length
                          ? "Clear"
                          : "Select All"}
                      </button>
                    )}
                  </div>

                  {selectedItems.length > 0 ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startRescueWithItems(selectedItems)}
                        className="flex-1 h-11 rounded-full bg-[#249A47] hover:bg-[#1D823B] active:scale-[0.99] text-white text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all"
                      >
                        <ChefHat className="w-4 h-4" />
                        <span>Rescue Selected ({selectedItems.length})</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      {eligibleItems.length >= 2 &&
                        selectedItems.length < eligibleItems.length && (
                          <button
                            type="button"
                            onClick={() => startRescueWithItems(eligibleItems)}
                            className="h-11 px-3.5 rounded-full bg-[#F04E3E] hover:bg-[#D93C27] text-white text-xs font-extrabold shrink-0"
                          >
                            Rescue All
                          </button>
                        )}
                    </div>
                  ) : (
                    eligibleItems.length >= 2 && (
                      <button
                        type="button"
                        onClick={() => startRescueWithItems(eligibleItems)}
                        className="w-full h-11 rounded-full bg-[#F04E3E] hover:bg-[#D93C27] active:scale-[0.99] text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-all"
                      >
                        <ChefHat className="w-4 h-4" />
                        <span>
                          Rescue All ({eligibleItems.length} expiring items)
                        </span>
                      </button>
                    )
                  )}
                </div>

                {/* Sorted Urgency Cards (Multi-Selectable) */}
                <div className="space-y-2.5">
                  {eligibleItems.map((item) => {
                    const days = item.daysLeft ?? 1;
                    const sadMood = days <= 1 ? "surprised" : "pout";
                    const isPicked = selectedIds.includes(item.id);

                    return (
                      <article
                        key={item.id}
                        onClick={() => toggleSelect(item.id)}
                        role="button"
                        tabIndex={0}
                        aria-pressed={isPicked}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            toggleSelect(item.id);
                          }
                        }}
                        className={`rounded-3xl border-2 p-3.5 flex items-center gap-3 cursor-pointer transition-all ${
                          isPicked
                            ? "bg-[#F1FBF3] border-[#249A47] ring-2 ring-[#249A47]/20"
                            : "bg-white border-[#F5C5C0] hover:border-[#F04E3E]"
                        }`}
                      >
                        {/* Large Worried/Sad Food Character + Selection Pill */}
                        <div className="relative w-24 h-24 rounded-2xl bg-[#FFF4F1] flex items-center justify-center shrink-0">
                          <span
                            className={`absolute -top-1.5 -left-1.5 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                              isPicked
                                ? "bg-[#249A47] border-[#249A47] text-white"
                                : "bg-white border-[#DFC1AA] text-[#7E6857]"
                            }`}
                          >
                            {isPicked && <Check className="w-2.5 h-2.5" />}
                            {isPicked ? "Picked" : "Select"}
                          </span>

                          {item.kind === "custom" ? (
                            <span className="text-sm font-extrabold text-[#D93C27]">
                              {item.name.slice(0, 5)}
                            </span>
                          ) : (
                            <FoodCharacter
                              kind={item.kind}
                              mood={sadMood}
                              className="w-20 h-20"
                            />
                          )}
                        </div>

                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="text-base font-extrabold text-[#1B2B22] truncate">
                              {item.name}{" "}
                              <span className="text-xs font-bold text-[#7E6857]">
                                ×{item.quantity}
                              </span>
                            </h2>
                            <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#FFF1EB] border border-[#F5C5C0] text-xs font-extrabold text-[#D93C27]">
                              {days === 1 ? "1 day left" : `${days} days left`}
                            </span>
                          </div>

                          {/* HP Bar */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-extrabold text-[#D93C27]">
                              <span className="inline-flex items-center gap-1">
                                <Heart className="w-3 h-3 fill-current" />
                                Est. HP
                              </span>
                              <span>{item.freshness.hpPercent}%</span>
                            </div>
                            <div
                              className="relative h-2.5 w-full rounded-full overflow-hidden border border-[#F5C5C0]"
                              style={{ backgroundColor: item.freshness.barBg }}
                            >
                              <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{
                                  width: `${item.freshness.hpPercent}%`,
                                  backgroundColor: item.freshness.barColor,
                                }}
                              />
                              <div className="absolute inset-0 grid grid-cols-4 pointer-events-none">
                                <div className="border-r border-white/45" />
                                <div className="border-r border-white/45" />
                                <div className="border-r border-white/45" />
                                <div />
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              startRescueWithItems([item]);
                            }}
                            className="w-full h-9 rounded-full bg-[#F04E3E] hover:bg-[#D93C27] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            Rescue Me!
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}

            {/* Past Shelf-Life Estimate Items (Not Recommended in Recipes) */}
            {pastItems.length > 0 && (
              <section className="rounded-3xl bg-[#F4EFE6] border border-[#DFC1AA] p-3.5 space-y-2 mt-1">
                <div className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#B96D09] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-xs font-extrabold text-[#5D4232]">
                      Past Shelf-Life Estimate (Not Recommended)
                    </h3>
                    <p className="text-[11px] font-medium text-[#7E6857]">
                      Do not cook expired or spoiled food. Check carefully and
                      discard if unsafe.
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {pastItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-white/80 px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {item.kind !== "custom" && (
                          <FoodCharacter
                            kind={item.kind}
                            mood="surprised"
                            className="w-8 h-8 shrink-0"
                          />
                        )}
                        <span className="text-xs font-bold text-[#5D4232] truncate">
                          {item.name} · 0d est.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDiscardPastItem(item.id)}
                        className="shrink-0 h-7 px-2.5 rounded-full bg-[#FFF1EB] border border-[#F5C5C0] text-[11px] font-bold text-[#D93C27] inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        Discard
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
