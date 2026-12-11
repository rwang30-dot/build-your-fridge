import { FoodCharacterKind } from "@/types/fridge";

export interface SelectedCookIngredient {
  id: string;
  name: string;
  kind: FoodCharacterKind | "custom";
  daysLeft: number | null;
  quantity: number;
}

export type IngredientForm =
  | "liquid"
  | "egg"
  | "cheese"
  | "leafy"
  | "firm_veg"
  | "soft_veg"
  | "fruit"
  | "citrus"
  | "protein"
  | "bread"
  | "aromatic"
  | "other";

export type CookingStepIcon = "prep" | "pour" | "heat" | "cook" | "finish";

export type DishVisualStyle = "skillet" | "bowl" | "soup" | "toast" | "smoothie";

export interface RecipeIngredientSpec {
  id?: string;
  name: string;
  kind: FoodCharacterKind | "custom";
  amountLabel: string;
  defaultUseQty: number;
  availableQty?: number;
  daysLeft: number | null;
  fromFridge: boolean;
  isExpiring: boolean;
}

export interface RecipeStep {
  icon: CookingStepIcon;
  title: string;
  detail: string;
}

export interface GeneratedRecipe {
  id: string;
  title: string;
  tagline: string;
  cookTime: string;
  servings: string;
  dishType: DishVisualStyle;
  ingredients: RecipeIngredientSpec[];
  steps: RecipeStep[];
  chefTip: string;
  expiringCount: number;
  matchedCount: number;
}

interface IngredientProfile {
  form: IngredientForm;
  unitLabel: string;
  prepVerb: string;
}

/** Classify any ingredient by its real culinary form so instructions match how it is actually cooked. */
export function classifyIngredient(name: string): IngredientProfile {
  const s = name.trim().toLowerCase();

  if (
    s.includes("milk") ||
    s.includes("cream") ||
    s.includes("yogurt") ||
    s.includes("broth") ||
    s.includes("juice")
  ) {
    return {
      form: "liquid",
      unitLabel: s.includes("yogurt") ? "120 g (½ cup)" : "150 ml (⅔ cup)",
      prepVerb: "Measure and pour",
    };
  }
  if (s.includes("egg")) {
    return { form: "egg", unitLabel: "2 whole", prepVerb: "Crack and whisk" };
  }
  if (
    s.includes("cheese") ||
    s.includes("cheddar") ||
    s.includes("mozzarella") ||
    s.includes("brie")
  ) {
    return { form: "cheese", unitLabel: "60 g (½ cup)", prepVerb: "Shred or crumble" };
  }
  if (
    s.includes("lemon") ||
    s.includes("lime") ||
    s.includes("orange") ||
    s.includes("citrus")
  ) {
    return { form: "citrus", unitLabel: "½ fresh", prepVerb: "Squeeze juice over" };
  }
  if (
    s.includes("green") ||
    s.includes("spinach") ||
    s.includes("lettuce") ||
    s.includes("kale") ||
    s.includes("arugula") ||
    s.includes("salad")
  ) {
    return { form: "leafy", unitLabel: "2 handfuls", prepVerb: "Rinse and pat dry" };
  }
  if (
    s.includes("garlic") ||
    s.includes("ginger") ||
    s.includes("onion") ||
    s.includes("scallion")
  ) {
    return { form: "aromatic", unitLabel: "2 cloves", prepVerb: "Peel and mince" };
  }
  if (
    s.includes("broccoli") ||
    s.includes("cauliflower") ||
    s.includes("carrot") ||
    s.includes("potato") ||
    s.includes("pepper") ||
    s.includes("zucchini") ||
    s.includes("cucumber") ||
    s.includes("pea")
  ) {
    return {
      form: "firm_veg",
      unitLabel: s.includes("pea") ? "1 cup pods" : "150 g chopped",
      prepVerb: s.includes("pea") ? "Trim and rinse" : "Wash and chop into bite-size pieces",
    };
  }
  if (
    s.includes("tomato") ||
    s.includes("mushroom") ||
    s.includes("shiitake") ||
    s.includes("avocado") ||
    s.includes("tofu")
  ) {
    return {
      form: "soft_veg",
      unitLabel: s.includes("tofu") ? "180 g cubed" : "2 medium",
      prepVerb: s.includes("tofu") ? "Pat dry and cube" : "Rinse and slice",
    };
  }
  if (
    s.includes("apple") ||
    s.includes("pear") ||
    s.includes("banana") ||
    s.includes("berry") ||
    s.includes("strawberry") ||
    s.includes("peach")
  ) {
    return {
      form: "fruit",
      unitLabel: s.includes("berry") ? "1 cup" : "1 medium",
      prepVerb: s.includes("banana") ? "Peel and slice" : "Rinse and slice thinly",
    };
  }
  if (
    s.includes("chicken") ||
    s.includes("beef") ||
    s.includes("pork") ||
    s.includes("fish") ||
    s.includes("salmon") ||
    s.includes("shrimp") ||
    s.includes("meat")
  ) {
    return { form: "protein", unitLabel: "180 g", prepVerb: "Cut into cubes and season" };
  }
  if (
    s.includes("bread") ||
    s.includes("baguette") ||
    s.includes("croissant") ||
    s.includes("bun")
  ) {
    return { form: "bread", unitLabel: "2 thick slices", prepVerb: "Slice and toast" };
  }

  return { form: "other", unitLabel: "1 portion", prepVerb: "Prep cleanly" };
}

interface PantryCompanion {
  name: string;
  kind: FoodCharacterKind | "custom";
  amountLabel: string;
}

