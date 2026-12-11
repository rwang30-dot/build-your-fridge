"use client";

import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import {
  FridgeDressUpState,
  FridgeExpressionId,
  PlacedMagnet,
} from "@/types/dressup";
import { FRIDGE_COLORS } from "@/data/dressupCatalog";
import { StorybookMagnetArt } from "./StorybookMagnetArt";

interface StorybookFridgeStageProps {
  dressUp: FridgeDressUpState;
  isDrawMode: boolean;
  brushColor: string;
  brushSize: number;
  isEraser: boolean;
  drawingDataUrl: string | null;
  onCommitDrawing: (dataUrl: string) => void;
  onMoveMagnet: (id: string, x: number, y: number) => void;
  onRemoveMagnet: (id: string) => void;
  onToggleDoor: () => void;
}

export function renderFridgeFace(expression: FridgeExpressionId) {
  switch (expression) {
    case "happy":
      return (
        <g>
          <ellipse cx="-24" cy="10" rx="7" ry="4" fill="#F4A59B" fillOpacity="0.6" />
          <ellipse cx="24" cy="10" rx="7" ry="4" fill="#F4A59B" fillOpacity="0.6" />
          <circle cx="-16" cy="0" r="3.4" fill="#5D4232" />
          <circle cx="16" cy="0" r="3.4" fill="#5D4232" />
          <path d="M -8 7 Q 0 16 8 7" stroke="#5D4232" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </g>
      );
    case "wink":
      return (
        <g>
          <ellipse cx="-24" cy="10" rx="7" ry="4" fill="#F4A59B" fillOpacity="0.6" />
          <ellipse cx="24" cy="10" rx="7" ry="4" fill="#F4A59B" fillOpacity="0.6" />
          <path d="M -21 0 Q -16 -5 -11 0" stroke="#5D4232" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <circle cx="16" cy="0" r="3.4" fill="#5D4232" />
          <path d="M -7 8 Q 1 16 9 7" stroke="#5D4232" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </g>
      );
    case "sleepy":
      return (
        <g>
          <ellipse cx="-24" cy="10" rx="7" ry="4" fill="#F4A59B" fillOpacity="0.45" />
          <ellipse cx="24" cy="10" rx="7" ry="4" fill="#F4A59B" fillOpacity="0.45" />
          <path d="M -21 1 Q -16 6 -11 1" stroke="#5D4232" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M 11 1 Q 16 6 21 1" stroke="#5D4232" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <circle cx="0" cy="11" r="3.4" fill="none" stroke="#5D4232" strokeWidth="2.2" />
          <text x="27" y="-10" fill="#7D6250" fontSize="11" fontWeight="700">z</text>
          <text x="35" y="-17" fill="#7D6250" fontSize="8.5" fontWeight="700">z</text>
        </g>
      );
    case "surprised":
      return (
        <g>
          <ellipse cx="-24" cy="10" rx="7" ry="4" fill="#F4A59B" fillOpacity="0.55" />
          <ellipse cx="24" cy="10" rx="7" ry="4" fill="#F4A59B" fillOpacity="0.55" />
          <circle cx="-16" cy="-1" r="4.3" fill="#5D4232" />
          <circle cx="16" cy="-1" r="4.3" fill="#5D4232" />
          <circle cx="-17.5" cy="-2.5" r="1.3" fill="#FFFDF7" />
          <circle cx="14.5" cy="-2.5" r="1.3" fill="#FFFDF7" />
          <ellipse cx="0" cy="11" rx="4.5" ry="6" fill="none" stroke="#5D4232" strokeWidth="2.5" />
        </g>
      );
    case "starry":
      return (
        <g>
          <ellipse cx="-24" cy="10" rx="7" ry="4" fill="#F4A59B" fillOpacity="0.65" />
          <ellipse cx="24" cy="10" rx="7" ry="4" fill="#F4A59B" fillOpacity="0.65" />
          <path d="M -16 -6 L -14 -1 L -9 0 L -14 1 L -16 6 L -18 1 L -23 0 L -18 -1 Z" fill="#5D4232" />
          <path d="M 16 -6 L 18 -1 L 23 0 L 18 1 L 16 6 L 14 1 L 9 0 L 14 -1 Z" fill="#5D4232" />
          <path d="M -8 8 Q 0 17 8 8 Z" fill="#F47E73" stroke="#5D4232" strokeWidth="2.2" />
        </g>
      );
    case "shy":
      return (
        <g>
          <ellipse cx="-23" cy="8" rx="8" ry="4.5" fill="#F4A59B" fillOpacity="0.7" />
          <ellipse cx="23" cy="8" rx="8" ry="4.5" fill="#F4A59B" fillOpacity="0.7" />
          <path d="M -20 1 Q -16 -4 -12 1" stroke="#5D4232" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M 12 1 Q 16 -4 20 1" stroke="#5D4232" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M -6 8 Q -3 12 0 8 Q 3 12 6 8" stroke="#5D4232" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
      );
  }
}

