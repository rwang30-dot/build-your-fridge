"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { SimpleFace } from "@/components/FoodCharacter";

interface ChopVeggiesGameProps {
  onClose: () => void;
  onCompleteStep?: () => void;
}

type VeggieType = "carrot" | "broccoli";

interface BoardVeggie {
  id: string;
  type: VeggieType;
  label: string;
  xPct: number;
  yPct: number;
  baseTilt: number;
}

const BOARD_VEGGIES: BoardVeggie[] = [
  { id: "carrot-1", type: "carrot", label: "Carrot", xPct: 28, yPct: 28, baseTilt: -10 },
  { id: "broccoli-1", type: "broccoli", label: "Broccoli", xPct: 72, yPct: 27, baseTilt: 8 },
  { id: "broccoli-2", type: "broccoli", label: "Broccoli", xPct: 29, yPct: 72, baseTilt: -6 },
  { id: "carrot-2", type: "carrot", label: "Carrot", xPct: 71, yPct: 73, baseTilt: 10 },
];

const CONFETTI_SPECS = [
  { left: "10%", delay: "0s", color: "#4CD462", w: 10, h: 6 },
  { left: "24%", delay: "0.25s", color: "#F04E3E", w: 8, h: 8 },
  { left: "40%", delay: "0.1s", color: "#F8CF46", w: 11, h: 6 },
  { left: "58%", delay: "0.45s", color: "#4CD462", w: 9, h: 9 },
  { left: "74%", delay: "0.18s", color: "#F58220", w: 10, h: 6 },
  { left: "88%", delay: "0.35s", color: "#F04E3E", w: 8, h: 8 },
];

function distToSegmentSq(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    return (px - x1) * (px - x1) + (py - y1) * (py - y1);
  }
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  return (px - projX) * (px - projX) + (py - projY) * (py - projY);
}