interface CuratedDishBlueprint {
  id: string;
  title: string;
  tagline: string;
  cookTime: string;
  servings: string;
  dishType: DishVisualStyle;
  /** Core dish-defining keywords; at least one must match to recommend this dish. */
  coreKeywords: string[];
  /** Additional compatible ingredients from the user's fridge. */
  bonusKeywords: string[];
  /** Keywords that do NOT belong in this dish (keeps sweet vs savory clean). */
  avoidKeywords?: string[];
  /** Dish-defining ingredients included as Pantry/Extra if missing from fridge picks. */
  requiredIfMissing?: Array<{
    keyword: string;
    name: string;
    kind: FoodCharacterKind | "custom";
    amountLabel: string;
  }>;
  /** Pantry staples needed for the dish. */
  companions: PantryCompanion[];
  buildSteps: (matchedNames: string[]) => RecipeStep[];
  chefTip: string;
}

const BLUEPRINTS: CuratedDishBlueprint[] = [
  {
    id: "tomato-egg-scramble",
    title: "Silky Tomato & Egg Scramble",
    tagline: "Fluffy milk-whisked curds folded with sweet seared tomatoes",
    cookTime: "12 min",
    servings: "2 servings",
    dishType: "skillet",
    coreKeywords: ["tomato", "egg"],
    bonusKeywords: ["milk", "green", "spinach", "garlic"],
    avoidKeywords: ["banana", "apple", "pear", "strawberry", "lemon"],
    requiredIfMissing: [
      { keyword: "tomato", name: "Tomato", kind: "tomato", amountLabel: "2 medium" },
      { keyword: "egg", name: "Eggs", kind: "eggs", amountLabel: "2 whole" },
    ],
    companions: [
      { name: "Olive Oil", kind: "custom", amountLabel: "1 tbsp" },
      { name: "Sea Salt", kind: "custom", amountLabel: "½ tsp" },
    ],
    buildSteps: (names) => {
      const hasMilk = names.some((n) => n.toLowerCase().includes("milk"));
      const hasGreens = names.some((n) =>
        ["green", "spinach", "lettuce"].some((k) => n.toLowerCase().includes(k))
      );
      return [
        {
          icon: "prep",
          title: "Dice tomatoes & rinse greens",
          detail: "Cut ripe tomatoes into juicy wedges and pat any leafy greens dry.",
        },
        {
          icon: "pour",
          title: hasMilk ? "Whisk eggs with cold milk" : "Beat eggs until frothy",
          detail: hasMilk
            ? "Crack 2 eggs into a bowl, pour in 60 ml milk and a pinch of salt, and whisk smooth."
            : "Crack 2 eggs with a pinch of salt and 1 tbsp water; whisk until airy.",
        },
        {
          icon: "heat",
          title: "Soften tomatoes in warm oil",
          detail: "Warm 1 tbsp olive oil over medium heat and cook tomatoes 3 minutes until saucy.",
        },
        {
          icon: "cook",
          title: hasGreens ? "Fold in eggs & wilt greens" : "Fold in silky egg curds",
          detail: hasGreens
            ? "Pour in whisked eggs and toss in greens; stir gently 90 seconds until creamy."
            : "Pour in whisked eggs and push gently with a spatula until soft and glossy.",
        },
      ];
    },
    chefTip: "Pouring a splash of milk into beaten eggs keeps the scramble cloud-soft.",
  },
  {
    id: "garlic-broccoli-stirfry",
    title: "Garlic Broccoli & Carrot Stir-Fry",
    tagline: "Crisp-tender florets and carrot coins in savory soy-sesame glaze",
    cookTime: "15 min",
    servings: "2 servings",
    dishType: "bowl",
    coreKeywords: ["broccoli", "carrot", "pea", "pepper"],
    bonusKeywords: ["green", "spinach", "mushroom", "garlic", "tofu"],
    avoidKeywords: ["milk", "banana", "apple", "pear", "strawberry", "yogurt"],
    requiredIfMissing: [
      { keyword: "broccoli", name: "Broccoli", kind: "broccoli", amountLabel: "150 g chopped" },
      { keyword: "carrot", name: "Carrot", kind: "carrot", amountLabel: "150 g chopped" },
    ],
    companions: [
      { name: "Soy Sauce", kind: "custom", amountLabel: "1 tbsp" },
      { name: "Sesame Oil", kind: "custom", amountLabel: "1 tsp" },
    ],
    buildSteps: () => [
      {
        icon: "prep",
        title: "Cut florets & slice carrots thin",
        detail: "Break broccoli into bite-size florets and slice carrots into ¼-inch coins so they cook evenly.",
      },
      {
        icon: "heat",
        title: "Sear firm veggies over high heat",
        detail: "Heat 1 tbsp cooking oil in a wide pan; sear carrots and broccoli 4 minutes until charred bright green.",
      },
      {
        icon: "pour",
        title: "Splash in soy-garlic glaze",
        detail: "Pour in 1 tbsp soy sauce and 2 tbsp water; toss 60 seconds so the glaze coats every floret.",
      },
      {
        icon: "finish",
        title: "Wilt greens & drizzle sesame oil",
        detail: "Fold in leafy greens or snap peas off heat for 30 seconds, finish with sesame oil, and bowl up.",
      },
    ],
    chefTip: "Slicing carrots slightly thinner than broccoli lets both finish crisp-tender together.",
  },
  {
    id: "velvety-tomato-soup",
    title: "Creamy Tomato & Carrot Soup",
    tagline: "Rich simmered tomatoes finished with a swirl of warm milk",
    cookTime: "20 min",
    servings: "2 bowls",
    dishType: "soup",
    coreKeywords: ["tomato", "carrot"],
    bonusKeywords: ["milk", "garlic", "cheese", "potato"],
    avoidKeywords: ["banana", "strawberry", "apple", "pear"],
    requiredIfMissing: [
      { keyword: "tomato", name: "Tomato", kind: "tomato", amountLabel: "3 medium" },
    ],
    companions: [
      { name: "Veggie Broth", kind: "custom", amountLabel: "250 ml (1 cup)" },
      { name: "Butter", kind: "custom", amountLabel: "1 tbsp" },
    ],
    buildSteps: () => [
      {
        icon: "prep",
        title: "Chop tomatoes & dice carrots",
        detail: "Roughly chop ripe tomatoes and thinly slice carrots for fast simmering.",
      },
      {
        icon: "heat",
        title: "Sweat in butter until fragrant",
        detail: "Melt 1 tbsp butter in a soup pot; sauté carrots and garlic 4 minutes, then add tomatoes.",
      },
      {
        icon: "pour",
        title: "Simmer in broth, then pour milk",
        detail: "Pour in 250 ml broth and simmer 10 minutes. Lower heat and pour in 120 ml milk gently without boiling.",
      },
      {
        icon: "finish",
        title: "Blend smooth & melt cheese on top",
        detail: "Mash or blend until velvety, ladle into warm bowls, and scatter shredded cheese over top.",
      },
    ],
    chefTip: "Keep heat low when pouring milk into hot tomato soup so it stays silky.",
  },
  {
    id: "broccoli-cheddar-chowder",
    title: "Cozy Broccoli & Cheddar Pot",
    tagline: "Tender florets nestled in a bubbly milk-and-cheddar sauce",
    cookTime: "18 min",
    servings: "2 bowls",
    dishType: "soup",
    coreKeywords: ["broccoli", "cheese", "potato"],
    bonusKeywords: ["milk", "carrot", "garlic"],
    avoidKeywords: ["banana", "strawberry", "apple", "pear"],
    requiredIfMissing: [
      { keyword: "broccoli", name: "Broccoli", kind: "broccoli", amountLabel: "150 g chopped" },
      { keyword: "cheese", name: "Cheddar", kind: "cheese", amountLabel: "60 g shredded" },
    ],
    companions: [
      { name: "Butter", kind: "custom", amountLabel: "1 tbsp" },
      { name: "Veggie Broth", kind: "custom", amountLabel: "200 ml" },
    ],
    buildSteps: () => [
      {
        icon: "prep",
        title: "Chop broccoli & shred carrots",
        detail: "Cut broccoli into small florets and finely dice or grate carrots so they sweeten the pot.",
      },
      {
        icon: "cook",
        title: "Simmer veggies in warm broth",
        detail: "Cook broccoli and carrots in 200 ml broth for 6 minutes until fork-tender.",
      },
      {
        icon: "pour",
        title: "Pour in milk & stir creamy",
        detail: "Turn heat to low, pour in 150 ml milk, and stir gently for 2 minutes until steaming.",
      },
      {
        icon: "finish",
        title: "Melt cheese & crack black pepper",
        detail: "Stir in shredded cheddar handful by handful until glossy and smooth, then serve hot.",
      },
    ],
    chefTip: "Grating cheddar from a block melts much smoother than pre-bagged shreds.",
  },
  {
    id: "garden-greens-egg-bowl",
    title: "Warm Greens & Soft-Egg Bowl",
    tagline: "Crisp skillet veggies topped with jammy eggs & bright lemon",
    cookTime: "14 min",
    servings: "1 big bowl",
    dishType: "bowl",
    coreKeywords: ["green", "spinach", "egg", "broccoli"],
    bonusKeywords: ["carrot", "tomato", "avocado", "lemon", "pea", "mushroom"],
    avoidKeywords: ["banana", "strawberry"],
    requiredIfMissing: [
      { keyword: "egg", name: "Eggs", kind: "eggs", amountLabel: "1 whole" },
    ],
    companions: [
      { name: "Cooked Rice", kind: "custom", amountLabel: "1 bowl" },
      { name: "Olive Oil", kind: "custom", amountLabel: "1 tbsp" },
    ],
    buildSteps: (names) => {
      const hasLemon = names.some((n) => n.toLowerCase().includes("lemon"));
      return [
        {
          icon: "prep",
          title: "Rinse greens & slice crisp veggies",
          detail: "Wash leafy greens thoroughly and slice carrots, tomatoes, or mushrooms into bite-size pieces.",
        },
        {
          icon: "cook",
          title: "Sauté veggies & fry eggs",
          detail: "Warm oil in a skillet; sauté firmer veggies 3 minutes, push aside, and crack eggs to fry until whites set.",
        },
        {
          icon: "heat",
          title: "Wilt greens in pan warmth",
          detail: "Toss leafy greens into the pan for 45 seconds just until bright emerald and tender.",
        },
        {
          icon: "finish",
          title: hasLemon ? "Assemble bowl & squeeze lemon" : "Plate over warm rice & season",
          detail: hasLemon
            ? "Spoon over warm rice, top with the sunny egg, and squeeze fresh lemon juice all over."
            : "Arrange over warm rice, crown with the sunny egg, and sprinkle flaky salt.",
        },
      ];
    },
    chefTip: "A quick squeeze of fresh lemon at the end wakes up earthy greens immediately.",
  },
  {
    id: "melted-cheese-tomato-toastie",
    title: "Melted Cheese & Tomato Toast",
    tagline: "Golden crisp bread oozing cheddar with juicy tomato slices",
    cookTime: "10 min",
    servings: "1–2 toasts",
    dishType: "toast",
    coreKeywords: ["cheese", "tomato", "bread"],
    bonusKeywords: ["green", "spinach", "egg", "avocado"],
    avoidKeywords: ["banana", "strawberry", "carrot"],
    requiredIfMissing: [
      { keyword: "cheese", name: "Cheddar", kind: "cheese", amountLabel: "60 g sliced" },
    ],
    companions: [
      { name: "Bread Slices", kind: "custom", amountLabel: "2 slices" },
      { name: "Butter", kind: "custom", amountLabel: "1 tsp" },
    ],
    buildSteps: () => [
      {
        icon: "prep",
        title: "Slice tomatoes & shred cheese",
        detail: "Slice tomatoes thin and pat dry on a paper towel so the toast stays extra crisp.",
      },
      {
        icon: "heat",
        title: "Toast bread golden in butter",
        detail: "Warm 1 tsp butter in a skillet over medium-low heat and lay down bread slices.",
      },
      {
        icon: "cook",
        title: "Layer cheese, tomato & greens",
        detail: "Pile shredded cheese, tomato slices, and crisp greens onto bread; cover pan 2 minutes to melt.",
      },
      {
        icon: "finish",
        title: "Slice diagonally & serve hot",
        detail: "Press lightly, transfer to a plate once edges are golden brown, and crack black pepper on top.",
      },
    ],
    chefTip: "Covering the skillet for 90 seconds traps steam to melt cheese without burning the crust.",
  },
  {
    id: "milk-egg-french-toast",
    title: "Golden Milk & Egg French Toast",
    tagline: "Custard-soaked skillet toast topped with fresh sliced fruit",
    cookTime: "12 min",
    servings: "2 servings",
    dishType: "toast",
    coreKeywords: ["milk", "egg", "bread"],
    bonusKeywords: ["banana", "apple", "pear", "strawberry", "lemon"],
    avoidKeywords: ["broccoli", "garlic", "tomato", "mushroom", "carrot"],
    companions: [
      { name: "Thick Bread", kind: "custom", amountLabel: "2 slices" },
      { name: "Butter", kind: "custom", amountLabel: "1 tbsp" },
    ],
    buildSteps: () => [
      {
        icon: "pour",
        title: "Whisk milk & egg custard",
        detail: "In a shallow dish, whisk 1 egg with 100 ml cold milk and a pinch of cinnamon until smooth.",
      },
      {
        icon: "prep",
        title: "Slice fresh fruit & dip bread",
        detail: "Slice bananas, apples, or berries. Dip bread slices 15 seconds per side to soak up custard.",
      },
      {
        icon: "cook",
        title: "Griddle in butter until golden",
        detail: "Sear custard bread in 1 tbsp butter over medium heat for 2–3 minutes per side.",
      },
      {
        icon: "finish",
        title: "Top with sliced fruit & honey",
        detail: "Plate warm, crown with fresh sliced fruit, and drizzle with honey or maple.",
      },
    ],
    chefTip: "Day-old bread absorbs the milk-and-egg custard best without getting soggy.",
  },
  {
    id: "creamy-fruit-milk-smoothie",
    title: "Velvety Fruit & Milk Smoothie",
    tagline: "Chilled blended milk with sweet sliced fruit & bright citrus",
    cookTime: "5 min",
    servings: "1 tall glass",
    dishType: "smoothie",
    coreKeywords: ["banana", "strawberry", "berry", "milk", "yogurt"],
    bonusKeywords: ["apple", "pear", "lemon", "green", "spinach"],
    avoidKeywords: ["garlic", "tomato", "mushroom", "potato", "egg", "cheese", "broccoli"],
    companions: [
      { name: "Ice Cubes", kind: "custom", amountLabel: "4 cubes" },
      { name: "Honey", kind: "custom", amountLabel: "1 tsp" },
    ],
    buildSteps: () => [
      {
        icon: "prep",
        title: "Peel & slice sweet fruit",
        detail: "Slice banana, apple, or berries into chunks and drop them straight into the blender.",
      },
      {
        icon: "pour",
        title: "Pour in chilled milk & honey",
        detail: "Pour 200 ml cold milk over the fruit, add a drizzle of honey and 4 ice cubes.",
      },
      {
        icon: "cook",
        title: "Blend until thick & creamy",
        detail: "Blend on high for 40 seconds until completely silky with no fruit bits left.",
      },
      {
        icon: "finish",
        title: "Pour tall & garnish fresh",
        detail: "Pour into a chilled glass and perch a fresh fruit slice on the rim!",
      },
    ],
    chefTip: "Pouring milk first or freezing banana slices overnight makes the smoothie extra creamy.",
  },
  {
    id: "lemon-herb-harvest-salad",
    title: "Zesty Lemon Harvest Salad",
    tagline: "Crisp raw greens, juicy tomatoes & crunchy carrots tossed in citrus",
    cookTime: "8 min",
    servings: "1–2 bowls",
    dishType: "bowl",
    coreKeywords: ["green", "lettuce", "spinach", "lemon", "cucumber"],
    bonusKeywords: ["tomato", "carrot", "apple", "pear", "cheese", "avocado"],
    avoidKeywords: ["milk", "potato", "mushroom"],
    companions: [
      { name: "Olive Oil", kind: "custom", amountLabel: "1 tbsp" },
      { name: "Sea Salt", kind: "custom", amountLabel: "Pinch" },
    ],
    buildSteps: () => [
      {
        icon: "prep",
        title: "Wash & tear crisp greens",
        detail: "Rinse greens, spin or pat dry, and shave or slice carrots, tomatoes, and crisp fruit thinly.",
      },
      {
        icon: "pour",
        title: "Whisk bright lemon vinaigrette",
        detail: "Squeeze ½ fresh lemon into a small cup and whisk with 1 tbsp olive oil and a pinch of salt.",
      },
      {
        icon: "cook",
        title: "Toss gently to coat",
        detail: "Pour dressing along the side of a large bowl and toss lightly so every leaf glistens.",
      },
      {
        icon: "finish",
        title: "Top with cheese & crunch",
        detail: "Scatter crumbled cheese or toasted seeds on top and serve immediately.",
      },
    ],
    chefTip: "Drying washed greens well stops the lemon dressing from sliding off.",
  },
  {
    id: "warm-roasted-veggie-tray",
    title: "Golden Herb Roasted Veggies",
    tagline: "Caramelized broccoli, carrots & potatoes roasted to sweet perfection",
    cookTime: "24 min",
    servings: "2 servings",
    dishType: "skillet",
    coreKeywords: ["potato", "carrot", "broccoli", "mushroom"],
    bonusKeywords: ["garlic", "tomato", "pepper", "lemon"],
    avoidKeywords: ["milk", "banana", "strawberry"],
    companions: [
      { name: "Olive Oil", kind: "custom", amountLabel: "1½ tbsp" },
      { name: "Dried Herbs", kind: "custom", amountLabel: "½ tsp" },
    ],
    buildSteps: () => [
      {
        icon: "prep",
        title: "Cut veggies into even cubes",
        detail: "Dice potatoes and carrots into ¾-inch cubes and cut broccoli into medium florets.",
      },
      {
        icon: "pour",
        title: "Coat with olive oil & herbs",
        detail: "Toss veggies in 1½ tbsp olive oil, salt, pepper, and dried rosemary or thyme.",
      },
      {
        icon: "heat",
        title: "Roast hot until crisp-edged",
        detail: "Spread in a single layer in an oven pan or heavy skillet; roast/sear 18–22 min until golden brown.",
      },
      {
        icon: "finish",
        title: "Brighten with lemon & plate",
        detail: "Finish with a quick squeeze of lemon juice and serve warm from the pan.",
      },
    ],
    chefTip: "Leave space between veggie cubes in the pan so they roast crisp instead of steaming.",
  },
  {
    id: "cinnamon-fruit-oat-skillet",
    title: "Cinnamon Apple & Milk Skillet",
    tagline: "Tender caramelized fruit simmered with cozy warm milk",
    cookTime: "12 min",
    servings: "1–2 bowls",
    dishType: "bowl",
    coreKeywords: ["apple", "pear", "banana"],
    bonusKeywords: ["milk", "lemon", "berry", "strawberry"],
    avoidKeywords: ["garlic", "broccoli", "tomato", "mushroom"],
    companions: [
      { name: "Rolled Oats", kind: "custom", amountLabel: "½ cup" },
      { name: "Cinnamon", kind: "custom", amountLabel: "½ tsp" },
    ],
    buildSteps: () => [
      {
        icon: "prep",
        title: "Core & slice orchard fruit",
        detail: "Thinly slice apples, pears, or bananas into bite-size half-moons.",
      },
      {
        icon: "heat",
        title: "Soften fruit with cinnamon",
        detail: "Warm sliced fruit in a small saucepan with ½ tsp cinnamon and 1 tbsp water for 3 minutes.",
      },
      {
        icon: "pour",
        title: "Pour in milk & simmer oats",
        detail: "Pour in 180 ml milk and ½ cup oats; simmer gently 5 minutes while stirring until creamy.",
      },
      {
        icon: "finish",
        title: "Bowl up & add a fresh squeeze",
        detail: "Ladle into a cozy bowl, crown with extra fresh fruit, and enjoy warm.",
      },
    ],
    chefTip: "Simmering fruit briefly before adding milk softens skins and infuses natural sweetness.",
  },
  {
    id: "garlic-butter-chicken",
    title: "Golden Garlic Butter Chicken",
    tagline: "Juicy seared chicken tenderloin tossed with roasted veggies & herbs",
    cookTime: "18 min",
    servings: "2 servings",
    dishType: "skillet",
    coreKeywords: ["chicken", "turkey", "duck"],
    bonusKeywords: ["broccoli", "carrot", "tomato", "mushroom", "garlic", "green", "lemon"],
    avoidKeywords: ["banana", "strawberry", "apple", "pear"],
    requiredIfMissing: [
      { keyword: "chicken", name: "Chicken", kind: "chicken", amountLabel: "180 g cubed" },
    ],
    companions: [
      { name: "Olive Oil", kind: "custom", amountLabel: "1 tbsp" },
      { name: "Butter", kind: "custom", amountLabel: "1 tbsp" },
      { name: "Sea Salt", kind: "custom", amountLabel: "½ tsp" },
    ],
    buildSteps: () => [
      {
        icon: "prep",
        title: "Cube chicken & prep veggies",
        detail: "Pat chicken dry, cut into bite-size cubes on a clean board, and chop broccoli, carrots, or tomatoes.",
      },
      {
        icon: "heat",
        title: "Sear chicken until golden",
        detail: "Heat 1 tbsp olive oil over medium-high heat and sear chicken 5–6 minutes until browned and cooked through.",
      },
      {
        icon: "cook",
        title: "Toss veggies & garlic butter",
        detail: "Add veggies and 1 tbsp butter; toss 3–4 minutes until crisp-tender and glossy.",
      },
      {
        icon: "finish",
        title: "Brighten & serve hot",
        detail: "Finish with black pepper and a squeeze of fresh lemon juice before plating.",
      },
    ],
    chefTip: "Always pat chicken dry with a paper towel first so it sears golden instead of steaming.",
  },
  {
    id: "savory-beef-veggie-bowl",
    title: "Savory Beef & Broccoli Skillet Bowl",
    tagline: "Tender seared beef strips glazed with broccoli, carrots & mushrooms",
    cookTime: "16 min",
    servings: "2 servings",
    dishType: "bowl",
    coreKeywords: ["beef", "steak", "pork", "lamb", "bacon", "meat"],
    bonusKeywords: ["broccoli", "carrot", "mushroom", "garlic", "green", "tomato", "egg"],
    avoidKeywords: ["banana", "strawberry", "milk", "apple"],
    requiredIfMissing: [
      { keyword: "beef", name: "Beef", kind: "beef", amountLabel: "180 g sliced" },
    ],
    companions: [
      { name: "Soy Sauce", kind: "custom", amountLabel: "1 tbsp" },
      { name: "Olive Oil", kind: "custom", amountLabel: "1 tbsp" },
    ],
    buildSteps: () => [
      {
        icon: "prep",
        title: "Slice beef thinly & chop veggies",
        detail: "Slice beef against the grain into strips, cut broccoli florets, and slice carrots or mushrooms evenly.",
      },
      {
        icon: "heat",
        title: "Sear beef strips hot & fast",
        detail: "Warm 1 tbsp oil over high heat and sear beef 2–3 minutes until richly browned, then transfer briefly to a plate.",
      },
      {
        icon: "cook",
        title: "Stir-fry veggies & glaze",
        detail: "Sauté veggies 3 minutes, return beef to the pan with 1 tbsp soy sauce, and toss 1 minute to glaze.",
      },
      {
        icon: "finish",
        title: "Bowl up & enjoy warm",
        detail: "Pile into warm bowls, drizzle any savory pan juices on top, and serve right away.",
      },
    ],
    chefTip: "Slicing beef thinly against the grain keeps every bite super tender.",
  },
  {
    id: "lemon-herb-salmon-skillet",
    title: "Lemon Herb Pan-Seared Salmon",
    tagline: "Flaky seared salmon fillet nestled over tender greens & bright citrus",
    cookTime: "14 min",
    servings: "2 servings",
    dishType: "skillet",
    coreKeywords: ["salmon", "fish", "shrimp", "tuna"],
    bonusKeywords: ["lemon", "green", "spinach", "pea", "tomato", "broccoli", "garlic"],
    avoidKeywords: ["banana", "strawberry", "cheese"],
    requiredIfMissing: [
      { keyword: "salmon", name: "Salmon", kind: "salmon", amountLabel: "180 g fillet" },
    ],
    companions: [
      { name: "Olive Oil", kind: "custom", amountLabel: "1 tbsp" },
      { name: "Sea Salt", kind: "custom", amountLabel: "Pinch" },
    ],
    buildSteps: () => [
      {
        icon: "prep",
        title: "Pat salmon dry & rinse greens",
        detail: "Season fish lightly with salt and chop crisp greens, peas, or cherry tomatoes.",
      },
      {
        icon: "heat",
        title: "Sear salmon until crisp & flaky",
        detail: "Warm 1 tbsp olive oil over medium heat and sear salmon 3–4 minutes per side until flaky.",
      },
      {
        icon: "cook",
        title: "Wilt greens in citrus pan juices",
        detail: "Toss greens or peas around the pan with a squeeze of fresh lemon for 1–2 minutes.",
      },
      {
        icon: "finish",
        title: "Plate flaky salmon with lemon",
        detail: "Lift salmon onto warm plates over the wilted greens and finish with fresh cracked pepper.",
      },
    ],
    chefTip: "Wait until the edges turn opaque halfway up before flipping salmon so it stays intact.",
  },
];

