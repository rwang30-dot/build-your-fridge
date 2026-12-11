export type FridgeColorId =
  | "oatmeal"
  | "mint"
  | "butter"
  | "blush"
  | "sky"
  | "matcha";

export type FridgeExpressionId =
  | "happy"
  | "wink"
  | "sleepy"
  | "surprised"
  | "starry"
  | "shy";

export type FridgeDecorId =
  | "plant"
  | "scarf"
  | "bunny"
  | "bunting"
  | "memo";

export type MagnetPresetId =
  | "tomato"
  | "pear"
  | "carrot"
  | "lemon"
  | "bunny"
  | "kitty"
  | "milk"
  | "daisy"
  | "strawberry"
  | "cheese"
  | "heart"
  | "star"
  | "avocado"
  | "croissant"
  | "matcha"
  | "peach"
  | "hero-tomato"
  | "hero-broccoli"
  | "hero-carrot"
  | "hero-peas"
  | "hero-mushroom"
  | "hero-egg";

export type ScannedFrameStyle = "sticker" | "polaroid" | "badge";

export interface PlacedMagnet {
  id: string;
  kind: MagnetPresetId | "scanned";
  label: string;
  /** Percentage coordinates (0-100) within the fridge door area */
  x: number;
  y: number;
  rotate: number;
  /** For user-scanned custom items */
  imageDataUrl?: string;
  accentColor?: string;
  frameStyle?: ScannedFrameStyle;
}

export interface FridgeDressUpState {
  color: FridgeColorId;
  expression: FridgeExpressionId;
  decors: FridgeDecorId[];
  magnets: PlacedMagnet[];
  doorOpen: boolean;
}
