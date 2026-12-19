import { MoodExpression } from "@/types/fridge";

export interface ShelfLifeEstimate {
  known: boolean;
  days: number | null;
  tip: string;
}

export type FreshnessTier = "soon" | "week" | "fresh";

export interface FreshnessMeta {
  tier: FreshnessTier;
  hpPercent: number;
  barColor: string;
  barBg: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  label: string;
  mood: MoodExpression;
}

/** Whether an ingredient is approaching expiration and still within a safe rescue window (1–3 days). */
export function isRescueEligible(daysLeft: number | null): boolean {
  return daysLeft !== null && daysLeft >= 1 && daysLeft <= 3;
}

/** Whether an ingredient has reached or passed its shelf-life estimate (never recommend in recipes). */
export function isPastShelfLife(daysLeft: number | null): boolean {
  return daysLeft !== null && daysLeft <= 0;
}

/** Compute fridge shelf tier and RPG-style freshness HP bar metrics from remaining days. */
export function getFreshnessMeta(daysLeft: number | null): FreshnessMeta {
  if (daysLeft === null) {
    return {
      tier: "soon",
      hpPercent: 18,
      barColor: "#EE4330",
      barBg: "#FDECEB",
      badgeBg: "#FFF1EB",
      badgeText: "#D93C27",
      badgeBorder: "#F6B4A6",
      label: "Needs Date",
      mood: "surprised",
    };
  }

  if (daysLeft <= 3) {
    const hpMap = [6, 16, 26, 36];
    const hpPercent = hpMap[Math.max(0, Math.min(3, daysLeft))];
    return {
      tier: "soon",
      hpPercent,
      barColor: daysLeft <= 1 ? "#E02819" : "#EE5236",
      barBg: "#FDECEB",
      badgeBg: "#FDECEB",
      badgeText: "#D93C27",
      badgeBorder: "#F5C5C0",
      label: daysLeft <= 0 ? "Past Est." : "Eat First",
      mood: daysLeft <= 1 ? "sad" : "worried",
    };
  }

  if (daysLeft <= 7) {
    const hpPercent = 45 + (daysLeft - 4) * 8; // 4d=45%, 5d=53%, 6d=61%, 7d=69%
    return {
      tier: "week",
      hpPercent,
      barColor: "#F2A922",
      barBg: "#FFF4DF",
      badgeBg: "#FFF4DF",
      badgeText: "#B96D09",
      badgeBorder: "#F4D9A2",
      label: "This Week",
      mood: "smile",
    };
  }

  const hpPercent = Math.min(100, 76 + Math.round(((daysLeft - 8) / 13) * 24));
  return {
    tier: "fresh",
    hpPercent,
    barColor: "#4CD462",
    barBg: "#E6F8E9",
    badgeBg: "#EBF9ED",
    badgeText: "#2B7C3A",
    badgeBorder: "#B3E8BC",
    label: "Super Fresh",
    mood: "happy",
  };
}

interface ShelfLifeRule {
  keywords: string[];
  days: number;
  tip: string;
}

const SHELF_LIFE_RULES: ShelfLifeRule[] = [
  { keywords: ["tomato", "cherry tomato"], days: 5, tip: "Keep stem-up; use within 5 days" },
  { keywords: ["carrot"], days: 14, tip: "Crisp in drawer up to 2 weeks" },
  { keywords: ["broccoli", "cauliflower"], days: 4, tip: "Best steamed or roasted within 4 days" },
  { keywords: ["green", "spinach", "lettuce", "kale", "arugula", "salad"], days: 3, tip: "Delicate leaves; enjoy within 3 days" },
  { keywords: ["pea", "snap pea", "snow pea"], days: 5, tip: "Sweet pods stay crisp for 5 days" },
  { keywords: ["egg"], days: 21, tip: "Store in carton on middle shelf (~3 wks)" },
  { keywords: ["milk", "oat milk", "almond milk"], days: 7, tip: "Keep chilled on upper shelf (~7 days)" },
  { keywords: ["apple"], days: 14, tip: "Chilled apples stay crunchy for 2 weeks" },
  { keywords: ["pear"], days: 6, tip: "Sweet & juicy within 6 days" },
  { keywords: ["banana"], days: 4, tip: "Best eaten within 4 days" },
  { keywords: ["lemon", "lime", "orange", "citrus"], days: 14, tip: "Citrus keeps well for 2 weeks" },
  { keywords: ["cheese", "cheddar", "mozzarella", "brie"], days: 14, tip: "Wrap tightly; lasts ~2 weeks" },
  { keywords: ["mushroom", "shiitake"], days: 3, tip: "Breathable bag; use within 3 days" },
  { keywords: ["garlic"], days: 21, tip: "Whole bulbs last 3+ weeks" },
  { keywords: ["potato", "sweet potato"], days: 21, tip: "Cool & dry spot for 3 weeks" },
  { keywords: ["strawberry", "berry", "blueberry", "raspberry"], days: 3, tip: "Rinse right before eating (~3 days)" },
  { keywords: ["avocado"], days: 4, tip: "Ripe avocado keeps 3–4 days chilled" },
  { keywords: ["yogurt", "butter", "cream"], days: 10, tip: "Keep sealed in dairy zone (~10 days)" },
  { keywords: ["bread", "baguette", "croissant", "bun"], days: 4, tip: "Best fresh within 4 days" },
  { keywords: ["chicken", "beef", "pork", "fish", "salmon", "shrimp", "meat"], days: 2, tip: "Cook or freeze within 2 days" },
  { keywords: ["tofu"], days: 5, tip: "Keep submerged in fresh water (~5 days)" },
  { keywords: ["cucumber", "pepper", "bell pepper", "zucchini"], days: 7, tip: "Crisper drawer keeps it fresh ~7 days" },
];

export function estimateShelfLife(name: string): ShelfLifeEstimate {
  const lower = name.trim().toLowerCase();
  for (const rule of SHELF_LIFE_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return {
        known: true,
        days: rule.days,
        tip: rule.tip,
      };
    }
  }
  return {
    known: false,
    days: null,
    tip: "Unknown item — enter shelf life manually",
  };
}