function formatIngredientSpec(
  item: SelectedCookIngredient,
  defaultUseQty?: number
): RecipeIngredientSpec {
  const profile = classifyIngredient(item.name);
  const useQty = Math.min(item.quantity, defaultUseQty ?? 1);
  return {
    id: item.id,
    name: item.name,
    kind: item.kind,
    amountLabel: profile.unitLabel,
    defaultUseQty: Math.max(1, useQty),
    availableQty: item.quantity,
    daysLeft: item.daysLeft,
    fromFridge: true,
    isExpiring: item.daysLeft !== null && item.daysLeft <= 3,
  };
}

/**
 * Dynamically synthesize a culinary-safe recipe when curated matches need an extra distinct idea,
 * ensuring every ingredient uses form-appropriate prep (liquids poured, eggs whisked, etc.).
 */
function buildAdaptiveRecipe(
  selected: SelectedCookIngredient[],
  variant: "skillet" | "soup" | "bowl"
): GeneratedRecipe {
  const profiles = selected.map((s) => ({
    item: s,
    prof: classifyIngredient(s.name),
  }));

  const liquids = profiles.filter((p) => p.prof.form === "liquid");
  const eggs = profiles.filter((p) => p.prof.form === "egg");
  const cheeses = profiles.filter((p) => p.prof.form === "cheese");
  const leafies = profiles.filter((p) => p.prof.form === "leafy");
  const citruses = profiles.filter((p) => p.prof.form === "citrus");
  const aromatics = profiles.filter((p) => p.prof.form === "aromatic");
  const solids = profiles.filter(
    (p) =>
      !["liquid", "egg", "cheese", "leafy", "citrus", "aromatic"].includes(
        p.prof.form
      )
  );

  const mainSolidNames = solids.map((s) => s.item.name);
  const heroNoun =
    mainSolidNames[0] ||
    leafies[0]?.item.name ||
    eggs[0]?.item.name ||
    selected[0]?.name ||
    "Garden";

  const title =
    variant === "soup"
      ? liquids.length > 0
        ? `Creamy ${heroNoun} & ${liquids[0].item.name} Chowder`
        : `Simmered ${heroNoun} Harvest Pot`
      : variant === "bowl"
      ? `Warm ${heroNoun} Kitchen Bowl`
      : eggs.length > 0
      ? `Fluffy ${heroNoun} & Egg Skillet`
      : `Herb-Seared ${heroNoun} Skillet`;

  const steps: RecipeStep[] = [];

  if (solids.length > 0 || aromatics.length > 0) {
    const prepTargets = [...aromatics, ...solids].map((p) => p.item.name);
    steps.push({
      icon: "prep",
      title: `Prep ${prepTargets.slice(0, 2).join(" & ")}`,
      detail: [...aromatics, ...solids]
        .map((p) => `${p.prof.prepVerb} the ${p.item.name.toLowerCase()}.`)
        .join(" "),
    });
  } else if (leafies.length > 0) {
    steps.push({
      icon: "prep",
      title: `Rinse ${leafies[0].item.name.toLowerCase()}`,
      detail: `Wash ${leafies.map((l) => l.item.name.toLowerCase()).join(" and ")} in cold water and pat dry.`,
    });
  }

  if (eggs.length > 0 || liquids.length > 0) {
    if (eggs.length > 0 && liquids.length > 0) {
      steps.push({
        icon: "pour",
        title: `Whisk ${eggs[0].item.name.toLowerCase()} & ${liquids[0].item.name.toLowerCase()}`,
        detail: `Crack eggs into a bowl, pour in ${liquids[0].prof.unitLabel} ${liquids[0].item.name.toLowerCase()}, and whisk smooth with a pinch of salt.`,
      });
    } else if (liquids.length > 0) {
      steps.push({
        icon: "pour",
        title: `Measure ${liquids[0].item.name.toLowerCase()} for simmering`,
        detail: `Pour ${liquids[0].prof.unitLabel} ${liquids[0].item.name.toLowerCase()} aside to stir in gently near the end so it stays creamy.`,
      });
    } else {
      steps.push({
        icon: "pour",
        title: "Whisk eggs with a pinch of salt",
        detail: "Crack eggs into a small bowl and beat lightly until evenly blended.",
      });
    }
  }

  if (variant === "soup") {
    steps.push({
      icon: "cook",
      title: "Simmer gently in broth",
      detail:
        solids.length > 0
          ? `Warm olive oil in a pot, cook ${mainSolidNames.join(" & ").toLowerCase()} 4 minutes, then add 1 cup broth and simmer 12 minutes until tender.`
          : "Warm 1 cup veggie broth in a pot until gently steaming.",
    });
    if (liquids.length > 0) {
      steps.push({
        icon: "finish",
        title: `Stir in ${liquids[0].item.name.toLowerCase()} & serve`,
        detail: `Lower heat and pour in ${liquids[0].item.name.toLowerCase()}${cheeses.length > 0 ? ` plus shredded ${cheeses[0].item.name.toLowerCase()}` : ""} until silky warm.`,
      });
    }
  } else {
    steps.push({
      icon: "heat",
      title: solids.length > 0 ? "Cook main ingredients in skillet" : "Warm skillet gently",
      detail:
        solids.length > 0
          ? `Heat 1 tbsp olive oil over medium heat and cook ${mainSolidNames.join(", ").toLowerCase()} for 5 minutes until tender and lightly golden.`
          : "Heat 1 tbsp olive oil or butter in a skillet over medium-low heat.",
    });
  }

  if (steps.length < 4) {
    const finishers: string[] = [];
    if (leafies.length > 0) finishers.push(`fold in ${leafies.map((l) => l.item.name.toLowerCase()).join(", ")} until wilted`);
    if (cheeses.length > 0) finishers.push(`scatter ${cheeses[0].item.name.toLowerCase()} to melt`);
    if (citruses.length > 0) finishers.push(`squeeze fresh ${citruses[0].item.name.toLowerCase()} juice over top`);
    steps.push({
      icon: "finish",
      title: finishers.length > 0 ? "Finish & serve warm" : "Season & plate warm",
      detail:
        finishers.length > 0
          ? `Off the heat, ${finishers.join(", then ")}. Season with sea salt and enjoy!`
          : "Season with sea salt and black pepper, transfer to a warm plate, and serve right away.",
    });
  }

  const ingredients: RecipeIngredientSpec[] = [
    ...selected.map((item) => formatIngredientSpec(item)),
    {
      name: variant === "soup" ? "Veggie Broth" : "Olive Oil",
      kind: "custom",
      amountLabel: variant === "soup" ? "240 ml" : "1 tbsp",
      defaultUseQty: 0,
      daysLeft: null,
      fromFridge: false,
      isExpiring: false,
    },
    {
      name: "Sea Salt",
      kind: "custom",
      amountLabel: "Pinch",
      defaultUseQty: 0,
      daysLeft: null,
      fromFridge: false,
      isExpiring: false,
    },
  ];

  const expiringCount = ingredients.filter((i) => i.isExpiring).length;

  return {
    id: `adaptive-${variant}`,
    title,
    tagline: `Custom-matched for your ${selected.map((s) => s.name).slice(0, 3).join(", ")}`,
    cookTime: variant === "soup" ? "18 min" : "14 min",
    servings: "2 servings",
    dishType: variant,
    ingredients,
    steps: steps.slice(0, 4),
    chefTip: "Use expiring ingredients first and keep liquids on gentle heat so flavors stay bright.",
    expiringCount,
    matchedCount: selected.length,
  };
}

