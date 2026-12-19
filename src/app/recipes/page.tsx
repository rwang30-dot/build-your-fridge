"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, Clock, Flame, Utensils } from "lucide-react";
import { FoodCharacter } from "@/components/FoodCharacter";
import {
  FinishedDishIllustration,
  PantryIngredientIcon,
} from "@/components/RecipeIllustrations";
import {
  GeneratedRecipe,
  generateRecipesForIngredients,
  SelectedCookIngredient,
} from "@/data/recipeGenerator";

const STORAGE_COOK_KEY = "build-your-fridge-cook-selection-v1";
const STORAGE_ACTIVE_RECIPE_KEY = "build-your-fridge-active-recipe-v1";

const FALLBACK_SELECTED: SelectedCookIngredient[] = [
  { id: "f-1", name: "Greens", kind: "greens", daysLeft: 2, quantity: 2 },
  { id: "f-2", name: "Tomato", kind: "tomato", daysLeft: 3, quantity: 3 },
  { id: "f-3", name: "Eggs", kind: "eggs", daysLeft: 14, quantity: 6 },
  { id: "f-4", name: "Milk", kind: "milk", daysLeft: 6, quantity: 1 },
];

const CARD_BACKGROUNDS = [
  "bg-[#E5F6E8]", // Light green
  "bg-[#FCE7E3]", // Tomato pink
  "bg-[#FFF4CF]", // Butter yellow
];

