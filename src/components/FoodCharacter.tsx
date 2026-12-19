"use client";

import React from "react";
import { FoodCharacterKind, MoodExpression } from "@/types/fridge";

interface FaceProps {
  cx: number;
  cy: number;
  scale?: number;
  mood?: MoodExpression;
  tilt?: number;
}

export function SimpleFace({ cx, cy, scale = 1, mood = "smile", tilt = 0 }: FaceProps) {
  const transform = `translate(${cx}, ${cy}) rotate(${tilt}) scale(${scale * 1.14})`;

  return (
    <g transform={transform} fill="none" stroke="#181818" strokeLinecap="round" strokeLinejoin="round">
      {/* Expressive Eyebrows for Worried / Sad states */}
      {(mood === "worried" || mood === "sad" || mood === "pout") && (
        <>
          <path d="M -9 -8 Q -6 -10 -3 -7" strokeWidth="1.9" />
          <path d="M 3 -7 Q 6 -10 9 -8" strokeWidth="1.9" />
        </>
      )}

      {/* Soft Rosy Cheeks for Happy / Smile / Cheeky */}
      {(mood === "happy" || mood === "smile" || mood === "cheeky") && (
        <>
          <ellipse cx="-10" cy="3.5" rx="2.6" ry="1.6" fill="#F48A82" fillOpacity="0.55" stroke="none" />
          <ellipse cx="10" cy="3.5" rx="2.6" ry="1.6" fill="#F48A82" fillOpacity="0.55" stroke="none" />
        </>
      )}

      {/* Eyes */}
      {mood === "cheeky" ? (
        <>
          <path d="M -8.5 -3 L -4 -0.5 L -8.5 2" strokeWidth="2.4" />
          <circle cx="6.2" cy="-1.5" r="2.2" fill="#181818" stroke="none" />
          <circle cx="6.8" cy="-2.2" r="0.7" fill="#FFFFFF" stroke="none" />
        </>
      ) : mood === "sad" || mood === "pout" ? (
        <>
          <circle cx="-6" cy="-1.5" r="2.3" fill="#181818" stroke="none" />
          <circle cx="-6.6" cy="-2.3" r="0.8" fill="#FFFFFF" stroke="none" />
          <circle cx="6" cy="-1.5" r="2.3" fill="#181818" stroke="none" />
          <circle cx="5.4" cy="-2.3" r="0.8" fill="#FFFFFF" stroke="none" />
          {/* Little worried teardrop */}
          <path d="M -8.5 2.5 Q -10.5 5.5 -8.5 6.8 Q -6.5 5.5 -8.5 2.5 Z" fill="#6EC1F8" stroke="none" />
        </>
      ) : mood === "worried" ? (
        <>
          <ellipse cx="-6" cy="-1.5" rx="2" ry="2.6" fill="#181818" stroke="none" />
          <circle cx="-6.5" cy="-2.3" r="0.7" fill="#FFFFFF" stroke="none" />
          <ellipse cx="6" cy="-1.5" rx="2" ry="2.6" fill="#181818" stroke="none" />
          <circle cx="5.5" cy="-2.3" r="0.7" fill="#FFFFFF" stroke="none" />
        </>
      ) : (
        <>
          <line x1="-6" y1="-4.2" x2="-6" y2="1.2" strokeWidth="2.6" />
          <line x1="6" y1="-4.2" x2="6" y2="1.2" strokeWidth="2.6" />
        </>
      )}

      {/* Mouth */}
      {mood === "happy" && (
        <>
          <path d="M -6.5 4.8 Q 0 13.5 6.5 4.8 Z" strokeWidth="2.2" fill="#181818" />
          <path d="M -3.5 8.5 Q 0 11.5 3.5 8.5" stroke="#FF8B82" strokeWidth="2.2" />
        </>
      )}
      {mood === "smile" && (
        <path d="M -6 5 Q 0 11.5 6 5" strokeWidth="2.4" />
      )}
      {mood === "surprised" && (
        <ellipse cx="0" cy="8.2" rx="4.2" ry="5.2" strokeWidth="2.3" fill="#181818" fillOpacity="0.1" />
      )}
      {mood === "worried" && (
        <path d="M -6.5 8 Q -3 5.2 0 8 Q 3 5.2 6.5 8" strokeWidth="2.3" />
      )}
      {(mood === "sad" || mood === "pout") && (
        <path d="M -5.5 9.5 Q 0 4 5.5 9.5" strokeWidth="2.4" />
      )}
      {mood === "cheeky" && (
        <path d="M -5 5.2 Q 1 10.5 7 4.2" strokeWidth="2.3" />
      )}
    </g>
  );
}

