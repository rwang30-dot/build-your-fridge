"use client";

import React from "react";
import { MagnetPresetId } from "@/types/dressup";

interface StorybookMagnetArtProps {
  kind: MagnetPresetId;
  className?: string;
  locked?: boolean;
}

export function StorybookMagnetArt({
  kind,
  className = "w-11 h-11",
  locked = false,
}: StorybookMagnetArtProps) {
  if (locked) {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="28" fill="#EFE8DC" stroke="#D5CBB8" strokeWidth="2" />
        <g opacity="0.24" style={{ filter: "grayscale(1) contrast(0.35)" }}>
          {renderMagnetShape(kind)}
        </g>
        {/* Crisp centered lock icon badge */}
        <circle cx="32" cy="34" r="10.5" fill="#FBF8F1" stroke="#B7AC99" strokeWidth="1.6" />
        <path
          d="M 28.5 32.5 V 30.2 A 3.5 3.5 0 0 1 35.5 30.2 V 32.5"
          fill="none"
          stroke="#6E6354"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <rect x="27" y="32.5" width="10" height="7.5" rx="2" fill="#6E6354" />
        <circle cx="32" cy="36.2" r="1.1" fill="#FBF8F1" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {/* Soft cream sticker backing */}
      <circle cx="32" cy="32" r="28" fill="#FFFDF6" stroke="#E5D1BE" strokeWidth="2" />
      {renderMagnetShape(kind)}
    </svg>
  );
}