export default function GeneratedRecipesPage() {
  const router = useRouter();
  const carouselRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<SelectedCookIngredient[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_COOK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSelected(parsed);
          return;
        }
      }
      setSelected(FALLBACK_SELECTED);
    } catch {
      setSelected(FALLBACK_SELECTED);
    }
  }, []);

  const recipes: GeneratedRecipe[] = useMemo(
    () => generateRecipesForIngredients(selected),
    [selected]
  );

  const activeRecipe = recipes[activeIdx] ?? recipes[0];

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const step = el.firstElementChild
      ? (el.firstElementChild as HTMLElement).offsetWidth + 12
      : el.clientWidth;
    const nextIdx = Math.round(el.scrollLeft / step);
    const clamped = Math.max(0, Math.min(recipes.length - 1, nextIdx));
    if (clamped !== activeIdx) setActiveIdx(clamped);
  };

  const scrollToRecipe = (idx: number) => {
    setActiveIdx(idx);
    const el = carouselRef.current;
    if (!el || !el.children[idx]) return;
    (el.children[idx] as HTMLElement).scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  const handleLetsCook = () => {
    try {
      window.localStorage.setItem(
        STORAGE_ACTIVE_RECIPE_KEY,
        JSON.stringify(activeRecipe)
      );
    } catch {
      // Ignore storage errors
    }
    router.push("/recipes/cook");
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-[#FBF8F1] text-[#1B2B22] font-sans overflow-hidden">
      {/* Minimal Cookbook Header */}
      <header className="px-5 pt-4 pb-2 flex items-center justify-between">
        <Link
          href="/shelves"
          aria-label="Back to Fridge Shelves"
          className="w-9 h-9 rounded-full bg-white/90 flex items-center justify-center text-[#1B2B22] hover:bg-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div className="text-center">
          <h1 className="font-display text-xl font-bold tracking-tight text-[#1B2B22]">
            Today&apos;s Recipe
          </h1>
          <p className="text-xs text-[#5C6B62]">
            Swipe for {recipes.length} fresh ideas
          </p>
        </div>

        <button
          type="button"
          onClick={() => scrollToRecipe((activeIdx + 1) % recipes.length)}
          aria-label="Next recipe card"
          className="h-9 px-3 rounded-full bg-white/90 text-xs font-semibold text-[#249A47] inline-flex items-center gap-0.5 hover:bg-white transition-colors"
        >
          <span>{activeIdx + 1}/{recipes.length}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </header>

      {/* Horizontally Swipeable Recipe Carousel */}
      <main className="flex-1 overflow-y-auto no-scrollbar flex flex-col justify-between pb-3 min-h-0">
        <section className="pt-1">
          <div
            ref={carouselRef}
            onScroll={handleCarouselScroll}
            className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-5 pb-2 no-scrollbar"
          >
            {recipes.map((recipe, idx) => {
              const cardBg = CARD_BACKGROUNDS[idx % CARD_BACKGROUNDS.length];
              return (
                <article
                  key={recipe.id}
                  onClick={() => scrollToRecipe(idx)}
                  className={`w-[calc(100%-16px)] shrink-0 snap-center rounded-[32px] ${cardBg} px-5 pt-4 pb-5 flex flex-col items-center text-center cursor-pointer transition-transform`}
                >
                  {/* Large Detailed Dish Illustration */}
                  <div className="my-0.5 flex items-center justify-center">
                    <FinishedDishIllustration
                      dishType={recipe.dishType}
                      className="w-56 h-40"
                    />
                  </div>

                  {/* Clean Readable Dish Title */}
                  <h2 className="font-display mt-1.5 text-xl font-bold tracking-tight text-[#1B2B22] leading-snug max-w-[260px]">
                    {recipe.title}
                  </h2>

                  {/* Cook Time & Expiring Soon Count */}
                  <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 text-xs font-semibold text-[#1B2B22]">
                      <Clock className="w-3.5 h-3.5 text-[#5C6B62]" />
                      {recipe.cookTime}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                        recipe.expiringCount > 0
                          ? "bg-[#F04E3E] text-white"
                          : "bg-white/85 text-[#249A47]"
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" />
                      {recipe.expiringCount > 0
                        ? `${recipe.expiringCount} expiring soon`
                        : "Fresh picks"}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination Dots */}
          <div className="flex items-center justify-center gap-1.5 pt-2">
            {recipes.map((recipe, idx) => (
              <button
                key={recipe.id}
                type="button"
                onClick={() => scrollToRecipe(idx)}
                aria-label={`Show ${recipe.title}`}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIdx
                    ? "w-6 bg-[#249A47]"
                    : "w-2 bg-[#DDD4C4]"
                }`}
              />
            ))}
          </div>
        </section>

        {/* Compact Horizontal Ingredient Row with Larger Expressive Characters */}
        <section className="px-5 pt-2 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[#1B2B22]">Ingredients</h3>
            <span className="text-xs text-[#5C6B62]">
              {activeRecipe.ingredients.length} items
            </span>
          </div>

          <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-1">
            {activeRecipe.ingredients.map((ing, idx) => (
              <div
                key={`${ing.name}-${idx}`}
                className="w-[78px] shrink-0 flex flex-col items-center text-center"
              >
                <div
                  className={`relative w-18 h-18 rounded-3xl flex items-center justify-center ${
                    ing.isExpiring ? "bg-[#FCE7E3]" : "bg-white"
                  }`}
                >
                  {ing.isExpiring && (
                    <span className="absolute -top-1 right-0 px-1.5 py-0.5 rounded-full bg-[#F04E3E] text-white text-[10px] font-bold leading-none">
                      {ing.daysLeft === 0 ? "Now" : `${ing.daysLeft}d`}
                    </span>
                  )}

                  {ing.kind !== "custom" ? (
                    <FoodCharacter
                      kind={ing.kind}
                      mood={
                        ing.daysLeft !== null && ing.daysLeft <= 1
                          ? "sad"
                          : ing.isExpiring
                          ? "worried"
                          : "happy"
                      }
                      className="w-15 h-15"
                    />
                  ) : (
                    <PantryIngredientIcon name={ing.name} className="w-11 h-11" />
                  )}
                </div>

                <p className="w-full text-xs font-bold text-[#1B2B22] truncate mt-1">
                  {ing.name}
                </p>
                <p className="w-full text-[11px] text-[#5C6B62] truncate">
                  {ing.amountLabel}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Prominent "Let's Cook!" CTA anchored cleanly above BottomNav */}
      <footer className="shrink-0 px-5 pt-1 pb-3 bg-[#FBF8F1]">
        <button
          type="button"
          onClick={handleLetsCook}
          className="font-display w-full h-12 rounded-full bg-[#249A47] hover:bg-[#1D823B] active:scale-[0.99] text-white text-base font-bold flex items-center justify-center gap-2 transition-all"
        >
          <Utensils className="w-4 h-4" />
          <span>Let&apos;s Cook!</span>
        </button>
      </footer>
    </div>
  );
}