interface FoodCharacterProps {
  kind: FoodCharacterKind;
  mood?: MoodExpression;
  className?: string;
}

export function FoodCharacter({ kind, mood, className = "w-14 h-14" }: FoodCharacterProps) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      {renderFoodShape(kind, mood)}
    </svg>
  );
}

export function renderFoodShape(kind: FoodCharacterKind, mood?: MoodExpression) {
  switch (kind) {
    case "peas":
      return (
        <g>
          {/* Pod back */}
          <path
            d="M 8 44 Q 40 62 72 41 Q 75 40 77 37 Q 74 44 71 45 Q 40 71 9 49 Z"
            fill="#68A83B"
          />
          {/* Three peas */}
          <circle cx="24" cy="39" r="11" fill="#A8DF65" />
          <circle cx="40" cy="41" r="11.5" fill="#9ED95A" />
          <circle cx="56" cy="38" r="11" fill="#A8DF65" />
          {/* Pod front */}
          <path
            d="M 8 44 Q 24 54 40 53 Q 56 54 71 44 Q 68 62 40 63 Q 13 62 8 44 Z"
            fill="#78B844"
          />
          <SimpleFace cx={24} cy={38} scale={0.78} mood={mood ?? "surprised"} />
          <SimpleFace cx={40} cy={41} scale={0.62} mood="surprised" />
          <SimpleFace cx={56} cy={37} scale={0.78} mood={mood ?? "surprised"} />
        </g>
      );

    case "broccoli":
      return (
        <g>
          {/* Stem */}
          <path d="M 33 44 L 30 68 Q 40 71 50 68 L 47 44 Z" fill="#8CCF52" />
          {/* Florets */}
          <circle cx="25" cy="34" r="13" fill="#2A9443" />
          <circle cx="55" cy="34" r="13" fill="#2A9443" />
          <circle cx="40" cy="24" r="15" fill="#32A84E" />
          <circle cx="33" cy="36" r="12" fill="#32A84E" />
          <circle cx="48" cy="37" r="12" fill="#32A84E" />
          <SimpleFace cx={40} cy={34} scale={0.9} mood={mood ?? "happy"} />
        </g>
      );

    case "greens":
      return (
        <g>
          <path d="M 38 68 Q 22 50 22 30 Q 22 14 37 14 Q 52 14 52 32 Q 52 50 40 68 Z" fill="#2D9B48" />
          <path d="M 41 68 Q 34 52 35 34 Q 36 18 49 18 Q 62 18 62 35 Q 62 52 43 68 Z" fill="#3DB359" />
          <path d="M 38 66 L 37 26" stroke="#7FD88B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 43 66 L 49 28" stroke="#8EE099" strokeWidth="2.2" strokeLinecap="round" />
          <SimpleFace cx={47} cy={41} scale={0.85} mood={mood ?? "smile"} />
        </g>
      );

    case "pear":
      return (
        <g>
          <path d="M 40 16 Q 42 10 47 9" stroke="#6B4423" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M 42 14 Q 51 11 53 18 Q 46 21 42 14 Z" fill="#2D9B48" />
          <path
            d="M 40 16 C 49 16 51 28 55 37 C 61 48 61 67 40 68 C 19 67 19 48 25 37 C 29 28 31 16 40 16 Z"
            fill="#93C84B"
          />
          <SimpleFace cx={40} cy={47} scale={0.9} mood={mood ?? "happy"} />
        </g>
      );

    case "tomato":
      return (
        <g>
          <ellipse cx="40" cy="45" rx="25" ry="22" fill="#F04E3E" />
          {/* Green leafy star */}
          <path
            d="M 40 15 L 43 23 L 54 20 L 46 27 L 52 34 L 40 29 L 29 35 L 34 27 L 25 21 L 36 23 Z"
            fill="#2E9E46"
          />
          <SimpleFace cx={40} cy={48} scale={0.95} mood={mood ?? "pout"} />
        </g>
      );

    case "apple":
      return (
        <g>
          <path d="M 40 22 Q 40 14 44 11" stroke="#6B4423" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M 40 18 Q 30 11 27 18 Q 33 23 40 18 Z" fill="#2E9E46" />
          <path
            d="M 40 24 C 31 18 16 23 16 41 C 16 58 27 68 37 66 C 39 65.5 41 65.5 43 66 C 53 68 64 58 64 41 C 64 23 49 18 40 24 Z"
            fill="#E73F33"
          />
          <SimpleFace cx={40} cy={45} scale={0.92} mood={mood ?? "happy"} />
        </g>
      );

    case "carrot":
      return (
        <g>
          {/* Leafy top */}
          <path d="M 40 23 Q 34 10 27 14 Q 32 22 40 24 Z" fill="#2E9E46" />
          <path d="M 40 23 Q 41 7 47 10 Q 46 20 40 24 Z" fill="#3AB554" />
          <path d="M 40 24 Q 51 13 55 18 Q 49 25 40 25 Z" fill="#2E9E46" />
          {/* Body */}
          <path
            d="M 24 27 C 24 21 56 21 56 27 C 56 38 46 68 40 70 C 34 68 24 38 24 27 Z"
            fill="#F58220"
          />
          {/* Subtle flat lines */}
          <line x1="28" y1="36" x2="34" y2="36" stroke="#D96A0F" strokeWidth="2" strokeLinecap="round" />
          <line x1="46" y1="51" x2="50" y2="51" stroke="#D96A0F" strokeWidth="2" strokeLinecap="round" />
          <SimpleFace cx={40} cy={38} scale={0.88} mood={mood ?? "cheeky"} />
        </g>
      );

    case "banana":
      return (
        <g>
          <path d="M 27 12 L 32 18" stroke="#7A5629" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M 29 17 C 19 32 22 57 49 65 C 58 67 65 62 63 57 C 46 53 36 39 36 18 Z"
            fill="#F8CF46"
          />
          <circle cx="62" cy="59.5" r="2.2" fill="#7A5629" />
          <SimpleFace cx={37} cy={43} scale={0.78} tilt={-25} mood={mood ?? "smile"} />
        </g>
      );

    case "lemon":
      return (
        <g>
          <ellipse cx="40" cy="42" rx="24" ry="19" fill="#F8CF46" />
          <circle cx="16" cy="42" r="4.5" fill="#F8CF46" />
          <circle cx="64" cy="42" r="4.5" fill="#F8CF46" />
          <SimpleFace cx={40} cy={42} scale={0.92} mood={mood ?? "happy"} />
        </g>
      );

    case "cheese":
      return (
        <g>
          <path d="M 14 36 L 54 20 L 66 36 Z" fill="#FCE279" />
          <path d="M 14 36 L 66 36 L 66 60 L 14 60 Z" fill="#F6C338" />
          <circle cx="25" cy="45" r="4" fill="#E39D1E" />
          <circle cx="57" cy="43" r="3.5" fill="#E39D1E" />
          <circle cx="52" cy="55" r="3" fill="#E39D1E" />
          <SimpleFace cx={40} cy={48} scale={0.85} mood={mood ?? "smile"} />
        </g>
      );

    case "eggs":
      return (
        <g>
          {/* Three eggs in tray */}
          <ellipse cx="22" cy="40" rx="10" ry="13" fill="#F7DEC1" />
          <ellipse cx="40" cy="39" rx="10" ry="13" fill="#FCE9D2" />
          <ellipse cx="58" cy="40" rx="10" ry="13" fill="#F7DEC1" />
          {/* Tray */}
          <path d="M 9 47 L 71 47 L 67 60 L 13 60 Z" fill="#C9B8A3" />
          <SimpleFace cx={22} cy={38} scale={0.55} mood={mood ?? "smile"} />
          <SimpleFace cx={40} cy={37} scale={0.55} mood={mood ?? "happy"} />
          <SimpleFace cx={58} cy={38} scale={0.55} mood={mood ?? "smile"} />
        </g>
      );

    case "milk":
      return (
        <g>
          {/* Carton top & side */}
          <polygon points="24,25 46,25 56,30 34,30" fill="#E2E9EE" />
          <polygon points="24,25 35,14 48,14 46,25" fill="#F5F8FA" />
          <polygon points="46,25 48,14 56,22 56,30" fill="#CFD9E0" />
          {/* Carton front */}
          <rect x="24" y="25" width="22" height="41" rx="2" fill="#FFFFFF" />
          {/* Carton side */}
          <polygon points="46,25 56,30 56,66 46,66" fill="#DCE4EA" />
          {/* Fresh green stripe */}
          <rect x="24" y="54" width="22" height="6" fill="#249A47" />
          <SimpleFace cx={35} cy={41} scale={0.85} mood={mood ?? "happy"} />
        </g>
      );

    case "mushroom":
      return (
        <g>
          {/* Stem */}
          <path d="M 33 42 L 31 63 Q 40 67 49 63 L 47 42 Z" fill="#DFC9AF" />
          {/* Cap */}
          <ellipse cx="40" cy="33" rx="25" ry="16" fill="#8C593B" />
          {/* Star mark on cap */}
          <path d="M 40 23 L 43 29 L 49 32 L 43 35 L 40 41 L 37 35 L 31 32 L 37 29 Z" fill="#FBF8F1" />
          <SimpleFace cx={40} cy={53} scale={0.72} mood={mood ?? "surprised"} />
        </g>
      );

    case "garlic":
      return (
        <g>
          <path
            d="M 40 12 C 42 24 62 32 62 49 C 62 61 52 66 40 66 C 28 66 18 61 18 49 C 18 32 38 24 40 12 Z"
            fill="#F4F1EA"
          />
          <path d="M 30 33 Q 25 46 31 61" stroke="#E0DBD0" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M 50 33 Q 55 46 49 61" stroke="#E0DBD0" strokeWidth="2" fill="none" strokeLinecap="round" />
          <SimpleFace cx={40} cy={48} scale={0.9} mood={mood ?? "happy"} />
        </g>
      );

    case "potato":
      return (
        <g>
          <path
            d="M 21 36 C 20 22 33 15 44 17 C 56 19 62 33 59 50 C 56 64 43 68 31 65 C 21 62 22 49 21 36 Z"
            fill="#E8C284"
          />
          <line x1="29" y1="27" x2="34" y2="26" stroke="#CFA361" strokeWidth="2" strokeLinecap="round" />
          <line x1="50" y1="30" x2="54" y2="32" stroke="#CFA361" strokeWidth="2" strokeLinecap="round" />
          <SimpleFace cx={40} cy={44} scale={0.9} mood={mood ?? "smile"} />
        </g>
      );

    case "chicken":
      return (
        <g>
          {/* Cute cartoon drumstick bone tip */}
          <circle cx="57" cy="21" r="5" fill="#FFFDF7" />
          <circle cx="62" cy="27" r="5" fill="#FFFDF7" />
          <path d="M 42 36 L 56 23 L 60 28 L 46 41 Z" fill="#FFFDF7" />
          {/* Golden plump chicken drumstick */}
          <path
            d="M 18 45 C 14 34 24 22 36 24 C 45 26 51 35 48 44 C 45 55 24 58 18 45 Z"
            fill="#F4A867"
          />
          <ellipse cx="29" cy="31" rx="6" ry="3" transform="rotate(-18 29 31)" fill="#FAD0A6" />
          <SimpleFace cx={32} cy={40} scale={0.82} mood={mood ?? "happy"} />
        </g>
      );

    case "beef":
      return (
        <g>
          {/* Plump cut steak silhouette */}
          <path
            d="M 16 38 C 14 24 30 16 48 18 C 60 20 66 30 63 44 C 60 56 44 62 29 59 C 19 57 17 48 16 38 Z"
            fill="#D94B43"
          />
          {/* Creamy marbling rib rim */}
          <path
            d="M 22 25 C 34 21 50 22 57 29"
            stroke="#FCE4DE"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="52" cy="37" r="5" fill="#FFFDF7" />
          <SimpleFace cx={35} cy={42} scale={0.86} mood={mood ?? "cheeky"} />
        </g>
      );

    case "salmon":
      return (
        <g>
          {/* Coral salmon fillet wedge */}
          <path
            d="M 15 44 C 16 27 32 19 50 21 C 61 23 66 33 63 45 C 58 55 25 57 15 44 Z"
            fill="#FA8A6B"
          />
          {/* Crisp light fat stripes */}
          <path d="M 24 28 Q 27 39 23 49" stroke="#FFDAD0" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M 52 24 Q 55 36 51 48" stroke="#FFDAD0" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <SimpleFace cx={39} cy={38} scale={0.86} mood={mood ?? "happy"} />
        </g>
      );
  }
}
