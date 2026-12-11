import { FoodCharacterKind } from "@/types/fridge";
import { MagnetPresetId } from "@/types/dressup";

export const STORAGE_STREAK_KEY = "build-your-fridge-fresh-streak-v2";

export type ExclusiveMagnetId = Extract<
  MagnetPresetId,
  | "hero-tomato"
  | "hero-broccoli"
  | "hero-carrot"
  | "hero-peas"
  | "hero-mushroom"
  | "hero-egg"
>;

export interface ExclusiveMagnetSpec {
  id: ExclusiveMagnetId;
  label: string;
  tagline: string;
  accentBg: string;
  accentText: string;
}

export const EXCLUSIVE_STREAK_MAGNETS: ExclusiveMagnetSpec[] = [
  {
    id: "hero-tomato",
    label: "Tomato Hero",
    tagline: "Defender of ripe veggies",
    accentBg: "#FCE7E3",
    accentText: "#D93C27",
  },
  {
    id: "hero-broccoli",
    label: "Broccoli King",
    tagline: "Royalty of crisp greens",
    accentBg: "#E5F6E8",
    accentText: "#1E843C",
  },
  {
    id: "hero-carrot",
    label: "Carrot Explorer",
    tagline: "Seeker of zero-waste meals",
    accentBg: "#FFF1E2",
    accentText: "#C75E0D",
  },
  {
    id: "hero-peas",
    label: "Pea Friends",
    tagline: "Three buddies in a happy pod",
    accentBg: "#EFF9DC",
    accentText: "#4A7D1E",
  },
  {
    id: "hero-mushroom",
    label: "Magic Mushroom",
    tagline: "Cozy forest pantry charm",
    accentBg: "#F7EFEA",
    accentText: "#7C4B32",
  },
  {
    id: "hero-egg",
    label: "Egg Angel",
    tagline: "Guardian of morning breakfasts",
    accentBg: "#FFF4CF",
    accentText: "#9A6E0C",
  },
];

export type WasteCheckStatus = "zero_waste" | "had_waste";

export interface DailyCheckInRecord {
  dateKey: string; // YYYY-MM-DD (local time)
  status: WasteCheckStatus;
  stampKind: FoodCharacterKind;
  checkedAt: string;
}

export interface FreshStreakState {
  recordsByDate: Record<string, DailyCheckInRecord>;
  unlockedMagnetIds: ExclusiveMagnetId[];
  lastClaimDateKey: string | null;
  cookingLogsByDate: Record<string, number>;
}

export function createDemoInitialStreakState(
  now: Date = new Date()
): FreshStreakState {
  const todayKey = toLocalDateKey(now);
  const recordsByDate: Record<string, DailyCheckInRecord> = {};
  // Pre-seed the 6 consecutive days before today so Today starts at 6/7 days ready to demo!
  for (let offset = 6; offset >= 1; offset--) {
    const key = addDaysToKey(todayKey, -offset);
    recordsByDate[key] = {
      dateKey: key,
      status: "zero_waste",
      stampKind: pickStampForDate(key),
      checkedAt: new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - offset,
        19,
        0,
        0
      ).toISOString(),
    };
  }
  return {
    recordsByDate,
    // Unlock 2 exclusive limited-edition magnets ready for demo right away!
    unlockedMagnetIds: ["hero-tomato", "hero-broccoli"],
    lastClaimDateKey: null,
    cookingLogsByDate: {},
  };
}

export const INITIAL_STREAK_STATE: FreshStreakState = {
  recordsByDate: {},
  unlockedMagnetIds: ["hero-tomato", "hero-broccoli"],
  lastClaimDateKey: null,
  cookingLogsByDate: {},
};

const STAMP_POOL: FoodCharacterKind[] = [
  "tomato",
  "broccoli",
  "carrot",
  "peas",
  "mushroom",
  "eggs",
  "pear",
];

/** Formats a Date in local calendar YYYY-MM-DD without UTC timezone drift. */
export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseLocalDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDaysToKey(key: string, deltaDays: number): string {
  const dt = parseLocalDateKey(key);
  dt.setDate(dt.getDate() + deltaDays);
  return toLocalDateKey(dt);
}

