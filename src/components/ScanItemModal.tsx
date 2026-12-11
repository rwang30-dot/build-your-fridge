"use client";

import React, { useRef, useState } from "react";
import { Camera, Check, Sparkles, Upload, X } from "lucide-react";
import { MagnetPresetId, PlacedMagnet, ScannedFrameStyle } from "@/types/dressup";
import { StorybookMagnetArt } from "./StorybookMagnetArt";

interface ScanItemModalProps {
  onClose: () => void;
  onAddMagnet: (magnet: Omit<PlacedMagnet, "id">) => void;
}

const SAMPLE_SCAN_OBJECTS: Array<{
  kind: MagnetPresetId;
  label: string;
  accent: string;
}> = [
  { kind: "avocado", label: "Avocado", accent: "#6AC162" },
  { kind: "croissant", label: "Croissant", accent: "#DDA672" },
  { kind: "matcha", label: "Matcha Cup", accent: "#88C964" },
  { kind: "peach", label: "Sweet Peach", accent: "#F99F8D" },
];

export function ScanItemModal({ onClose, onAddMagnet }: ScanItemModalProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [scanning, setScanning] = useState(false);
  const [mode, setMode] = useState<"idle" | "photo" | "sample">("idle");

  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [accentColor, setAccentColor] = useState("#4CD462");
  const [frameStyle, setFrameStyle] = useState<ScannedFrameStyle>("polaroid");
  const [sampleKind, setSampleKind] = useState<MagnetPresetId>("avocado");
  const [label, setLabel] = useState("My Ornament");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Resize cleanly to 180x180 & extract dominant color via canvas
        const canvas = document.createElement("canvas");
        const size = 180;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        // Average RGB from center pixels for a matching sticker border
        const data = ctx.getImageData(45, 45, 90, 90).data;
        let r = 0;
        let g = 0;
        let b = 0;
        let count = 0;
        for (let i = 0; i < data.length; i += 16) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count += 1;
        }
        if (count > 0) {
          setAccentColor(
            `rgb(${Math.round(r / count)}, ${Math.round(g / count)}, ${Math.round(b / count)})`
          );
        }

        const resized = canvas.toDataURL("image/jpeg", 0.85);
        setPhotoDataUrl(resized);
        setLabel(file.name.replace(/\.[^.]+$/, "").slice(0, 14) || "Scanned Item");
        setMode("photo");
        setScanning(true);
        window.setTimeout(() => setScanning(false), 1100);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleScanSample = (sample: (typeof SAMPLE_SCAN_OBJECTS)[number]) => {
    setSampleKind(sample.kind);
    setLabel(sample.label);
    setAccentColor(sample.accent);
    setPhotoDataUrl(null);
    setMode("sample");
    setScanning(true);
    window.setTimeout(() => setScanning(false), 900);
  };

  const handleConfirm = () => {
    if (mode === "photo" && photoDataUrl) {
      onAddMagnet({
        kind: "scanned",
        label: label.trim() || "Scanned Sticker",
        x: 36 + Math.round(Math.random() * 28),
        y: 52 + Math.round(Math.random() * 26),
        rotate: Math.round(Math.random() * 16 - 8),
        imageDataUrl: photoDataUrl,
        accentColor,
        frameStyle,
      });
    } else if (mode === "sample") {
      onAddMagnet({
        kind: sampleKind,
        label: label.trim() || "Ornament",
        x: 34 + Math.round(Math.random() * 32),
        y: 52 + Math.round(Math.random() * 26),
        rotate: Math.round(Math.random() * 16 - 8),
      });
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#3E4F3D]/35"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] rounded-t-[28px] bg-[#FCF9F1] border-t-2 border-x-2 border-[#DFC1AA] p-5 pb-8 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-hand-brush text-[28px] leading-none text-[#4CD462]">
              Scan to Decorate
            </h2>
            <p className="text-xs text-[#7D6654] mt-1">
              Scan a real photo or pick an object to turn into a fridge ornament
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scanner"
            className="w-9 h-9 rounded-full bg-white border border-[#DFC1AA] flex items-center justify-center text-[#5D4232]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scanner Viewfinder */}
        <div className="relative h-48 rounded-3xl bg-[#FFF7DF] border-2 border-dashed border-[#4CD462] flex flex-col items-center justify-center overflow-hidden p-4">
          {scanning && (
            <div className="animate-scan absolute left-3 right-3 h-1 rounded-full bg-[#4CD462] z-20" />
          )}

          {mode === "idle" ? (
            <div className="text-center space-y-2.5">
              <div className="w-12 h-12 rounded-2xl bg-[#E8F8EA] text-[#4CD462] flex items-center justify-center mx-auto">
                <Camera className="w-6 h-6" />
              </div>
              <p className="text-xs font-semibold text-[#5D4232]">
                Upload / take a photo of any item, or quick-scan below
              </p>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#4CD462] text-white text-xs font-bold"
              >
                <Upload className="w-3.5 h-3.5" />
                Scan Photo / Camera
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 z-10">
              {scanning ? (
                <p className="text-xs font-bold text-[#359E47] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Scanning object &amp; generating ornament...
                </p>
              ) : (
                <p className="text-xs font-bold text-[#359E47] flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  Ornament ready!
                </p>
              )}

              {mode === "photo" && photoDataUrl ? (
                <div
                  className={`relative p-1.5 bg-[#FFFDF7] border-2 ${
                    frameStyle === "polaroid"
                      ? "rounded-md pb-4 w-24"
                      : frameStyle === "badge"
                      ? "rounded-full w-24 h-24"
                      : "rounded-2xl w-24 h-24"
                  }`}
                  style={{ borderColor: accentColor }}
                >
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-2.5 rounded-sm bg-[#8CDFA1]/85" />
                  <img
                    src={photoDataUrl}
                    alt="Scanned preview"
                    className={`w-full h-full object-cover ${
                      frameStyle === "badge" ? "rounded-full" : "rounded-xl"
                    }`}
                  />
                </div>
              ) : (
                <StorybookMagnetArt kind={sampleKind} className="w-24 h-24" />
              )}
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Frame Style Picker (when photo scanned) */}
        {mode === "photo" && (
          <div className="flex items-center gap-2">
            {(["polaroid", "sticker", "badge"] as ScannedFrameStyle[]).map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setFrameStyle(style)}
                className={`flex-1 h-9 rounded-full border text-xs font-bold capitalize ${
                  frameStyle === style
                    ? "bg-[#4CD462] border-[#4CD462] text-white"
                    : "bg-white border-[#DFC1AA] text-[#5D4232]"
                }`}
              >
                {style}
              </button>
            ))}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="h-9 px-3 rounded-full bg-white border border-[#DFC1AA] text-xs font-bold text-[#5D4232]"
            >
              Retake
            </button>
          </div>
        )}

        {/* Quick Storybook Object Scan Presets */}
        <div>
          <p className="text-xs font-bold text-[#7D6654] mb-2">Quick Scan Items</p>
          <div className="grid grid-cols-4 gap-2">
            {SAMPLE_SCAN_OBJECTS.map((s) => (
              <button
                key={s.kind}
                type="button"
                onClick={() => handleScanSample(s)}
                className={`flex flex-col items-center p-2 rounded-2xl border-2 transition-colors ${
                  mode === "sample" && sampleKind === s.kind
                    ? "bg-white border-[#4CD462]"
                    : "bg-white/75 border-[#E9D7C8] hover:border-[#CCA387]"
                }`}
              >
                <StorybookMagnetArt kind={s.kind} className="w-10 h-10" />
                <span className="text-xs font-semibold text-[#5D4232] mt-1 truncate w-full text-center">
                  {s.label.split(" ")[0]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Ornament Name + Stick on Fridge CTA */}
        {mode !== "idle" && (
          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Sticker name"
              className="flex-1 h-11 rounded-full bg-white border border-[#DFC1AA] px-4 text-sm font-medium text-[#5D4232] focus:outline-none focus:border-[#4CD462]"
            />
            <button
              type="button"
              disabled={scanning}
              onClick={handleConfirm}
              className="h-11 px-5 rounded-full bg-[#4CD462] hover:bg-[#3CC052] disabled:opacity-60 text-white text-sm font-bold shrink-0"
            >
              Stick on Fridge!
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