export function generateRecipesForIngredients(
  selected: SelectedCookIngredient[]
): GeneratedRecipe[] {
  // Never recommend expired / past-estimate food (daysLeft <= 0)
  const safeSelected = selected.filter(
    (s) => s.daysLeft === null || s.daysLeft > 0
  );
  const clean =
    safeSelected.length > 0
      ? safeSelected
      : [
          { id: "f-1", name: "Greens", kind: "greens" as const, daysLeft: 3, quantity: 1 },
          { id: "f-2", name: "Tomato", kind: "tomato" as const, daysLeft: 5, quantity: 2 },
          { id: "f-3", name: "Eggs", kind: "eggs" as const, daysLeft: 21, quantity: 6 },
        ];

  const recognized = clean.filter((i) => classifyIngredient(i.name).form !== "other");
  const pool = recognized.length > 0 ? recognized : clean;
  const lowerNames = pool.map((i) => i.name.toLowerCase());

  const scored = BLUEPRINTS.map((bp) => {
    const coreMatched = pool.filter((item) =>
      bp.coreKeywords.some((kw) => item.name.toLowerCase().includes(kw))
    );
    const bonusMatched = pool.filter(
      (item) =>
        !coreMatched.some((c) => c.id === item.id) &&
        bp.bonusKeywords.some((kw) => item.name.toLowerCase().includes(kw))
    );
    const matched = [...coreMatched, ...bonusMatched];
    const hasAvoid = (bp.avoidKeywords ?? []).some((ak) =>
      lowerNames.some((n) => n.includes(ak))
    );
    const expiringMatched = matched.filter(
      (m) => m.daysLeft !== null && m.daysLeft <= 3
    ).length;

    const score =
      coreMatched.length * 14 +
      bonusMatched.length * 6 +
      expiringMatched * 4 -
      (hasAvoid ? 10 : 0);

    return { bp, coreMatched, matched, score };
  })
    .filter((x) => x.coreMatched.length > 0)
    .sort((a, b) => b.score - a.score);

  const results: GeneratedRecipe[] = [];
  const usedDishTypes = new Set<DishVisualStyle>();

  // First pass: pick top culinary matches prioritizing varied dish types
  for (const candidate of scored) {
    if (results.length >= 3) break;
    if (usedDishTypes.has(candidate.bp.dishType) && scored.length > 3) continue;

    const matchedSpecs = candidate.matched.map((item) =>
      formatIngredientSpec(item)
    );
    // Only pull in other recognized culinary ingredients that are compatible
    const compatibleExtra = recognized
      .filter(
        (item) =>
          !candidate.matched.some((m) => m.id === item.id) &&
          !(candidate.bp.avoidKeywords ?? []).some((ak) =>
            item.name.toLowerCase().includes(ak)
          )
      )
      .slice(0, 2)
      .map((item) => formatIngredientSpec(item));

    const fridgeSpecs = [...matchedSpecs, ...compatibleExtra];
    const missingRequired: RecipeIngredientSpec[] = (
      candidate.bp.requiredIfMissing ?? []
    )
      .filter(
        (req) =>
          !fridgeSpecs.some((f) => f.name.toLowerCase().includes(req.keyword))
      )
      .map((req) => ({
        name: req.name,
        kind: req.kind,
        amountLabel: req.amountLabel,
        defaultUseQty: 0,
        daysLeft: null,
        fromFridge: false,
        isExpiring: false,
      }));

    const pantrySpecs: RecipeIngredientSpec[] = candidate.bp.companions
      .filter(
        (comp) =>
          !fridgeSpecs.some((f) =>
            f.name.toLowerCase().includes(comp.name.toLowerCase().split(" ")[0])
          )
      )
      .map((comp) => ({
        name: comp.name,
        kind: comp.kind,
        amountLabel: comp.amountLabel,
        defaultUseQty: 0,
        daysLeft: null,
        fromFridge: false,
        isExpiring: false,
      }));

    const ingredients = [...fridgeSpecs, ...missingRequired, ...pantrySpecs];
    const expiringCount = ingredients.filter((i) => i.isExpiring).length;

    results.push({
      id: candidate.bp.id,
      title: candidate.bp.title,
      tagline: candidate.bp.tagline,
      cookTime: candidate.bp.cookTime,
      servings: candidate.bp.servings,
      dishType: candidate.bp.dishType,
      ingredients,
      steps: candidate.bp.buildSteps(fridgeSpecs.map((f) => f.name)),
      chefTip: candidate.bp.chefTip,
      expiringCount,
      matchedCount: fridgeSpecs.length,
    });
    usedDishTypes.add(candidate.bp.dishType);
  }

  // Second pass: fill up to 3 distinct recommendations with adaptive culinary recipes if needed
  const fallbackVariants: Array<"skillet" | "bowl" | "soup"> = ["skillet", "bowl", "soup"];
  for (const variant of fallbackVariants) {
    if (results.length >= 3) break;
    const adaptive = buildAdaptiveRecipe(clean, variant);
    if (!results.some((r) => r.title === adaptive.title)) {
      results.push(adaptive);
    }
  }

  return results.slice(0, 3);
}
