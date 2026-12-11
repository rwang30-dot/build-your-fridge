import React from "react";
import { CookingPot, Droplets, Flame, Sparkles, Utensils } from "lucide-react";
import { CookingStepIcon, DishVisualStyle } from "@/data/recipeGenerator";

/** Large, detailed flat-vector finished dish illustrations for the cookbook carousel. */
export function FinishedDishIllustration({
  dishType,
  className = "w-56 h-40",
}: {
  dishType: DishVisualStyle;
  className?: string;
}) {
  switch (dishType) {
    case "skillet":
      return (
        <svg viewBox="0 0 240 176" className={className} aria-hidden="true">
          {/* Soft Cream Trivet Circle */}
          <circle cx="112" cy="100" r="68" fill="#FFFDF7" fillOpacity="0.65" />
          {/* Wooden Spoon Resting on Side */}
          <g transform="translate(166, 26) rotate(22)">
            <rect x="7" y="24" width="6" height="58" rx="3" fill="#D49E6A" />
            <ellipse cx="10" cy="15" rx="9" ry="13" fill="#E3B382" />
          </g>
          {/* Long Skillet Handle */}
          <path d="M 164 102 L 222 80" stroke="#4B3529" strokeWidth="14" strokeLinecap="round" />
          <path d="M 176 97 L 218 81" stroke="#8C6B57" strokeWidth="6" strokeLinecap="round" />
          {/* Cast Iron Skillet */}
          <ellipse cx="108" cy="110" rx="74" ry="40" fill="#4B3529" />
          <ellipse cx="108" cy="101" rx="74" ry="38" fill="#6B4F3F" />
          <ellipse cx="108" cy="101" rx="64" ry="31" fill="#FFE699" />
          {/* Fluffy Golden Egg Folds */}
          <circle cx="84" cy="98" r="17" fill="#F8CF46" />
          <circle cx="116" cy="92" r="19" fill="#FAD95F" />
          <circle cx="102" cy="109" r="16" fill="#F5C338" />
          <circle cx="136" cy="104" r="14" fill="#F8CF46" />
          {/* Blistered Tomato Wedges & Seeds */}
          <circle cx="76" cy="90" r="11" fill="#F04E3E" />
          <circle cx="75" cy="90" r="6" fill="#FF7B6B" />
          <circle cx="138" cy="95" r="10" fill="#F04E3E" />
          <circle cx="137" cy="95" r="5" fill="#FF7B6B" />
          <circle cx="96" cy="118" r="8" fill="#F04E3E" />
          {/* Fresh Herbs & Pepper */}
          <ellipse cx="105" cy="84" rx="8" ry="4.5" fill="#4CD462" transform="rotate(-18 105 84)" />
          <ellipse cx="122" cy="112" rx="7" ry="4" fill="#249A47" transform="rotate(24 122 112)" />
          <ellipse cx="70" cy="108" rx="6" ry="3.5" fill="#4CD462" transform="rotate(-10 70 108)" />
          <circle cx="94" cy="94" r="1.8" fill="#4B3529" />
          <circle cx="118" cy="98" r="1.8" fill="#4B3529" />
          <circle cx="108" cy="105" r="1.8" fill="#4B3529" />
          {/* Gentle Steam Curls */}
          <path d="M 80 42 Q 74 28 84 16" stroke="#CBB59D" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M 114 34 Q 122 20 112 8" stroke="#CBB59D" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M 142 44 Q 148 30 138 18" stroke="#CBB59D" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );

    case "soup":
      return (
        <svg viewBox="0 0 240 176" className={className} aria-hidden="true">
          {/* Soft Cream Placemat */}
          <ellipse cx="120" cy="138" rx="88" ry="26" fill="#FFFDF7" fillOpacity="0.65" />
          {/* Pot Side Handles */}
          <path d="M 46 86 C 24 82, 24 108, 46 108" fill="none" stroke="#C73220" strokeWidth="11" strokeLinecap="round" />
          <path d="M 194 86 C 216 82, 216 108, 194 108" fill="none" stroke="#C73220" strokeWidth="11" strokeLinecap="round" />
          {/* Enamel Pot Belly */}
          <path d="M 44 82 Q 120 108 196 82 L 187 138 Q 120 160 53 138 Z" fill="#F04E3E" />
          <path d="M 60 114 Q 120 132 180 114" fill="none" stroke="#FF8475" strokeWidth="5" strokeLinecap="round" strokeOpacity="0.55" />
          {/* Rim */}
          <ellipse cx="120" cy="82" rx="76" ry="27" fill="#FFF4ED" />
          {/* Creamy Broth */}
          <ellipse cx="120" cy="83" rx="66" ry="21" fill="#FFB94D" />
          {/* Cream Swirl */}
          <path d="M 80 84 Q 108 71 142 82 Q 126 95 96 89" fill="none" stroke="#FFFDF7" strokeWidth="5" strokeLinecap="round" />
          {/* Croutons, Carrot Rounds & Herbs */}
          <rect x="106" y="70" width="12" height="10" rx="2.5" fill="#F7D594" transform="rotate(-12 106 70)" />
          <rect x="128" y="75" width="11" height="9" rx="2.5" fill="#EBB864" transform="rotate(14 128 75)" />
          <circle cx="86" cy="79" r="6.5" fill="#F58220" />
          <circle cx="152" cy="83" r="6" fill="#F58220" />
          <ellipse cx="118" cy="87" rx="7" ry="4" fill="#4CD462" transform="rotate(-16 118 87)" />
          <circle cx="98" cy="91" r="4" fill="#4CD462" />
          {/* Ladle Handle Peeking Out */}
          <path d="M 156 76 L 194 34" stroke="#9BB3A4" strokeWidth="7" strokeLinecap="round" />
          {/* Rising Steam */}
          <path d="M 88 38 Q 82 24 92 12" stroke="#CBB59D" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M 122 30 Q 130 16 120 4" stroke="#CBB59D" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M 150 40 Q 158 26 148 14" stroke="#CBB59D" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );

    case "toast":
      return (
        <svg viewBox="0 0 240 176" className={className} aria-hidden="true">
          {/* Plate & Gingham Napkin Corner */}
          <polygon points="30,122 92,98 112,150 48,162" fill="#8CDFA1" fillOpacity="0.45" />
          <ellipse cx="122" cy="112" rx="86" ry="38" fill="#FFFDF7" />
          <ellipse cx="122" cy="110" rx="68" ry="27" fill="#FFF4DB" />
          {/* Back Toast Slice */}
          <path d="M 74 96 L 136 52 L 182 96 Z" fill="#D99B4E" />
          <path d="M 86 92 L 136 60 L 170 92 Z" fill="#FCE5AE" />
          {/* Front Golden Toast Triangle */}
          <path d="M 58 110 L 116 58 L 174 110 Z" fill="#E8AC5E" />
          <path d="M 72 104 L 116 68 L 160 104 Z" fill="#FFF0C4" />
          {/* Gooey Melted Cheddar Waves */}
          <path d="M 80 100 Q 96 120 112 103 Q 128 122 144 102 Q 154 112 158 100 Z" fill="#F8CF46" />
          {/* Tomato Slices & Fresh Basil */}
          <circle cx="102" cy="92" r="9.5" fill="#F04E3E" />
          <circle cx="126" cy="95" r="9" fill="#F04E3E" />
          <ellipse cx="115" cy="82" rx="9" ry="5" fill="#4CD462" transform="rotate(-18 115 82)" />
          <ellipse cx="138" cy="84" rx="7" ry="4" fill="#249A47" transform="rotate(20 138 84)" />
        </svg>
      );

    case "smoothie":
      return (
        <svg viewBox="0 0 240 176" className={className} aria-hidden="true">
          {/* Mint Coaster */}
          <ellipse cx="120" cy="148" rx="56" ry="16" fill="#FFFDF7" fillOpacity="0.7" />
          {/* Coral Striped Straw */}
          <path d="M 134 54 L 158 14" stroke="#F04E3E" strokeWidth="8" strokeLinecap="round" />
          <path d="M 140 44 L 146 34 M 150 28 L 155 20" stroke="#FFFDF7" strokeWidth="4" strokeLinecap="round" />
          {/* Tall Frosted Glass */}
          <path d="M 78 50 L 162 50 L 150 144 Q 120 156 90 144 Z" fill="#FFFDF7" />
          {/* Layered Smoothie */}
          <path d="M 83 66 L 157 66 L 146 140 Q 120 150 94 140 Z" fill="#F7A198" />
          <path d="M 89 108 Q 120 118 151 108 L 146 140 Q 120 150 94 140 Z" fill="#F58074" />
          {/* Cream Foam Cloud */}
          <circle cx="102" cy="62" r="14" fill="#FFFDF7" />
          <circle cx="122" cy="56" r="16" fill="#FFFDF7" />
          <circle cx="140" cy="63" r="13" fill="#FFFDF7" />
          {/* Lemon/Banana Rim Wheel & Mint */}
          <circle cx="82" cy="52" r="14" fill="#F8CF46" />
          <circle cx="82" cy="52" r="10" fill="#FFF0A8" />
          <ellipse cx="128" cy="48" rx="9" ry="5" fill="#4CD462" transform="rotate(14 128 48)" />
          <circle cx="110" cy="48" r="7" fill="#F04E3E" />
        </svg>
      );

    case "bowl":
    default:
      return (
        <svg viewBox="0 0 240 176" className={className} aria-hidden="true">
          {/* Woven Coaster & Chopsticks */}
          <ellipse cx="120" cy="142" rx="84" ry="22" fill="#FFFDF7" fillOpacity="0.65" />
          <path d="M 152 44 L 214 22" stroke="#D49E6A" strokeWidth="5" strokeLinecap="round" />
          <path d="M 156 54 L 218 38" stroke="#C28852" strokeWidth="5" strokeLinecap="round" />
          {/* Bowl Foot */}
          <path d="M 92 134 L 148 134 L 142 146 L 98 146 Z" fill="#249A47" />
          {/* Inner Rim & Rice/Greens Base */}
          <ellipse cx="120" cy="80" rx="76" ry="28" fill="#FFFDF7" />
          <ellipse cx="120" cy="82" rx="68" ry="22" fill="#FFF5DA" />
          {/* Lush Broccoli, Carrots, Tomatoes & Soft-Egg Half Inside Bowl */}
          <circle cx="84" cy="70" r="14" fill="#4CD462" />
          <circle cx="96" cy="64" r="12" fill="#6EE081" />
          <circle cx="74" cy="76" r="10" fill="#32B84A" />
          <circle cx="152" cy="74" r="12" fill="#F58220" />
          <circle cx="138" cy="66" r="10" fill="#FFA44D" />
          <ellipse cx="120" cy="76" rx="16" ry="12" fill="#FFFDF7" />
          <circle cx="120" cy="77" r="7" fill="#F8CF46" />
          <circle cx="102" cy="83" r="10" fill="#F04E3E" />
          <circle cx="144" cy="86" r="8" fill="#4CD462" />
          {/* Sesame Seeds */}
          <circle cx="110" cy="64" r="1.5" fill="#C99E67" />
          <circle cx="130" cy="62" r="1.5" fill="#C99E67" />
          {/* Front Ceramic Bowl Belly */}
          <path d="M 44 80 Q 120 110 196 80 C 192 122, 162 140, 120 140 C 78 140, 48 122, 44 80 Z" fill="#4CD462" />
          <path d="M 58 106 Q 120 128 182 106" fill="none" stroke="#FFFDF7" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
  }
}

/** Simple flat-vector icon for pantry staples on horizontal ingredient row. */
export function PantryIngredientIcon({
  name,
  className = "w-9 h-9",
}: {
  name: string;
  className?: string;
}) {
  const s = name.toLowerCase();

  if (s.includes("oil") || s.includes("soy")) {
    const color = s.includes("soy") ? "#5D4232" : "#B5D84A";
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <rect x="20" y="6" width="8" height="6" rx="1.5" fill="#C49A6C" />
        <path d="M 19 12 L 29 12 L 33 22 L 33 39 Q 24 42 15 39 L 15 22 Z" fill="#FFFDF7" />
        <rect x="17" y="24" width="14" height="13" rx="3" fill={color} />
      </svg>
    );
  }

  if (s.includes("butter") || s.includes("cheese")) {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <ellipse cx="24" cy="34" rx="18" ry="6" fill="#FFFDF7" />
        <rect x="13" y="20" width="22" height="12" rx="3" fill="#F8CF46" />
      </svg>
    );
  }

  if (s.includes("broth") || s.includes("rice") || s.includes("oat")) {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <ellipse cx="24" cy="22" rx="15" ry="7" fill="#FFFDF7" />
        <ellipse cx="24" cy="22" rx="12" ry="5" fill={s.includes("broth") ? "#F5B84D" : "#FFF6E3"} />
        <path d="M 9 22 C 10 34, 17 38, 24 38 C 31 38, 38 34, 39 22 Z" fill="#E8C6A8" />
      </svg>
    );
  }

  if (s.includes("bread")) {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <path d="M 10 21 C 10 12, 38 12, 38 21 L 35 37 L 13 37 Z" fill="#E5A85C" />
        <path d="M 14 22 C 14 16, 34 16, 34 22 L 32 34 L 16 34 Z" fill="#FCE8BF" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="17" y="10" width="14" height="6" rx="2.5" fill="#9BB3A4" />
      <rect x="14" y="16" width="20" height="23" rx="6" fill="#FFFDF7" />
      <rect x="17" y="23" width="14" height="12" rx="3" fill="#F8E2A6" />
    </svg>
  );
}