function ChoppingCarrotArt({ cuts }: { cuts: number }) {
  if (cuts === 0) {
    return (
      <svg viewBox="0 0 110 86" className="w-28 h-22 overflow-visible" aria-hidden="true">
        {/* Leafy green tops */}
        <path d="M 24 42 Q 8 28 11 21 Q 18 27 26 39 Z" fill="#2E9E46" />
        <path d="M 25 41 Q 5 41 7 33 Q 15 35 26 41 Z" fill="#3AB554" />
        <path d="M 25 44 Q 10 56 14 62 Q 21 55 27 45 Z" fill="#2E9E46" />
        {/* Whole horizontal plump carrot */}
        <path
          d="M 24 27 C 19 27 19 57 24 57 C 44 57 93 48 97 42 C 93 36 44 27 24 27 Z"
          fill="#F58220"
        />
        <line x1="39" y1="31" x2="39" y2="37" stroke="#D96A0F" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="65" y1="47" x2="65" y2="52" stroke="#D96A0F" strokeWidth="2.4" strokeLinecap="round" />
        <SimpleFace cx={46} cy={42} scale={0.85} mood="surprised" />
        {/* Dashed chop guide */}
        <line
          x1="57"
          y1="20"
          x2="57"
          y2="66"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (cuts === 1) {
    return (
      <svg viewBox="0 0 124 86" className="w-30 h-22 overflow-visible animate-pop" aria-hidden="true">
        {/* Left half shifted left */}
        <g transform="translate(-7, -1) rotate(-4 34 42)">
          <path d="M 22 42 Q 7 29 10 22 Q 16 28 24 39 Z" fill="#2E9E46" />
          <path d="M 23 41 Q 4 41 6 33 Q 14 35 24 41 Z" fill="#3AB554" />
          <path d="M 23 44 Q 8 55 12 61 Q 19 54 25 45 Z" fill="#2E9E46" />
          <path
            d="M 22 27 C 17 27 17 57 22 57 L 55 54 L 55 30 Z"
            fill="#F58220"
          />
          <ellipse cx="55" cy="42" rx="4.5" ry="12" fill="#FFAF5F" />
          <SimpleFace cx={37} cy={42} scale={0.78} mood="happy" />
        </g>

        {/* Right tip half shifted right */}
        <g transform="translate(8, 2) rotate(5 82 42)">
          <ellipse cx="64" cy="42" rx="4.2" ry="11.5" fill="#FFAF5F" />
          <path
            d="M 64 30.5 C 82 33 102 38 106 42 C 102 46 82 51 64 53.5 Z"
            fill="#F58220"
          />
          <line x1="79" y1="35" x2="79" y2="40" stroke="#D96A0F" strokeWidth="2.2" strokeLinecap="round" />
        </g>

        {/* Second chop guide */}
        <line
          x1="36"
          y1="20"
          x2="36"
          y2="66"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // cuts >= 2: 5 distinct carrot coin slices resting on the cutting board
  return (
    <svg viewBox="0 0 124 86" className="w-30 h-22 overflow-visible animate-pop" aria-hidden="true">
      {/* Leafy trimmings */}
      <g transform="translate(4, 24) rotate(-14 14 16)">
        <path d="M 20 18 Q 5 8 8 2 Q 15 6 22 16 Z" fill="#2E9E46" />
        <path d="M 20 20 Q 3 22 6 15 Q 13 15 22 19 Z" fill="#3AB554" />
      </g>
      {/* Carrot Coin 1 */}
      <g transform="translate(26, 18)">
        <circle cx="14" cy="14" r="13" fill="#F58220" />
        <circle cx="14" cy="14" r="7.5" fill="#FFAF5F" />
        <SimpleFace cx={14} cy={14} scale={0.55} mood="happy" />
      </g>
      {/* Carrot Coin 2 */}
      <g transform="translate(56, 12)">
        <circle cx="13" cy="13" r="12" fill="#F58220" />
        <circle cx="13" cy="13" r="6.8" fill="#FFAF5F" />
      </g>
      {/* Carrot Coin 3 */}
      <g transform="translate(32, 46)">
        <circle cx="13.5" cy="13.5" r="12.5" fill="#F58220" />
        <circle cx="13.5" cy="13.5" r="7" fill="#FFAF5F" />
      </g>
      {/* Carrot Coin 4 */}
      <g transform="translate(65, 42)">
        <circle cx="12.5" cy="12.5" r="11.5" fill="#F58220" />
        <circle cx="12.5" cy="12.5" r="6.5" fill="#FFAF5F" />
        <SimpleFace cx={12.5} cy={12.5} scale={0.52} mood="happy" />
      </g>
      {/* Tip piece */}
      <path d="M 94 28 C 106 31 114 35 116 38 C 113 42 103 45 94 45 Z" fill="#F58220" />
    </svg>
  );
}

function ChoppingBroccoliArt({ cuts }: { cuts: number }) {
  if (cuts === 0) {
    return (
      <svg viewBox="0 0 100 92" className="w-26 h-24 overflow-visible" aria-hidden="true">
        {/* Stem */}
        <path d="M 41 48 L 37 78 Q 50 82 63 78 L 59 48 Z" fill="#8CCF52" />
        {/* Florets */}
        <circle cx="30" cy="36" r="16" fill="#2A9443" />
        <circle cx="70" cy="36" r="16" fill="#2A9443" />
        <circle cx="50" cy="24" r="18" fill="#32A84E" />
        <circle cx="40" cy="39" r="14" fill="#32A84E" />
        <circle cx="61" cy="39" r="14" fill="#32A84E" />
        <SimpleFace cx={50} cy={36} scale={0.92} mood="surprised" />
        {/* Dashed chop line */}
        <line
          x1="50"
          y1="8"
          x2="50"
          y2="82"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (cuts === 1) {
    return (
      <svg viewBox="0 0 116 92" className="w-28 h-24 overflow-visible animate-pop" aria-hidden="true">
        {/* Left half crown */}
        <g transform="translate(-8, 0) rotate(-7 38 48)">
          <path d="M 38 46 L 35 76 L 49 77 L 49 46 Z" fill="#8CCF52" />
          <path d="M 49 46 L 49 77" stroke="#C7EEA0" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="29" cy="36" r="14" fill="#2A9443" />
          <circle cx="43" cy="26" r="14" fill="#32A84E" />
          <circle cx="38" cy="40" r="12" fill="#32A84E" />
          <SimpleFace cx={37} cy={36} scale={0.74} mood="happy" />
        </g>

        {/* Right half crown */}
        <g transform="translate(8, 2) rotate(7 78 48)">
          <path d="M 67 46 L 67 77 L 80 76 L 77 46 Z" fill="#8CCF52" />
          <path d="M 67 46 L 67 77" stroke="#C7EEA0" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="85" cy="36" r="14" fill="#2A9443" />
          <circle cx="72" cy="26" r="14" fill="#32A84E" />
          <circle cx="77" cy="40" r="12" fill="#32A84E" />
        </g>

        {/* Second chop guide */}
        <line
          x1="22"
          y1="44"
          x2="94"
          y2="44"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // cuts >= 2: 4 cute mini broccoli florets on the cutting board
  return (
    <svg viewBox="0 0 116 92" className="w-28 h-24 overflow-visible animate-pop" aria-hidden="true">
      {/* Floret 1 */}
      <g transform="translate(12, 8) rotate(-10 20 20)">
        <rect x="16" y="22" width="8" height="14" rx="3" fill="#8CCF52" />
        <circle cx="14" cy="18" r="8" fill="#2A9443" />
        <circle cx="26" cy="18" r="8" fill="#2A9443" />
        <circle cx="20" cy="13" r="9.5" fill="#32A84E" />
        <SimpleFace cx={20} cy={17} scale={0.54} mood="happy" />
      </g>
      {/* Floret 2 */}
      <g transform="translate(56, 6) rotate(12 20 20)">
        <rect x="16" y="22" width="8" height="13" rx="3" fill="#8CCF52" />
        <circle cx="14" cy="18" r="7.5" fill="#2A9443" />
        <circle cx="26" cy="18" r="7.5" fill="#2A9443" />
        <circle cx="20" cy="13" r="9" fill="#32A84E" />
      </g>
      {/* Floret 3 */}
      <g transform="translate(14, 48) rotate(8 20 20)">
        <rect x="16" y="21" width="8" height="13" rx="3" fill="#8CCF52" />
        <circle cx="14" cy="17" r="7.5" fill="#2A9443" />
        <circle cx="25" cy="17" r="7.5" fill="#2A9443" />
        <circle cx="19.5" cy="12" r="9" fill="#32A84E" />
      </g>
      {/* Floret 4 */}
      <g transform="translate(58, 46) rotate(-8 20 20)">
        <rect x="16" y="21" width="8" height="14" rx="3" fill="#8CCF52" />
        <circle cx="14" cy="17" r="8" fill="#2A9443" />
        <circle cx="26" cy="17" r="8" fill="#2A9443" />
        <circle cx="20" cy="12" r="9.5" fill="#32A84E" />
        <SimpleFace cx={20} cy={16} scale={0.54} mood="happy" />
      </g>
    </svg>
  );
}

export function ChopVeggiesGame({ onClose, onCompleteStep }: ChopVeggiesGameProps) {
  const [cutsMap, setCutsMap] = useState<Record<string, number>>({});
  const [muted, setMuted] = useState(false);
  const [swipeHint, setSwipeHint] = useState<string | null>(null);
  const [knifeState, setKnifeState] = useState<{
    visible: boolean;
    x: number;
    y: number;
    angle: number;
    chopping: boolean;
  }>({
    visible: false,
    x: 160,
    y: 160,
    angle: -22,
    chopping: false,
  });
  const [trail, setTrail] = useState<Array<{ x: number; y: number }>>([]);
  const [cutFlashId, setCutFlashId] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);

  const boardRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const pointerDownRef = useRef(false);
  const prevPctRef = useRef<{ x: number; y: number } | null>(null);
  const prevPxRef = useRef<{ x: number; y: number } | null>(null);
  const strokeDistRef = useRef(0);
  const lastCutAtRef = useRef<Record<string, number>>({});

  const totalCutsNeeded = BOARD_VEGGIES.length * 2;
  const totalCutsDone = BOARD_VEGGIES.reduce(
    (sum, v) => sum + Math.min(2, cutsMap[v.id] ?? 0),
    0
  );
  const veggiesCompleted = BOARD_VEGGIES.filter(
    (v) => (cutsMap[v.id] ?? 0) >= 2
  ).length;
  const progressPct = Math.round((totalCutsDone / totalCutsNeeded) * 100);
  const allChopped = totalCutsDone >= totalCutsNeeded;

  const ensureAudioCtx = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!audioCtxRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (Ctx) {
        audioCtxRef.current = new Ctx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playChopSound = useCallback(() => {
    if (muted) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // Wooden cutting board thump
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.065);
      oscGain.gain.setValueAtTime(0.18, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.075);

      // Crisp veggie snap (filtered noise burst)
      const bufSize = Math.floor(ctx.sampleRate * 0.045);
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1900, now);
      filter.Q.setValueAtTime(1.4, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.16, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
    } catch {
      // Ignore audio errors
    }
  }, [ensureAudioCtx, muted]);

  const playCelebrationChime = useCallback(() => {
    if (muted) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const base = ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, base + idx * 0.08);
        gain.gain.setValueAtTime(0.001, base + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.12, base + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, base + idx * 0.08 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(base + idx * 0.08);
        osc.stop(base + idx * 0.08 + 0.28);
      });
    } catch {
      // Ignore audio errors
    }
  }, [ensureAudioCtx, muted]);

  useEffect(() => {
    if (allChopped) {
      const t = window.setTimeout(() => {
        setShowCelebration(true);
        playCelebrationChime();
      }, 420);
      return () => window.clearTimeout(t);
    }
  }, [allChopped, playCelebrationChime]);

  const handleReplay = () => {
    setCutsMap({});
    setShowCelebration(false);
    setCutFlashId(null);
    setSwipeHint(null);
    setTrail([]);
  };

  const toBoardCoords = (clientX: number, clientY: number) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const xPx = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const yPx = Math.max(0, Math.min(rect.height, clientY - rect.top));
    return {
      xPx,
      yPx,
      xPct: (xPx / Math.max(1, rect.width)) * 100,
      yPct: (yPx / Math.max(1, rect.height)) * 100,
    };
  };

  const handleBoardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    ensureAudioCtx();
    e.currentTarget.setPointerCapture(e.pointerId);
    const coords = toBoardCoords(e.clientX, e.clientY);
    if (!coords) return;

    pointerDownRef.current = true;
    prevPctRef.current = { x: coords.xPct, y: coords.yPct };
    prevPxRef.current = { x: coords.xPx, y: coords.yPx };
    strokeDistRef.current = 0;
    setSwipeHint(null);
    setTrail([{ x: coords.xPx, y: coords.yPx }]);
    setKnifeState((prev) => ({
      ...prev,
      visible: true,
      x: coords.xPx,
      y: coords.yPx,
    }));
  };

  const handleBoardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const coords = toBoardCoords(e.clientX, e.clientY);
    if (!coords) return;

    const prevPx = prevPxRef.current ?? { x: coords.xPx, y: coords.yPx };
    const dx = coords.xPx - prevPx.x;
    const dy = coords.yPx - prevPx.y;
    const stepDist = Math.hypot(dx, dy);

    setKnifeState((prev) => {
      let nextAngle = prev.angle;
      if (stepDist > 2) {
        const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
        nextAngle = Math.max(-45, Math.min(45, rawDeg * 0.35 - 16));
      }
      return {
        ...prev,
        visible: true,
        x: coords.xPx,
        y: coords.yPx,
        angle: nextAngle,
      };
    });

    if (!pointerDownRef.current) {
      prevPxRef.current = { x: coords.xPx, y: coords.yPx };
      return;
    }

    strokeDistRef.current += stepDist;
    const prevPct = prevPctRef.current ?? { x: coords.xPct, y: coords.yPct };

    if (stepDist > 3) {
      setTrail((prev) => [...prev.slice(-11), { x: coords.xPx, y: coords.yPx }]);
    }

    // Genuine swipe check: require >= 16px swipe movement before slicing
    if (strokeDistRef.current >= 16 && stepDist > 1.5) {
      const now = Date.now();
      for (const veg of BOARD_VEGGIES) {
        if ((cutsMap[veg.id] ?? 0) >= 2) continue;
        if (now - (lastCutAtRef.current[veg.id] ?? 0) < 300) continue;

        const dSq = distToSegmentSq(
          veg.xPct,
          veg.yPct,
          prevPct.x,
          prevPct.y,
          coords.xPct,
          coords.yPct
        );
        if (dSq <= 13.5 * 13.5) {
          lastCutAtRef.current[veg.id] = now;
          playChopSound();
          setCutsMap((prev) => ({
            ...prev,
            [veg.id]: Math.min(2, (prev[veg.id] ?? 0) + 1),
          }));
          setCutFlashId(veg.id);
          setKnifeState((prev) => ({ ...prev, chopping: true }));
          window.setTimeout(() => {
            setKnifeState((prev) => ({ ...prev, chopping: false }));
          }, 150);
          window.setTimeout(() => {
            setCutFlashId((cur) => (cur === veg.id ? null : cur));
          }, 300);
        }
      }
    }

    prevPctRef.current = { x: coords.xPct, y: coords.yPct };
    prevPxRef.current = { x: coords.xPx, y: coords.yPx };
  };

  const handleBoardPointerUp = () => {
    if (pointerDownRef.current && strokeDistRef.current < 16 && !allChopped) {
      setSwipeHint("Swipe across a carrot or broccoli to slice!");
    }
    pointerDownRef.current = false;
    prevPctRef.current = null;
    window.setTimeout(() => setTrail([]), 180);
  };

  const trailPoints = trail.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div
      className="fixed inset-0 z-50 tile-wall-bg flex flex-col max-w-[430px] mx-auto text-[#1B2B22] font-sans overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Chop the Veggies Interactive Mini-Game"
    >
      {/* Top Bar */}
      <header className="px-4 pt-4 pb-2 flex items-center justify-between bg-[#FBF8F1]/85">
        <button
          type="button"
          onClick={onClose}
          className="h-9 px-3 rounded-full bg-white text-xs font-bold text-[#1B2B22] inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>

        <div className="text-center px-2">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FCE7E3] text-[#D93C27] text-[10px] font-bold uppercase tracking-wider">
            Step 1 Tutorial
          </span>
          <h2 className="text-base font-bold text-[#1B2B22] leading-tight">
            Chop the Veggies
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute chopping sounds" : "Mute chopping sounds"}
            className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#5C6B62]"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#F04E3E]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#249A47]" />
            )}
          </button>
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay chopping game"
            className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#5C6B62]"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Instruction + Progress Bar */}
      <div className="px-4 pt-1 pb-2 space-y-2 bg-[#FBF8F1]/75">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-[#249A47]">Swipe to chop!</p>
          <span className="text-xs font-bold text-[#5C6B62]">
            {veggiesCompleted}/{BOARD_VEGGIES.length} veggies ({progressPct}%)
          </span>
        </div>

        <div
          className="h-3 rounded-full bg-white/90 overflow-hidden p-0.5"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-[#249A47] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Large Wooden Cutting Board Viewed From Above */}
      <div className="flex-1 min-h-0 px-4 py-2 flex flex-col">
        <div className="relative flex-1 rounded-[34px] bg-[#C68B53] p-2.5 pb-3.5 flex flex-col">
          {/* Board Top Handle Cutout */}
          <div className="flex justify-center pb-1.5">
            <div className="w-16 h-4 rounded-full bg-[#FFF7DF] border-2 border-[#B37842]" />
          </div>

          {/* Interactive Board Surface */}
          <div
            ref={boardRef}
            onPointerDown={handleBoardPointerDown}
            onPointerMove={handleBoardPointerMove}
            onPointerUp={handleBoardPointerUp}
            onPointerCancel={handleBoardPointerUp}
            onPointerLeave={() => {
              if (!pointerDownRef.current) {
                setKnifeState((prev) => ({ ...prev, visible: false }));
              }
            }}
            className={`relative flex-1 rounded-[26px] bg-[#E9BE8C] overflow-hidden touch-none select-none ${
              knifeState.visible ? "cursor-none" : "cursor-crosshair"
            }`}
          >
            {/* Subtle Flat-Vector Wood Grain & Juice Groove */}
            <div className="absolute inset-2.5 rounded-[20px] border-2 border-[#D49F67]/60 pointer-events-none" />
            <svg
              viewBox="0 0 320 420"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
              aria-hidden="true"
            >
              <path d="M 35 0 Q 48 180 32 420" stroke="#D59E66" strokeWidth="2.5" fill="none" />
              <path d="M 108 0 Q 94 210 112 420" stroke="#D59E66" strokeWidth="2" fill="none" />
              <path d="M 215 0 Q 228 190 212 420" stroke="#D59E66" strokeWidth="2.2" fill="none" />
              <path d="M 278 0 Q 266 230 282 420" stroke="#D59E66" strokeWidth="2" fill="none" />
            </svg>

            {/* Carrots and Broccoli Placed on the Board (cut pieces stay visible) */}
            {BOARD_VEGGIES.map((veg) => {
              const cuts = cutsMap[veg.id] ?? 0;
              return (
                <div
                  key={veg.id}
                  style={{
                    left: `${veg.xPct}%`,
                    top: `${veg.yPct}%`,
                    transform: `translate(-50%, -50%) rotate(${veg.baseTilt}deg)`,
                  }}
                  className="absolute flex flex-col items-center pointer-events-none select-none"
                >
                  {/* Knife Slash Spark Flash */}
                  {cutFlashId === veg.id && (
                    <svg
                      viewBox="0 0 60 80"
                      className="absolute inset-0 w-16 h-20 m-auto anim-slash z-20"
                      aria-hidden="true"
                    >
                      <path
                        d="M 46 6 Q 18 40 42 74"
                        stroke="#FFFFFF"
                        strokeWidth="6"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}

                  {veg.type === "carrot" ? (
                    <ChoppingCarrotArt cuts={cuts} />
                  ) : (
                    <ChoppingBroccoliArt cuts={cuts} />
                  )}

                  <span
                    className={`mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      cuts >= 2
                        ? "bg-[#249A47] text-white"
                        : "bg-[#FBF8F1]/90 text-[#5D4232]"
                    }`}
                  >
                    {cuts >= 2 ? `${veg.label} Sliced` : `${veg.label} ${cuts}/2`}
                  </span>
                </div>
              );
            })}

            {/* Swipe Gesture Trail SVG */}
            {trail.length > 1 && (
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none z-20"
                aria-hidden="true"
              >
                <polyline
                  points={trailPoints}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.88"
                />
                <polyline
                  points={trailPoints}
                  fill="none"
                  stroke="#F8CF46"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.95"
                />
              </svg>
            )}

            {/* Cartoon Kitchen Knife Following Finger / Mouse */}
            {knifeState.visible && !showCelebration && (
              <div
                style={{
                  transform: `translate3d(${knifeState.x - 16}px, ${knifeState.y - 54}px, 0) rotate(${
                    knifeState.angle + (knifeState.chopping ? 22 : 0)
                  }deg) scale(${knifeState.chopping ? 0.92 : 1})`,
                }}
                className="absolute top-0 left-0 w-16 h-16 pointer-events-none z-30 transition-transform duration-75 ease-out origin-bottom-left"
              >
                <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
                  {/* Flat-vector steel chef's blade */}
                  <path
                    d="M 24 46 L 62 10 Q 72 22 65 40 L 32 54 Z"
                    fill="#E5ECEF"
                  />
                  <path
                    d="M 27 45 L 61 13 Q 65 18 64 25 L 30 49 Z"
                    fill="#FFFFFF"
                  />
                  {/* Bolster */}
                  <rect
                    x="22"
                    y="44"
                    width="11"
                    height="9"
                    rx="2"
                    transform="rotate(35 27 48)"
                    fill="#94A3B8"
                  />
                  {/* Warm wooden handle */}
                  <path
                    d="M 6 66 L 23 47 L 31 54 L 14 74 Q 8 75 6 66 Z"
                    fill="#5D4232"
                  />
                  {/* Brass rivets */}
                  <circle cx="15" cy="64" r="1.8" fill="#F8CF46" />
                  <circle cx="21" cy="57" r="1.8" fill="#F8CF46" />
                </svg>
              </div>
            )}

            {/* Helpful gentle swipe nudge if user only tapped */}
            {swipeHint && !showCelebration && (
              <div className="absolute bottom-3 inset-x-4 flex justify-center pointer-events-none z-30">
                <div className="px-3.5 py-1.5 rounded-full bg-[#1B2B22] text-white text-xs font-bold animate-pop">
                  {swipeHint}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Controls: Always allow Skip / Return to Written Instructions */}
      <footer className="px-4 pb-4 pt-1 flex items-center gap-2 bg-[#FBF8F1]/85">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 h-11 rounded-full bg-white text-xs font-bold text-[#1B2B22]"
        >
          Back to Instructions
        </button>
        {allChopped && (
          <button
            type="button"
            onClick={() => {
              onCompleteStep?.();
              onClose();
            }}
            className="flex-1 h-11 rounded-full bg-[#249A47] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            Done Step 1
          </button>
        )}
      </footer>

      {/* Cheerful Stars & Celebration Overlay */}
      {showCelebration && (
        <div className="absolute inset-0 z-40 bg-[#1B2B22]/35 flex items-center justify-center p-5">
          <div className="relative w-full max-w-[350px] rounded-[34px] bg-[#FBF8F1] p-6 text-center space-y-4 overflow-hidden animate-pop">
            {/* Confetti */}
            <div className="absolute inset-x-0 top-0 h-28 pointer-events-none overflow-hidden">
              {CONFETTI_SPECS.map((c, idx) => (
                <span
                  key={idx}
                  style={{
                    left: c.left,
                    animationDelay: c.delay,
                    backgroundColor: c.color,
                    width: `${c.w}px`,
                    height: `${c.h}px`,
                  }}
                  className="absolute top-2 rounded-sm anim-confetti"
                />
              ))}
            </div>

            {/* Spinning Stars */}
            <div className="flex items-center justify-center gap-3 pt-2">
              <svg viewBox="0 0 36 36" className="w-8 h-8 anim-star-pop" aria-hidden="true">
                <polygon
                  points="18,2 22.8,12.2 34,13.6 25.8,21.4 27.9,32.6 18,27.1 8.1,32.6 10.2,21.4 2,13.6 13.2,12.2"
                  fill="#F8CF46"
                />
              </svg>
              <svg viewBox="0 0 36 36" className="w-11 h-11 anim-star-pop" aria-hidden="true">
                <polygon
                  points="18,2 22.8,12.2 34,13.6 25.8,21.4 27.9,32.6 18,27.1 8.1,32.6 10.2,21.4 2,13.6 13.2,12.2"
                  fill="#F58220"
                />
              </svg>
              <svg viewBox="0 0 36 36" className="w-8 h-8 anim-star-pop" aria-hidden="true">
                <polygon
                  points="18,2 22.8,12.2 34,13.6 25.8,21.4 27.9,32.6 18,27.1 8.1,32.6 10.2,21.4 2,13.6 13.2,12.2"
                  fill="#4CD462"
                />
              </svg>
            </div>

            <div className="flex items-center justify-center gap-3">
              <div className="w-16 h-16">
                <ChoppingCarrotArt cuts={2} />
              </div>
              <div className="w-16 h-16">
                <ChoppingBroccoliArt cuts={2} />
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="text-2xl font-bold text-[#1B2B22]">
                Great job, Chef!
              </h3>
              <p className="text-xs text-[#5C6B62] leading-relaxed">
                All carrots and broccoli are neatly sliced! No real fridge ingredients were deducted.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleReplay}
                className="h-11 px-4 rounded-full bg-white text-xs font-bold text-[#1B2B22] inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Replay
              </button>
              <button
                type="button"
                onClick={() => {
                  onCompleteStep?.();
                  onClose();
                }}
                className="flex-1 h-11 rounded-full bg-[#249A47] hover:bg-[#1D823B] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                Back to Recipe
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
