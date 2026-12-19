"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Minus, Plus, Trash2 } from "lucide-react";
import { FoodCharacterKind } from "@/types/fridge";
import { FoodCharacter } from "@/components/FoodCharacter";
import { BasketItem, StorybookRedBasket } from "@/components/StorybookRedBasket";

const STORAGE_BASKET_KEY = "build-your-fridge-basket-v3";

const QUICK_VEGGIES: Array<{ name: string; kind: FoodCharacterKind }> = [
  { name: "Chicken", kind: "chicken" },
  { name: "Beef", kind: "beef" },
  { name: "Salmon", kind: "salmon" },
  { name: "Tomato", kind: "tomato" },
  { name: "Carrot", kind: "carrot" },
  { name: "Broccoli", kind: "broccoli" },
  { name: "Greens", kind: "greens" },
  { name: "Peas", kind: "peas" },
  { name: "Eggs", kind: "eggs" },
  { name: "Milk", kind: "milk" },
  { name: "Lemon", kind: "lemon" },
];

const INITIAL_BASKET: BasketItem[] = [
  { id: "b-1", name: "Greens", kind: "greens", quantity: 1 },
  { id: "b-7", name: "Chicken", kind: "chicken", quantity: 1 },
  { id: "b-6", name: "Mushroom", kind: "mushroom", quantity: 2 },
  { id: "b-2", name: "Tomato", kind: "tomato", quantity: 3 },
  { id: "b-3", name: "Broccoli", kind: "broccoli", quantity: 2 },
  { id: "b-4", name: "Carrot", kind: "carrot", quantity: 4 },
  { id: "b-5", name: "Eggs", kind: "eggs", quantity: 6 },
];

function inferKind(name: string): FoodCharacterKind | "custom" {
  const s = name.toLowerCase();
  if (s.includes("chicken") || s.includes("turkey") || s.includes("duck")) return "chicken";
  if (
    s.includes("beef") ||
    s.includes("steak") ||
    s.includes("pork") ||
    s.includes("lamb") ||
    s.includes("bacon") ||
    s.includes("meat")
  )
    return "beef";
  if (s.includes("salmon") || s.includes("fish") || s.includes("shrimp") || s.includes("tuna"))
    return "salmon";
  if (s.includes("tomato")) return "tomato";
  if (s.includes("carrot")) return "carrot";
  if (s.includes("broccoli")) return "broccoli";
  if (s.includes("green") || s.includes("spinach") || s.includes("lettuce")) return "greens";
  if (s.includes("pea")) return "peas";
  if (s.includes("apple")) return "apple";
  if (s.includes("pear")) return "pear";
  if (s.includes("banana")) return "banana";
  if (s.includes("lemon")) return "lemon";
  if (s.includes("egg")) return "eggs";
  if (s.includes("cheese") || s.includes("cheddar")) return "cheese";
  if (s.includes("milk")) return "milk";
  if (s.includes("mushroom")) return "mushroom";
  if (s.includes("garlic")) return "garlic";
  if (s.includes("potato")) return "potato";
  return "custom";
}

