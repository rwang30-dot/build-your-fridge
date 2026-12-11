"use client";

import React from "react";
import { FoodCharacterKind } from "@/types/fridge";
import { FoodCharacter } from "./FoodCharacter";

export interface BasketItem {
  id: string;
  name: string;
  kind: FoodCharacterKind | "custom";
  quantity: number;
}

interface StorybookRedBasketProps {
  items: BasketItem[];
  onTapItem?: (item: BasketItem) => void;
}

export function StorybookRedBasket({ items, onTapItem }: StorybookRedBasketProps) {
  // Show up to 7 items peeking cheerfully out of the red basket
  const visibleItems = items.slice(0, 7);

  // Curated peeking positions inside the red basket opening
  const slots = [
    { left: "19%", top: "30%", rotate: -10, scale: "scale-95" },
    { left: "40%", top: "24%", rotate: 4, scale: "scale-100" },
    { left: "63%", top: "28%", rotate: 10, scale: "scale-95" },
    { left: "28%", top: "40%", rotate: -5, scale: "scale-95" },
    { left: "52%", top: "38%", rotate: 6, scale: "scale-95" },
    { left: "14%", top: "43%", rotate: -12, scale: "scale-90" },
    { left: "69%", top: "42%", rotate: 12, scale: "scale-90" },
  ];

  return (
    <div className="relative w-full max-w-[350px] aspect-[350/275] mx-auto select-none">
      {/* Basket Back SVG (Handle + Back Rim + Tabletop) */}
      <svg
        viewBox="0 0 350 275"
        className="w-full h-full block overflow-visible"
        role="img"
        aria-label="Red woven basket for holding your vegetables and groceries"
      >
        <defs>
          {/* Red woven basket crosshatch */}
          <pattern id="red-weave" width="22" height="16" patternUnits="userSpaceOnUse">
            <rect width="22" height="16" fill="#EE4330" />
            <rect x="0" y="0" width="11" height="8" rx="2" fill="#F55B48" />
            <rect x="11" y="8" width="11" height="8" rx="2" fill="#F55B48" />
            <line x1="0" y1="8" x2="22" y2="8" stroke="#C72B1C" strokeWidth="1.2" />
            <line x1="11" y1="0" x2="11" y2="16" stroke="#C72B1C" strokeWidth="1" />
          </pattern>

          {/* Soft green & white gingham liner */}
          <pattern id="basket-gingham" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
            <rect width="16" height="16" fill="#FFFDF7" />
            <rect x="0" y="0" width="8" height="16" fill="#8CDFA1" fillOpacity="0.45" />
            <rect x="0" y="0" width="16" height="8" fill="#8CDFA1" fillOpacity="0.45" />
          </pattern>
        </defs>

        {/* Curved Warm Cream Tabletop */}
        <path
          d="M -30 226 Q 175 190 380 226 L 380 295 L -30 295 Z"
          fill="#FCF9F1"
          stroke="#DFC1AA"
          strokeWidth="2.2"
        />

        {/* Soft Red Basket Shadow on Tabletop */}
        <ellipse cx="175" cy="242" rx="112" ry="16" fill="#E8D3C2" fillOpacity="0.55" />

        {/* Braided Red Basket Handle (Back Arch) */}
        <path
          d="M 88 124 C 88 22, 262 22, 262 124"
          fill="none"
          stroke="#C72B1C"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          d="M 88 124 C 88 22, 262 22, 262 124"
          fill="none"
          stroke="#F24B38"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 88 124 C 88 22, 262 22, 262 124"
          fill="none"
          stroke="#FF7D6B"
          strokeWidth="3.5"
          strokeDasharray="10 12"
          strokeLinecap="round"
        />

        {/* Basket Dark Interior & Gingham Liner Back */}
        <ellipse cx="175" cy="134" rx="126" ry="30" fill="#B52315" stroke="#A61D10" strokeWidth="2.5" />
        <ellipse cx="175" cy="138" rx="118" ry="24" fill="url(#basket-gingham)" />
      </svg>

      {/* Food Characters Peeking Out of the Red Basket */}
      <div className="absolute inset-0 pointer-events-none">
        {visibleItems.map((item, idx) => {
          const slot = slots[idx] ?? slots[0];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTapItem?.(item)}
              style={{
                left: slot.left,
                top: slot.top,
                transform: `rotate(${slot.rotate}deg)`,
              }}
              className={`pointer-events-auto absolute ${slot.scale} flex flex-col items-center animate-pop cursor-pointer group`}
            >
              {item.kind === "custom" ? (
                <div className="px-2.5 py-1.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#4CD462] text-xs font-extrabold text-[#359E47] whitespace-nowrap">
                  {item.name}
                </div>
              ) : (
                <FoodCharacter kind={item.kind} mood="happy" className="w-15 h-15" />
              )}
            </button>
          );
        })}
      </div>

      {/* Basket Front Woven Shell (Overlaps bottom half of the peeking veggies!) */}
      <svg
        viewBox="0 0 350 275"
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      >
        {/* Scalloped Gingham Cloth Flap draping over front rim */}
        <path
          d="M 78 144 Q 100 170 124 148 Q 148 176 175 150 Q 202 176 226 148 Q 250 170 272 144 Z"
          fill="url(#basket-gingham)"
          stroke="#B5D8BC"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Red Woven Basket Front Body */}
        <path
          d="M 48 136 Q 175 154 302 136 L 274 226 Q 175 244 76 226 Z"
          fill="url(#red-weave)"
          stroke="#B52315"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Thick Braided Red Top Rim */}
        <path
          d="M 44 132 Q 175 152 306 132 Q 312 141 304 149 Q 175 168 46 149 Q 38 141 44 132 Z"
          fill="#F44E3B"
          stroke="#B52315"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Rim highlight stitches */}
        <path
          d="M 56 140 Q 175 158 294 140"
          fill="none"
          stroke="#FF8677"
          strokeWidth="3"
          strokeDasharray="12 10"
          strokeLinecap="round"
        />

        {/* Cute Cream Label Tag on the Red Basket Front */}
        <g transform="translate(132, 178)">
          <rect
            x="0"
            y="0"
            width="86"
            height="32"
            rx="10"
            fill="#FFFDF7"
            stroke="#B52315"
            strokeWidth="2"
          />
          <text
            x="43"
            y="21"
            textAnchor="middle"
            fill="#D13120"
            fontSize="13"
            fontWeight="800"
          >
            {items.length === 0 ? "Empty" : `${items.length} ${items.length === 1 ? "item" : "items"}`}
          </text>
        </g>
      </svg>
    </div>
  );
}
