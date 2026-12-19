"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChefHat,
  Clock,
  Gamepad2,
  Minus,
  Play,
  Plus,
  X,
} from "lucide-react";
import { FoodCharacter } from "@/components/FoodCharacter";
import { BasketItem } from "@/components/StorybookRedBasket";
import {
  CookingStepBadge,
  FinishedDishIllustration,
} from "@/components/RecipeIllustrations";
import { CookingTutorialModal } from "@/components/CookingTutorialModal";
import { CookingGameStage } from "@/components/CookingGameStage";
import { ChopVeggiesGame } from "@/components/ChopVeggiesGame";
import { useHideBottomNav } from "@/components/BottomNav";
import {
  GeneratedRecipe,
  generateRecipesForIngredients,
  SelectedCookIngredient,
} from "@/data/recipeGenerator";
import { recordCookSessionToday } from "@/data/freshStreak";

const STORAGE_COOK_KEY = "build-your-fridge-cook-selection-v1";
const STORAGE_ACTIVE_RECIPE_KEY = "build-your-fridge-active-recipe-v1";
const STORAGE_BASKET_KEY = "build-your-fridge-basket-v3";
const STORAGE_RESCUE_CONTEXT_KEY = "build-your-fridge-rescue-context-v1";
const STORAGE_RESCUE_CELEBRATION_KEY = "build-your-fridge-rescue-celebration-v1";

const FALLBACK_SELECTED: SelectedCookIngredient[] = [
  { id: "f-1", name: "Greens", kind: "greens", daysLeft: 2, quantity: 2 },
  { id: "f-2", name: "Tomato", kind: "tomato", daysLeft: 3, quantity: 3 },
  { id: "f-3", name: "Eggs", kind: "eggs", daysLeft: 14, quantity: 6 },
];

