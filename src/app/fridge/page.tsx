"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  Eraser,
  Lock,
  Palette,
  Pencil,
  RotateCcw,
  Smile,
  Sparkles,
  Sticker,
  Trash2,
  Undo2,
} from "lucide-react";
import {
  FridgeColorId,
  FridgeDecorId,
  FridgeDressUpState,
  FridgeExpressionId,
  MagnetPresetId,
  PlacedMagnet,
} from "@/types/dressup";
import {
  FRIDGE_COLORS,
  FRIDGE_DECORS,
  FRIDGE_EXPRESSIONS,
  INITIAL_DRESSUP_STATE,
  MAGNET_CATALOG,
} from "@/data/dressupCatalog";
import { StorybookFridgeStage, renderFridgeFace } from "@/components/StorybookFridgeStage";
import { StorybookMagnetArt } from "@/components/StorybookMagnetArt";
import { ScanItemModal } from "@/components/ScanItemModal";
import {
  EXCLUSIVE_STREAK_MAGNETS,
  ExclusiveMagnetId,
  INITIAL_STREAK_STATE,
  loadFreshStreakState,
} from "@/data/freshStreak";

const STORAGE_DRESSUP_KEY = "build-your-fridge-dressup-v2";
const STORAGE_DRAWING_KEY = "build-your-fridge-drawing-v1";

type StudioTab = "color" | "face" | "magnets" | "decor" | "draw";

const BRUSH_COLORS = [
  { name: "Cocoa", hex: "#5D4232" },
  { name: "Green", hex: "#4CD462" },
  { name: "Tomato", hex: "#F2391F" },
  { name: "Lemon", hex: "#F6D85D" },
  { name: "Sky", hex: "#7AB8E0" },
  { name: "Cream", hex: "#FFFDF7" },
];

const BRUSH_SIZES = [
  { label: "Fine", size: 3 },
  { label: "Medium", size: 6 },
  { label: "Chubby", size: 12 },
];

