export type FoodCharacterKind =
  | "peas"
  | "broccoli"
  | "greens"
  | "pear"
  | "tomato"
  | "apple"
  | "carrot"
  | "banana"
  | "lemon"
  | "cheese"
  | "eggs"
  | "milk"
  | "mushroom"
  | "garlic"
  | "potato"
  | "chicken"
  | "beef"
  | "salmon";

export type FoodCategory = "Vegetables" | "Fruits" | "Dairy & Eggs";

export type FridgeShelf = "Top Shelf" | "Middle Shelf" | "Crisper" | "Door";

export type MoodExpression =
  | "happy"
  | "surprised"
  | "pout"
  | "cheeky"
  | "smile"
  | "worried"
  | "sad";

export interface FridgeItem {
  id: string;
  name: string;
  kind: FoodCharacterKind;
  category: FoodCategory;
  shelf: FridgeShelf;
  quantity: number;
  unit: string;
  daysLeft: number;
  mood?: MoodExpression;
  notes?: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  kind: FoodCharacterKind;
  category: FoodCategory;
  shelf: FridgeShelf;
  quantity: number;
  unit: string;
  checked: boolean;
}
