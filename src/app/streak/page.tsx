"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Gift,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sticker,
} from "lucide-react";
import { FoodCharacterKind } from "@/types/fridge";
import { FoodCharacter } from "@/components/FoodCharacter";
import { StorybookMagnetArt } from "@/components/StorybookMagnetArt";
import {
  claimWeeklyMagnetReward,
  computeStreakSnapshot,
  EXCLUSIVE_STREAK_MAGNETS,
  ExclusiveMagnetSpec,
  formatReadableDate,
  FreshStreakState,
  getCurrentWeekDays,
  INITIAL_STREAK_STATE,
  loadFreshStreakState,
  resetDemoStreakState,
  setDailyWasteCheckIn,
} from "@/data/freshStreak";

const STORAGE_RESCUE_CELEBRATION_KEY = "build-your-fridge-rescue-celebration-v1";

interface RescueSavedSummary {
  recipeTitle: string;
  savedItems: Array<{ name: string; kind: FoodCharacterKind | "custom" }>;
}

const CELEBRATION_CONFETTI = [
  { left: "8%", delay: "0s", color: "#4CD462", w: 10, h: 6 },
  { left: "21%", delay: "0.25s", color: "#F04E3E", w: 8, h: 8 },
  { left: "35%", delay: "0.1s", color: "#F8CF46", w: 12, h: 6 },
  { left: "50%", delay: "0.4s", color: "#4CD462", w: 9, h: 9 },
  { left: "66%", delay: "0.18s", color: "#F58220", w: 10, h: 6 },
  { left: "80%", delay: "0.35s", color: "#F04E3E", w: 8, h: 8 },
  { left: "92%", delay: "0.5s", color: "#F8CF46", w: 10, h: 6 },
];