export function StorybookFridgeStage({
  dressUp,
  isDrawMode,
  brushColor,
  brushSize,
  isEraser,
  drawingDataUrl,
  onCommitDrawing,
  onMoveMagnet,
  onRemoveMagnet,
  onToggleDoor,
}: StorybookFridgeStageProps) {
  const palette = FRIDGE_COLORS.find((c) => c.id === dressUp.color) ?? FRIDGE_COLORS[0];
  const doorZoneRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const lastCommittedRef = useRef<string | null>(null);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [selectedMagnetId, setSelectedMagnetId] = useState<string | null>(null);

  const hasDecor = (id: string) => dressUp.decors.includes(id as never);

  // Only sync drawingDataUrl onto the canvas when changed externally (initial load, undo, clear, reset, or door reopened)
  useEffect(() => {
    if (dressUp.doorOpen) {
      lastCommittedRef.current = null;
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (drawingDataUrl === lastCommittedRef.current && drawingDataUrl !== null) {
      return;
    }

    if (!drawingDataUrl) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      lastCommittedRef.current = null;
      return;
    }

    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      lastCommittedRef.current = drawingDataUrl;
    };
    img.src = drawingDataUrl;
  }, [drawingDataUrl, dressUp.doorOpen]);

  const getCanvasPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const effectiveWidth = isEraser ? Math.max(24, brushSize * 4) : brushSize * 2;

  const startStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    isDrawingRef.current = true;

    const pt = getCanvasPoint(e.clientX, e.clientY);
    lastPointRef.current = pt;

    ctx.save();
    ctx.globalCompositeOperation = isEraser ? "destination-out" : "source-over";
    ctx.fillStyle = isEraser ? "#000000" : brushColor;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, effectiveWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const moveStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawMode || !isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pt = getCanvasPoint(e.clientX, e.clientY);
    const prev = lastPointRef.current ?? pt;

    ctx.save();
    ctx.globalCompositeOperation = isEraser ? "destination-out" : "source-over";
    ctx.strokeStyle = isEraser ? "#000000" : brushColor;
    ctx.lineWidth = effectiveWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();

    lastPointRef.current = pt;
  };

  const endStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (canvas) {
      const nextUrl = canvas.toDataURL("image/png");
      lastCommittedRef.current = nextUrl;
      onCommitDrawing(nextUrl);
    }
  };

  const updatePointerPos = (clientX: number, clientY: number, magnetId: string) => {
    const zone = doorZoneRef.current;
    if (!zone) return;
    const rect = zone.getBoundingClientRect();
    const xPct = Math.min(88, Math.max(12, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(90, Math.max(12, ((clientY - rect.top) / rect.height) * 100));
    onMoveMagnet(magnetId, Math.round(xPct), Math.round(yPct));
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-end">
      {/* Open / Close Door Toggle Pill */}
      <button
        type="button"
        onClick={onToggleDoor}
        className="absolute top-0 right-3 z-30 rounded-full bg-[#FFFDF7] border-[1.5px] border-[#4CD462] px-3 py-1 text-xs font-bold text-[#359E47] hover:bg-[#F3FCF4]"
      >
        {dressUp.doorOpen ? "Close Door" : "Peek Inside"}
      </button>

      <div className="relative h-full max-h-[430px] max-w-[94%] aspect-[230/274] select-none">
        {/* SVG Storybook Fridge + Tabletop + Top Decorations */}
        <svg
          viewBox={dressUp.doorOpen ? "56 2 268 278" : "50 2 230 278"}
          className="w-full h-full block overflow-visible"
          role="img"
          aria-label="Customizable storybook refrigerator"
        >
          <defs>
            <pattern
              id="stage-gingham"
              width="18"
              height="18"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-10)"
            >
              <rect width="18" height="18" fill="#FFFFFF" />
              <rect x="0" y="0" width="9" height="18" fill="#8CDFA1" fillOpacity="0.48" />
              <rect x="0" y="0" width="18" height="9" fill="#8CDFA1" fillOpacity="0.48" />
            </pattern>
          </defs>

          {/* Curved Warm Cream Tabletop */}
          <path
            d="M -40 248 Q 165 210 370 248 L 370 315 L -40 315 Z"
            fill="#FCF9F1"
            stroke="#DFC1AA"
            strokeWidth="2.2"
          />

          {/* Decor: Gingham Scarf / Picnic Cloth */}
          {hasDecor("scarf") && (
            <polygon
              points="46,256 266,242 290,282 68,296"
              fill="url(#stage-gingham)"
              stroke="#B5D8BC"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          )}

          {/* Decor: Top Mini Potted Plant */}
          {hasDecor("plant") && (
            <g transform="translate(86, 4)">
              <path d="M 18 32 Q 6 18 14 10 Q 24 14 22 32 Z" fill="#6BCB69" stroke="#53AD52" strokeWidth="1.4" />
              <path d="M 22 32 Q 20 8 30 6 Q 36 16 25 32 Z" fill="#84DA78" stroke="#53AD52" strokeWidth="1.4" />
              <path d="M 25 32 Q 36 16 42 22 Q 36 32 25 32 Z" fill="#59BD58" stroke="#53AD52" strokeWidth="1.4" />
              <polygon points="10,32 36,32 32,50 14,50" fill="#E39D73" stroke="#C27A52" strokeWidth="1.6" />
              <rect x="8" y="29" width="30" height="5" rx="2" fill="#EDA980" stroke="#C27A52" strokeWidth="1.5" />
            </g>
          )}

          {/* Decor: Top Sitting Bunny */}
          {hasDecor("bunny") && (
            <g transform="translate(200, 10)">
              <ellipse cx="14" cy="11" rx="4" ry="9" fill="#FFFFFF" stroke="#D8C9BA" strokeWidth="1.4" />
              <ellipse cx="26" cy="11" rx="4" ry="9" fill="#FFFFFF" stroke="#D8C9BA" strokeWidth="1.4" />
              <circle cx="20" cy="24" r="10.5" fill="#FFFFFF" stroke="#D8C9BA" strokeWidth="1.4" />
              <circle cx="16.5" cy="23.5" r="1.3" fill="#4A3528" />
              <circle cx="23.5" cy="23.5" r="1.3" fill="#4A3528" />
              <path d="M 11 33 Q 20 31 29 33 L 30 46 L 10 46 Z" fill="#4E6580" />
              <ellipse cx="14" cy="46" rx="4" ry="2.8" fill="#FFFFFF" stroke="#D8C9BA" strokeWidth="1.2" />
              <ellipse cx="26" cy="46" rx="4" ry="2.8" fill="#FFFFFF" stroke="#D8C9BA" strokeWidth="1.2" />
            </g>
          )}

          {/* Fridge Feet */}
          <rect x="92" y="264" width="22" height="10" rx="5" fill={palette.border} />
          <rect x="216" y="264" width="22" height="10" rx="5" fill={palette.border} />

          {dressUp.doorOpen ? (
            <g>
              <path
                d="M 238 52 L 298 46 C 306 45 312 51 312 59 L 312 254 C 312 262 306 268 298 267 L 238 262 Z"
                fill={palette.body}
                stroke={palette.border}
                strokeWidth="2.5"
              />
              <path
                d="M 244 60 L 294 55 L 294 257 L 244 254 Z"
                fill={palette.inner}
                stroke={palette.border}
                strokeWidth="1.6"
              />
              <g transform="translate(252, 180)">
                <rect x="4" y="10" width="20" height="36" fill="#FFFDF7" stroke="#C8C3BA" strokeWidth="1.5" />
                <polygon points="4,10 12,2 22,2 24,10" fill="#FFFDF7" stroke="#C8C3BA" strokeWidth="1.5" />
                <rect x="5" y="32" width="18" height="6" fill="#70D676" />
              </g>
              <path d="M 244 224 L 294 226 L 294 240 L 244 238 Z" fill={palette.shelf} />

              <rect
                x="72"
                y="46"
                width="172"
                height="222"
                rx="26"
                fill={palette.body}
                stroke={palette.border}
                strokeWidth="2.6"
              />
              <rect
                x="84"
                y="58"
                width="148"
                height="198"
                rx="18"
                fill={palette.inner}
                stroke={palette.border}
                strokeWidth="1.6"
              />
              <rect x="86" y="132" width="144" height="6" rx="3" fill={palette.shelf} />
              <rect x="86" y="196" width="144" height="6" rx="3" fill={palette.shelf} />

              <circle cx="118" cy="108" r="16" fill="#BEE376" />
              <ellipse cx="164" cy="108" rx="16" ry="14" fill="#F6D85D" />
              <rect x="192" y="76" width="22" height="52" rx="6" fill="#A4DC6E" />
              <ellipse cx="120" cy="172" rx="18" ry="15" fill="#F23A1F" />
              <ellipse cx="168" cy="172" rx="17" ry="15" fill="#EE371D" />
              <path d="M 196 148 L 216 148 L 206 190 Z" fill="#F48A36" />
              <ellipse cx="122" cy="228" rx="10" ry="12" fill="#FFFDF7" stroke="#D9C5B4" strokeWidth="1.3" />
              <ellipse cx="146" cy="228" rx="10" ry="12" fill="#FFF8EC" stroke="#D9C5B4" strokeWidth="1.3" />
              <ellipse cx="170" cy="228" rx="10" ry="12" fill="#FFFDF7" stroke="#D9C5B4" strokeWidth="1.3" />
            </g>
          ) : (
            <g>
              <rect
                x="72"
                y="46"
                width="186"
                height="224"
                rx="30"
                fill={palette.body}
                stroke={palette.border}
                strokeWidth="2.8"
              />
              <rect
                x="82"
                y="56"
                width="166"
                height="204"
                rx="22"
                fill={palette.inner}
                fillOpacity="0.48"
                stroke={palette.border}
                strokeOpacity="0.55"
                strokeWidth="1.5"
              />
              <line
                x1="82"
                y1="126"
                x2="248"
                y2="126"
                stroke={palette.border}
                strokeWidth="2"
                strokeOpacity="0.65"
              />
              <rect
                x="92"
                y="76"
                width="8"
                height="34"
                rx="4"
                fill={palette.handle}
                stroke={palette.border}
                strokeWidth="1.6"
              />
              <rect
                x="92"
                y="146"
                width="8"
                height="58"
                rx="4"
                fill={palette.handle}
                stroke={palette.border}
                strokeWidth="1.6"
              />

              <g transform="translate(168, 92)">{renderFridgeFace(dressUp.expression)}</g>

              {hasDecor("bunting") && (
                <g>
                  <path d="M 78 58 Q 165 72 252 58" stroke="#BFA288" strokeWidth="1.5" fill="none" />
                  <polygon points="94,61 112,62 102,77" fill="#F8D75E" />
                  <polygon points="122,63 140,64 131,79" fill="#8CDFA1" />
                  <polygon points="152,64 170,64 161,80" fill="#F4948C" />
                  <polygon points="182,63 200,63 191,78" fill="#9CCAE8" />
                  <polygon points="212,61 230,60 222,76" fill="#F8D75E" />
                </g>
              )}

              {hasDecor("memo") && (
                <g transform="translate(206, 206) rotate(-7)">
                  <rect x="0" y="0" width="34" height="36" rx="4" fill="#FAF0D7" stroke="#D6BE96" strokeWidth="1.5" />
                  <rect x="10" y="-4" width="14" height="7" rx="1.5" fill="#8CDFA1" fillOpacity="0.8" />
                  <line x1="6" y1="12" x2="28" y2="12" stroke="#C5A982" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="6" y1="20" x2="24" y2="20" stroke="#C5A982" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="6" y1="28" x2="20" y2="28" stroke="#C5A982" strokeWidth="1.5" strokeLinecap="round" />
                </g>
              )}
            </g>
          )}
        </svg>

        {/* Freehand Drawing Canvas directly on the Closed Fridge Door */}
        {!dressUp.doorOpen && (
          <canvas
            ref={canvasRef}
            width={400}
            height={440}
            onPointerDown={startStroke}
            onPointerMove={moveStroke}
            onPointerUp={endStroke}
            onPointerCancel={endStroke}
            style={{ left: "10%", top: "16%", width: "80%", height: "80%" }}
            className={`absolute rounded-[34px] touch-none ${
              isDrawMode
                ? "z-30 cursor-crosshair ring-2 ring-dashed ring-[#4CD462]/70"
                : "z-10 pointer-events-none"
            }`}
          />
        )}

        {/* Interactive Draggable Magnets Layer */}
        {!dressUp.doorOpen && (
          <div
            ref={doorZoneRef}
            onPointerMove={(e) => {
              if (!draggingId || isDrawMode) return;
              updatePointerPos(e.clientX, e.clientY, draggingId);
            }}
            onPointerUp={() => setDraggingId(null)}
            onPointerLeave={() => setDraggingId(null)}
            onClick={() => setSelectedMagnetId(null)}
            style={{ left: "10%", top: "16%", width: "80%", height: "80%" }}
            className={`absolute z-20 touch-none ${isDrawMode ? "pointer-events-none" : ""}`}
          >
            {dressUp.magnets.map((mag: PlacedMagnet) => {
              const isSelected = !isDrawMode && selectedMagnetId === mag.id;
              return (
                <div
                  key={mag.id}
                  onPointerDown={(e) => {
                    if (isDrawMode) return;
                    e.stopPropagation();
                    setDraggingId(mag.id);
                    setSelectedMagnetId(mag.id);
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                  }}
                  onClick={(e) => {
                    if (isDrawMode) return;
                    e.stopPropagation();
                    setSelectedMagnetId(mag.id);
                  }}
                  style={{
                    left: `${mag.x}%`,
                    top: `${mag.y}%`,
                    transform: `translate(-50%, -50%) rotate(${mag.rotate}deg) scale(${
                      draggingId === mag.id ? 1.12 : 1
                    })`,
                  }}
                  className={`absolute cursor-grab active:cursor-grabbing transition-transform ${
                    isSelected ? "z-30" : "z-20"
                  }`}
                >
                  {mag.kind === "scanned" && mag.imageDataUrl ? (
                    <div
                      className={`relative p-1 bg-[#FFFDF7] border-2 ${
                        mag.frameStyle === "polaroid"
                          ? "rounded-md pb-3 w-15"
                          : mag.frameStyle === "badge"
                          ? "rounded-full w-14 h-14"
                          : "rounded-2xl w-14 h-14"
                      }`}
                      style={{ borderColor: mag.accentColor ?? "#4CD462" }}
                    >
                      <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-5 h-2 rounded-sm bg-[#8CDFA1]/85" />
                      <img
                        src={mag.imageDataUrl}
                        alt={mag.label}
                        draggable={false}
                        className={`w-full h-full object-cover ${
                          mag.frameStyle === "badge" ? "rounded-full" : "rounded-lg"
                        }`}
                      />
                    </div>
                  ) : (
                    <StorybookMagnetArt
                      kind={mag.kind === "scanned" ? "daisy" : mag.kind}
                      className="w-13 h-13"
                    />
                  )}

                  {isSelected && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveMagnet(mag.id);
                        setSelectedMagnetId(null);
                      }}
                      aria-label={`Remove ${mag.label}`}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#F2391F] text-white flex items-center justify-center border border-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