function renderMagnetShape(kind: MagnetPresetId) {
  switch (kind) {
    case "tomato":
      return (
        <g>
          <ellipse cx="32" cy="36" rx="17" ry="14" fill="#F2391F" />
          <path d="M 32 15 L 34 22 L 42 19 L 36 25 L 40 30 L 32 27 L 24 30 L 28 25 L 22 19 L 30 22 Z" fill="#59C45E" />
          <circle cx="27" cy="36" r="1.6" fill="#4A271C" />
          <circle cx="37" cy="36" r="1.6" fill="#4A271C" />
          <path d="M 29 41 Q 32 44 35 41" stroke="#4A271C" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </g>
      );
    case "pear":
      return (
        <g>
          <path d="M 32 14 Q 34 9 38 9" stroke="#8C6B4E" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M 32 15 C 38 15 39 24 43 31 C 47 39 46 52 32 53 C 18 52 17 39 21 31 C 25 24 26 15 32 15 Z" fill="#BEE376" />
          <circle cx="28" cy="37" r="1.5" fill="#5D4B3B" />
          <circle cx="36" cy="37" r="1.5" fill="#5D4B3B" />
          <path d="M 29 42 Q 32 45 35 42" stroke="#5D4B3B" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </g>
      );
    case "carrot":
      return (
        <g transform="rotate(14 32 32)">
          <path d="M 32 17 Q 27 8 23 11 Q 27 17 32 19 Z" fill="#59C45E" />
          <path d="M 32 17 Q 34 7 39 10 Q 38 16 32 19 Z" fill="#70D676" />
          <path d="M 22 20 C 22 16 42 16 42 20 C 42 30 36 52 32 54 C 28 52 22 30 22 20 Z" fill="#F48A36" />
          <circle cx="29" cy="29" r="1.4" fill="#5D3B22" />
          <circle cx="35" cy="29" r="1.4" fill="#5D3B22" />
        </g>
      );
    case "lemon":
      return (
        <g>
          <ellipse cx="32" cy="32" rx="18" ry="14" fill="#F6D85D" />
          <circle cx="14" cy="32" r="3.2" fill="#F6D85D" />
          <circle cx="50" cy="32" r="3.2" fill="#F6D85D" />
          <circle cx="27" cy="31" r="1.5" fill="#6B533C" />
          <circle cx="37" cy="31" r="1.5" fill="#6B533C" />
          <path d="M 29 36 Q 32 39 35 36" stroke="#6B533C" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </g>
      );
    case "strawberry":
      return (
        <g>
          <path d="M 18 27 C 18 19 46 19 46 27 C 46 39 37 51 32 53 C 27 51 18 39 18 27 Z" fill="#F24B4B" />
          <path d="M 32 14 L 35 20 L 42 18 L 37 23 L 27 23 L 22 18 L 29 20 Z" fill="#59C45E" />
          <circle cx="26" cy="33" r="1.3" fill="#FFF3C4" />
          <circle cx="38" cy="33" r="1.3" fill="#FFF3C4" />
          <circle cx="32" cy="40" r="1.3" fill="#FFF3C4" />
          <circle cx="28" cy="29" r="1.4" fill="#4A271C" />
          <circle cx="36" cy="29" r="1.4" fill="#4A271C" />
        </g>
      );
    case "cheese":
      return (
        <g>
          <path d="M 15 30 L 43 18 L 51 30 Z" fill="#FCE279" />
          <rect x="15" y="30" width="36" height="17" rx="2" fill="#F6C338" />
          <circle cx="23" cy="38" r="2.8" fill="#E39D1E" />
          <circle cx="44" cy="41" r="2.3" fill="#E39D1E" />
          <circle cx="30" cy="36" r="1.4" fill="#5D4232" />
          <circle cx="38" cy="36" r="1.4" fill="#5D4232" />
        </g>
      );
    case "milk":
      return (
        <g>
          <polygon points="22,22 36,22 44,26 30,26" fill="#E8EFE7" stroke="#C8C3BA" strokeWidth="1.2" />
          <polygon points="22,22 28,13 38,13 36,22" fill="#FFFDF7" stroke="#C8C3BA" strokeWidth="1.2" />
          <rect x="22" y="22" width="14" height="27" fill="#FFFDF7" stroke="#C8C3BA" strokeWidth="1.2" />
          <polygon points="36,22 44,26 44,49 36,49" fill="#DCE5DD" stroke="#C8C3BA" strokeWidth="1.2" />
          <rect x="23" y="39" width="12" height="5" fill="#70D676" />
          <circle cx="27" cy="31" r="1.3" fill="#5D4232" />
          <circle cx="32" cy="31" r="1.3" fill="#5D4232" />
        </g>
      );
    case "daisy":
      return (
        <g>
          <circle cx="32" cy="18" r="6.5" fill="#FFFDF7" stroke="#E2D5C5" strokeWidth="1.2" />
          <circle cx="32" cy="46" r="6.5" fill="#FFFDF7" stroke="#E2D5C5" strokeWidth="1.2" />
          <circle cx="18" cy="32" r="6.5" fill="#FFFDF7" stroke="#E2D5C5" strokeWidth="1.2" />
          <circle cx="46" cy="32" r="6.5" fill="#FFFDF7" stroke="#E2D5C5" strokeWidth="1.2" />
          <circle cx="22" cy="22" r="6.5" fill="#FFFDF7" stroke="#E2D5C5" strokeWidth="1.2" />
          <circle cx="42" cy="22" r="6.5" fill="#FFFDF7" stroke="#E2D5C5" strokeWidth="1.2" />
          <circle cx="22" cy="42" r="6.5" fill="#FFFDF7" stroke="#E2D5C5" strokeWidth="1.2" />
          <circle cx="42" cy="42" r="6.5" fill="#FFFDF7" stroke="#E2D5C5" strokeWidth="1.2" />
          <circle cx="32" cy="32" r="7.5" fill="#F8D75E" />
          <circle cx="29.5" cy="31.5" r="1.1" fill="#6B533C" />
          <circle cx="34.5" cy="31.5" r="1.1" fill="#6B533C" />
        </g>
      );
    case "bunny":
      return (
        <g>
          <ellipse cx="26" cy="20" rx="4.2" ry="9" fill="#FFFFFF" stroke="#D8C9BA" strokeWidth="1.3" />
          <ellipse cx="38" cy="20" rx="4.2" ry="9" fill="#FFFFFF" stroke="#D8C9BA" strokeWidth="1.3" />
          <ellipse cx="26" cy="21" rx="2" ry="5" fill="#F8C6BF" />
          <ellipse cx="38" cy="21" rx="2" ry="5" fill="#F8C6BF" />
          <circle cx="32" cy="36" r="13" fill="#FFFFFF" stroke="#D8C9BA" strokeWidth="1.3" />
          <circle cx="27" cy="35" r="1.6" fill="#4A3528" />
          <circle cx="37" cy="35" r="1.6" fill="#4A3528" />
          <circle cx="23.5" cy="38.5" r="2.2" fill="#F7B7AE" />
          <circle cx="40.5" cy="38.5" r="2.2" fill="#F7B7AE" />
          <path d="M 30 39 Q 32 42 34 39" stroke="#4A3528" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </g>
      );
    case "kitty":
      return (
        <g>
          <polygon points="20,28 22,15 30,22" fill="#3D3835" />
          <polygon points="44,28 42,15 34,22" fill="#3D3835" />
          <circle cx="32" cy="35" r="13" fill="#3D3835" />
          <circle cx="27" cy="34" r="1.7" fill="#FFFDF7" />
          <circle cx="37" cy="34" r="1.7" fill="#FFFDF7" />
          <path d="M 30 38 Q 32 41 34 38" stroke="#FFFDF7" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </g>
      );
    case "heart":
      return (
        <path
          d="M 32 48 C 18 39 14 29 19 22 C 23 17 30 19 32 24 C 34 19 41 17 45 22 C 50 29 46 39 32 48 Z"
          fill="#F4716B"
        />
      );
    case "star":
      return (
        <path
          d="M 32 14 L 37 25 L 49 27 L 40 35 L 42 47 L 32 41 L 22 47 L 24 35 L 15 27 L 27 25 Z"
          fill="#F8D456"
          stroke="#E0B836"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      );
    case "avocado":
      return (
        <g>
          <path d="M 32 14 C 38 14 41 23 44 31 C 48 40 46 51 32 52 C 18 51 16 40 20 31 C 23 23 26 14 32 14 Z" fill="#6AC162" />
          <path d="M 32 18 C 36 18 39 25 41 31 C 44 38 42 47 32 48 C 22 47 20 38 23 31 C 25 25 28 18 32 18 Z" fill="#DDF092" />
          <circle cx="32" cy="39" r="7" fill="#9E6A44" />
          <circle cx="29" cy="29" r="1.4" fill="#465E42" />
          <circle cx="35" cy="29" r="1.4" fill="#465E42" />
        </g>
      );
    case "croissant":
      return (
        <g>
          <ellipse cx="32" cy="34" rx="18" ry="10" fill="#DDA672" />
          <ellipse cx="32" cy="33" rx="11" ry="12" fill="#E8B685" />
          <path d="M 24 25 Q 23 34 25 42 M 40 25 Q 41 34 39 42" stroke="#C58A54" strokeWidth="1.5" fill="none" />
          <circle cx="29" cy="33" r="1.3" fill="#5D3B22" />
          <circle cx="35" cy="33" r="1.3" fill="#5D3B22" />
        </g>
      );
    case "matcha":
      return (
        <g>
          <path d="M 22 26 L 42 26 L 39 49 L 25 49 Z" fill="#A6DD7E" stroke="#7EBA56" strokeWidth="1.5" />
          <ellipse cx="32" cy="26" rx="11" ry="3.5" fill="#FFFDF7" stroke="#D5C8B8" strokeWidth="1.2" />
          <line x1="34" y1="14" x2="32" y2="26" stroke="#4CD462" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="29" cy="37" r="1.4" fill="#465E42" />
          <circle cx="35" cy="37" r="1.4" fill="#465E42" />
        </g>
      );
    case "peach":
      return (
        <g>
          <path d="M 32 22 Q 40 13 44 18 Q 38 23 32 22 Z" fill="#6AC162" />
          <path d="M 32 21 C 22 17 15 27 17 38 C 19 48 29 52 32 52 C 35 52 45 48 47 38 C 49 27 42 17 32 21 Z" fill="#F99F8D" />
          <circle cx="27" cy="35" r="1.5" fill="#5D3B22" />
          <circle cx="37" cy="35" r="1.5" fill="#5D3B22" />
          <path d="M 30 40 Q 32 43 34 40" stroke="#5D3B22" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </g>
      );
    case "hero-tomato":
      return (
        <g>
          {/* Flowing golden cape */}
          <path d="M 16 32 Q 11 45 18 52 L 46 52 Q 53 45 48 32 Z" fill="#F8CF46" />
          {/* Tomato body */}
          <ellipse cx="32" cy="37" rx="15" ry="12.5" fill="#F04E3E" />
          {/* Leaf crown */}
          <path d="M 32 17 L 34 24 L 41 21 L 36 26 L 40 31 L 32 28 L 24 31 L 28 26 L 23 21 L 30 24 Z" fill="#249A47" />
          {/* Superhero mask band */}
          <rect x="20" y="33" width="24" height="5.5" rx="2.7" fill="#1B2B22" />
          <circle cx="27" cy="35.8" r="1.6" fill="#FFFFFF" />
          <circle cx="37" cy="35.8" r="1.6" fill="#FFFFFF" />
          <path d="M 29 42 Q 32 45 35 42" stroke="#1B2B22" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </g>
      );
    case "hero-broccoli":
      return (
        <g>
          {/* Golden royal crown */}
          <polygon points="23,21 25,12 29,17 32,11 35,17 39,12 41,21" fill="#F8CF46" stroke="#D9A31E" strokeWidth="1.2" strokeLinejoin="round" />
          {/* Stem */}
          <path d="M 28 38 L 26 52 Q 32 54 38 52 L 36 38 Z" fill="#8CCF52" />
          {/* Broccoli crown */}
          <circle cx="22" cy="32" r="8" fill="#249A47" />
          <circle cx="42" cy="32" r="8" fill="#249A47" />
          <circle cx="32" cy="26" r="9.5" fill="#32A84E" />
          <circle cx="27" cy="34" r="7.5" fill="#32A84E" />
          <circle cx="37" cy="34" r="7.5" fill="#32A84E" />
          <circle cx="28.5" cy="32" r="1.5" fill="#1B2B22" />
          <circle cx="35.5" cy="32" r="1.5" fill="#1B2B22" />
          <path d="M 29 36.5 Q 32 39.5 35 36.5" stroke="#1B2B22" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </g>
      );
    case "hero-carrot":
      return (
        <g>
          {/* Carrot leaves peeking under hat */}
          <path d="M 26 20 Q 22 14 25 11 Q 29 14 31 20 Z" fill="#249A47" />
          <path d="M 38 20 Q 42 14 39 11 Q 35 14 33 20 Z" fill="#3AB554" />
          {/* Carrot body */}
          <path d="M 21 25 C 21 20 43 20 43 25 C 43 34 36 53 32 55 C 28 53 21 34 21 25 Z" fill="#F58220" />
          {/* Explorer safari hat */}
          <ellipse cx="32" cy="23" rx="14" ry="3.5" fill="#D4A359" />
          <path d="M 23 23 C 23 16 41 16 41 23 Z" fill="#E6BC73" />
          {/* Explorer smile */}
          <circle cx="28" cy="33" r="1.5" fill="#1B2B22" />
          <circle cx="36" cy="33" r="1.5" fill="#1B2B22" />
          <path d="M 29 37.5 Q 32 40.5 35 37.5" stroke="#1B2B22" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </g>
      );
    case "hero-peas":
      return (
        <g>
          {/* Pod back */}
          <path d="M 11 36 Q 32 49 53 34 Q 56 32 54 39 Q 32 56 12 40 Z" fill="#5D9E34" />
          {/* Three happy peas */}
          <circle cx="21" cy="33" r="7.5" fill="#A8DF65" />
          <circle cx="32" cy="35" r="8" fill="#9ED95A" />
          <circle cx="43" cy="32" r="7.5" fill="#A8DF65" />
          {/* Pod front */}
          <path d="M 11 36 Q 32 45 53 35 Q 50 48 32 49 Q 15 48 11 36 Z" fill="#78B844" />
          {/* Faces */}
          <circle cx="19" cy="31.5" r="1.1" fill="#1B2B22" />
          <circle cx="23" cy="31.5" r="1.1" fill="#1B2B22" />
          <circle cx="30" cy="33" r="1.2" fill="#1B2B22" />
          <circle cx="34" cy="33" r="1.2" fill="#1B2B22" />
          <path d="M 29.5 36.5 Q 32 39 34.5 36.5" stroke="#1B2B22" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <circle cx="41" cy="30.5" r="1.1" fill="#1B2B22" />
          <circle cx="45" cy="30.5" r="1.1" fill="#1B2B22" />
        </g>
      );
    case "hero-mushroom":
      return (
        <g>
          {/* Stem */}
          <path d="M 25 36 L 23 51 Q 32 54 41 51 L 39 36 Z" fill="#F2E2CE" />
          {/* Whimsical spotted cap */}
          <path d="M 13 36 C 13 21 51 21 51 36 Z" fill="#F04E3E" />
          <circle cx="22" cy="29" r="3" fill="#FFFDF6" />
          <circle cx="33" cy="24" r="3.4" fill="#FFFDF6" />
          <circle cx="42" cy="30" r="2.6" fill="#FFFDF6" />
          {/* Golden sparkles */}
          <polygon points="15,18 16.5,21 19.5,22 16.5,23 15,26 13.5,23 10.5,22 13.5,21" fill="#F8CF46" />
          <polygon points="49,17 50.2,19.5 52.8,20.5 50.2,21.5 49,24 47.8,21.5 45.2,20.5 47.8,19.5" fill="#F8CF46" />
          {/* Face */}
          <circle cx="28.5" cy="43" r="1.4" fill="#4A3222" />
          <circle cx="35.5" cy="43" r="1.4" fill="#4A3222" />
          <path d="M 30 46.5 Q 32 49 34 46.5" stroke="#4A3222" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </g>
      );
    case "hero-egg":
      return (
        <g>
          {/* Floating golden halo */}
          <ellipse cx="32" cy="14" rx="9" ry="3" fill="none" stroke="#F8CF46" strokeWidth="2.4" />
          {/* Tiny angel wings */}
          <path d="M 20 34 Q 10 27 11 36 Q 12 42 20 40 Z" fill="#FFFFFF" stroke="#D5C8B8" strokeWidth="1.2" />
          <path d="M 44 34 Q 54 27 53 36 Q 52 42 44 40 Z" fill="#FFFFFF" stroke="#D5C8B8" strokeWidth="1.2" />
          {/* Plump cream egg body */}
          <path d="M 32 20 C 42 20 46 33 46 41 C 46 49 40 53 32 53 C 24 53 18 49 18 41 C 18 33 22 20 32 20 Z" fill="#FFFDF6" stroke="#E5D5BE" strokeWidth="1.5" />
          {/* Sunny yolk belly */}
          <circle cx="32" cy="41" r="7.5" fill="#F8CF46" />
          <circle cx="28" cy="30" r="1.5" fill="#4A3528" />
          <circle cx="36" cy="30" r="1.5" fill="#4A3528" />
          <path d="M 29.5 33.5 Q 32 36 34.5 33.5" stroke="#4A3528" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </g>
      );
  }
}