export default function CookStepsPage() {
  const router = useRouter();
  const [recipe, setRecipe] = useState<GeneratedRecipe | null>(null);
  const [selected, setSelected] = useState<SelectedCookIngredient[]>([]);
  const [mode, setMode] = useState<"guide" | "play">("guide");
  const [tutorialStepIdx, setTutorialStepIdx] = useState<number | null>(null);
  const [chopMiniGameOpen, setChopMiniGameOpen] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [confirmQuantities, setConfirmQuantities] = useState<
    Record<string, number>
  >({});
  const [confirmedDone, setConfirmedDone] = useState(false);

  // Hide persistent bottom navigation during interactive mini-games and tutorials
  useHideBottomNav(mode === "play" || chopMiniGameOpen || tutorialStepIdx !== null);

  useEffect(() => {
    try {
      const rawSel = window.localStorage.getItem(STORAGE_COOK_KEY);
      const parsedSel: SelectedCookIngredient[] = rawSel
        ? JSON.parse(rawSel)
        : FALLBACK_SELECTED;
      const safeSel =
        Array.isArray(parsedSel) && parsedSel.length > 0
          ? parsedSel
          : FALLBACK_SELECTED;
      setSelected(safeSel);

      const rawRecipe = window.localStorage.getItem(STORAGE_ACTIVE_RECIPE_KEY);
      if (rawRecipe) {
        const parsedRecipe: GeneratedRecipe = JSON.parse(rawRecipe);
        if (parsedRecipe && parsedRecipe.title && Array.isArray(parsedRecipe.steps)) {
          setRecipe(parsedRecipe);
          return;
        }
      }
      setRecipe(generateRecipesForIngredients(safeSel)[0]);
    } catch {
      setSelected(FALLBACK_SELECTED);
      setRecipe(generateRecipesForIngredients(FALLBACK_SELECTED)[0]);
    }
  }, []);

  const activeRecipe = useMemo(
    () => recipe ?? generateRecipesForIngredients(FALLBACK_SELECTED)[0],
    [recipe]
  );

  const fridgeIngredients = useMemo(
    () => activeRecipe.ingredients.filter((i) => i.fromFridge && i.id),
    [activeRecipe]
  );

  const toggleStepDone = (idx: number) => {
    setCompletedSteps((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  const openInventoryReview = () => {
    const initial: Record<string, number> = {};
    fridgeIngredients.forEach((ing) => {
      if (ing.id) {
        initial[ing.id] = Math.min(ing.availableQty ?? 1, ing.defaultUseQty || 1);
      }
    });
    setConfirmQuantities(initial);
    setReviewOpen(true);
  };

  const adjustConfirmQty = (id: string, delta: number, maxQty: number) => {
    setConfirmQuantities((prev) => {
      const cur = prev[id] ?? 1;
      return { ...prev, [id]: Math.max(0, Math.min(maxQty, cur + delta)) };
    });
  };

  const handleConfirmUpdateFridge = () => {
    let shouldCelebrateRescue = false;
    try {
      const rawBasket = window.localStorage.getItem(STORAGE_BASKET_KEY);
      const currentBasket: BasketItem[] = rawBasket
        ? JSON.parse(rawBasket)
        : selected.map((s) => ({
            id: s.id,
            name: s.name,
            kind: s.kind,
            quantity: s.quantity,
          }));

      const updatedBasket = currentBasket
        .map((b) => ({
          ...b,
          quantity: Math.max(0, b.quantity - (confirmQuantities[b.id] ?? 0)),
        }))
        .filter((b) => b.quantity > 0);

      window.localStorage.setItem(
        STORAGE_BASKET_KEY,
        JSON.stringify(updatedBasket)
      );

      const updatedSelection = selected
        .map((s) => ({
          ...s,
          quantity: Math.max(0, s.quantity - (confirmQuantities[s.id] ?? 0)),
        }))
        .filter((s) => s.quantity > 0);

      if (updatedSelection.length > 0) {
        window.localStorage.setItem(
          STORAGE_COOK_KEY,
          JSON.stringify(updatedSelection)
        );
      }

      const rawRescue = window.localStorage.getItem(STORAGE_RESCUE_CONTEXT_KEY);
      const rescueCtx = rawRescue ? JSON.parse(rawRescue) : null;
      const usedItems = fridgeIngredients.filter(
        (ing) => ing.id && (confirmQuantities[ing.id] ?? 0) > 0
      );
      if (rescueCtx?.active && usedItems.length > 0) {
        window.localStorage.setItem(
          STORAGE_RESCUE_CELEBRATION_KEY,
          JSON.stringify({
            recipeTitle: activeRecipe.title,
            savedItems: usedItems.map((u) => ({ name: u.name, kind: u.kind })),
          })
        );
        window.localStorage.removeItem(STORAGE_RESCUE_CONTEXT_KEY);
        shouldCelebrateRescue = true;
      }
    } catch {
      // Ignore storage errors
    }

    recordCookSessionToday();
    setReviewOpen(false);
    if (shouldCelebrateRescue) {
      router.push("/streak?from=cook&rescue=1");
      return;
    }
    router.push("/streak?from=cook");
  };

  const progressPct = Math.round(
    (completedSteps.length / Math.max(1, activeRecipe.steps.length)) * 100
  );

  const leadIngredient =
    activeRecipe.ingredients.find((i) => i.kind !== "custom") ??
    activeRecipe.ingredients[0];

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-[#FBF8F1] text-[#1B2B22] font-sans relative overflow-hidden">
      {/* Clean Header */}
      <header className="px-5 pt-4 pb-2 flex items-center justify-between">
        <Link
          href="/recipes"
          aria-label="Back to Today's Recipe"
          className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#1B2B22] hover:bg-[#F3EFE6] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div className="text-center min-w-0 px-2">
          <p className="text-[11px] font-semibold text-[#249A47] uppercase tracking-wider">
            Step-by-Step Cooking
          </p>
          <h1 className="font-display text-lg font-bold tracking-tight text-[#1B2B22] truncate">
            {activeRecipe.title}
          </h1>
        </div>

        <span className="h-8 px-2.5 rounded-full bg-white text-xs font-semibold text-[#5C6B62] inline-flex items-center gap-1 shrink-0">
          <Clock className="w-3.5 h-3.5" />
          {activeRecipe.cookTime}
        </span>
      </header>

      {/* Mode Switcher: Recipe Guide vs Play & Cook */}
      <div className="px-5 pb-2">
        <div className="rounded-full bg-[#EFE7D8]/75 p-1 flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMode("guide")}
            className={`flex-1 h-9 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
              mode === "guide"
                ? "bg-white text-[#1B2B22]"
                : "text-[#5C6B62] hover:text-[#1B2B22]"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Recipe Guide
          </button>
          <button
            type="button"
            onClick={() => setMode("play")}
            className={`flex-1 h-9 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
              mode === "play"
                ? "bg-[#249A47] text-white"
                : "text-[#249A47] hover:bg-[#E5F6E8]"
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            Play &amp; Cook
          </button>
        </div>
      </div>

      {/* Scrollable Steps Body */}
      <main className="flex-1 overflow-y-auto px-5 pt-2 pb-4 space-y-3.5">
        {confirmedDone && (
          <div className="rounded-3xl bg-[#E5F6E8] p-3.5 flex items-center justify-between gap-2 animate-pop">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#249A47] text-white flex items-center justify-center shrink-0">
                <Check className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1B2B22] truncate">
                  Fridge updated!
                </p>
                <p className="text-xs text-[#249A47]">
                  Enjoy your {activeRecipe.title}.
                </p>
              </div>
            </div>
            <Link
              href="/shelves"
              className="shrink-0 h-9 px-3.5 rounded-full bg-[#249A47] text-white text-xs font-bold inline-flex items-center"
            >
              View Fridge
            </Link>
          </div>
        )}

        {/* Compact Illustrated Dish + Progress Strip */}
        <section className="rounded-3xl bg-white/90 p-3.5 flex items-center gap-3">
          <div className="w-20 h-16 rounded-2xl bg-[#FFF4CF]/70 flex items-center justify-center shrink-0">
            <FinishedDishIllustration
              dishType={activeRecipe.dishType}
              className="w-16 h-12"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            <p className="text-xs text-[#5C6B62] leading-snug">
              {activeRecipe.tagline}
            </p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 rounded-full bg-[#EFE7D8] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#249A47] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold text-[#5C6B62] shrink-0">
                {completedSteps.length}/{activeRecipe.steps.length} done
              </span>
            </div>
          </div>
        </section>

        {/* Individual Visual Step Cards */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1B2B22]">Cooking Steps</h2>
            <span className="text-xs text-[#5C6B62]">Tap a step as you go</span>
          </div>

          {activeRecipe.steps.map((step, i) => {
            const done = completedSteps.includes(i);
            return (
              <div
                key={i}
                onClick={() => toggleStepDone(i)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleStepDone(i);
                  }
                }}
                className={`w-full text-left rounded-3xl p-3.5 flex items-start gap-3 cursor-pointer transition-all ${
                  done ? "bg-[#E5F6E8]/70 opacity-85" : "bg-white"
                }`}
              >
                <CookingStepBadge
                  icon={step.icon}
                  stepNumber={i + 1}
                  done={done}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`text-sm font-bold leading-snug ${
                        done
                          ? "line-through text-[#5C6B62]"
                          : "text-[#1B2B22]"
                      }`}
                    >
                      {step.title}
                    </h3>
                    {done && (
                      <Check className="w-4 h-4 text-[#249A47] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[#5C6B62] leading-relaxed mt-1">
                    {step.detail}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {i === 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setChopMiniGameOpen(true);
                        }}
                        className="h-7 px-3 rounded-full bg-[#249A47] hover:bg-[#1D823B] text-[11px] font-bold text-white inline-flex items-center gap-1 transition-colors"
                      >
                        <Gamepad2 className="w-3 h-3" />
                        Play Tutorial
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTutorialStepIdx(i);
                      }}
                      className="h-7 px-2.5 rounded-full bg-[#FFF4CF] hover:bg-[#FCE8A6] text-[11px] font-bold text-[#9A6E0C] inline-flex items-center gap-1 transition-colors"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      Watch Tutorial
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Soft Cookbook Kitchen Tip */}
        <div className="rounded-3xl bg-[#FFF4CF] p-3.5 flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-white/80 text-[#9A6E0C] flex items-center justify-center shrink-0">
            <ChefHat className="w-4 h-4" />
          </div>
          <p className="text-xs text-[#5D491B] leading-relaxed">
            <span className="font-bold">Cook&apos;s Note:</span>{" "}
            {activeRecipe.chefTip}
          </p>
        </div>
      </main>

      {/* Bottom Action Bar anchored cleanly above BottomNav */}
      <footer className="shrink-0 bg-[#FBF8F1] px-5 py-3 flex items-center gap-2 z-20">
        <Link
          href="/recipes"
          className="h-11 px-4 rounded-full bg-white text-xs font-bold text-[#1B2B22] flex items-center justify-center"
        >
          Back
        </Link>
        <button
          type="button"
          onClick={openInventoryReview}
          className="font-display flex-1 h-11 rounded-full bg-[#249A47] hover:bg-[#1D823B] active:scale-[0.99] text-white text-sm font-bold flex items-center justify-center gap-2 transition-all"
        >
          <Check className="w-4 h-4" />
          <span>Done Cooking! Update Fridge</span>
        </button>
      </footer>

      {/* Watch Tutorial Animated Modal */}
      {tutorialStepIdx !== null && activeRecipe.steps[tutorialStepIdx] && (
        <CookingTutorialModal
          step={activeRecipe.steps[tutorialStepIdx]}
          stepNumber={tutorialStepIdx + 1}
          dishType={activeRecipe.dishType}
          leadKind={leadIngredient?.kind ?? "tomato"}
          leadName={leadIngredient?.name ?? "Veggies"}
          onClose={() => setTutorialStepIdx(null)}
        />
      )}

      {/* Step 1 Interactive Chop the Veggies Mini-Game */}
      {chopMiniGameOpen && (
        <ChopVeggiesGame
          onClose={() => setChopMiniGameOpen(false)}
          onCompleteStep={() =>
            setCompletedSteps((prev) => (prev.includes(0) ? prev : [...prev, 0]))
          }
        />
      )}

      {/* Full-Screen Play & Cook Interactive Mini-Game */}
      {mode === "play" && (
        <CookingGameStage
          recipe={activeRecipe}
          onSkipToGuide={() => setMode("guide")}
          onRequestInventoryUpdate={() => {
            setMode("guide");
            openInventoryReview();
          }}
        />
      )}

      {/* Review & Confirm Used Quantities Modal */}
      {reviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1B2B22]/40 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cook-review-title"
        >
          <div className="w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl bg-[#FBF8F1] p-5 space-y-3 animate-pop">
            <div className="flex items-center justify-between">
              <div>
                <h2
                  id="cook-review-title"
                  className="text-base font-bold text-[#1B2B22]"
                >
                  Confirm Ingredients Used
                </h2>
                <p className="text-xs text-[#5C6B62]">
                  Review amounts before updating your fridge
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#5C6B62]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {fridgeIngredients.length === 0 ? (
              <p className="text-xs text-[#5C6B62] py-3">
                No tracked fridge items to deduct for this recipe.
              </p>
            ) : (
              <div className="max-h-64 overflow-y-auto space-y-2 pr-0.5">
                {fridgeIngredients.map((ing) => {
                  const id = ing.id!;
                  const maxQty = ing.availableQty ?? 1;
                  const useQty = confirmQuantities[id] ?? 1;
                  const remaining = Math.max(0, maxQty - useQty);

                  return (
                    <div
                      key={id}
                      className={`rounded-2xl p-2.5 flex items-center gap-2.5 ${
                        ing.isExpiring ? "bg-[#FCE7E3]" : "bg-white"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#FBF8F1] flex items-center justify-center shrink-0">
                        {ing.kind !== "custom" ? (
                          <FoodCharacter
                            kind={ing.kind}
                            mood={ing.isExpiring ? "pout" : "happy"}
                            className="w-9 h-9"
                          />
                        ) : (
                          <span className="text-xs font-bold text-[#F04E3E]">
                            {ing.name.slice(0, 3)}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-[#1B2B22] truncate">
                            {ing.name}
                          </span>
                          {ing.isExpiring && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#F04E3E] text-white text-[10px] font-bold">
                              Expiring
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#5C6B62]">
                          In fridge: ×{maxQty} · Left:{" "}
                          <span className="font-bold text-[#1B2B22]">
                            {remaining === 0 ? "Finished" : `×${remaining}`}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => adjustConfirmQty(id, -1, maxQty)}
                          aria-label={`Use less ${ing.name}`}
                          className="w-7 h-7 rounded-full bg-[#F3EFE6] flex items-center justify-center text-[#1B2B22]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-[#1B2B22]">
                          {useQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustConfirmQty(id, 1, maxQty)}
                          aria-label={`Use more ${ing.name}`}
                          className="w-7 h-7 rounded-full bg-[#E5F6E8] flex items-center justify-center text-[#249A47]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReviewOpen(false)}
                className="h-11 px-4 rounded-full bg-white text-xs font-bold text-[#5C6B62]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmUpdateFridge}
                className="flex-1 h-11 rounded-full bg-[#249A47] hover:bg-[#1D823B] text-white text-sm font-bold flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                Confirm &amp; Update Fridge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
