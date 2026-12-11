import {
  FridgeColorId,
  FridgeDecorId,
  FridgeDressUpState,
  FridgeExpressionId,
  MagnetPresetId,
} from "@/types/dressup";

export interface FridgeColorOption {
  id: FridgeColorId;
  name: string;
  body: string;
  inner: string;
  border: string;
  handle: string;
  shelf: string;
}

export const FRIDGE_COLORS: FridgeColorOption[] = [
  {
    id: "oatmeal",
    name: "Oatmeal",
    body: "#EFE1D4",
    inner: "#FAFBF5",
    border: "#CCA387",
    handle: "#DFBFA7",
    shelf: "#E3C7B0",
  },
  {
    id: "mint",
    name: "Mint Milk",
    body: "#D9EFE0",
    inner: "#F6FCF7",
    border: "#8AC49E",
    handle: "#B6DFC3",
    shelf: "#C4E5CE",
  },
  {
    id: "butter",
    name: "Butter Cream",
    body: "#FAE7A8",
    inner: "#FFFDF5",
    border: "#D4B157",
    handle: "#EBD07C",
    shelf: "#F0DC96",
  },
  {
    id: "blush",
    name: "Peach Blush",
    body: "#F9D8D3",
    inner: "#FFF9F8",
    border: "#DA958D",
    handle: "#ECB7B0",
    shelf: "#F1C6C0",
  },
  {
    id: "sky",
    name: "Sky Cloud",
    body: "#D7EAF7",
    inner: "#F6FBFF",
    border: "#8BB6D3",
    handle: "#B4D4EA",
    shelf: "#C3DDF0",
  },
  {
    id: "matcha",
    name: "Matcha",
    body: "#D2E8B9",
    inner: "#F8FCF3",
    border: "#8BB669",
    handle: "#B4D495",
    shelf: "#C3DEAA",
  },
];

export const FRIDGE_EXPRESSIONS: Array<{ id: FridgeExpressionId; label: string }> = [
  { id: "happy", label: "Happy" },
  { id: "wink", label: "Wink" },
  { id: "sleepy", label: "Sleepy" },
  { id: "surprised", label: "Whoa" },
  { id: "starry", label: "Starry" },
  { id: "shy", label: "Shy :3" },
];

export const FRIDGE_DECORS: Array<{ id: FridgeDecorId; label: string; desc: string }> = [
  { id: "plant", label: "Mini Plant", desc: "Sprout pot on top" },
  { id: "bunny", label: "Top Bunny", desc: "Bunny sitting on top" },
  { id: "scarf", label: "Gingham", desc: "Green check cloth" },
  { id: "bunting", label: "Bunting", desc: "Pastel party flags" },
  { id: "memo", label: "Kraft Note", desc: "Taped memo pad" },
];

export const MAGNET_CATALOG: Array<{ id: MagnetPresetId; label: string }> = [
  { id: "tomato", label: "Tomato" },
  { id: "pear", label: "Pear" },
  { id: "carrot", label: "Carrot" },
  { id: "lemon", label: "Lemon" },
  { id: "strawberry", label: "Berry" },
  { id: "cheese", label: "Cheese" },
  { id: "milk", label: "Milk" },
  { id: "daisy", label: "Daisy" },
  { id: "bunny", label: "Bunny" },
  { id: "kitty", label: "Kitty" },
  { id: "heart", label: "Heart" },
  { id: "star", label: "Star" },
];

export const INITIAL_DRESSUP_STATE: FridgeDressUpState = {
  color: "oatmeal",
  expression: "happy",
  decors: ["plant", "scarf"],
  doorOpen: false,
  magnets: [
    { id: "mag-1", kind: "tomato", label: "Tomato", x: 26, y: 58, rotate: -8 },
    { id: "mag-2", kind: "daisy", label: "Daisy", x: 70, y: 62, rotate: 10 },
    { id: "mag-3", kind: "bunny", label: "Bunny", x: 46, y: 78, rotate: -4 },
    { id: "mag-4", kind: "hero-tomato", label: "Tomato Hero", x: 74, y: 38, rotate: 6 },
  ],
};
