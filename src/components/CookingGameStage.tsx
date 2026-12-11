"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Clock,
  Flame,
  RotateCcw,
  Sparkles,
  Timer,
  X,
} from "lucide-react";
import { FoodCharacterKind } from "@/types/fridge";
import { FoodCharacter } from "@/components/FoodCharacter";
import {
  FinishedDishIllustration,
  PantryIngredientIcon,
} from "@/components/RecipeIllustrations";
import {
  classifyIngredient,
  GeneratedRecipe,
} from "@/data/recipeGenerator";

type GameStageId =
  | "chopping"
  | "seasoning"
  | "mixing"
  | "cooking"
  | "plating"
  | "celebration";

const STAGE_ORDER: Array<{ id: GameStageId; label: string }> = [
  { id: "chopping", label: "Chop" },
  { id: "seasoning", label: "Season" },
  { id: "mixing", label: "Mix" },
  { id: "cooking", label: "Cook" },
  { id: "plating", label: "Plate" },
  { id: "celebration", label: "Done" },
];

interface CookingGameStageProps {
  recipe: GeneratedRecipe;
  onSkipToGuide: () => void;
  onRequestInventoryUpdate: () => void;
}

interface DraggableSeasonItem {
  id: string;
  label: string;
  kind: FoodCharacterKind | "custom";
  isPantry: boolean;
}

interface PlatePiece {
  id: string;
  label: string;
  kind: FoodCharacterKind | "custom";
  placed: boolean;
  x: number; // percentage 12..88
  y: number; // percentage 18..82
}

const CONFETTI_PIECES = [
  { left: "10%", delay: "0s", color: "#4CD462", w: 10, h: 6 },
  { left: "22%", delay: "0.4s", color: "#F04E3E", w: 8, h: 8 },
  { left: "36%", delay: "0.15s", color: "#F8CF46", w: 12, h: 6 },
  { left: "52%", delay: "0.65s", color: "#4CD462", w: 9, h: 9 },
  { left: "68%", delay: "0.25s", color: "#F58220", w: 11, h: 6 },
  { left: "82%", delay: "0.5s", color: "#F04E3E", w: 8, h: 8 },
  { left: "90%", delay: "0.8s", color: "#F8CF46", w: 10, h: 6 },
];

