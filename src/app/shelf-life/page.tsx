"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Edit3,
  Minus,
  Plus,
  Sparkles,
} from "lucide-react";
import { FoodCharacterKind } from "@/types/fridge";
import { FoodCharacter } from "@/components/FoodCharacter";
import { BasketItem } from "@/components/StorybookRedBasket";
import { estimateShelfLife } from "@/data/shelfLifeRules";

const STORAGE_BASKET_KEY = "build-your-fridge-basket-v3";
const STORAGE_SHELFLIFE_KEY = "build-your-fridge-shelflife-v1";

interface ShelfLifeEntry {
  id: string;
  name: string;
  kind: FoodCharacterKind | "custom";
  quantity: number;
  daysLeft: number | null;
  source: "auto" | "manual";
  tip: string;
  editing: boolean;
}

const DEFAULT_FALLBACK_BASKET: BasketItem[] = [
  { id: "b-1", name: "Greens", kind: "greens", quantity: 1 },
  { id: "b-7", name: "Chicken", kind: "chicken", quantity: 1 },
  { id: "b-6", name: "Mushroom", kind: "mushroom", quantity: 2 },
  { id: "b-2", name: "Tomato", kind: "tomato", quantity: 3 },
  { id: "b-3", name: "Broccoli", kind: "broccoli", quantity: 2 },
  { id: "b-4", name: "Carrot", kind: "carrot", quantity: 4 },
  { id: "b-5", name: "Eggs", kind: "eggs", quantity: 6 },
];

const QUICK_DAYS = [1, 3, 5, 7, 14, 30];