export default function FridgeDressUpPage() {
  const [dressUp, setDressUp] = useState<FridgeDressUpState>(INITIAL_DRESSUP_STATE);
  const [drawingDataUrl, setDrawingDataUrl] = useState<string | null>(null);
  const [drawingHistory, setDrawingHistory] = useState<Array<string | null>>([]);
  const [hydrated, setHydrated] = useState(false);

  const [activeTab, setActiveTab] = useState<StudioTab>("color");
  const [scanOpen, setScanOpen] = useState(false);
  const [unlockedExclusiveIds, setUnlockedExclusiveIds] = useState<ExclusiveMagnetId[]>(
    INITIAL_STREAK_STATE.unlockedMagnetIds
  );
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  // Drawing brush state
  const [brushColor, setBrushColor] = useState("#5D4232");
  const [brushSize, setBrushSize] = useState(6);
  const [isEraser, setIsEraser] = useState(false);

  useEffect(() => {
    try {
      const savedDress = window.localStorage.getItem(STORAGE_DRESSUP_KEY);
      if (savedDress) {
        const parsed = JSON.parse(savedDress);
        if (parsed && typeof parsed === "object") {
          setDressUp({ ...INITIAL_DRESSUP_STATE, ...parsed });
        }
      }
      const savedDraw = window.localStorage.getItem(STORAGE_DRAWING_KEY);
      if (savedDraw) {
        setDrawingDataUrl(savedDraw);
      }

      const streakState = loadFreshStreakState();
      setUnlockedExclusiveIds(streakState.unlockedMagnetIds);

      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      if (
        tabParam === "magnets" ||
        tabParam === "color" ||
        tabParam === "face" ||
        tabParam === "decor" ||
        tabParam === "draw"
      ) {
        setActiveTab(tabParam);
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
      window.localStorage.setItem(STORAGE_DRESSUP_KEY, JSON.stringify(dressUp));
    } catch {
      // Ignore storage quota errors
    }
  }, [dressUp, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (drawingDataUrl) {
        window.localStorage.setItem(STORAGE_DRAWING_KEY, drawingDataUrl);
      } else {
        window.localStorage.removeItem(STORAGE_DRAWING_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [drawingDataUrl, hydrated]);

  const handleSelectColor = (color: FridgeColorId) => {
    setDressUp((prev) => ({ ...prev, color, doorOpen: false }));
  };

  const handleSelectExpression = (expression: FridgeExpressionId) => {
    setDressUp((prev) => ({ ...prev, expression, doorOpen: false }));
  };

  const handleToggleDecor = (decorId: FridgeDecorId) => {
    setDressUp((prev) => {
      const exists = prev.decors.includes(decorId);
      return {
        ...prev,
        decors: exists
          ? prev.decors.filter((d) => d !== decorId)
          : [...prev.decors, decorId],
      };
    });
  };

  const handlePlacePresetMagnet = (kind: MagnetPresetId, label: string) => {
    const newMagnet: PlacedMagnet = {
      id: `mag-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      kind,
      label,
      x: 22 + Math.round(Math.random() * 56),
      y: 44 + Math.round(Math.random() * 38),
      rotate: Math.round(Math.random() * 18 - 9),
    };
    setDressUp((prev) => ({
      ...prev,
      doorOpen: false,
      magnets: [...prev.magnets, newMagnet],
    }));
  };

  const handleAddScannedMagnet = (magnet: Omit<PlacedMagnet, "id">) => {
    const placed: PlacedMagnet = {
      ...magnet,
      id: `scan-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    };
    setDressUp((prev) => ({
      ...prev,
      doorOpen: false,
      magnets: [...prev.magnets, placed],
    }));
  };

  const handleMoveMagnet = (id: string, x: number, y: number) => {
    setDressUp((prev) => ({
      ...prev,
      magnets: prev.magnets.map((m) => (m.id === id ? { ...m, x, y } : m)),
    }));
  };

  const handleRemoveMagnet = (id: string) => {
    setDressUp((prev) => ({
      ...prev,
      magnets: prev.magnets.filter((m) => m.id !== id),
    }));
  };

  const handleCommitDrawing = (nextUrl: string) => {
    setDrawingHistory((prev) => [...prev.slice(-19), drawingDataUrl]);
    setDrawingDataUrl(nextUrl);
  };

  const handleUndoDrawing = () => {
    if (drawingHistory.length === 0) return;
    const prevUrl = drawingHistory[drawingHistory.length - 1];
    setDrawingHistory((prev) => prev.slice(0, -1));
    setDrawingDataUrl(prevUrl);
  };

  const handleClearDrawing = () => {
    if (!drawingDataUrl) return;
    setDrawingHistory((prev) => [...prev.slice(-19), drawingDataUrl]);
    setDrawingDataUrl(null);
  };

  const handleReset = () => {
    setDressUp(INITIAL_DRESSUP_STATE);
    setDrawingHistory([]);
    setDrawingDataUrl(null);
  };

  const isDrawMode = activeTab === "draw" && !dressUp.doorOpen;

  return (
    <div className="tile-wall-bg flex-1 flex flex-col h-full min-h-0 text-[#5D4232] overflow-hidden">
      {/* Top Storybook Header */}
      <header className="px-4 pt-4 pb-1 flex items-center justify-between z-20">
        <Link
          href="/"
          aria-label="Back to welcome screen"
          className="w-9 h-9 rounded-full bg-[#FFFDF7] border-[1.5px] border-[#DFC1AA] flex items-center justify-center text-[#5D4232] hover:border-[#4CD462]"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div className="text-center">
          <h1 className="font-hand-brush text-[30px] leading-none text-[#4CD462]">
            Dress Up Fridge
          </h1>
          <p className="font-hand-pen text-[15px] leading-none text-[#7E6857] mt-0.5">
            {isDrawMode
              ? "draw directly on the fridge!"
              : dressUp.doorOpen
              ? "peeking inside!"
              : "drag magnets on the door"}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleReset}
            title="Reset dress up"
            aria-label="Reset dress up"
            className="w-8 h-8 rounded-full bg-[#FFFDF7] border-[1.5px] border-[#DFC1AA] flex items-center justify-center text-[#7E6857] hover:text-[#5D4232]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setScanOpen(true)}
            title="Scan Item"
            aria-label="Scan Item"
            className="w-8 h-8 rounded-full bg-[#FFFDF7] border-[1.5px] border-[#4CD462] flex items-center justify-center text-[#359E47] hover:bg-[#F1FBF2]"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>
          <Link
            href="/groceries"
            className="h-9 px-3.5 rounded-full bg-[#4CD462] hover:bg-[#3CC052] text-white text-xs font-bold flex items-center justify-center"
          >
            Done
          </Link>
        </div>
      </header>

      {/* Center Interactive Storybook Fridge Stage (Enlarged) */}
      <section className="flex-1 min-h-0 relative flex flex-col items-center justify-end pt-1">
        <StorybookFridgeStage
          dressUp={dressUp}
          isDrawMode={isDrawMode}
          brushColor={brushColor}
          brushSize={brushSize}
          isEraser={isEraser}
          drawingDataUrl={drawingDataUrl}
          onCommitDrawing={handleCommitDrawing}
          onMoveMagnet={handleMoveMagnet}
          onRemoveMagnet={handleRemoveMagnet}
          onToggleDoor={() => setDressUp((prev) => ({ ...prev, doorOpen: !prev.doorOpen }))}
        />
      </section>

      {/* Bottom Dress-Up Studio Tray on Warm Cream Tabletop */}
      <section className="shrink-0 max-h-[235px] bg-[#FCF9F1] px-4 pt-2 pb-4 flex flex-col justify-between z-20">
        {/* Studio Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2">
          {(
            [
              { id: "color", label: "Color", icon: Palette },
              { id: "face", label: "Face", icon: Smile },
              { id: "magnets", label: "Magnets", icon: Sticker },
              { id: "decor", label: "Decor", icon: Sparkles },
              { id: "draw", label: "Draw", icon: Pencil },
            ] as Array<{ id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }>
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (dressUp.doorOpen) {
                    setDressUp((prev) => ({ ...prev, doorOpen: false }));
                  }
                }}
                className={`shrink-0 h-9 px-3 rounded-full border-[1.5px] text-xs font-bold flex items-center gap-1.5 transition-colors ${
                  active
                    ? "bg-[#4CD462] border-[#4CD462] text-white"
                    : "bg-[#FFFDF7] border-[#DFC1AA] text-[#5D4232]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active Studio Panel */}
        <div className="flex-1 overflow-y-auto no-scrollbar py-1">
          {/* 1. COLOR PALETTE */}
          {activeTab === "color" && (
            <div className="grid grid-cols-3 gap-2.5">
              {FRIDGE_COLORS.map((c) => {
                const active = dressUp.color === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectColor(c.id)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-2xl border-2 text-left transition-colors ${
                      active
                        ? "bg-white border-[#4CD462]"
                        : "bg-[#FFFDF7] border-[#EAD9CA] hover:border-[#CCA387]"
                    }`}
                  >
                    <span
                      className="w-7 h-7 rounded-full border-2 shrink-0"
                      style={{ backgroundColor: c.body, borderColor: c.border }}
                    />
                    <span className="text-xs font-bold text-[#5D4232] truncate">{c.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 2. FRIDGE EXPRESSIONS */}
          {activeTab === "face" && (
            <div className="grid grid-cols-3 gap-2.5">
              {FRIDGE_EXPRESSIONS.map((exp) => {
                const active = dressUp.expression === exp.id;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => handleSelectExpression(exp.id)}
                    className={`flex flex-col items-center p-2 rounded-2xl border-2 transition-colors ${
                      active
                        ? "bg-white border-[#4CD462]"
                        : "bg-[#FFFDF7] border-[#EAD9CA] hover:border-[#CCA387]"
                    }`}
                  >
                    <svg viewBox="-42 -22 84 48" className="w-16 h-10">
                      {renderFridgeFace(exp.id)}
                    </svg>
                    <span className="text-xs font-bold text-[#5D4232] mt-0.5">{exp.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 3. FRIDGE MAGNETS & SCAN CTA */}
          {activeTab === "magnets" && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#7E6857]">
                  Tap to stick ({dressUp.magnets.length} on door)
                </span>
                <button
                  type="button"
                  onClick={() => setScanOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#359E47] hover:underline"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Scan Item to Make Magnet
                </button>
              </div>

              {/* Exclusive Fresh Streak Reward Magnets */}
              <div className="rounded-2xl bg-[#FFFDF7] border-[1.5px] border-[#EAD9CA] p-2 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#249A47]">
                    Fresh Streak Rewards ({unlockedExclusiveIds.length}/{EXCLUSIVE_STREAK_MAGNETS.length})
                  </span>
                  <Link
                    href="/streak"
                    className="text-[11px] font-bold text-[#D93C27] hover:underline"
                  >
                    Earn more →
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {EXCLUSIVE_STREAK_MAGNETS.map((m) => {
                    const isUnlocked = unlockedExclusiveIds.includes(m.id);
                    return isUnlocked ? (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handlePlacePresetMagnet(m.id, m.label)}
                        className="flex flex-col items-center p-1.5 rounded-xl bg-[#E5F6E8]/70 border-[1.5px] border-[#4CD462] active:scale-95 transition-transform"
                      >
                        <StorybookMagnetArt kind={m.id} className="w-10 h-10" />
                        <span className="text-[10px] font-bold text-[#1B2B22] mt-0.5 truncate max-w-full">
                          {m.label}
                        </span>
                      </button>
                    ) : (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          setLockedNotice(
                            `${m.label}: complete 7 zero-waste days in Fresh Streak to unlock!`
                          )
                        }
                        aria-label={`${m.label} locked`}
                        className="flex flex-col items-center p-1.5 rounded-xl bg-[#F4EFE4] border-[1.5px] border-[#DFD5C5] opacity-85"
                      >
                        <StorybookMagnetArt kind={m.id} locked className="w-10 h-10" />
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#7E6857] mt-0.5 truncate max-w-full">
                          <Lock className="w-2.5 h-2.5 shrink-0" />
                          {m.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {lockedNotice && (
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FFF4CF] px-2.5 py-1.5 text-[11px] text-[#5D491B]">
                    <span className="font-semibold">{lockedNotice}</span>
                    <Link
                      href="/streak"
                      className="shrink-0 font-bold text-[#249A47] hover:underline"
                    >
                      Open
                    </Link>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-4 gap-2">
                {MAGNET_CATALOG.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handlePlacePresetMagnet(m.id, m.label)}
                    className="flex flex-col items-center p-1.5 rounded-2xl bg-[#FFFDF7] border-[1.5px] border-[#EAD9CA] hover:border-[#4CD462] active:scale-95 transition-transform"
                  >
                    <StorybookMagnetArt kind={m.id} className="w-10 h-10" />
                    <span className="text-xs font-semibold text-[#5D4232] mt-0.5">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 4. FRIDGE DECORATIONS */}
          {activeTab === "decor" && (
            <div className="grid grid-cols-2 gap-2">
              {FRIDGE_DECORS.map((d) => {
                const active = dressUp.decors.includes(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => handleToggleDecor(d.id)}
                    className={`flex items-center justify-between p-3 rounded-2xl border-2 text-left transition-colors ${
                      active
                        ? "bg-[#F1FBF2] border-[#4CD462]"
                        : "bg-[#FFFDF7] border-[#EAD9CA] hover:border-[#CCA387]"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-extrabold text-[#5D4232]">{d.label}</p>
                      <p className="text-xs text-[#7E6857]">{d.desc}</p>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                        active ? "bg-[#4CD462] text-white" : "bg-[#EFE1D4] text-[#7E6857]"
                      }`}
                    >
                      {active ? "✓" : "+"}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setScanOpen(true)}
                className="flex items-center justify-between p-3 rounded-2xl border-2 border-dashed border-[#4CD462] bg-[#FFFDF7] text-left"
              >
                <div>
                  <p className="text-xs font-extrabold text-[#359E47]">Scan Custom</p>
                  <p className="text-xs text-[#7E6857]">Photo → ornament</p>
                </div>
                <Camera className="w-5 h-5 text-[#4CD462]" />
              </button>
            </div>
          )}

          {/* 5. DRAW ON FRIDGE */}
          {activeTab === "draw" && (
            <div className="space-y-3">
              {/* Colors + Eraser */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {BRUSH_COLORS.map((c) => {
                    const active = !isEraser && brushColor === c.hex;
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => {
                          setBrushColor(c.hex);
                          setIsEraser(false);
                        }}
                        aria-label={`Brush color ${c.name}`}
                        className={`w-8 h-8 rounded-full border-2 transition-transform ${
                          active
                            ? "border-[#4CD462] scale-110 ring-2 ring-[#4CD462]/30"
                            : "border-[#DFC1AA]"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setIsEraser((prev) => !prev)}
                  className={`h-8 px-3 rounded-full border-[1.5px] text-xs font-bold flex items-center gap-1 ${
                    isEraser
                      ? "bg-[#5D4232] border-[#5D4232] text-white"
                      : "bg-[#FFFDF7] border-[#DFC1AA] text-[#5D4232]"
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" />
                  Eraser
                </button>
              </div>

              {/* Brush Size + Undo / Clear */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {BRUSH_SIZES.map((b) => {
                    const active = brushSize === b.size;
                    return (
                      <button
                        key={b.label}
                        type="button"
                        onClick={() => setBrushSize(b.size)}
                        className={`h-8 px-3 rounded-full border text-xs font-bold flex items-center gap-1.5 ${
                          active
                            ? "bg-[#F1FBF2] border-[#4CD462] text-[#359E47]"
                            : "bg-[#FFFDF7] border-[#EAD9CA] text-[#5D4232]"
                        }`}
                      >
                        <span
                          className="rounded-full bg-current"
                          style={{
                            width: Math.min(10, b.size + 2),
                            height: Math.min(10, b.size + 2),
                          }}
                        />
                        {b.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleUndoDrawing}
                    disabled={drawingHistory.length === 0}
                    aria-label="Undo stroke"
                    className="h-8 px-2.5 rounded-full bg-[#FFFDF7] border border-[#DFC1AA] text-xs font-bold text-[#5D4232] disabled:opacity-40 flex items-center gap-1"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    Undo
                  </button>
                  <button
                    type="button"
                    onClick={handleClearDrawing}
                    disabled={!drawingDataUrl}
                    aria-label="Clear drawing"
                    className="h-8 px-2.5 rounded-full bg-[#FDECEB] border border-[#F5C5C0] text-xs font-bold text-[#F2391F] disabled:opacity-40 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Scan Item Modal */}
      {scanOpen && (
        <ScanItemModal
          onClose={() => setScanOpen(false)}
          onAddMagnet={handleAddScannedMagnet}
        />
      )}
    </div>
  );
}
