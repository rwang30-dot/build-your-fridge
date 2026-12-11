"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward, X } from "lucide-react";
import { FoodCharacterKind } from "@/types/fridge";
import { FoodCharacter } from "@/components/FoodCharacter";
import { CookingStepIcon, DishVisualStyle, RecipeStep } from "@/data/recipeGenerator";

interface CookingTutorialModalProps {
  step: RecipeStep;
  stepNumber: number;
  dishType: DishVisualStyle;
  leadKind: FoodCharacterKind | "custom";
  leadName: string;
  onClose: () => void;
}

function TutorialStageArtwork({
  icon,
  dishType,
  leadKind,
  paused,
  replayKey,
}: {
  icon: CookingStepIcon;
  dishType: DishVisualStyle;
  leadKind: FoodCharacterKind | "custom";
  paused: boolean;
  replayKey: number;
}) {
  const playState: React.CSSProperties = {
    animationPlayState: paused ? "paused" : "running",
  };
  const safeKind: FoodCharacterKind =
    leadKind !== "custom" ? leadKind : "tomato";

  if (icon === "prep") {
    return (
      <div
        key={`prep-${replayKey}`}
        className="relative w-full h-52 rounded-3xl bg-[#FFF4CF] flex items-center justify-center overflow-hidden"
      >
        {/* Wooden Cutting Board */}
        <svg viewBox="0 0 280 180" className="w-full h-full" aria-hidden="true">
          <rect x="34" y="92" width="212" height="58" rx="16" fill="#E3B382" />
          <rect x="44" y="100" width="192" height="42" rx="11" fill="#F0CAA0" />
          <circle cx="58" cy="121" r="6" fill="#FFF4CF" />
          {/* Cut Guideline */}
          <line
            x1="145"
            y1="82"
            x2="145"
            y2="142"
            stroke="#F04E3E"
            strokeWidth="2.5"
            strokeDasharray="5 5"
          />
          {/* Animated Knife */}
          <g className="anim-knife-chop" style={{ ...playState, transformOrigin: "190px 55px" }}>
            <rect x="172" y="48" width="46" height="12" rx="6" fill="#5D4232" />
            <path d="M 112 48 L 174 48 L 174 74 Q 134 74 112 58 Z" fill="#E6EEF2" />
            <path d="M 116 58 L 172 68" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </svg>

        {/* Food Character on Board */}
        <div
          className="absolute bottom-9 left-1/2 -translate-x-1/2 flex items-center gap-1 anim-sizzle-bob"
          style={playState}
        >
          <FoodCharacter kind={safeKind} mood="happy" className="w-16 h-16" />
        </div>
      </div>
    );
  }

  if (icon === "pour") {
    return (
      <div
        key={`pour-${replayKey}`}
        className="relative w-full h-52 rounded-3xl bg-[#E7F4FC] flex items-center justify-center overflow-hidden"
      >
        <svg viewBox="0 0 280 180" className="w-full h-full" aria-hidden="true">
          {/* Mixing Bowl */}
          <ellipse cx="140" cy="112" rx="68" ry="18" fill="#FFFDF7" />
          <ellipse cx="140" cy="114" rx="58" ry="13" fill="#FFF0C4" />
          <path d="M 72 112 Q 140 132 208 112 C 204 146, 178 160, 140 160 C 102 160, 76 146, 72 112 Z" fill="#4CD462" />
          {/* Animated Pouring Bottle */}
          <g className="anim-pour-tilt" style={{ ...playState, transformOrigin: "200px 48px" }}>
            <rect x="192" y="18" width="14" height="10" rx="3" fill="#C49A6C" />
            <path d="M 186 28 L 212 28 L 220 48 L 220 82 Q 199 88 178 82 L 178 48 Z" fill="#FFFDF7" />
            <rect x="182" y="50" width="34" height="28" rx="6" fill="#B5D84A" />
          </g>
          {/* Golden Stream */}
          <path d="M 172 62 Q 152 84 148 112" stroke="#F8CF46" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="8 6" />
          {/* Orbiting Whisk */}
          <g className="anim-stir-orbit" style={{ ...playState, transformOrigin: "140px 104px" }}>
            <line x1="136" y1="74" x2="140" y2="112" stroke="#8C6B57" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="140" cy="114" rx="7" ry="10" fill="none" stroke="#8C6B57" strokeWidth="2.5" />
          </g>
        </svg>
      </div>
    );
  }

  if (icon === "heat" || icon === "cook") {
    const isPot = dishType === "soup";
    return (
      <div
        key={`cook-${replayKey}`}
        className="relative w-full h-52 rounded-3xl bg-[#FCE7E3] flex items-center justify-center overflow-hidden"
      >
        <svg viewBox="0 0 280 180" className="w-full h-full" aria-hidden="true">
          {/* Stovetop Burner */}
          <rect x="64" y="148" width="152" height="14" rx="7" fill="#5D4232" />
          {/* Animated Flames */}
          <g className="anim-sizzle-bob" style={playState}>
            <path d="M 102 148 Q 108 128 116 148 Z" fill="#F58220" />
            <path d="M 132 148 Q 140 122 148 148 Z" fill="#F04E3E" />
            <path d="M 164 148 Q 170 128 178 148 Z" fill="#F58220" />
          </g>
          {/* Pan or Soup Pot */}
          {isPot ? (
            <g>
              <path d="M 80 90 Q 140 106 200 90 L 194 134 Q 140 146 86 134 Z" fill="#F04E3E" />
              <ellipse cx="140" cy="90" rx="60" ry="16" fill="#FFFDF7" />
              <ellipse cx="140" cy="91" rx="52" ry="12" fill="#FFB94D" />
            </g>
          ) : (
            <g>
              <path d="M 196 112 L 248 96" stroke="#4B3529" strokeWidth="12" strokeLinecap="round" />
              <ellipse cx="136" cy="118" rx="68" ry="20" fill="#5D4232" />
              <ellipse cx="136" cy="112" rx="68" ry="19" fill="#745746" />
              <ellipse cx="136" cy="112" rx="58" ry="14" fill="#FFE699" />
            </g>
          )}
        </svg>

        {/* Bouncing Ingredient Character Cooking */}
        <div
          className="absolute top-14 left-1/2 -translate-x-1/2 anim-sizzle-bob"
          style={playState}
        >
          <FoodCharacter kind={safeKind} mood="happy" className="w-16 h-16" />
        </div>
      </div>
    );
  }

  // Finish / Plating animation
  return (
    <div
      key={`finish-${replayKey}`}
      className="relative w-full h-52 rounded-3xl bg-[#E5F6E8] flex items-center justify-center overflow-hidden"
    >
      <svg viewBox="0 0 280 180" className="w-full h-full" aria-hidden="true">
        <ellipse cx="140" cy="122" rx="86" ry="32" fill="#FFFDF7" />
        <ellipse cx="140" cy="120" rx="66" ry="22" fill="#FFF4CF" />
        {/* Twinkling Flat Vector Stars */}
        <g className="anim-star-pop" style={{ ...playState, transformOrigin: "72px 54px" }}>
          <path d="M 72 40 L 76 50 L 86 52 L 78 58 L 80 68 L 72 62 L 64 68 L 66 58 L 58 52 L 68 50 Z" fill="#F8CF46" />
        </g>
        <g className="anim-star-pop" style={{ ...playState, transformOrigin: "208px 50px" }}>
          <path d="M 208 38 L 211 46 L 220 48 L 213 53 L 215 62 L 208 57 L 201 62 L 203 53 L 196 48 L 205 46 Z" fill="#F58220" />
        </g>
      </svg>

      <div
        className="absolute top-12 left-1/2 -translate-x-1/2 anim-sizzle-bob"
        style={playState}
      >
        <FoodCharacter kind={safeKind} mood="happy" className="w-20 h-20" />
      </div>
    </div>
  );
}