function dateInputFromDays(days: number | null): string {
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  base.setDate(base.getDate() + (days ?? 5));
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, "0");
  const d = String(base.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function daysFromDateInput(dateStr: string): number {
  const target = new Date(`${dateStr}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

function expiryLabel(days: number | null): string {
  if (days === null) return "Not set";
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function ShelfLifePage() {
  const router = useRouter();
  const [entries, setEntries] = useState<ShelfLifeEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    try {
      const rawBasket = window.localStorage.getItem(STORAGE_BASKET_KEY);
      const rawOverrides = window.localStorage.getItem(STORAGE_SHELFLIFE_KEY);

      const basket: BasketItem[] = rawBasket ? JSON.parse(rawBasket) : DEFAULT_FALLBACK_BASKET;
      const overrides: Record<string, { daysLeft: number | null; source: "auto" | "manual" }> =
        rawOverrides ? JSON.parse(rawOverrides) : {};

      const mapped: ShelfLifeEntry[] = (Array.isArray(basket) ? basket : DEFAULT_FALLBACK_BASKET).map(
        (item) => {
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
            tip: est.tip,
            editing: daysLeft === null,
          };
        }
      );

      setEntries(mapped);
    } catch {
      const mapped = DEFAULT_FALLBACK_BASKET.map((item) => {
        const est = estimateShelfLife(item.name);
        return {
          id: item.id,
          name: item.name,
          kind: item.kind,
          quantity: item.quantity,
          daysLeft: est.days,
          source: est.known ? ("auto" as const) : ("manual" as const),
          tip: est.tip,
          editing: !est.known,
        };
      });
      setEntries(mapped);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const map: Record<string, { daysLeft: number | null; source: "auto" | "manual" }> = {};
      entries.forEach((e) => {
        map[e.name.toLowerCase()] = { daysLeft: e.daysLeft, source: e.source };
      });
      window.localStorage.setItem(STORAGE_SHELFLIFE_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage errors
    }
  }, [entries, hydrated]);

  const setItemDays = (id: string, days: number | null, closeEditor = false) => {
    setSavedBanner(false);
    setEntries((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              daysLeft: days === null ? null : Math.max(0, days),
              source: "manual",
              editing: closeEditor ? false : e.editing,
            }
          : e
      )
    );
  };

  const toggleEditing = (id: string) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, editing: !e.editing } : e))
    );
  };

  const handleAutoResetAll = () => {
    setSavedBanner(false);
    setEntries((prev) =>
      prev.map((e) => {
        const est = estimateShelfLife(e.name);
        return {
          ...e,
          daysLeft: est.days,
          source: est.known ? "auto" : "manual",
          tip: est.tip,
          editing: !est.known,
        };
      })
    );
  };

  const unknownCount = useMemo(
    () => entries.filter((e) => e.daysLeft === null).length,
    [entries]
  );
  const autoCount = useMemo(
    () => entries.filter((e) => e.source === "auto" && e.daysLeft !== null).length,
    [entries]
  );

  const handleSaveAll = () => {
    setEntries((prev) => prev.map((e) => ({ ...e, editing: e.daysLeft === null })));
    try {
      const map: Record<string, { daysLeft: number | null; source: "auto" | "manual" }> = {};
      entries.forEach((e) => {
        map[e.name.toLowerCase()] = { daysLeft: e.daysLeft, source: e.source };
      });
      window.localStorage.setItem(STORAGE_SHELFLIFE_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage errors
    }
    setSavedBanner(true);
    router.push("/shelves");
  };

  return (
    <div className="tile-wall-bg flex-1 flex flex-col h-full min-h-0 text-[#5D4232] overflow-hidden">
      {/* Top Header */}
      <header className="px-4 pt-4 pb-2 flex items-center justify-between z-20">
        <Link
          href="/groceries"
          aria-label="Back to My Basket"
          className="w-9 h-9 rounded-full bg-[#FFFDF7] border-[1.5px] border-[#DFC1AA] flex items-center justify-center text-[#5D4232] hover:border-[#4CD462]"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div className="text-center">
          <h1 className="font-hand-brush text-[34px] leading-none text-[#4CD462]">
            Shelf Life
          </h1>
          <p className="font-hand-pen text-[16px] leading-none text-[#7E6857] mt-0.5">
            auto-estimated &amp; manual expiry
          </p>
        </div>

        <button
          type="button"
          onClick={handleAutoResetAll}
          className="h-9 px-3 rounded-full bg-[#FFFDF7] border-[1.5px] border-[#DFC1AA] text-xs font-bold text-[#359E47] hover:border-[#4CD462]"
        >
          Re-Estimate
        </button>
      </header>

      {/* Summary Strip */}
      <div className="px-4 pb-2.5 grid grid-cols-3 gap-2 z-10">
        <div className="rounded-2xl bg-[#FFFDF7]/95 border border-[#DFC1AA] px-3 py-2">
          <p className="text-xs font-bold text-[#7E6857]">Items</p>
          <p className="text-lg font-extrabold text-[#5D4232]">{entries.length}</p>
        </div>
        <div className="rounded-2xl bg-[#EBF9ED] border border-[#B3E8BC] px-3 py-2">
          <p className="text-xs font-bold text-[#359E47]">Auto-Set</p>
          <p className="text-lg font-extrabold text-[#2B7C3A]">{autoCount}</p>
        </div>
        <div
          className={`rounded-2xl border px-3 py-2 ${
            unknownCount > 0
              ? "bg-[#FFF1EB] border-[#F6B4A6]"
              : "bg-[#FFFDF7]/95 border-[#DFC1AA]"
          }`}
        >
          <p
            className={`text-xs font-bold ${
              unknownCount > 0 ? "text-[#D93C27]" : "text-[#7E6857]"
            }`}
          >
            Need Input
          </p>
          <p
            className={`text-lg font-extrabold ${
              unknownCount > 0 ? "text-[#D93C27]" : "text-[#5D4232]"
            }`}
          >
            {unknownCount}
          </p>
        </div>
      </div>

      {/* Main Cream Tabletop Container */}
      <section className="flex-1 min-h-0 rounded-t-[28px] bg-[#FCF9F1] border-t-2 border-[#DFC1AA] px-4 pt-4 pb-5 flex flex-col gap-3 z-20">
        {savedBanner && (
          <div className="rounded-2xl bg-[#EBF9ED] border border-[#4CD462] px-3.5 py-2.5 flex items-center justify-between animate-pop">
            <div className="flex items-center gap-2 text-xs font-bold text-[#2B7C3A]">
              <Check className="w-4 h-4" />
              <span>Shelf life saved for your fridge!</span>
            </div>
            <Link
              href="/shelves"
              className="text-xs font-extrabold text-[#359E47] underline"
            >
              Open Shelves
            </Link>
          </div>
        )}

        {/* Ingredient Shelf-Life Cards */}
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5 pr-0.5">
          {entries.length === 0 ? (
            <div className="rounded-2xl bg-white border-2 border-dashed border-[#E5C9B5] p-6 text-center">
              <p className="text-sm font-bold text-[#5D4232]">Your basket is empty</p>
              <p className="text-xs text-[#7E6857] mt-1">
                Go back to My Basket and add some veggies first
              </p>
              <Link
                href="/groceries"
                className="inline-flex items-center justify-center mt-3 h-9 px-4 rounded-full bg-[#4CD462] text-white text-xs font-bold"
              >
                Go to My Basket
              </Link>
            </div>
          ) : (
            entries.map((entry) => {
              const needsInput = entry.daysLeft === null;
              const badgeColor = needsInput
                ? "bg-[#FFF1EB] text-[#D93C27] border-[#F6B4A6]"
                : entry.daysLeft !== null && entry.daysLeft <= 2
                ? "bg-[#FDECEB] text-[#EE4330] border-[#F5C5C0]"
                : entry.daysLeft !== null && entry.daysLeft <= 5
                ? "bg-[#FFF4DF] text-[#C97810] border-[#F4D9A2]"
                : "bg-[#EBF9ED] text-[#2B7C3A] border-[#B3E8BC]";

              return (
                <div
                  key={entry.id}
                  className={`rounded-2xl bg-white border-2 p-3 transition-colors ${
                    needsInput ? "border-[#F4A194]" : "border-[#EAD9CA]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#FFF7DF] flex items-center justify-center shrink-0">
                      {entry.kind === "custom" ? (
                        <span className="text-xs font-extrabold text-[#EE4330]">Item</span>
                      ) : (
                        <FoodCharacter
                          kind={entry.kind}
                          mood={entry.daysLeft !== null && entry.daysLeft <= 2 ? "pout" : "happy"}
                          className="w-10 h-10"
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-extrabold text-[#5D4232] truncate">
                          {entry.name}
                        </span>
                        <span className="text-xs font-bold text-[#7E6857]">×{entry.quantity}</span>
                        {entry.source === "auto" && entry.daysLeft !== null && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#F1FBF2] text-[#359E47] text-xs font-bold">
                            <Sparkles className="w-3 h-3" />
                            Auto
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#7E6857] mt-0.5 truncate">{entry.tip}</p>
                    </div>

                    {/* Shelf-life Pill / Edit Trigger */}
                    <button
                      type="button"
                      onClick={() => toggleEditing(entry.id)}
                      className={`shrink-0 h-8 px-2.5 rounded-full border text-xs font-extrabold flex items-center gap-1 ${badgeColor}`}
                    >
                      <span>
                        {needsInput
                          ? "Enter Days"
                          : entry.daysLeft === 0
                          ? "Today"
                          : `${entry.daysLeft}d · ${expiryLabel(entry.daysLeft)}`}
                      </span>
                      <Edit3 className="w-3 h-3 opacity-80" />
                    </button>
                  </div>

                  {/* Manual Input Panel (auto-expanded for unknown items or when tapped) */}
                  {entry.editing && (
                    <div className="mt-3 pt-3 border-t border-[#F2E6DA] space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#7E6857]">
                          {needsInput
                            ? "Unknown shelf life — set days:"
                            : "Adjust shelf life:"}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setItemDays(entry.id, Math.max(0, (entry.daysLeft ?? 3) - 1))
                            }
                            aria-label={`Decrease days for ${entry.name}`}
                            className="w-7 h-7 rounded-full bg-[#F7EFE7] flex items-center justify-center text-[#5D4232]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>

                          <input
                            type="number"
                            min={0}
                            max={365}
                            value={entry.daysLeft ?? ""}
                            placeholder="?"
                            onChange={(e) => {
                              const raw = e.target.value;
                              if (raw === "") {
                                setItemDays(entry.id, null);
                              } else {
                                setItemDays(entry.id, Math.min(365, Math.max(0, Number(raw))));
                              }
                            }}
                            className="w-14 h-7 rounded-full bg-[#FFF7DF] border border-[#DFC1AA] text-center text-xs font-extrabold text-[#5D4232] focus:outline-none focus:border-[#4CD462]"
                          />
                          <span className="text-xs font-bold text-[#7E6857]">days</span>

                          <button
                            type="button"
                            onClick={() => setItemDays(entry.id, (entry.daysLeft ?? 0) + 1)}
                            aria-label={`Increase days for ${entry.name}`}
                            className="w-7 h-7 rounded-full bg-[#E9F9EC] text-[#359E47] flex items-center justify-center"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Quick Day Chips */}
                      <div className="flex items-center gap-1.5">
                        {QUICK_DAYS.map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setItemDays(entry.id, d, true)}
                            className={`flex-1 h-7 rounded-full border text-xs font-bold ${
                              entry.daysLeft === d
                                ? "bg-[#4CD462] border-[#4CD462] text-white"
                                : "bg-[#FFFDF7] border-[#EAD9CA] text-[#5D4232]"
                            }`}
                          >
                            {d}d
                          </button>
                        ))}
                      </div>

                      {/* Exact Expiry Calendar Date Picker */}
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={`date-${entry.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#7E6857]"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          Or pick expiry date:
                        </label>
                        <input
                          id={`date-${entry.id}`}
                          type="date"
                          value={dateInputFromDays(entry.daysLeft)}
                          onChange={(e) => {
                            if (!e.target.value) return;
                            setItemDays(entry.id, daysFromDateInput(e.target.value), true);
                          }}
                          className="h-7 rounded-full bg-[#FFFDF7] border border-[#DFC1AA] px-2.5 text-xs font-semibold text-[#5D4232]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Confirm CTA */}
        {entries.length > 0 && (
          <div className="pt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveAll}
              className="w-full h-12 rounded-full bg-[#4CD462] hover:bg-[#3CC052] active:scale-[0.98] text-white text-sm font-bold flex items-center justify-center gap-2"
            >
              <span>
                {unknownCount > 0
                  ? `Next: Fridge Shelves (${unknownCount} unset)`
                  : "Next: Stock Fridge Shelves"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