export function formatReadableDate(key: string): string {
  const dt = parseLocalDateKey(key);
  return dt.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export interface WeekDaySlot {
  dateKey: string;
  shortDay: string; // Mon..Sun
  dayNum: number;
  isToday: boolean;
  isFuture: boolean;
}

const SHORT_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Returns Monday through Sunday for the real week containing referenceDate. */
export function getCurrentWeekDays(referenceDate: Date = new Date()): WeekDaySlot[] {
  const todayKey = toLocalDateKey(referenceDate);
  const localRef = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  // getDay(): 0 = Sun, 1 = Mon .. 6 = Sat -> offset back to Monday
  const jsDay = localRef.getDay();
  const offsetToMon = jsDay === 0 ? -6 : 1 - jsDay;
  const monday = new Date(localRef);
  monday.setDate(localRef.getDate() + offsetToMon);

  return SHORT_WEEKDAYS.map((shortDay, idx) => {
    const slotDate = new Date(monday);
    slotDate.setDate(monday.getDate() + idx);
    const key = toLocalDateKey(slotDate);
    return {
      dateKey: key,
      shortDay,
      dayNum: slotDate.getDate(),
      isToday: key === todayKey,
      isFuture: key > todayKey,
    };
  });
}

export function pickStampForDate(dateKey: string): FoodCharacterKind {
  const num = parseLocalDateKey(dateKey).getDate();
  return STAMP_POOL[num % STAMP_POOL.length];
}

export interface StreakSnapshot {
  todayKey: string;
  todayRecord: DailyCheckInRecord | null;
  cookingCountToday: number;
  consecutiveZeroWasteDays: number;
  cycleDays: number; // 0..7 toward current limited-edition reward
  canClaimReward: boolean;
  claimedToday: boolean;
  nextRewardMagnet: ExclusiveMagnetSpec | null;
}

export function computeStreakSnapshot(
  state: FreshStreakState,
  now: Date = new Date()
): StreakSnapshot {
  const todayKey = toLocalDateKey(now);
  const todayRecord = state.recordsByDate[todayKey] ?? null;
  const cookingCountToday = state.cookingLogsByDate[todayKey] ?? 0;

  // Walk backwards day-by-day on real calendar dates.
  // If today is logged as had_waste, active consecutive streak is 0.
  // If today is unchecked, check from yesterday so yesterday's streak stays alive until checked in.
  let consecutive = 0;
  if (todayRecord?.status !== "had_waste") {
    let cursor = todayRecord?.status === "zero_waste" ? todayKey : addDaysToKey(todayKey, -1);
    while (state.recordsByDate[cursor]?.status === "zero_waste") {
      // Stop counting days already consumed by the previous reward claim if lastClaimDateKey was set
      if (state.lastClaimDateKey && cursor <= state.lastClaimDateKey) {
        break;
      }
      consecutive += 1;
      cursor = addDaysToKey(cursor, -1);
      if (consecutive >= 365) break;
    }
  }

  const claimedToday = state.lastClaimDateKey === todayKey;
  const nextRewardMagnet =
    EXCLUSIVE_STREAK_MAGNETS.find(
      (m) => !state.unlockedMagnetIds.includes(m.id)
    ) ?? null;

  const cycleDays = Math.min(7, consecutive);
  const canClaimReward =
    cycleDays >= 7 && nextRewardMagnet !== null && !claimedToday;

  return {
    todayKey,
    todayRecord,
    cookingCountToday,
    consecutiveZeroWasteDays: consecutive,
    cycleDays,
    canClaimReward,
    claimedToday,
    nextRewardMagnet,
  };
}

export function loadFreshStreakState(): FreshStreakState {
  if (typeof window === "undefined") return createDemoInitialStreakState();
  try {
    const raw = window.localStorage.getItem(STORAGE_STREAK_KEY);
    if (!raw) {
      const demo = createDemoInitialStreakState();
      saveFreshStreakState(demo);
      return demo;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return createDemoInitialStreakState();
    return {
      recordsByDate:
        parsed.recordsByDate && typeof parsed.recordsByDate === "object"
          ? parsed.recordsByDate
          : {},
      unlockedMagnetIds: Array.isArray(parsed.unlockedMagnetIds)
        ? parsed.unlockedMagnetIds
        : ["hero-tomato", "hero-broccoli"],
      lastClaimDateKey:
        typeof parsed.lastClaimDateKey === "string"
          ? parsed.lastClaimDateKey
          : null,
      cookingLogsByDate:
        parsed.cookingLogsByDate && typeof parsed.cookingLogsByDate === "object"
          ? parsed.cookingLogsByDate
          : {},
    };
  } catch {
    return createDemoInitialStreakState();
  }
}

export function resetDemoStreakState(): FreshStreakState {
  const demo = createDemoInitialStreakState();
  saveFreshStreakState(demo);
  return demo;
}

export function saveFreshStreakState(state: FreshStreakState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_STREAK_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Logs a cooking confirmation for today WITHOUT automatically marking zero waste
 * and without granting extra streak days for multiple cooks on the same calendar date.
 */
export function recordCookSessionToday(now: Date = new Date()): FreshStreakState {
  const current = loadFreshStreakState();
  const todayKey = toLocalDateKey(now);
  const nextCount = (current.cookingLogsByDate[todayKey] ?? 0) + 1;
  const updated: FreshStreakState = {
    ...current,
    cookingLogsByDate: {
      ...current.cookingLogsByDate,
      [todayKey]: nextCount,
    },
  };
  saveFreshStreakState(updated);
  return updated;
}

export function setDailyWasteCheckIn(
  state: FreshStreakState,
  dateKey: string,
  status: WasteCheckStatus
): FreshStreakState {
  const existing = state.recordsByDate[dateKey];
  const updated: FreshStreakState = {
    ...state,
    recordsByDate: {
      ...state.recordsByDate,
      [dateKey]: {
        dateKey,
        status,
        stampKind: existing?.stampKind ?? pickStampForDate(dateKey),
        checkedAt: new Date().toISOString(),
      },
    },
  };
  saveFreshStreakState(updated);
  return updated;
}

export function claimWeeklyMagnetReward(
  state: FreshStreakState,
  now: Date = new Date()
): { updated: FreshStreakState; unlocked: ExclusiveMagnetSpec | null } {
  const snap = computeStreakSnapshot(state, now);
  if (!snap.canClaimReward || !snap.nextRewardMagnet) {
    return { updated: state, unlocked: null };
  }
  const updated: FreshStreakState = {
    ...state,
    unlockedMagnetIds: state.unlockedMagnetIds.includes(snap.nextRewardMagnet.id)
      ? state.unlockedMagnetIds
      : [...state.unlockedMagnetIds, snap.nextRewardMagnet.id],
    lastClaimDateKey: snap.todayKey,
  };
  saveFreshStreakState(updated);
  return { updated, unlocked: snap.nextRewardMagnet };
}