export function CookingGameStage({
  recipe,
  onSkipToGuide,
  onRequestInventoryUpdate,
}: CookingGameStageProps) {
  const [stage, setStage] = useState<GameStageId>("chopping");

  // 1. Chopping state — uses actual sliceable recipe ingredients (never milk/eggs)
  const chopTargets = useMemo(() => {
    const sliceable = recipe.ingredients.filter((ing) => {
      const form = classifyIngredient(ing.name).form;
      return ["firm_veg", "soft_veg", "fruit", "leafy", "bread", "protein"].includes(form);
    });
    const picks = sliceable.slice(0, 3);
    if (picks.length > 0) {
      return picks.map((p, i) => ({
        id: `chop-${i}`,
        name: p.name,
        kind: p.kind,
      }));
    }
    return [
      { id: "chop-0", name: "Tomato", kind: "tomato" as const },
      { id: "chop-1", name: "Greens", kind: "greens" as const },
    ];
  }, [recipe]);

  const [cutsMap, setCutsMap] = useState<Record<string, number>>({});
  const [slashFlashId, setSlashFlashId] = useState<string | null>(null);
  const swipeActiveRef = useRef(false);
  const lastChopTimeRef = useRef<Record<string, number>>({});

  // 2. Seasoning state — actual recipe ingredients + oil + salt + herbs
  const seasonItems: DraggableSeasonItem[] = useMemo(() => {
    const fridgeOnes = recipe.ingredients
      .filter((i) => i.fromFridge)
      .slice(0, 2)
      .map((i, idx) => ({
        id: `sea-f-${idx}`,
        label: i.name,
        kind: i.kind,
        isPantry: false,
      }));
    const defaults: DraggableSeasonItem[] = [
      { id: "sea-oil", label: "Olive Oil", kind: "custom", isPantry: true },
      { id: "sea-salt", label: "Sea Salt", kind: "custom", isPantry: true },
      { id: "sea-herbs", label: "Fresh Herbs", kind: "greens", isPantry: true },
    ];
    const combined = [...fridgeOnes, ...defaults];
    return combined.slice(0, 4);
  }, [recipe]);

  const [droppedSeasonIds, setDroppedSeasonIds] = useState<string[]>([]);
  const [dragSeasonId, setDragSeasonId] = useState<string | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const seasonZoneRef = useRef<HTMLDivElement>(null);
  const seasonBowlRef = useRef<HTMLDivElement>(null);

  // 3. Mixing state — circular pointer motion around bowl center
  const [mixProgress, setMixProgress] = useState(0);
  const [spoonAngle, setSpoonAngle] = useState(0);
  const mixZoneRef = useRef<HTMLDivElement>(null);
  const mixingActiveRef = useRef(false);
  const lastAngleRef = useRef<number | null>(null);

  // 4. Cooking state — Pan vs Oven depending on recipe dishType
  const usesOven = recipe.dishType === "toast";
  const targetTemp: "Low" | "Medium" | "High" =
    recipe.dishType === "bowl" ? "High" : "Medium";
  const [foodInVessel, setFoodInVessel] = useState(false);
  const [draggingBatch, setDraggingBatch] = useState(false);
  const cookZoneRef = useRef<HTMLDivElement>(null);
  const vesselRef = useRef<HTMLDivElement>(null);
  const [heatLevel, setHeatLevel] = useState<"Low" | "Medium" | "High">("Low");
  const [simSecondsLeft, setSimSecondsLeft] = useState(4);
  const [timerRunning, setTimerRunning] = useState(false);
  const [cookingDone, setCookingDone] = useState(false);
  const [stirCount, setStirCount] = useState(0);

  // 5. Plating state — free drag arrangement onto plate
  const initialPlatePieces: PlatePiece[] = useMemo(() => {
    const mainChars = recipe.ingredients
      .filter((i) => i.kind !== "custom")
      .slice(0, 3)
      .map((i, idx) => ({
        id: `pl-${idx}`,
        label: i.name,
        kind: i.kind,
        placed: false,
        x: 50,
        y: 50,
      }));
    const extra: PlatePiece = {
      id: "pl-garnish",
      label: "Herb Garnish",
      kind: "greens",
      placed: false,
      x: 50,
      y: 50,
    };
    return mainChars.length >= 2
      ? [...mainChars, extra]
      : [
          { id: "pl-a", label: "Main Bite", kind: "tomato", placed: false, x: 50, y: 50 },
          { id: "pl-b", label: "Crisp Veggie", kind: "carrot", placed: false, x: 50, y: 50 },
          extra,
        ];
  }, [recipe]);

  const [platePieces, setPlatePieces] = useState<PlatePiece[]>(initialPlatePieces);
  const [draggingPlateId, setDraggingPlateId] = useState<string | null>(null);
  const plateStageRef = useRef<HTMLDivElement>(null);
  const plateSurfaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPlatePieces(initialPlatePieces);
  }, [initialPlatePieces]);

  // Auto-advance Chopping once every veggie has >= 2 cuts
  const allChopped = chopTargets.every((t) => (cutsMap[t.id] ?? 0) >= 2);
  useEffect(() => {
    if (stage === "chopping" && allChopped) {
      const id = window.setTimeout(() => setStage("seasoning"), 650);
      return () => window.clearTimeout(id);
    }
  }, [stage, allChopped]);

  // Auto-advance Seasoning once all items are in the bowl
  const allSeasoned = seasonItems.every((s) => droppedSeasonIds.includes(s.id));
  useEffect(() => {
    if (stage === "seasoning" && allSeasoned) {
      const id = window.setTimeout(() => setStage("mixing"), 650);
      return () => window.clearTimeout(id);
    }
  }, [stage, allSeasoned]);

  // Auto-advance Mixing once 100%
  useEffect(() => {
    if (stage === "mixing" && mixProgress >= 100) {
      const id = window.setTimeout(() => setStage("cooking"), 650);
      return () => window.clearTimeout(id);
    }
  }, [stage, mixProgress]);

  // Simulated 4-second cooking timer
  useEffect(() => {
    if (!timerRunning || cookingDone) return;
    const t = window.setInterval(() => {
      setSimSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setCookingDone(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [timerRunning, cookingDone]);

  const resetGame = () => {
    setStage("chopping");
    setCutsMap({});
    setDroppedSeasonIds([]);
    setMixProgress(0);
    setSpoonAngle(0);
    setFoodInVessel(false);
    setHeatLevel("Low");
    setSimSecondsLeft(4);
    setTimerRunning(false);
    setCookingDone(false);
    setStirCount(0);
    setPlatePieces(initialPlatePieces);
  };

  // --- Stage 1 Chopping Handlers ---
  const triggerCutOnTarget = (id: string) => {
    const now = Date.now();
    if (now - (lastChopTimeRef.current[id] ?? 0) < 260) return;
    lastChopTimeRef.current[id] = now;
    setCutsMap((prev) => {
      const cur = prev[id] ?? 0;
      if (cur >= 2) return prev;
      return { ...prev, [id]: cur + 1 };
    });
    setSlashFlashId(id);
    window.setTimeout(() => setSlashFlashId((cur) => (cur === id ? null : cur)), 320);
  };

  // --- Stage 2 Seasoning Drag Handlers ---
  const handleSeasonPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragSeasonId || !seasonZoneRef.current) return;
    const rect = seasonZoneRef.current.getBoundingClientRect();
    setDragPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const handleSeasonPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragSeasonId) return;
    const start = dragStartRef.current;
    const movedDist = start
      ? Math.hypot(e.clientX - start.x, e.clientY - start.y)
      : 999;

    const bowlRect = seasonBowlRef.current?.getBoundingClientRect();
    const insideBowl =
      bowlRect &&
      e.clientX >= bowlRect.left - 18 &&
      e.clientX <= bowlRect.right + 18 &&
      e.clientY >= bowlRect.top - 18 &&
      e.clientY <= bowlRect.bottom + 18;

    if (insideBowl || movedDist < 8) {
      setDroppedSeasonIds((prev) =>
        prev.includes(dragSeasonId) ? prev : [...prev, dragSeasonId]
      );
    }

    setDragSeasonId(null);
    setDragPos(null);
    dragStartRef.current = null;
  };

  // --- Stage 3 Circular Mixing Handlers ---
  const handleMixPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!mixingActiveRef.current || !mixZoneRef.current || mixProgress >= 100) return;
    const rect = mixZoneRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
    setSpoonAngle((angle * 180) / Math.PI);

    if (lastAngleRef.current !== null) {
      let delta = angle - lastAngleRef.current;
      if (delta > Math.PI) delta -= 2 * Math.PI;
      if (delta < -Math.PI) delta += 2 * Math.PI;
      const absDelta = Math.abs(delta);
      if (absDelta > 0.02 && absDelta < 1.1) {
        setMixProgress((p) => Math.min(100, p + absDelta * 12));
      }
    }
    lastAngleRef.current = angle;
  };

  // --- Stage 4 Drag to Pan/Oven ---
  const handleCookPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingBatch || !cookZoneRef.current) return;
    const rect = cookZoneRef.current.getBoundingClientRect();
    setDragPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const handleCookPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingBatch) return;
    const start = dragStartRef.current;
    const movedDist = start
      ? Math.hypot(e.clientX - start.x, e.clientY - start.y)
      : 999;
    const vRect = vesselRef.current?.getBoundingClientRect();
    const inside =
      vRect &&
      e.clientX >= vRect.left - 24 &&
      e.clientX <= vRect.right + 24 &&
      e.clientY >= vRect.top - 24 &&
      e.clientY <= vRect.bottom + 24;

    if (inside || movedDist < 8) {
      setFoodInVessel(true);
    }
    setDraggingBatch(false);
    setDragPos(null);
    dragStartRef.current = null;
  };

  // --- Stage 5 Free-Arrange Plating ---
  const handlePlatePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingPlateId || !plateStageRef.current) return;
    const rect = plateStageRef.current.getBoundingClientRect();
    setDragPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });

    const pRect = plateSurfaceRef.current?.getBoundingClientRect();
    if (
      pRect &&
      e.clientX >= pRect.left &&
      e.clientX <= pRect.right &&
      e.clientY >= pRect.top &&
      e.clientY <= pRect.bottom
    ) {
      const xPct = Math.min(86, Math.max(14, ((e.clientX - pRect.left) / pRect.width) * 100));
      const yPct = Math.min(82, Math.max(18, ((e.clientY - pRect.top) / pRect.height) * 100));
      setPlatePieces((prev) =>
        prev.map((p) =>
          p.id === draggingPlateId ? { ...p, placed: true, x: xPct, y: yPct } : p
        )
      );
    }
  };

  const handlePlatePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingPlateId) return;
    const start = dragStartRef.current;
    const movedDist = start
      ? Math.hypot(e.clientX - start.x, e.clientY - start.y)
      : 999;

    // Quick-tap places unplaced piece neatly on plate
    if (movedDist < 8) {
      setPlatePieces((prev) =>
        prev.map((p, idx) =>
          p.id === draggingPlateId && !p.placed
            ? { ...p, placed: true, x: 30 + (idx % 3) * 20, y: 42 + (idx % 2) * 18 }
            : p
        )
      );
    }
    setDraggingPlateId(null);
    setDragPos(null);
    dragStartRef.current = null;
  };

  const stageIdx = STAGE_ORDER.findIndex((s) => s.id === stage);
  const placedCount = platePieces.filter((p) => p.placed).length;

  return (
    <div className="fixed inset-0 z-40 bg-[#FBF8F1] flex flex-col max-w-[430px] mx-auto text-[#1B2B22] font-sans overflow-hidden">
      {/* Game Top HUD */}
      <header className="px-4 pt-4 pb-2 flex items-center justify-between bg-[#FFF4CF]/60">
        <button
          type="button"
          onClick={onSkipToGuide}
          aria-label="Skip game and return to written recipe"
          className="h-9 px-3 rounded-full bg-white text-xs font-bold text-[#5C6B62] inline-flex items-center gap-1"
        >
          <X className="w-3.5 h-3.5" />
          Skip Game
        </button>

        <div className="text-center min-w-0 px-2">
          <p className="text-[11px] font-bold text-[#249A47] uppercase tracking-wider">
            Play &amp; Cook
          </p>
          <h2 className="text-sm font-bold truncate">{recipe.title}</h2>
        </div>

        <button
          type="button"
          onClick={resetGame}
          aria-label="Restart cooking game"
          className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#5C6B62]"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </header>

      {/* Stage Stepper Bar */}
      <div className="px-4 py-2 flex items-center gap-1 bg-[#FFF4CF]/40">
        {STAGE_ORDER.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStage(s.id)}
            className={`flex-1 py-1 rounded-full text-[11px] font-bold transition-colors ${
              i === stageIdx
                ? "bg-[#249A47] text-white"
                : i < stageIdx
                ? "bg-[#E5F6E8] text-[#249A47]"
                : "bg-white/80 text-[#7E6857]"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Interactive Kitchen Stage */}
      <div className="flex-1 min-h-0 flex flex-col justify-between p-4">
        {stage === "chopping" && (
          <section className="flex-1 flex flex-col justify-between">
            <div className="text-center space-y-1">
              <span className="inline-block px-3 py-1 rounded-full bg-[#FCE7E3] text-[#D93C27] text-xs font-bold">
                1. Chopping
              </span>
              <h3 className="text-xl font-bold">Swipe across veggies to slice!</h3>
              <p className="text-xs text-[#5C6B62]">
                Cut each ingredient twice ({chopTargets.filter((t) => (cutsMap[t.id] ?? 0) >= 2).length}/{chopTargets.length} ready)
              </p>
            </div>

            {/* Interactive Cutting Board */}
            <div
              className="relative flex-1 my-3 rounded-[32px] bg-[#E3B382] p-3 flex flex-col justify-center touch-none select-none"
              onPointerDown={() => {
                swipeActiveRef.current = true;
              }}
              onPointerUp={() => {
                swipeActiveRef.current = false;
              }}
              onPointerCancel={() => {
                swipeActiveRef.current = false;
              }}
            >
              <div className="flex-1 rounded-[24px] bg-[#F2CFA7] px-3 py-4 flex items-center justify-around gap-2 relative overflow-hidden">
                {chopTargets.map((item) => {
                  const cuts = cutsMap[item.id] ?? 0;
                  const safeKind: FoodCharacterKind =
                    item.kind !== "custom" ? item.kind : "tomato";

                  return (
                    <div
                      key={item.id}
                      onPointerEnter={() => {
                        if (swipeActiveRef.current) triggerCutOnTarget(item.id);
                      }}
                      onPointerMove={(e) => {
                        if (e.buttons > 0 || swipeActiveRef.current) {
                          triggerCutOnTarget(item.id);
                        }
                      }}
                      onClick={() => triggerCutOnTarget(item.id)}
                      className="relative flex-1 h-44 rounded-2xl bg-[#F8DCB8]/70 flex flex-col items-center justify-center cursor-crosshair"
                    >
                      {/* Dashed Slice Line */}
                      {cuts < 2 && (
                        <div className="absolute inset-y-6 left-1/2 w-0.5 border-l-2 border-dashed border-[#F04E3E]/70 pointer-events-none" />
                      )}

                      {/* Knife Slash Flash */}
                      {slashFlashId === item.id && (
                        <svg
                          viewBox="0 0 40 90"
                          className="absolute inset-0 w-10 h-28 m-auto pointer-events-none anim-slash z-20"
                        >
                          <path
                            d="M 28 6 Q 10 45 26 84"
                            stroke="#FFFFFF"
                            strokeWidth="6"
                            fill="none"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}

                      {/* Whole vs Split Pieces */}
                      {cuts === 0 ? (
                        <FoodCharacter kind={safeKind} mood="surprised" className="w-20 h-20" />
                      ) : cuts === 1 ? (
                        <div className="flex items-center gap-2 animate-pop">
                          <FoodCharacter kind={safeKind} mood="happy" className="w-12 h-12 -rotate-12" />
                          <FoodCharacter kind={safeKind} mood="happy" className="w-12 h-12 rotate-12" />
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-1 animate-pop">
                          <FoodCharacter kind={safeKind} mood="happy" className="w-9 h-9" />
                          <FoodCharacter kind={safeKind} mood="happy" className="w-9 h-9" />
                          <FoodCharacter kind={safeKind} mood="happy" className="w-9 h-9" />
                          <FoodCharacter kind={safeKind} mood="happy" className="w-9 h-9" />
                        </div>
                      )}

                      <p className="mt-2 text-xs font-bold text-[#5D4232]">
                        {item.name}
                      </p>
                      <span
                        className={`mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          cuts >= 2
                            ? "bg-[#249A47] text-white"
                            : "bg-white/80 text-[#7E6857]"
                        }`}
                      >
                        {cuts >= 2 ? "Sliced" : `${cuts}/2 cuts`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStage("seasoning")}
              className="w-full h-12 rounded-full bg-[#249A47] text-white text-sm font-bold"
            >
              {allChopped ? "Next: Season in Bowl" : "Skip to Seasoning"}
            </button>
          </section>
        )}

        {stage === "seasoning" && (
          <section
            ref={seasonZoneRef}
            onPointerMove={handleSeasonPointerMove}
            onPointerUp={handleSeasonPointerUp}
            onPointerCancel={handleSeasonPointerUp}
            className="flex-1 flex flex-col justify-between relative touch-none select-none"
          >
            <div className="text-center space-y-1">
              <span className="inline-block px-3 py-1 rounded-full bg-[#E5F6E8] text-[#249A47] text-xs font-bold">
                2. Seasoning
              </span>
              <h3 className="text-xl font-bold">Drag ingredients into the bowl!</h3>
              <p className="text-xs text-[#5C6B62]">
                {droppedSeasonIds.length}/{seasonItems.length} added to bowl
              </p>
            </div>

            {/* Draggable Ingredient & Seasoning Tokens */}
            <div className="grid grid-cols-4 gap-2 pt-2">
              {seasonItems.map((it) => {
                const used = droppedSeasonIds.includes(it.id);
                return (
                  <div
                    key={it.id}
                    onPointerDown={(e) => {
                      if (used) return;
                      dragStartRef.current = { x: e.clientX, y: e.clientY };
                      setDragSeasonId(it.id);
                      const rect = seasonZoneRef.current?.getBoundingClientRect();
                      if (rect) {
                        setDragPos({
                          x: e.clientX - rect.left,
                          y: e.clientY - rect.top,
                        });
                      }
                    }}
                    className={`rounded-2xl p-2 flex flex-col items-center text-center transition-all ${
                      used
                        ? "bg-[#E5F6E8]/60 opacity-45"
                        : "bg-white cursor-grab active:cursor-grabbing"
                    }`}
                  >
                    <div className="w-12 h-12 flex items-center justify-center">
                      {it.kind !== "custom" ? (
                        <FoodCharacter kind={it.kind} mood="happy" className="w-11 h-11" />
                      ) : (
                        <PantryIngredientIcon name={it.label} className="w-10 h-10" />
                      )}
                    </div>
                    <span className="text-[11px] font-bold truncate w-full mt-1">
                      {it.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Drop Target Mixing Bowl */}
            <div className="flex-1 flex items-center justify-center">
              <div
                ref={seasonBowlRef}
                className={`relative w-64 h-44 flex items-center justify-center transition-transform ${
                  dragSeasonId ? "scale-105" : ""
                }`}
              >
                <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
                  <ellipse cx="120" cy="70" rx="92" ry="30" fill="#FFFDF7" />
                  <ellipse cx="120" cy="72" rx="82" ry="24" fill="#FFF0C4" />
                  <path d="M 28 70 Q 120 104 212 70 C 206 126, 174 148, 120 148 C 66 148, 34 126, 28 70 Z" fill="#4CD462" />
                  <path d="M 46 102 Q 120 124 194 102" fill="none" stroke="#FFFDF7" strokeWidth="5" strokeLinecap="round" />
                </svg>

                {/* Items already dropped inside bowl */}
                <div className="absolute top-6 inset-x-10 flex items-center justify-center gap-1 pointer-events-none">
                  {seasonItems
                    .filter((s) => droppedSeasonIds.includes(s.id))
                    .map((s) =>
                      s.kind !== "custom" ? (
                        <FoodCharacter
                          key={s.id}
                          kind={s.kind}
                          mood="happy"
                          className="w-11 h-11 animate-pop"
                        />
                      ) : (
                        <div key={s.id} className="animate-pop">
                          <PantryIngredientIcon name={s.label} className="w-9 h-9" />
                        </div>
                      )
                    )}
                </div>
              </div>
            </div>

            {/* Floating Drag Ghost */}
            {dragSeasonId && dragPos && (
              <div
                className="absolute pointer-events-none z-30 -translate-x-1/2 -translate-y-1/2 scale-110"
                style={{ left: dragPos.x, top: dragPos.y }}
              >
                {(() => {
                  const found = seasonItems.find((s) => s.id === dragSeasonId);
                  if (!found) return null;
                  return found.kind !== "custom" ? (
                    <FoodCharacter kind={found.kind} mood="surprised" className="w-14 h-14" />
                  ) : (
                    <PantryIngredientIcon name={found.label} className="w-12 h-12" />
                  );
                })()}
              </div>
            )}

            <button
              type="button"
              onClick={() => setStage("mixing")}
              className="w-full h-12 rounded-full bg-[#249A47] text-white text-sm font-bold"
            >
              {allSeasoned ? "Next: Stir & Mix" : "Skip to Mixing"}
            </button>
          </section>
        )}

        {stage === "mixing" && (
          <section className="flex-1 flex flex-col justify-between">
            <div className="text-center space-y-1">
              <span className="inline-block px-3 py-1 rounded-full bg-[#FFF4CF] text-[#9A6E0C] text-xs font-bold">
                3. Mixing
              </span>
              <h3 className="text-xl font-bold">Stir in circles inside the bowl!</h3>
              <p className="text-xs text-[#5C6B62]">
                Move your finger or mouse around the bowl ({Math.round(mixProgress)}%)
              </p>
            </div>

            {/* Top-Down Circular Mixing Bowl */}
            <div className="flex-1 flex flex-col items-center justify-center gap-4">
              <div
                ref={mixZoneRef}
                onPointerDown={() => {
                  mixingActiveRef.current = true;
                }}
                onPointerMove={handleMixPointerMove}
                onPointerUp={() => {
                  mixingActiveRef.current = false;
                  lastAngleRef.current = null;
                }}
                onPointerLeave={() => {
                  mixingActiveRef.current = false;
                  lastAngleRef.current = null;
                }}
                className="relative w-64 h-64 rounded-full flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing"
              >
                <svg viewBox="0 0 220 220" className="w-full h-full" aria-hidden="true">
                  {/* Circular Bowl Rim */}
                  <circle cx="110" cy="110" r="102" fill="#4CD462" />
                  <circle cx="110" cy="110" r="90" fill="#FFFDF7" />
                  <circle cx="110" cy="110" r="82" fill="#FFF0C4" />
                  {/* Circular Stir Guide Arrow */}
                  <circle
                    cx="110"
                    cy="110"
                    r="56"
                    fill="none"
                    stroke="#E5CFA2"
                    strokeWidth="3"
                    strokeDasharray="10 8"
                  />
                </svg>

                {/* Spinning Ingredients */}
                <div
                  className="absolute inset-12 rounded-full flex flex-wrap items-center justify-center gap-1 pointer-events-none transition-transform duration-75"
                  style={{ transform: `rotate(${spoonAngle * 0.45}deg)` }}
                >
                  {seasonItems.slice(0, 3).map((s) =>
                    s.kind !== "custom" ? (
                      <FoodCharacter key={s.id} kind={s.kind} mood="happy" className="w-12 h-12" />
                    ) : null
                  )}
                </div>

                {/* Orbiting Wooden Spoon */}
                <div
                  className="absolute inset-0 pointer-events-none flex items-center justify-center"
                  style={{ transform: `rotate(${spoonAngle}deg)` }}
                >
                  <div className="translate-x-10 flex items-center">
                    <div className="w-6 h-8 rounded-full bg-[#D49E6A]" />
                    <div className="w-16 h-3 rounded-full bg-[#B9824E] -ml-1" />
                  </div>
                </div>
              </div>

              {/* Mix Progress Bar */}
              <div className="w-full max-w-[260px] space-y-1">
                <div className="h-3 w-full rounded-full bg-[#EFE7D8] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#249A47] transition-all duration-100"
                    style={{ width: `${Math.min(100, mixProgress)}%` }}
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStage("cooking")}
              className="w-full h-12 rounded-full bg-[#249A47] text-white text-sm font-bold"
            >
              {mixProgress >= 100 ? "Next: Start Cooking" : "Skip to Cooking"}
            </button>
          </section>
        )}

        {stage === "cooking" && (
          <section
            ref={cookZoneRef}
            onPointerMove={handleCookPointerMove}
            onPointerUp={handleCookPointerUp}
            onPointerCancel={handleCookPointerUp}
            className="flex-1 flex flex-col justify-between relative touch-none select-none"
          >
            <div className="text-center space-y-1">
              <span className="inline-block px-3 py-1 rounded-full bg-[#FCE7E3] text-[#D93C27] text-xs font-bold">
                4. Cooking ({usesOven ? "Oven" : "Pan"})
              </span>
              <h3 className="text-lg font-bold">
                {!foodInVessel
                  ? `Drag food into the ${usesOven ? "oven" : "pan"}!`
                  : cookingDone
                  ? "Nicely cooked!"
                  : `Set ${targetTemp} heat & start timer`}
              </h3>
              <p className="text-xs text-[#5C6B62] inline-flex items-center justify-center gap-1">
                <Clock className="w-3 h-3" />
                Simulated timer (4s) — real recipe takes {recipe.cookTime}
              </p>
            </div>

            {/* Draggable Prepared Bowl (before putting in pan/oven) */}
            {!foodInVessel && (
              <div className="flex justify-center">
                <div
                  onPointerDown={(e) => {
                    dragStartRef.current = { x: e.clientX, y: e.clientY };
                    setDraggingBatch(true);
                    const rect = cookZoneRef.current?.getBoundingClientRect();
                    if (rect) {
                      setDragPos({
                        x: e.clientX - rect.left,
                        y: e.clientY - rect.top,
                      });
                    }
                  }}
                  className="px-4 py-2 rounded-3xl bg-white flex items-center gap-2 cursor-grab active:cursor-grabbing"
                >
                  <FoodCharacter
                    kind={
                      chopTargets[0]?.kind !== "custom"
                        ? chopTargets[0].kind
                        : "tomato"
                    }
                    mood="happy"
                    className="w-12 h-12"
                  />
                  <span className="text-xs font-bold">
                    Drag Prepped Mix
                  </span>
                </div>
              </div>
            )}

            {/* Pan or Oven Vessel */}
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
              <div
                ref={vesselRef}
                onClick={() => {
                  if (foodInVessel && timerRunning) setStirCount((c) => c + 1);
                }}
                className="relative w-72 h-44 flex items-center justify-center"
              >
                {usesOven ? (
                  <svg viewBox="0 0 260 170" className="w-full h-full" aria-hidden="true">
                    {/* Retro Countertop Oven */}
                    <rect x="26" y="16" width="208" height="138" rx="22" fill="#E8DFD1" />
                    <rect x="42" y="34" width="176" height="92" rx="14" fill="#4B3529" />
                    <rect
                      x="50"
                      y="42"
                      width="160"
                      height="76"
                      rx="10"
                      fill={
                        heatLevel === "High"
                          ? "#F04E3E"
                          : heatLevel === "Medium"
                          ? "#F58220"
                          : "#F8CF46"
                      }
                      fillOpacity={timerRunning ? "0.45" : "0.22"}
                    />
                    <rect x="74" y="96" width="112" height="10" rx="4" fill="#E8AC5E" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 260 170" className="w-full h-full" aria-hidden="true">
                    {/* Burner & Animated Flames */}
                    <rect x="58" y="138" width="144" height="12" rx="6" fill="#5D4232" />
                    <g
                      className={timerRunning ? "anim-sizzle-bob" : ""}
                      opacity={heatLevel === "Low" ? 0.5 : heatLevel === "Medium" ? 0.85 : 1}
                    >
                      <path d="M 94 138 Q 100 116 108 138 Z" fill="#F58220" />
                      <path d="M 122 138 Q 130 110 138 138 Z" fill="#F04E3E" />
                      <path d="M 152 138 Q 158 116 166 138 Z" fill="#F58220" />
                    </g>
                    {/* Pan or Pot */}
                    <path d="M 188 102 L 244 84" stroke="#4B3529" strokeWidth="12" strokeLinecap="round" />
                    <ellipse cx="126" cy="108" rx="72" ry="22" fill="#5D4232" />
                    <ellipse cx="126" cy="102" rx="72" ry="20" fill="#745746" />
                    <ellipse cx="126" cy="102" rx="62" ry="15" fill="#FFE699" />
                  </svg>
                )}

                {/* Food Inside Pan/Oven */}
                {foodInVessel && (
                  <div
                    key={stirCount}
                    className={`absolute top-12 flex items-center gap-1 pointer-events-none ${
                      timerRunning ? "anim-sizzle-bob" : "animate-pop"
                    }`}
                  >
                    {chopTargets.slice(0, 2).map((t) => (
                      <FoodCharacter
                        key={t.id}
                        kind={t.kind !== "custom" ? t.kind : "tomato"}
                        mood="happy"
                        className="w-14 h-14"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Temperature Adjuster + Simulated Timer Controls */}
              <div className="w-full max-w-[300px] space-y-2">
                <div className="flex items-center justify-between gap-1.5 bg-white rounded-full p-1">
                  {(["Low", "Medium", "High"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setHeatLevel(lvl)}
                      className={`flex-1 h-8 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors ${
                        heatLevel === lvl
                          ? lvl === "High"
                            ? "bg-[#F04E3E] text-white"
                            : lvl === "Medium"
                            ? "bg-[#F58220] text-white"
                            : "bg-[#F8CF46] text-[#1B2B22]"
                          : "text-[#5C6B62]"
                      }`}
                    >
                      <Flame className="w-3 h-3" />
                      {lvl}
                    </button>
                  ))}
                </div>

                {foodInVessel && !cookingDone && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!timerRunning) setTimerRunning(true);
                      else setStirCount((c) => c + 1);
                    }}
                    className="w-full h-10 rounded-full bg-[#FFF4CF] text-[#9A6E0C] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <Timer className="w-4 h-4" />
                    {timerRunning
                      ? `Cooking... ${simSecondsLeft}s left (Tap to ${usesOven ? "Check" : "Stir"}!)`
                      : `Start Simulated Timer (${simSecondsLeft}s)`}
                  </button>
                )}
              </div>
            </div>

            {draggingBatch && dragPos && (
              <div
                className="absolute pointer-events-none z-30 -translate-x-1/2 -translate-y-1/2 scale-110"
                style={{ left: dragPos.x, top: dragPos.y }}
              >
                <FoodCharacter
                  kind={chopTargets[0]?.kind !== "custom" ? chopTargets[0].kind : "tomato"}
                  mood="surprised"
                  className="w-14 h-14"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => setStage("plating")}
              className="w-full h-12 rounded-full bg-[#249A47] text-white text-sm font-bold"
            >
              {cookingDone ? "Next: Plate Your Dish" : "Skip to Plating"}
            </button>
          </section>
        )}

        {stage === "plating" && (
          <section
            ref={plateStageRef}
            onPointerMove={handlePlatePointerMove}
            onPointerUp={handlePlatePointerUp}
            onPointerCancel={handlePlatePointerUp}
            className="flex-1 flex flex-col justify-between relative touch-none select-none"
          >
            <div className="text-center space-y-1">
              <span className="inline-block px-3 py-1 rounded-full bg-[#E5F6E8] text-[#249A47] text-xs font-bold">
                5. Plating
              </span>
              <h3 className="text-xl font-bold">Arrange food freely on the plate!</h3>
              <p className="text-xs text-[#5C6B62]">
                Drag items onto the plate &amp; move them around ({placedCount}/{platePieces.length} placed)
              </p>
            </div>

            {/* Large Ceramic Serving Plate */}
            <div className="flex-1 flex items-center justify-center">
              <div
                ref={plateSurfaceRef}
                className="relative w-72 h-52 flex items-center justify-center"
              >
                <svg viewBox="0 0 260 190" className="w-full h-full" aria-hidden="true">
                  <ellipse cx="130" cy="96" rx="122" ry="82" fill="#FFFDF7" />
                  <ellipse cx="130" cy="96" rx="94" ry="60" fill="#FFF4CF" fillOpacity="0.6" />
                </svg>

                {/* Freely Arranged Placed Pieces */}
                {platePieces
                  .filter((p) => p.placed)
                  .map((p) => (
                    <div
                      key={p.id}
                      onPointerDown={(e) => {
                        dragStartRef.current = { x: e.clientX, y: e.clientY };
                        setDraggingPlateId(p.id);
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing animate-pop"
                      style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    >
                      <FoodCharacter
                        kind={p.kind !== "custom" ? p.kind : "tomato"}
                        mood="happy"
                        className="w-14 h-14"
                      />
                    </div>
                  ))}
              </div>
            </div>

            {/* Unplaced Dish Elements Tray */}
            <div className="flex items-center justify-center gap-2 pb-2 min-h-[68px]">
              {platePieces
                .filter((p) => !p.placed)
                .map((p) => (
                  <div
                    key={p.id}
                    onPointerDown={(e) => {
                      dragStartRef.current = { x: e.clientX, y: e.clientY };
                      setDraggingPlateId(p.id);
                      const rect = plateStageRef.current?.getBoundingClientRect();
                      if (rect) {
                        setDragPos({
                          x: e.clientX - rect.left,
                          y: e.clientY - rect.top,
                        });
                      }
                    }}
                    className="rounded-2xl bg-white px-3 py-1.5 flex flex-col items-center cursor-grab active:cursor-grabbing"
                  >
                    <FoodCharacter
                      kind={p.kind !== "custom" ? p.kind : "tomato"}
                      mood="happy"
                      className="w-11 h-11"
                    />
                    <span className="text-[10px] font-bold text-[#5C6B62]">
                      {p.label}
                    </span>
                  </div>
                ))}
            </div>

            {draggingPlateId && dragPos && (
              <div
                className="absolute pointer-events-none z-30 -translate-x-1/2 -translate-y-1/2 scale-110"
                style={{ left: dragPos.x, top: dragPos.y }}
              >
                {(() => {
                  const found = platePieces.find((p) => p.id === draggingPlateId);
                  if (!found || found.placed) return null;
                  return (
                    <FoodCharacter
                      kind={found.kind !== "custom" ? found.kind : "tomato"}
                      mood="happy"
                      className="w-14 h-14"
                    />
                  );
                })()}
              </div>
            )}

            <button
              type="button"
              onClick={() => setStage("celebration")}
              className="w-full h-12 rounded-full bg-[#249A47] text-white text-sm font-bold flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              {placedCount >= 2 ? "Serve Dish!" : "Finish & Celebrate"}
            </button>
          </section>
        )}

        {stage === "celebration" && (
          <section className="flex-1 flex flex-col items-center justify-center text-center relative overflow-hidden">
            {/* Animated Flat Confetti Ribbons */}
            <div className="absolute inset-x-0 top-0 h-44 pointer-events-none overflow-hidden">
              {CONFETTI_PIECES.map((c, idx) => (
                <div
                  key={idx}
                  className="absolute top-0 rounded-sm anim-confetti"
                  style={{
                    left: c.left,
                    width: c.w,
                    height: c.h,
                    backgroundColor: c.color,
                    animationDelay: c.delay,
                  }}
                />
              ))}
            </div>

            <div className="relative w-full rounded-[32px] bg-[#E5F6E8] py-7 px-5 flex flex-col items-center animate-pop">
              {/* Flat Vector Twinkling Stars */}
              <svg
                viewBox="0 0 24 24"
                className="w-7 h-7 absolute top-5 left-6 anim-star-pop"
                aria-hidden="true"
              >
                <path
                  d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"
                  fill="#F8CF46"
                />
              </svg>
              <svg
                viewBox="0 0 24 24"
                className="w-6 h-6 absolute top-6 right-7 anim-star-pop"
                style={{ animationDelay: "0.35s" }}
                aria-hidden="true"
              >
                <path
                  d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"
                  fill="#F58220"
                />
              </svg>

              <FinishedDishIllustration dishType={recipe.dishType} className="w-40 h-28" />

              <div className="flex items-end justify-center gap-2 -mt-2">
                {chopTargets.slice(0, 3).map((t, i) => (
                  <div key={t.id} className={i === 1 ? "-translate-y-1.5" : ""}>
                    <FoodCharacter
                      kind={t.kind !== "custom" ? t.kind : "tomato"}
                      mood="happy"
                      className="w-16 h-16 animate-bounce"
                    />
                  </div>
                ))}
              </div>

              <h3 className="mt-2 text-2xl font-bold text-[#1B2B22]">
                Great job, Chef!
              </h3>
              <p className="mt-1 text-xs text-[#249A47] font-semibold">
                You mastered {recipe.title}!
              </p>
            </div>

            {/* Distinct Real-Cooking Inventory Confirmation Notice */}
            <p className="mt-3 text-[11px] text-[#5C6B62] px-2">
              Simulated mini-game complete. Your fridge inventory only updates if
              you confirm actual cooking usage below.
            </p>

            <div className="w-full mt-3 space-y-2">
              <button
                type="button"
                onClick={onRequestInventoryUpdate}
                className="w-full h-12 rounded-full bg-[#249A47] hover:bg-[#1D823B] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                I Actually Cooked This · Update Fridge
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetGame}
                  className="flex-1 h-10 rounded-full bg-white text-xs font-bold text-[#5C6B62]"
                >
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={onSkipToGuide}
                  className="flex-1 h-10 rounded-full bg-[#FFF4CF] text-xs font-bold text-[#9A6E0C]"
                >
                  Back to Recipe Guide
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
