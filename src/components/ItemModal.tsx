"use client";

import React, { useState } from "react";
import { X, Trash2, Minus, Plus } from "lucide-react";
import {
  FoodCategory,
  FoodCharacterKind,
  FridgeItem,
  FridgeShelf,
  MoodExpression,
} from "@/types/fridge";
import { FOOD_PRESETS } from "@/data/initialFridge";
import { FoodCharacter } from "./FoodCharacter";

interface ItemModalProps {
  initialItem?: FridgeItem | null;
  defaultShelf?: FridgeShelf;
  onClose: () => void;
  onSave: (item: Omit<FridgeItem, "id">, existingId?: string) => void;
  onDelete?: (id: string) => void;
}

const CATEGORIES: FoodCategory[] = ["Vegetables", "Fruits", "Dairy & Eggs"];
const SHELVES: FridgeShelf[] = ["Top Shelf", "Middle Shelf", "Crisper", "Door"];
const UNITS = ["pcs", "pack", "carton", "bunch", "head", "pods", "eggs", "wedge", "bulb"];

export function getMoodForDays(daysLeft: number, preferred?: MoodExpression): MoodExpression {
  if (daysLeft <= 1) return "pout";
  if (daysLeft === 2) return "surprised";
  return preferred ?? "happy";
}