/** Clean, minimal icon badge for individual step cards on the cooking page. */
export function CookingStepBadge({
  icon,
  stepNumber,
  done,
}: {
  icon: CookingStepIcon;
  stepNumber: number;
  done?: boolean;
}) {
  const styles: Record<
    CookingStepIcon,
    { bg: string; text: string; Icon: React.ComponentType<{ className?: string }> }
  > = {
    prep: { bg: "bg-[#FCE7E3]", text: "text-[#D93C27]", Icon: Utensils },
    pour: { bg: "bg-[#E7F4FC]", text: "text-[#2277B5]", Icon: Droplets },
    heat: { bg: "bg-[#FFF0DB]", text: "text-[#C97310]", Icon: Flame },
    cook: { bg: "bg-[#FFF4CF]", text: "text-[#9A6E0C]", Icon: CookingPot },
    finish: { bg: "bg-[#E5F6E8]", text: "text-[#249A47]", Icon: Sparkles },
  };

  const cfg = styles[icon];
  const IconComp = cfg.Icon;

  return (
    <div className="flex flex-col items-center gap-1 shrink-0">
      <div
        className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-colors ${
          done ? "bg-[#249A47] text-white" : `${cfg.bg} ${cfg.text}`
        }`}
      >
        <IconComp className="w-5 h-5" />
      </div>
      <span className="text-[11px] font-semibold text-[#5C6B62]">
        Step {stepNumber}
      </span>
    </div>
  );
}