export default function MyGroceriesPage() {
  const [items, setItems] = useState<BasketItem[]>(INITIAL_BASKET);
  const [hydrated, setHydrated] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [tappedNote, setTappedNote] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_BASKET_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_BASKET_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  const addIngredient = (rawName: string, explicitKind?: FoodCharacterKind) => {
    const trimmed = rawName.trim();
    if (!trimmed) return;

    setItems((prev) => {
      const existing = prev.find((it) => it.name.toLowerCase() === trimmed.toLowerCase());
      if (existing) {
        return prev.map((it) =>
          it.id === existing.id ? { ...it, quantity: it.quantity + 1 } : it
        );
      }
      return [
        {
          id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name: trimmed,
          kind: explicitKind ?? inferKind(trimmed),
          quantity: 1,
        },
        ...prev,
      ];
    });
    setTappedNote(`Added "${trimmed}" to red basket`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    addIngredient(inputValue);
    setInputValue("");
  };

  const handleStep = (id: string, delta: number) => {
    setItems((prev) => {
      const target = prev.find((it) => it.id === id);
      if (!target) return prev;
      const nextQty = target.quantity + delta;
      if (nextQty <= 0) return prev.filter((it) => it.id !== id);
      return prev.map((it) => (it.id === id ? { ...it, quantity: nextQty } : it));
    });
  };

  return (
    <div className="tile-wall-bg flex-1 flex flex-col h-full min-h-0 text-[#5D4232] overflow-hidden">
      {/* Top Header */}
      <header className="px-4 pt-4 pb-1 flex items-center justify-between z-20">
        <Link
          href="/fridge"
          aria-label="Back to Dress Up Fridge"
          className="w-9 h-9 rounded-full bg-[#FFFDF7] border-[1.5px] border-[#DFC1AA] flex items-center justify-center text-[#5D4232] hover:border-[#4CD462]"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div className="text-center">
          <h1 className="font-display text-2xl font-bold leading-none text-[#F04E3E]">
            My Basket
          </h1>
          <p className="text-xs font-semibold text-[#7E6857] mt-1">
            Put fresh picks in your basket
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setItems([]);
            setTappedNote("Basket cleared");
          }}
          className="h-8 px-3 rounded-full bg-white text-xs font-bold text-[#7E6857] hover:text-[#F04E3E]"
        >
          Clear
        </button>
      </header>

      {/* Center Red Basket Stage */}
      <section className="relative flex flex-col items-center justify-end pt-1">
        {tappedNote && (
          <button
            type="button"
            onClick={() => setTappedNote(null)}
            className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF7] border border-[#EE4330] px-3 py-0.5 text-xs font-bold text-[#C72B1C] animate-pop"
          >
            <span className="w-2 h-2 rounded-full bg-[#EE4330]" />
            {tappedNote}
          </button>
        )}

        <StorybookRedBasket
          items={items}
          onTapItem={(it) => setTappedNote(`${it.name} × ${it.quantity}`)}
        />
      </section>

      {/* Bottom Input + Quick Picker + Basket List on Cream Tabletop */}
      <section className="flex-1 min-h-0 bg-[#FCF9F1] px-4 pt-2 pb-3 flex flex-col gap-2.5 z-20">
        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Add an item (e.g. chicken, beef, tomato...)"
            className="flex-1 h-10 rounded-full bg-white px-4 text-sm font-medium text-[#1B2B22] placeholder:text-[#A58E7D] focus:outline-none focus:ring-2 focus:ring-[#249A47]"
          />
          <button
            type="submit"
            className="h-10 px-5 rounded-full bg-[#249A47] hover:bg-[#1D823B] active:scale-[0.98] text-white text-sm font-bold shrink-0"
          >
            Add
          </button>
        </form>

        {/* Quick-Add Chips with Enlarged Food Friends */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {QUICK_VEGGIES.map((v) => (
            <button
              key={v.name}
              type="button"
              onClick={() => addIngredient(v.name, v.kind)}
              className="shrink-0 h-10 pl-1.5 pr-3.5 rounded-full bg-white hover:bg-[#E5F6E8] flex items-center gap-1.5 text-xs font-bold text-[#1B2B22] transition-colors"
            >
              <FoodCharacter kind={v.kind} mood="happy" className="w-8 h-8" />
              <span>{v.name}</span>
            </button>
          ))}
        </div>

        {/* Basket Items List */}
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pr-0.5">
          {items.length === 0 ? (
            <div className="rounded-3xl bg-white p-6 text-center">
              <p className="text-sm font-bold text-[#1B2B22]">Your red basket is empty</p>
              <p className="text-xs text-[#7E6857] mt-1">
                Type an item above or tap a quick food chip to add it
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-3xl bg-white px-3.5 py-2"
              >
                <div className="w-15 h-15 rounded-2xl bg-[#FFF7DF]/80 flex items-center justify-center shrink-0">
                  {item.kind === "custom" ? (
                    <span className="text-xs font-extrabold text-[#F04E3E]">Item</span>
                  ) : (
                    <FoodCharacter kind={item.kind} mood="happy" className="w-14 h-14" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-extrabold text-[#1B2B22] truncate">{item.name}</p>
                  <p className="text-xs text-[#7E6857]">In basket × {item.quantity}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStep(item.id, -1)}
                    aria-label={`Decrease ${item.name}`}
                    className="w-7 h-7 rounded-full bg-[#F7EFE7] flex items-center justify-center text-[#5D4232]"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-5 text-center text-sm font-extrabold text-[#1B2B22]">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStep(item.id, 1)}
                    aria-label={`Increase ${item.name}`}
                    className="w-7 h-7 rounded-full bg-[#E5F6E8] text-[#249A47] flex items-center justify-center"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                    aria-label={`Remove ${item.name}`}
                    className="w-7 h-7 rounded-full text-[#A58E7D] hover:text-[#F04E3E] flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        {/* Next Page CTA: Auto Shelf Life */}
        <div className="pt-0.5 shrink-0">
          <Link
            href="/shelf-life"
            className="w-full h-11 rounded-full bg-[#249A47] hover:bg-[#1D823B] active:scale-[0.98] transition-all text-white text-sm font-bold flex items-center justify-center gap-1.5"
          >
            <span>Next: Check Shelf Life</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