export function ItemModal({
  initialItem,
  defaultShelf = "Top Shelf",
  onClose,
  onSave,
  onDelete,
}: ItemModalProps) {
  const [kind, setKind] = useState<FoodCharacterKind>(initialItem?.kind ?? "tomato");
  const [name, setName] = useState(initialItem?.name ?? "Tomato");
  const [category, setCategory] = useState<FoodCategory>(initialItem?.category ?? "Vegetables");
  const [shelf, setShelf] = useState<FridgeShelf>(initialItem?.shelf ?? defaultShelf);
  const [quantity, setQuantity] = useState(initialItem?.quantity ?? 2);
  const [unit, setUnit] = useState(initialItem?.unit ?? "pcs");
  const [daysLeft, setDaysLeft] = useState(initialItem?.daysLeft ?? 5);
  const [notes, setNotes] = useState(initialItem?.notes ?? "");

  const handleSelectPreset = (presetKind: FoodCharacterKind) => {
    const preset = FOOD_PRESETS.find((p) => p.kind === presetKind);
    if (!preset) return;
    setKind(preset.kind);
    if (!initialItem) {
      setName(preset.label);
      setCategory(preset.category);
      setShelf(preset.defaultShelf);
      setUnit(preset.defaultUnit);
      setDaysLeft(preset.defaultDays);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave(
      {
        name: trimmed,
        kind,
        category,
        shelf,
        quantity: Math.max(1, quantity),
        unit,
        daysLeft: Math.max(0, daysLeft),
        notes: notes.trim() || undefined,
      },
      initialItem?.id
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B2B22]/40"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] max-h-[90dvh] overflow-y-auto rounded-t-[28px] bg-[#FBF8F1] border-t-2 border-x-2 border-[#DCE5DF] p-5 pb-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#E3EBE5] flex items-center justify-center">
              <FoodCharacter kind={kind} mood={getMoodForDays(daysLeft)} className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#1B2B22]">
                {initialItem ? "Edit Fridge Item" : "Add to Fridge"}
              </h2>
              <p className="text-xs text-[#5C6B62]">Pick a character & freshness</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-white border border-[#DCE5DF] flex items-center justify-center text-[#1B2B22]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Character Picker */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C6B62] mb-2">
              Character
            </label>
            <div className="grid grid-cols-5 gap-2">
              {FOOD_PRESETS.map((preset) => {
                const active = kind === preset.kind;
                return (
                  <button
                    key={preset.kind}
                    type="button"
                    onClick={() => handleSelectPreset(preset.kind)}
                    className={`flex flex-col items-center justify-center p-1.5 rounded-2xl border-2 transition-colors ${
                      active
                        ? "bg-white border-[#249A47]"
                        : "bg-white/70 border-[#E6ECE7] hover:border-[#C7D4CB]"
                    }`}
                  >
                    <FoodCharacter kind={preset.kind} className="w-9 h-9" />
                    <span className="text-[10px] font-semibold text-[#1B2B22] truncate w-full text-center mt-0.5">
                      {preset.label.split(" ")[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Item Name */}
          <div>
            <label htmlFor="item-name" className="block text-xs font-bold uppercase tracking-wider text-[#5C6B62] mb-1.5">
              Item Name
            </label>
            <input
              id="item-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Fresh Spinach"
              className="w-full h-11 rounded-2xl bg-white border-2 border-[#DCE5DF] px-3.5 text-sm font-semibold text-[#1B2B22] focus:outline-none focus:border-[#249A47]"
            />
          </div>

          {/* Quantity & Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C6B62] mb-1.5">
                Quantity
              </label>
              <div className="flex items-center justify-between h-11 rounded-2xl bg-white border-2 border-[#DCE5DF] px-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-xl bg-[#F3F6F4] flex items-center justify-center text-[#1B2B22]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-base font-extrabold text-[#1B2B22]">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 rounded-xl bg-[#E8F6EC] flex items-center justify-center text-[#249A47]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="item-unit" className="block text-xs font-bold uppercase tracking-wider text-[#5C6B62] mb-1.5">
                Unit
              </label>
              <select
                id="item-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full h-11 rounded-2xl bg-white border-2 border-[#DCE5DF] px-3 text-sm font-semibold text-[#1B2B22] focus:outline-none focus:border-[#249A47]"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Shelf */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C6B62] mb-1.5">
              Fridge Shelf
            </label>
            <div className="grid grid-cols-2 gap-2">
              {SHELVES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setShelf(s)}
                  className={`h-10 rounded-xl border-2 text-xs font-bold transition-colors ${
                    shelf === s
                      ? "bg-[#249A47] border-[#249A47] text-white"
                      : "bg-white border-[#DCE5DF] text-[#1B2B22]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C6B62] mb-1.5">
              Category
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`h-9 rounded-xl border-2 text-xs font-bold transition-colors ${
                    category === c
                      ? "bg-[#1B2B22] border-[#1B2B22] text-white"
                      : "bg-white border-[#DCE5DF] text-[#1B2B22]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Freshness Days */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#5C6B62]">
                Freshness (Days Left)
              </label>
              <span
                className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${
                  daysLeft <= 1
                    ? "bg-[#FDECEB] text-[#F04E3E]"
                    : daysLeft <= 3
                    ? "bg-[#FFF0E3] text-[#F58220]"
                    : "bg-[#E8F6EC] text-[#249A47]"
                }`}
              >
                {daysLeft === 0 ? "Today" : `${daysLeft} ${daysLeft === 1 ? "day" : "days"}`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 5, 7, 14].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDaysLeft(d)}
                  className={`flex-1 h-9 rounded-xl border-2 text-xs font-bold ${
                    daysLeft === d
                      ? "bg-[#F8CF46] border-[#1B2B22] text-[#1B2B22]"
                      : "bg-white border-[#DCE5DF] text-[#5C6B62]"
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="item-notes" className="block text-xs font-bold uppercase tracking-wider text-[#5C6B62] mb-1.5">
              Note (Optional)
            </label>
            <input
              id="item-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Great for tonight's pasta"
              className="w-full h-10 rounded-2xl bg-white border-2 border-[#DCE5DF] px-3.5 text-sm text-[#1B2B22] focus:outline-none focus:border-[#249A47]"
            />
          </div>

          {/* Submit & Delete */}
          <div className="flex items-center gap-2.5 pt-2">
            {initialItem && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(initialItem.id)}
                className="h-12 px-4 rounded-full bg-[#FDECEB] text-[#F04E3E] font-bold text-sm flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                Remove
              </button>
            )}
            <button
              type="submit"
              className="flex-1 h-12 rounded-full bg-[#249A47] hover:bg-[#1D823B] text-white font-bold text-base"
            >
              {initialItem ? "Save Changes" : "Add to Fridge"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