export default function FreshStreakPage() {
  const [streakState, setStreakState] = useState<FreshStreakState>(INITIAL_STREAK_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [fromCook, setFromCook] = useState(false);
  const [rescueBanner, setRescueBanner] = useState<RescueSavedSummary | null>(null);
  const [claimedPopup, setClaimedPopup] = useState<ExclusiveMagnetSpec | null>(null);

  useEffect(() => {
    setStreakState(loadFreshStreakState());
    try {
      const params = new URLSearchParams(window.location.search);
      setFromCook(params.get("from") === "cook");

      const rawRescue = window.localStorage.getItem(STORAGE_RESCUE_CELEBRATION_KEY);
      if (rawRescue) {
        const parsed: RescueSavedSummary = JSON.parse(rawRescue);
        if (parsed?.recipeTitle) {
          setRescueBanner(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  const weekSlots = useMemo(() => getCurrentWeekDays(), []);
  const snapshot = useMemo(() => computeStreakSnapshot(streakState), [streakState]);
  const progressPct = Math.round((snapshot.cycleDays / 7) * 100);

  const handleDailyCheckIn = (status: "zero_waste" | "had_waste") => {
    const updated = setDailyWasteCheckIn(streakState, snapshot.todayKey, status);
    setStreakState(updated);
  };

  const handleClaimMagnet = () => {
    const { updated, unlocked } = claimWeeklyMagnetReward(streakState);
    if (!unlocked) return;
    setStreakState(updated);
    setClaimedPopup(unlocked);
  };

  const handleResetDemo = () => {
    const next = resetDemoStreakState();
    setStreakState(next);
    setClaimedPopup(null);
  };

  return (
    <div className="tile-wall-bg flex-1 flex flex-col h-full min-h-0 text-[#1B2B22] font-sans relative overflow-hidden">
      {/* Top Bar */}
      <header className="px-5 pt-4 pb-1 flex items-center justify-between">
        <Link
          href={fromCook ? "/recipes/cook" : "/shelves"}
          aria-label="Go back"
          className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#1B2B22] hover:bg-[#F3EFE6] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <span className="h-8 px-3 rounded-full bg-white/95 text-xs font-bold text-[#249A47] inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#F8CF46]" />
          {hydrated ? `${streakState.unlockedMagnetIds.length}/6 Magnets` : "Fresh Rewards"}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleResetDemo}
            title="Reset demo streak to 6/7 days"
            aria-label="Reset demo streak"
            className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#5C6B62] hover:text-[#1B2B22]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <Link
            href="/shelves"
            className="h-9 px-3.5 rounded-full bg-white text-xs font-bold text-[#1B2B22] inline-flex items-center"
          >
            Fridge
          </Link>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-5 pt-2 pb-4 space-y-4">
        {/* Hero Heading & Enlarged Happy Celebrating Food Characters */}
        <section className="rounded-[28px] bg-[#FBF8F1]/95 p-4 text-center space-y-2 relative overflow-hidden">
          {/* Decorative Flat-Vector Stars */}
          <svg
            viewBox="0 0 28 28"
            className="w-5 h-5 absolute top-3 left-5 anim-star-pop pointer-events-none"
            aria-hidden="true"
          >
            <polygon
              points="14,2 17.6,9.6 26,10.7 19.8,16.6 21.4,25 14,20.9 6.6,25 8.2,16.6 2,10.7 10.4,9.6"
              fill="#F8CF46"
            />
          </svg>
          <svg
            viewBox="0 0 28 28"
            className="w-5 h-5 absolute top-3 right-5 anim-star-pop pointer-events-none"
            aria-hidden="true"
          >
            <polygon
              points="14,2 17.6,9.6 26,10.7 19.8,16.6 21.4,25 14,20.9 6.6,25 8.2,16.6 2,10.7 10.4,9.6"
              fill="#F04E3E"
            />
          </svg>

          <p className="text-[11px] font-bold uppercase tracking-wider text-[#249A47]">
            7-Day Zero-Waste Adventure
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#1B2B22]">
            Fresh Streak
          </h1>

          {/* Enlarged Happy Food Characters Celebrating Progress */}
          <div className="flex items-end justify-center gap-2 pt-1">
            <FoodCharacter kind="carrot" mood="cheeky" className="w-16 h-16 -rotate-6" />
            <FoodCharacter kind="tomato" mood="happy" className="w-20 h-20 -translate-y-1" />
            <FoodCharacter kind="broccoli" mood="happy" className="w-17 h-17 rotate-6" />
          </div>

          <p className="text-xs text-[#5C6B62] leading-snug">
            {snapshot.cycleDays >= 7
              ? "Woohoo! Seven fresh days complete — claim your exclusive magnet!"
              : "Check in once a day without food waste to earn limited-edition fridge magnets."}
          </p>
        </section>

        {/* Optional Cook / Rescue Confirmation Context */}
        {(fromCook || rescueBanner) && (
          <div className="rounded-2xl bg-[#E5F6E8] px-3.5 py-2.5 flex items-center justify-between gap-2 animate-pop">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#1B2B22]">
                {rescueBanner
                  ? `Rescued food in ${rescueBanner.recipeTitle}!`
                  : "Fridge inventory updated!"}
              </p>
              <p className="text-[11px] text-[#249A47]">
                Cooking logged — complete today&apos;s honest waste check-in below.
              </p>
            </div>
            {rescueBanner && (
              <Link
                href="/rescue"
                className="shrink-0 h-8 px-3 rounded-full bg-white text-[11px] font-bold text-[#249A47] inline-flex items-center"
              >
                Rescue Page
              </Link>
            )}
          </div>
        )}

        {/* Streak Progress Bar + Weekly Mon-Sun Calendar */}
        <section className="rounded-[28px] bg-[#FBF8F1]/95 p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#1B2B22]">This Week</h2>
              <p className="text-[11px] text-[#5C6B62]">Monday – Sunday real calendar</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#E5F6E8] text-xs font-extrabold text-[#249A47]">
              {snapshot.cycleDays} / 7 days
            </span>
          </div>

          {/* Smooth Progress Bar */}
          <div
            className="h-3.5 rounded-full bg-[#EFE7D8] overflow-hidden p-0.5"
            role="progressbar"
            aria-valuenow={snapshot.cycleDays}
            aria-valuemin={0}
            aria-valuemax={7}
            aria-label={`Current streak ${snapshot.cycleDays} out of 7 days`}
          >
            <div
              className="h-full rounded-full bg-[#249A47] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* 7-Day Monday through Sunday Stamp Grid */}
          <div className="grid grid-cols-7 gap-1.5 pt-1">
            {weekSlots.map((slot) => {
              const record = streakState.recordsByDate[slot.dateKey];
              const isZero = record?.status === "zero_waste";
              const isWaste = record?.status === "had_waste";

              return (
                <div
                  key={slot.dateKey}
                  className={`rounded-2xl py-2 px-1 flex flex-col items-center gap-1 text-center ${
                    slot.isToday
                      ? "bg-[#FFF4CF] ring-2 ring-[#249A47]"
                      : isZero
                      ? "bg-[#E5F6E8]/80"
                      : "bg-white/90"
                  }`}
                >
                  <span className="text-[10px] font-bold text-[#5C6B62]">
                    {slot.shortDay}
                  </span>

                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center ${
                      isZero
                        ? "bg-white border-2 border-[#249A47] -rotate-6"
                        : isWaste
                        ? "bg-[#FCE7E3] border border-[#F04E3E]/40"
                        : slot.isToday
                        ? "bg-white border-2 border-dashed border-[#249A47]"
                        : "bg-[#F4EFE4]"
                    }`}
                  >
                    {isZero ? (
                      <FoodCharacter
                        kind={record.stampKind}
                        mood="happy"
                        className="w-7 h-7"
                      />
                    ) : isWaste ? (
                      <span className="text-[10px] font-bold text-[#D93C27]">!</span>
                    ) : (
                      <span className="text-[11px] font-bold text-[#8E8172]">
                        {slot.dayNum}
                      </span>
                    )}
                  </div>

                  <span
                    className={`text-[9px] font-bold leading-none ${
                      isZero
                        ? "text-[#249A47]"
                        : slot.isToday
                        ? "text-[#1B2B22]"
                        : "text-[#8E8172]"
                    }`}
                  >
                    {isZero ? "Stamped" : slot.isToday ? "Today" : slot.isFuture ? "Soon" : "—"}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Honest Daily Food Waste Check-In */}
        <section className="rounded-[28px] bg-[#FBF8F1]/95 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#1B2B22]">
                Daily Waste Check-In
              </h2>
              <p className="text-xs text-[#5C6B62]">
                {formatReadableDate(snapshot.todayKey)}
                {snapshot.cookingCountToday > 0
                  ? ` · ${snapshot.cookingCountToday} cook session${
                      snapshot.cookingCountToday > 1 ? "s" : ""
                    } today (max 1 streak day/date)`
                  : ""}
              </p>
            </div>
            {snapshot.todayRecord && (
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                  snapshot.todayRecord.status === "zero_waste"
                    ? "bg-[#E5F6E8] text-[#249A47]"
                    : "bg-[#FCE7E3] text-[#D93C27]"
                }`}
              >
                {snapshot.todayRecord.status === "zero_waste"
                  ? "Stamped Today"
                  : "Logged"}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDailyCheckIn("zero_waste")}
              className={`p-3 rounded-2xl text-left transition-all border-2 ${
                snapshot.todayRecord?.status === "zero_waste"
                  ? "bg-[#E5F6E8] border-[#249A47]"
                  : "bg-white border-[#EFE7D8] hover:border-[#4CD462]"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="w-6 h-6 rounded-full bg-[#249A47] text-white flex items-center justify-center">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span className="text-[10px] font-bold text-[#249A47]">+1 stamp</span>
              </div>
              <p className="text-xs font-bold text-[#1B2B22]">Zero Food Waste</p>
              <p className="text-[11px] text-[#5C6B62] mt-0.5 leading-snug">
                No fresh edible food thrown away today
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleDailyCheckIn("had_waste")}
              className={`p-3 rounded-2xl text-left transition-all border-2 ${
                snapshot.todayRecord?.status === "had_waste"
                  ? "bg-[#FCE7E3] border-[#F04E3E]"
                  : "bg-white border-[#EFE7D8] hover:border-[#F04E3E]/60"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="w-6 h-6 rounded-full bg-[#FCE7E3] text-[#D93C27] flex items-center justify-center text-xs font-bold">
                  !
                </span>
                <span className="text-[10px] font-bold text-[#7E6857]">Honest log</span>
              </div>
              <p className="text-xs font-bold text-[#1B2B22]">Had Food Waste</p>
              <p className="text-[11px] text-[#5C6B62] mt-0.5 leading-snug">
                Resets streak count — tomorrow is a fresh start
              </p>
            </button>
          </div>

          {/* Explicit Safety Principle */}
          <div className="rounded-2xl bg-[#FFF4CF] px-3 py-2 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#9A6E0C] shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#5D491B] leading-snug">
              <strong>Safety first:</strong> Never eat expired, spoiled, or unsafe food to keep a streak. Safely discarding spoiled items is always okay!
            </p>
          </div>
        </section>

        {/* Weekly Limited-Edition Magnet Reward Card */}
        <section className="rounded-[28px] bg-[#FBF8F1]/95 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FCE7E3] text-[#D93C27] text-[11px] font-bold">
              <Gift className="w-3 h-3" />
              Weekly Limited-Edition Magnet
            </span>
            <span className="text-xs font-bold text-[#5C6B62]">
              {snapshot.cycleDays}/7 days
            </span>
          </div>

          {snapshot.nextRewardMagnet ? (
            <div className="rounded-2xl bg-white p-3 flex items-center gap-3">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: snapshot.canClaimReward
                    ? snapshot.nextRewardMagnet.accentBg
                    : "#F4EFE4",
                }}
              >
                <StorybookMagnetArt
                  kind={snapshot.nextRewardMagnet.id}
                  locked={!snapshot.canClaimReward}
                  className="w-14 h-14"
                />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-extrabold text-[#1B2B22]">
                  {snapshot.nextRewardMagnet.label}
                </h3>
                <p className="text-xs text-[#5C6B62] mt-0.5">
                  {snapshot.nextRewardMagnet.tagline}
                </p>
                <p className="text-[11px] font-semibold text-[#249A47] mt-1">
                  {snapshot.canClaimReward
                    ? "Ready to claim!"
                    : snapshot.claimedToday
                    ? "Already claimed today — check in tomorrow!"
                    : `${Math.max(1, 7 - snapshot.cycleDays)} more zero-waste day${
                        7 - snapshot.cycleDays === 1 ? "" : "s"
                      } to unlock`}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#E5F6E8] p-3 text-center">
              <p className="text-sm font-bold text-[#1B2B22]">
                All 6 Limited-Edition Magnets Unlocked!
              </p>
              <p className="text-xs text-[#249A47] mt-0.5">
                Every exclusive magnet is ready in Dress Up Fridge.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleClaimMagnet}
            disabled={!snapshot.canClaimReward}
            className={`w-full h-11 rounded-full text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              snapshot.canClaimReward
                ? "bg-[#F04E3E] hover:bg-[#D93C27] text-white animate-pop"
                : "bg-[#EFE7D8] text-[#8E8172] cursor-not-allowed"
            }`}
          >
            {snapshot.canClaimReward ? (
              <>
                <Gift className="w-4 h-4" />
                Claim My Magnet
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                Claim My Magnet ({snapshot.cycleDays}/7 days)
              </>
            )}
          </button>
        </section>

        {/* Full Collection Shelf: Locked Silhouettes vs Unlocked Color Magnets */}
        <section className="rounded-[28px] bg-[#FBF8F1]/95 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1B2B22]">
              Exclusive Magnet Shelf
            </h2>
            <span className="text-xs font-semibold text-[#5C6B62]">
              {streakState.unlockedMagnetIds.length}/{EXCLUSIVE_STREAK_MAGNETS.length} collected
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {EXCLUSIVE_STREAK_MAGNETS.map((mag) => {
              const unlocked = streakState.unlockedMagnetIds.includes(mag.id);
              return (
                <div
                  key={mag.id}
                  className={`rounded-2xl p-2 flex flex-col items-center text-center ${
                    unlocked ? "bg-white" : "bg-[#F4EFE4]/90"
                  }`}
                >
                  <StorybookMagnetArt
                    kind={mag.id}
                    locked={!unlocked}
                    className="w-13 h-13"
                  />
                  <span className="text-[11px] font-bold text-[#1B2B22] mt-1 leading-tight">
                    {mag.label}
                  </span>
                  <span
                    className={`mt-1 px-2 py-0.5 rounded-full text-[9px] font-bold inline-flex items-center gap-0.5 ${
                      unlocked
                        ? "bg-[#E5F6E8] text-[#249A47]"
                        : "bg-[#E7DFD2] text-[#7E6857]"
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <Check className="w-2.5 h-2.5" />
                        Unlocked
                      </>
                    ) : (
                      <>
                        <Lock className="w-2.5 h-2.5" />
                        Locked
                      </>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Bottom Action anchored cleanly above BottomNav */}
      <footer className="shrink-0 bg-[#FBF8F1]/95 px-5 py-3 flex items-center gap-2 z-20">
        <Link
          href="/recipes"
          className="h-11 px-4 rounded-full bg-white text-xs font-bold text-[#1B2B22] flex items-center justify-center"
        >
          Recipes
        </Link>
        <Link
          href="/fridge?tab=magnets"
          className="font-display flex-1 h-11 rounded-full bg-[#249A47] hover:bg-[#1D823B] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
        >
          <Sticker className="w-4 h-4" />
          <span>Decorate My Fridge</span>
        </Link>
      </footer>

      {/* Magnet Unlock Celebration Animation Overlay */}
      {claimedPopup && (
        <div
          className="fixed inset-0 z-50 bg-[#1B2B22]/45 flex items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Magnet Unlocked Celebration"
        >
          <div className="relative w-full max-w-[350px] rounded-[34px] bg-[#FBF8F1] p-6 text-center space-y-4 overflow-hidden animate-pop">
            {/* Falling Confetti */}
            <div className="absolute inset-x-0 top-0 h-32 pointer-events-none overflow-hidden">
              {CELEBRATION_CONFETTI.map((c, idx) => (
                <span
                  key={idx}
                  style={{
                    left: c.left,
                    animationDelay: c.delay,
                    backgroundColor: c.color,
                    width: `${c.w}px`,
                    height: `${c.h}px`,
                  }}
                  className="absolute top-2 rounded-sm anim-confetti"
                />
              ))}
            </div>

            {/* Spinning Stars */}
            <div className="flex items-center justify-center gap-3 pt-1">
              <svg viewBox="0 0 36 36" className="w-7 h-7 anim-star-pop" aria-hidden="true">
                <polygon
                  points="18,2 22.8,12.2 34,13.6 25.8,21.4 27.9,32.6 18,27.1 8.1,32.6 10.2,21.4 2,13.6 13.2,12.2"
                  fill="#F8CF46"
                />
              </svg>
              <svg viewBox="0 0 36 36" className="w-10 h-10 anim-star-pop" aria-hidden="true">
                <polygon
                  points="18,2 22.8,12.2 34,13.6 25.8,21.4 27.9,32.6 18,27.1 8.1,32.6 10.2,21.4 2,13.6 13.2,12.2"
                  fill="#F04E3E"
                />
              </svg>
              <svg viewBox="0 0 36 36" className="w-7 h-7 anim-star-pop" aria-hidden="true">
                <polygon
                  points="18,2 22.8,12.2 34,13.6 25.8,21.4 27.9,32.6 18,27.1 8.1,32.6 10.2,21.4 2,13.6 13.2,12.2"
                  fill="#4CD462"
                />
              </svg>
            </div>

            {/* Revealed Magnet + Happy Food Characters */}
            <div className="flex items-center justify-center gap-3">
              <FoodCharacter kind="tomato" mood="happy" className="w-11 h-11 -rotate-6" />
              <div
                className="w-22 h-22 rounded-3xl flex items-center justify-center"
                style={{ backgroundColor: claimedPopup.accentBg }}
              >
                <StorybookMagnetArt kind={claimedPopup.id} className="w-20 h-20" />
              </div>
              <FoodCharacter kind="broccoli" mood="happy" className="w-11 h-11 rotate-6" />
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#249A47]">
                Magnet Unlocked!
              </p>
              <h3 className="text-2xl font-extrabold text-[#1B2B22]">
                {claimedPopup.label}
              </h3>
              <p className="text-xs text-[#5C6B62]">
                Added to your Magnets collection! Stick it on your fridge door now.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setClaimedPopup(null)}
                className="h-11 px-4 rounded-full bg-white text-xs font-bold text-[#5C6B62]"
              >
                Later
              </button>
              <Link
                href="/fridge?tab=magnets"
                className="flex-1 h-11 rounded-full bg-[#249A47] hover:bg-[#1D823B] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <Sticker className="w-4 h-4" />
                Decorate My Fridge
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