export function CookingTutorialModal({
  step,
  stepNumber,
  dishType,
  leadKind,
  leadName,
  onClose,
}: CookingTutorialModalProps) {
  const [paused, setPaused] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 4));
    }, 140);
    return () => window.clearInterval(timer);
  }, [paused, replayKey]);

  const handleReplay = () => {
    setReplayKey((k) => k + 1);
    setProgress(0);
    setPaused(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B2B22]/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
    >
      <div className="w-full max-w-[430px] rounded-t-[32px] sm:rounded-[32px] bg-[#FBF8F1] p-5 space-y-4 animate-pop">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E5F6E8] text-[#249A47] text-xs font-bold">
              Step {stepNumber} Tutorial · {leadName}
            </span>
            <h2
              id="tutorial-modal-title"
              className="text-lg font-bold text-[#1B2B22] mt-1"
            >
              {step.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tutorial"
            className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#5C6B62]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Illustrated Animation Stage */}
        <TutorialStageArtwork
          icon={step.icon}
          dishType={dishType}
          leadKind={leadKind}
          paused={paused}
          replayKey={replayKey}
        />

        {/* Progress Track */}
        <div className="space-y-2">
          <div className="h-2 w-full rounded-full bg-[#EFE7D8] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#249A47] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-[#5C6B62] leading-relaxed">{step.detail}</p>
        </div>

        {/* Replay, Pause, and Skip Controls */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleReplay}
            className="h-11 px-4 rounded-full bg-white text-xs font-bold text-[#1B2B22] inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Replay
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="flex-1 h-11 rounded-full bg-[#FFF4CF] text-xs font-bold text-[#9A6E0C] inline-flex items-center justify-center gap-1.5"
          >
            {paused ? (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                Resume
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5" />
                Pause
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-4 rounded-full bg-[#249A47] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <span>Skip</span>
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
