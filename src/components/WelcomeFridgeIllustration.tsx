"use client";

import React, { useState } from "react";

interface InteractiveFoodSpot {
  id: string;
  label: string;
  note: string;
}

const FOOD_INFO: Record<string, InteractiveFoodSpot> = {
  bottle: { id: "bottle", label: "Apple Juice", note: "Chilled bottle • 6 days left" },
  pear: { id: "pear", label: "Green Pear", note: "Sweet & ripe • 6 days left" },
  tomato: { id: "tomato", label: "Ripe Tomato", note: "Use soon • 1 day left" },
  apple: { id: "apple", label: "Red Apple", note: "Crisp & juicy • 9 days left" },
  carrot: { id: "carrot", label: "Carrot", note: "4 carrots • 7 days left" },
  peas: { id: "peas", label: "Sweet Peas", note: "3 pods • 5 days left" },
  lemon: { id: "lemon", label: "Sunny Lemon", note: "Zesty • 10 days left" },
  milk: { id: "milk", label: "Fresh Milk", note: "1 carton • 3 days left" },
  bag: { id: "bag", label: "Paper Bag", note: "Fresh bakery loaf • 2 days left" },
};

export function WelcomeFridgeIllustration() {
  const [selected, setSelected] = useState<InteractiveFoodSpot | null>(null);
  const [bouncingId, setBouncingId] = useState<string | null>(null);

  const handleTap = (id: string) => {
    const info = FOOD_INFO[id];
    if (!info) return;
    setSelected(info);
    setBouncingId(id);
    window.setTimeout(() => {
      setBouncingId((prev) => (prev === id ? null : prev));
    }, 360);
  };

  const sc = (id: string) => (bouncingId === id ? 1.07 : 1);

  return (
    <div className="relative w-full flex flex-col items-center">
      {/* Subtle interactive freshness pill */}
      {selected && (
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="absolute top-0 z-30 inline-flex items-center gap-2 rounded-full bg-[#FCF9F1] border border-[#4CD462] px-3.5 py-1 text-xs font-medium text-[#3D5240] animate-pop"
        >
          <span className="h-2 w-2 rounded-full bg-[#4CD462]" />
          <span>
            <strong className="font-semibold text-[#2E8E3E]">{selected.label}</strong> — {selected.note}
          </span>
        </button>
      )}

      <svg
        viewBox="36 2 306 348"
        className="w-[106%] max-w-none h-auto block select-none overflow-visible"
        role="img"
        aria-label="Storybook gouache illustration of an open refrigerator on a cream kitchen table with fruits, vegetables, milk, gingham cloth, and tiny animal helpers"
      >
        <defs>
          <pattern id="gingham-green" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
            <rect width="20" height="20" fill="#FFFFFF" />
            <rect x="0" y="0" width="10" height="20" fill="#8CDFA1" fillOpacity="0.48" />
            <rect x="0" y="0" width="20" height="10" fill="#8CDFA1" fillOpacity="0.48" />
          </pattern>
        </defs>

        {/* Soft Curved Cream Tabletop */}
        <path
          d="M -20 272 Q 195 212 410 272 L 410 385 L -20 385 Z"
          fill="#FCF9F1"
          stroke="#DFC1AA"
          strokeWidth="2.5"
        />

        {/* Folded Gingham Napkin under the Fridge */}
        <polygon
          points="36,284 294,264 328,318 72,340"
          fill="url(#gingham-green)"
          stroke="#B5D8BC"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Warm Beige Kitchen Chair Back peeking on right */}
        <g opacity="0.9">
          <path
            d="M 326 24 Q 326 -6 364 -4 L 404 0 L 404 190 L 326 190 Z"
            fill="#E3BCA0"
            stroke="#CDA285"
            strokeWidth="2"
          />
          <rect x="342" y="28" width="44" height="68" rx="14" fill="#FFF7DF" stroke="#CDA285" strokeWidth="1.8" />
        </g>

        {/* Tall Folded Kraft-Cream Paper Grocery Bag on the Left */}
        <g onClick={() => handleTap("bag")} className="cursor-pointer">
          <g transform={`translate(18, 28) scale(${sc("bag")})`}>
            <path
              d="M 18 28 Q 16 12 36 10 L 106 6 Q 118 8 120 24 L 130 202 Q 126 220 104 222 L 22 218 Q 6 214 8 196 Z"
              fill="#EFE0D3"
              stroke="#D5BCAA"
              strokeWidth="2"
            />
            <path
              d="M 22 30 Q 42 18 116 22 Q 114 38 98 42 L 26 44 Q 16 38 22 30 Z"
              fill="#E5D1C1"
              stroke="#D0B4A0"
              strokeWidth="1.8"
            />
            <circle cx="32" cy="34" r="6" fill="none" stroke="#CBB09B" strokeWidth="1.6" />
            <path d="M 66 10 L 84 10 L 81 74 L 64 72 Z" fill="#FBF7EE" stroke="#DFCDBE" strokeWidth="1.5" />
          </g>
        </g>

        {/* OPEN STORYBOOK CARTOON REFRIGERATOR (Enlarged & Taller) */}
        <g>
          {/* Open Fridge Door (Right side) */}
          <path
            d="M 250 18 L 328 12 C 338 11 344 18 344 28 L 344 276 C 344 286 338 292 328 291 L 250 286 Z"
            fill="#EAD9CA"
            stroke="#CFA98E"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M 256 28 L 322 23 C 327 22 330 26 330 31 L 330 272 C 330 277 327 280 322 279 L 256 275 Z"
            fill="#F9FAF4"
            stroke="#DFCEBE"
            strokeWidth="1.8"
          />

          {/* Door Shelf 1: Sunny Lemons */}
          <g onClick={() => handleTap("lemon")} className="cursor-pointer">
            <g transform={`translate(264, 58) scale(${sc("lemon")})`}>
              <ellipse cx="22" cy="18" rx="16" ry="13" fill="#F6D85D" stroke="#DFBD43" strokeWidth="1.8" />
              <circle cx="7" cy="18" r="3" fill="#F6D85D" />
              <circle cx="37" cy="18" r="3" fill="#F6D85D" />
              <circle cx="18" cy="17" r="1.4" fill="#6B533C" />
              <circle cx="26" cy="17" r="1.4" fill="#6B533C" />
              <path d="M 19 21 Q 22 24 25 21" stroke="#6B533C" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            </g>
            <path d="M 256 80 L 328 77 L 328 94 L 256 96 Z" fill="#E3C7B0" stroke="#C9A286" strokeWidth="1.8" />
          </g>

          {/* Door Shelf 2: Fresh Milk Carton */}
          <g onClick={() => handleTap("milk")} className="cursor-pointer">
            <g transform={`translate(266, 178) scale(${sc("milk")})`}>
              <polygon points="8,18 32,18 42,24 18,24" fill="#E8EFE7" stroke="#C8C3BA" strokeWidth="1.8" />
              <polygon points="8,18 17,5 33,5 32,18" fill="#FFFDF7" stroke="#C8C3BA" strokeWidth="1.8" />
              <polygon points="32,18 33,5 42,15 42,24" fill="#E1E8DF" stroke="#C8C3BA" strokeWidth="1.8" />
              <rect x="8" y="18" width="24" height="44" fill="#FFFDF7" stroke="#C8C3BA" strokeWidth="1.8" />
              <polygon points="32,18 42,24 42,66 32,62" fill="#E4ECE3" stroke="#C8C3BA" strokeWidth="1.8" />
              <rect x="9" y="45" width="22" height="8" fill="#70D676" />
              <circle cx="16" cy="32" r="1.5" fill="#6B533C" />
              <circle cx="24" cy="32" r="1.5" fill="#6B533C" />
              <path d="M 17 37 Q 20 40 23 37" stroke="#6B533C" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            </g>
            <path d="M 256 232 L 328 235 L 328 254 L 256 250 Z" fill="#E3C7B0" stroke="#C9A286" strokeWidth="1.8" />
          </g>

          {/* Main Fridge Outer Body */}
          <rect
            x="70"
            y="8"
            width="188"
            height="284"
            rx="28"
            fill="#EFE1D4"
            stroke="#CCA387"
            strokeWidth="2.4"
          />
          {/* Fridge Inner Rim */}
          <rect
            x="82"
            y="20"
            width="164"
            height="260"
            rx="20"
            fill="#FAFBF5"
            stroke="#DECBB9"
            strokeWidth="1.8"
          />

          {/* Top Shelf Divider */}
          <rect x="84" y="132" width="160" height="7" rx="3" fill="#E3C7B0" stroke="#C9A286" strokeWidth="1.5" />
          {/* Bottom Shelf Divider */}
          <rect x="84" y="218" width="160" height="7" rx="3" fill="#E3C7B0" stroke="#C9A286" strokeWidth="1.5" />

          {/* TOP SHELF ITEMS (Green Bottle, Pear, Sweet Peas) */}
          <g onClick={() => handleTap("bottle")} className="cursor-pointer">
            <g transform={`translate(182, 16) scale(${sc("bottle")})`}>
              <path
                d="M 18 16 L 18 38 Q 10 48 8 68 L 8 114 L 46 114 L 46 68 Q 44 48 36 38 L 36 16 Z"
                fill="#A4DC6E"
                stroke="#85BD52"
                strokeWidth="1.8"
              />
              <rect x="15" y="10" width="24" height="7" rx="3" fill="#F8DC64" stroke="#DFC045" strokeWidth="1.5" />
              <rect x="11" y="68" width="32" height="36" rx="4" fill="#FCF8EC" stroke="#D2DEC5" strokeWidth="1.4" />
              <text x="27" y="84" textAnchor="middle" fill="#61B654" fontSize="8.5" fontWeight="700">FRESH</text>
              <text x="27" y="95" textAnchor="middle" fill="#61B654" fontSize="7.5" fontWeight="600">JUICE</text>
            </g>
          </g>

          {/* Green Pear */}
          <g onClick={() => handleTap("pear")} className="cursor-pointer">
            <g transform={`translate(132, 58) scale(${sc("pear")})`}>
              <path d="M 28 8 Q 30 2 35 2" stroke="#8C6B4E" strokeWidth="2.4" strokeLinecap="round" fill="none" />
              <path
                d="M 28 9 C 36 9 38 22 42 32 C 48 44 47 66 28 67 C 9 66 8 44 14 32 C 18 22 20 9 28 9 Z"
                fill="#BEE376"
                stroke="#9EC457"
                strokeWidth="1.8"
              />
              <circle cx="23" cy="44" r="1.6" fill="#5D4B3B" />
              <circle cx="33" cy="44" r="1.6" fill="#5D4B3B" />
              <path d="M 24 50 Q 28 54 32 50" stroke="#5D4B3B" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            </g>
          </g>

          {/* Sweet Peas */}
          <g onClick={() => handleTap("peas")} className="cursor-pointer">
            <g transform={`translate(88, 82) rotate(-10) scale(${sc("peas")})`}>
              <circle cx="15" cy="21" r="9.5" fill="#B5E573" />
              <circle cx="30" cy="22" r="10" fill="#A6DA62" />
              <circle cx="45" cy="20" r="9.5" fill="#B5E573" />
              <path d="M 2 25 Q 30 40 58 23 Q 54 42 30 43 Q 6 42 2 25 Z" fill="#6CC86A" stroke="#53AD52" strokeWidth="1.6" />
              <circle cx="13" cy="20" r="1.2" fill="#465E42" />
              <circle cx="18" cy="20" r="1.2" fill="#465E42" />
              <circle cx="28" cy="21" r="1.2" fill="#465E42" />
              <circle cx="33" cy="21" r="1.2" fill="#465E42" />
            </g>
          </g>

          {/* MIDDLE SHELF ITEMS */}
          <g onClick={() => handleTap("tomato")} className="cursor-pointer">
            <g transform={`translate(90, 150) scale(${sc("tomato")})`}>
              <ellipse cx="28" cy="32" rx="24" ry="20" fill="#F23A1F" stroke="#D72F17" strokeWidth="1.6" />
              <path d="M 28 7 L 31 15 L 40 12 L 33 18 L 38 24 L 28 20 L 18 25 L 23 18 L 15 12 L 24 15 Z" fill="#59C45E" />
              <circle cx="22" cy="34" r="1.7" fill="#4A271C" />
              <circle cx="34" cy="34" r="1.7" fill="#4A271C" />
              <path d="M 24 41 Q 28 37 32 41" stroke="#4A271C" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            </g>
          </g>

          {/* Red Apple with Tiny Bunny Helper peeking on top */}
          <g onClick={() => handleTap("apple")} className="cursor-pointer">
            <g transform={`translate(142, 150) scale(${sc("apple")})`}>
              <path
                d="M 28 14 C 19 9 6 14 6 32 C 6 48 17 57 26 55 C 27.5 54.5 28.5 54.5 30 55 C 39 57 50 48 50 32 C 50 14 37 9 28 14 Z"
                fill="#EE371D"
                stroke="#D12A13"
                strokeWidth="1.6"
              />
              <circle cx="22" cy="34" r="1.7" fill="#4A271C" />
              <circle cx="34" cy="34" r="1.7" fill="#4A271C" />
              <path d="M 24 40 Q 28 44 32 40" stroke="#4A271C" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <g transform="translate(20, -4)">
                <ellipse cx="5" cy="4" rx="2.6" ry="6" fill="#E8B899" />
                <ellipse cx="12" cy="4" rx="2.6" ry="6" fill="#E8B899" />
                <circle cx="8.5" cy="12" r="6.5" fill="#F2CAAE" />
                <circle cx="6.5" cy="11.5" r="1" fill="#4A3528" />
                <circle cx="10.5" cy="11.5" r="1" fill="#4A3528" />
                <path d="M 2 16 Q 8.5 19 15 16 L 14 19 L 3 19 Z" fill="#4E6580" />
              </g>
            </g>
          </g>

          {/* Carrot */}
          <g onClick={() => handleTap("carrot")} className="cursor-pointer">
            <g transform={`translate(196, 144) rotate(8) scale(${sc("carrot")})`}>
              <path d="M 22 14 Q 16 3 12 7 Q 16 14 22 16 Z" fill="#59C45E" />
              <path d="M 22 14 Q 24 1 29 5 Q 28 13 22 16 Z" fill="#70D676" />
              <path d="M 10 17 C 10 12 34 12 34 17 C 34 31 27 60 22 63 C 17 60 10 31 10 17 Z" fill="#F48A36" stroke="#DA7120" strokeWidth="1.5" />
              <circle cx="18" cy="29" r="1.6" fill="#5D3B22" />
              <circle cx="26" cy="29" r="1.6" fill="#5D3B22" />
              <path d="M 19 35 Q 22 38 25 35" stroke="#5D3B22" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            </g>
          </g>

          {/* BOTTOM CRISPER DRAWER */}
          <rect x="88" y="230" width="152" height="44" rx="11" fill="#F2E7DC" stroke="#D2B59E" strokeWidth="1.8" />
          <ellipse cx="126" cy="248" rx="9.5" ry="12.5" fill="#FFFDF7" stroke="#D9C5B4" strokeWidth="1.5" />
          <ellipse cx="148" cy="248" rx="9.5" ry="12.5" fill="#FFF8EC" stroke="#D9C5B4" strokeWidth="1.5" />
          <ellipse cx="170" cy="248" rx="9.5" ry="12.5" fill="#FFFDF7" stroke="#D9C5B4" strokeWidth="1.5" />
          <ellipse cx="192" cy="248" rx="9.5" ry="12.5" fill="#FFF8EC" stroke="#D9C5B4" strokeWidth="1.5" />
          <rect x="142" y="261" width="44" height="5" rx="2.5" fill="#CFA98E" />
        </g>

        {/* TINY WOODEN LADDER + White Bunny Helper */}
        <g transform="translate(104, 218) rotate(8)">
          <line x1="0" y1="0" x2="0" y2="88" stroke="#D4B59E" strokeWidth="3.8" strokeLinecap="round" />
          <line x1="22" y1="0" x2="22" y2="88" stroke="#D4B59E" strokeWidth="3.8" strokeLinecap="round" />
          <line x1="0" y1="15" x2="22" y2="15" stroke="#E0C5B0" strokeWidth="3" />
          <line x1="0" y1="32" x2="22" y2="32" stroke="#E0C5B0" strokeWidth="3" />
          <line x1="0" y1="49" x2="22" y2="49" stroke="#E0C5B0" strokeWidth="3" />
          <line x1="0" y1="66" x2="22" y2="66" stroke="#E0C5B0" strokeWidth="3" />
        </g>

        <g transform="translate(116, 274)">
          <ellipse cx="6.5" cy="5.5" rx="3.2" ry="6.5" fill="#FFFFFF" stroke="#D8D2C8" strokeWidth="1.2" />
          <ellipse cx="15.5" cy="5.5" rx="3.2" ry="6.5" fill="#FFFFFF" stroke="#D8D2C8" strokeWidth="1.2" />
          <circle cx="11" cy="14" r="7.5" fill="#FFFFFF" stroke="#D8D2C8" strokeWidth="1.2" />
          <path d="M 3 21 Q 11 19 19 21 L 20 33 L 2 33 Z" fill="#465A73" />
          <circle cx="11" cy="30" r="2.8" fill="#FFFFFF" />
        </g>

        {/* Stray Red Tomato on foreground cream tabletop */}
        <g onClick={() => handleTap("tomato")} className="cursor-pointer">
          <g transform={`translate(226, 294) scale(${sc("tomato")})`}>
            <ellipse cx="28" cy="28" rx="24" ry="21" fill="#F2391F" stroke="#D72F17" strokeWidth="1.6" />
            <path d="M 28 5 L 30 12 L 37 10 L 32 15 L 36 20 L 28 17 L 20 21 L 24 15 L 18 11 L 25 12 Z" fill="#59C45E" />
            <circle cx="22" cy="29" r="1.7" fill="#4A271C" />
            <circle cx="34" cy="29" r="1.7" fill="#4A271C" />
            <path d="M 24 36 Q 28 39 32 36" stroke="#4A271C" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </div>
  );
}
