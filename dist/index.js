/*!
 * index 0.0.1
 * Copyright 2026 hi2ma-bu4
 * Licensed under the Apache License, Version 2.0
 * http://www.apache.org/licenses/LICENSE-2.0
 */

// src/facilities_data.ts
var createSidePorts = (w, h, sides) => {
  const ports = [];
  for (const side of sides) {
    const count = side === "top" || side === "bottom" ? w : h;
    for (let i = 0; i < count; i++) {
      ports.push({ side, position: i });
    }
  }
  return ports;
};
var MACHINES = [
  {
    id: "Refining Unit",
    name: "\u88FD\u932C\u7089",
    w: 3,
    h: 3,
    inputs: createSidePorts(3, 3, ["top"]),
    outputs: createSidePorts(3, 3, ["bottom"]),
    powerRequired: 5
  },
  {
    id: "Shredding Unit",
    name: "\u7C89\u7815\u6A5F",
    w: 3,
    h: 3,
    inputs: createSidePorts(3, 3, ["top"]),
    outputs: createSidePorts(3, 3, ["bottom"]),
    powerRequired: 5
  },
  {
    id: "Moulding Unit",
    name: "\u6210\u5F62\u6A5F",
    w: 3,
    h: 3,
    inputs: createSidePorts(3, 3, ["top"]),
    outputs: createSidePorts(3, 3, ["bottom"]),
    powerRequired: 10
  },
  {
    id: "Fitting Unit",
    name: "\u7D44\u7ACB\u6A5F",
    w: 3,
    h: 3,
    inputs: createSidePorts(3, 3, ["top"]),
    outputs: createSidePorts(3, 3, ["bottom"]),
    powerRequired: 20
  },
  {
    id: "Gearing Unit",
    name: "\u88C5\u5099\u90E8\u54C1\u52A0\u5DE5\u6A5F",
    w: 6,
    h: 4,
    inputs: createSidePorts(6, 4, ["top"]),
    outputs: createSidePorts(6, 4, ["bottom"]),
    powerRequired: 10
  },
  {
    id: "Filling Unit",
    name: "\u5145\u586B\u6A5F",
    w: 6,
    h: 4,
    inputs: createSidePorts(6, 4, ["top"]),
    outputs: createSidePorts(6, 4, ["bottom"]),
    powerRequired: 20
  },
  {
    id: "Packaging Unit",
    name: "\u5305\u88C5\u6A5F",
    w: 6,
    h: 4,
    inputs: createSidePorts(6, 4, ["top"]),
    outputs: createSidePorts(6, 4, ["bottom"]),
    powerRequired: 20
  },
  {
    id: "Grinding Unit",
    name: "\u7814\u78E8\u6A5F",
    w: 3,
    h: 6,
    inputs: createSidePorts(3, 6, ["top"]),
    outputs: createSidePorts(3, 6, ["bottom"]),
    powerRequired: 50
  },
  {
    id: "Seed-Picking Unit",
    name: "\u63A1\u7A2E\u6A5F",
    w: 5,
    h: 5,
    inputs: createSidePorts(5, 5, ["top"]),
    outputs: createSidePorts(5, 5, ["bottom"]),
    powerRequired: 10
  },
  {
    id: "Planting Unit",
    name: "\u683D\u57F9\u6A5F",
    w: 5,
    h: 5,
    inputs: createSidePorts(5, 5, ["top"]),
    outputs: createSidePorts(5, 5, ["bottom"]),
    powerRequired: 20
  }
];
var CONVEYORS = [
  {
    id: "Belt Conveyor",
    name: "\u30D9\u30EB\u30C8\u30B3\u30F3\u30D9\u30A2",
    w: 1,
    h: 1,
    patterns: [
      [{ from: "bottom", to: "top" }],
      // 直進
      [{ from: "bottom", to: "right" }],
      // 右折
      [{ from: "bottom", to: "left" }]
      // 左折
    ]
  },
  {
    id: "Belt Bridge",
    name: "\u30D9\u30EB\u30C8\u30D6\u30EA\u30C3\u30B8",
    w: 1,
    h: 1,
    patterns: [
      [
        { from: "bottom", to: "top" },
        { from: "left", to: "right" }
      ]
    ]
  },
  {
    id: "Splitter",
    name: "\u5206\u6D41\u5668",
    w: 1,
    h: 1,
    patterns: [
      [
        { from: "bottom", to: "top" },
        { from: "bottom", to: "left" },
        { from: "bottom", to: "right" }
      ]
    ]
  },
  {
    id: "Converger",
    name: "\u5408\u6D41\u5668",
    w: 1,
    h: 1,
    patterns: [
      [
        { from: "bottom", to: "top" },
        { from: "left", to: "top" },
        { from: "right", to: "top" }
      ]
    ]
  }
];
var POWER_LINES = [
  {
    id: "Relay Tower",
    name: "\u4E2D\u7D99\u30BF\u30EF\u30FC",
    w: 3,
    h: 3,
    inradius: 2
  },
  {
    id: "Electric Pylon",
    name: "\u9001\u96FB\u30B9\u30BF\u30F3\u30C9",
    w: 2,
    h: 2,
    inradius: 5
  }
];
var WAREHOUSES = [
  {
    id: "Agreement Core",
    name: "\u5354\u7D04\u6838\u5FC3",
    w: 9,
    h: 9,
    inputs: [
      { side: "top", position: 1 },
      { side: "top", position: 2 },
      { side: "top", position: 3 },
      { side: "top", position: 4 },
      { side: "top", position: 5 },
      { side: "top", position: 6 },
      { side: "top", position: 7 },
      { side: "bottom", position: 1 },
      { side: "bottom", position: 2 },
      { side: "bottom", position: 3 },
      { side: "bottom", position: 4 },
      { side: "bottom", position: 5 },
      { side: "bottom", position: 6 },
      { side: "bottom", position: 7 }
    ],
    outputs: [
      { side: "left", position: 1 },
      { side: "left", position: 4 },
      { side: "left", position: 7 },
      { side: "right", position: 1 },
      { side: "right", position: 4 },
      { side: "right", position: 7 }
    ],
    powerRequired: 0,
    restriction: "agreement_core"
  },
  {
    id: "Depot Unloader",
    name: "\u5009\u5EAB\u642C\u51FA\u53E3",
    w: 3,
    h: 1,
    inputs: [],
    outputs: [{ side: "bottom", position: 1 }],
    powerRequired: 0,
    restriction: "warehouse_link_hub_side"
  },
  {
    id: "Depot Loader",
    name: "\u5009\u5EAB\u642C\u5165\u53E3",
    w: 3,
    h: 1,
    inputs: [{ side: "bottom", position: 1 }],
    outputs: [],
    powerRequired: 0,
    restriction: "warehouse_link_hub_side"
  },
  {
    id: "Protocol Stash",
    name: "\u5354\u7D04\u8CAF\u8535\u7BB1",
    w: 3,
    h: 3,
    inputs: [
      { side: "top", position: 0, type: "A" },
      { side: "top", position: 1, type: "A" },
      { side: "top", position: 2, type: "A" }
    ],
    outputs: [
      { side: "bottom", position: 0, type: "A" },
      { side: "bottom", position: 1, type: "A" },
      { side: "bottom", position: 2, type: "A" }
    ],
    powerRequired: 5,
    restriction: "free"
  },
  {
    // 倉庫連結ハブの起点。集成工業エリアに自由に設置できる (公式説明)。
    // ベルト用ポートは持たず、搬出口 / 搬入口の付着先として機能する。
    id: "Depot Bus Port",
    name: "\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u57FA\u790E",
    w: 4,
    h: 4,
    inputs: [],
    outputs: [],
    powerRequired: 0,
    restriction: "free"
  },
  {
    // 倉庫連結ハブ基礎または他の稼働中のハブ部品と接続して初めて稼働する。
    // 稼働中のハブに接して搬出口 / 搬入口を設置できる (公式説明)。
    id: "Depot Bus Section",
    name: "\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u90E8\u54C1",
    w: 8,
    h: 4,
    inputs: [],
    outputs: [],
    powerRequired: 0,
    restriction: "free"
  }
];

// src/item_data.ts
var ITEMS = [
  { id: "Originium Ore", name: "\u6E90\u77F3\u9271\u7269" },
  { id: "Amethyst Ore", name: "\u7D2B\u6676\u9271\u7269" },
  { id: "Ferrium Ore", name: "\u9752\u9244\u9271\u7269" },
  { id: "Origocrust", name: "\u7D50\u6676\u5916\u6BBB" },
  { id: "Amethyst Fiber", name: "\u7D2B\u6676\u7E4A\u7DAD" },
  { id: "Ferrium", name: "\u9752\u9244\u584A" },
  { id: "Originium Powder", name: "\u6E90\u77F3\u7C89\u672B" },
  { id: "Origocrust Powder", name: "\u7D50\u6676\u5916\u6BBB\u7C89\u672B" },
  { id: "Amethyst Powder", name: "\u7D2B\u6676\u7C89\u672B" },
  { id: "Ferrium Powder", name: "\u9752\u9244\u7C89\u672B" },
  { id: "Amethyst Bottle", name: "\u7D2B\u6676\u88FD\u30DC\u30C8\u30EB" },
  { id: "Ferrium Bottle", name: "\u9752\u9244\u88FD\u30DC\u30C8\u30EB" },
  { id: "Amethyst Part", name: "\u7D2B\u6676\u90E8\u54C1" },
  { id: "Ferrium Part", name: "\u9244\u88FD\u90E8\u54C1" },
  { id: "Amethyst Component", name: "\u7D2B\u6676\u88C5\u5099\u90E8\u54C1" },
  { id: "Ferrium Component", name: "\u9752\u9244\u88C5\u5099\u90E8\u54C1" },
  { id: "LC Valley Battery", name: "\u5C0F\u5BB9\u91CF\u8C37\u5730\u30D0\u30C3\u30C6\u30EA\u30FC" },
  { id: "SC Valley Battery", name: "\u4E2D\u5BB9\u91CF\u8C37\u5730\u30D0\u30C3\u30C6\u30EA\u30FC" },
  { id: "Sandleaf", name: "\u30B5\u30F3\u30C9\u30EA\u30FC\u30D5" },
  { id: "Sandleaf Seed", name: "\u30B5\u30F3\u30C9\u30EA\u30FC\u30D5\u306E\u7A2E" },
  { id: "Sandleaf Powder", name: "\u30B5\u30F3\u30C9\u30EA\u30FC\u30D5\u7C89\u672B" },
  { id: "Dense Originium Powder", name: "\u9AD8\u5BC6\u5EA6\u6E90\u77F3\u7C89\u672B" },
  { id: "Dense Ferrium Powder", name: "\u9AD8\u5BC6\u5EA6\u9752\u9244\u7C89\u672B" },
  { id: "Steel", name: "\u92FC" },
  { id: "Steel Part", name: "\u92FC\u88FD\u90E8\u54C1" },
  { id: "HC Valley Battery", name: "\u5927\u5BB9\u91CF\u8C37\u5730\u30D0\u30C3\u30C6\u30EA\u30FC" }
];

// src/recipe_data.ts
var RECIPES = [
  {
    machineId: "Refining Unit",
    ingredients: [{ count: 1, itemId: "Originium Ore" }],
    producedItemId: "Origocrust",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Refining Unit",
    ingredients: [{ count: 1, itemId: "Originium Powder" }],
    producedItemId: "Origocrust Powder",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Refining Unit",
    ingredients: [{ count: 1, itemId: "Origocrust Powder" }],
    producedItemId: "Origocrust",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Refining Unit",
    ingredients: [{ count: 1, itemId: "Amethyst Ore" }],
    producedItemId: "Amethyst Fiber",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Refining Unit",
    ingredients: [{ count: 1, itemId: "Amethyst Powder" }],
    producedItemId: "Amethyst Fiber",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Refining Unit",
    ingredients: [{ count: 1, itemId: "Ferrium Ore" }],
    producedItemId: "Ferrium",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Refining Unit",
    ingredients: [{ count: 1, itemId: "Ferrium Powder" }],
    producedItemId: "Ferrium",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Shredding Unit",
    ingredients: [{ count: 1, itemId: "Originium Ore" }],
    producedItemId: "Originium Powder",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Shredding Unit",
    ingredients: [{ count: 1, itemId: "Origocrust" }],
    producedItemId: "Origocrust Powder",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Shredding Unit",
    ingredients: [{ count: 1, itemId: "Amethyst Fiber" }],
    producedItemId: "Amethyst Powder",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Shredding Unit",
    ingredients: [{ count: 1, itemId: "Ferrium" }],
    producedItemId: "Ferrium Powder",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Moulding Unit",
    ingredients: [{ count: 2, itemId: "Amethyst Fiber" }],
    producedItemId: "Amethyst Bottle",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Moulding Unit",
    ingredients: [{ count: 2, itemId: "Ferrium" }],
    producedItemId: "Ferrium Bottle",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Fitting Unit",
    ingredients: [{ count: 1, itemId: "Amethyst Fiber" }],
    producedItemId: "Amethyst Part",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Fitting Unit",
    ingredients: [{ count: 1, itemId: "Ferrium" }],
    producedItemId: "Ferrium Part",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Gearing Unit",
    ingredients: [
      { count: 5, itemId: "Origocrust" },
      { count: 5, itemId: "Amethyst Fiber" }
    ],
    producedItemId: "Amethyst Component",
    producedCount: 1,
    processingTime: 10
  },
  {
    machineId: "Gearing Unit",
    ingredients: [
      { count: 10, itemId: "Origocrust" },
      { count: 10, itemId: "Ferrium" }
    ],
    producedItemId: "Ferrium Component",
    producedCount: 1,
    processingTime: 10
  },
  {
    machineId: "Packaging Unit",
    ingredients: [
      { count: 5, itemId: "Amethyst Part" },
      { count: 10, itemId: "Originium Powder" }
    ],
    producedItemId: "LC Valley Battery",
    producedCount: 1,
    processingTime: 10
  },
  {
    machineId: "Packaging Unit",
    ingredients: [
      { count: 10, itemId: "Ferrium Part" },
      { count: 15, itemId: "Originium Powder" }
    ],
    producedItemId: "SC Valley Battery",
    producedCount: 1,
    processingTime: 10
  },
  {
    machineId: "Seed-Picking Unit",
    ingredients: [{ count: 1, itemId: "Sandleaf" }],
    producedItemId: "Sandleaf Seed",
    producedCount: 2,
    processingTime: 2
  },
  {
    machineId: "Planting Unit",
    ingredients: [{ count: 1, itemId: "Sandleaf Seed" }],
    producedItemId: "Sandleaf",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Shredding Unit",
    ingredients: [{ count: 1, itemId: "Sandleaf" }],
    producedItemId: "Sandleaf Powder",
    producedCount: 3,
    processingTime: 2
  },
  {
    machineId: "Grinding Unit",
    ingredients: [
      { count: 2, itemId: "Originium Powder" },
      { count: 1, itemId: "Sandleaf Powder" }
    ],
    producedItemId: "Dense Originium Powder",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Grinding Unit",
    ingredients: [
      { count: 2, itemId: "Ferrium Powder" },
      { count: 1, itemId: "Sandleaf Powder" }
    ],
    producedItemId: "Dense Ferrium Powder",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Refining Unit",
    ingredients: [{ count: 1, itemId: "Dense Ferrium Powder" }],
    producedItemId: "Steel",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Fitting Unit",
    ingredients: [{ count: 1, itemId: "Steel" }],
    producedItemId: "Steel Part",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Packaging Unit",
    ingredients: [
      { count: 10, itemId: "Steel Part" },
      { count: 15, itemId: "Dense Originium Powder" }
    ],
    producedItemId: "HC Valley Battery",
    producedCount: 1,
    processingTime: 10
  }
];

// src/data.ts
var BELT_RATE = 0.5;
var PLOT_WIDTH = 80;
var PLOT_HEIGHT = 80;
var AGREEMENT_CORE = WAREHOUSES[0];
var DEPOT_UNLOADER = WAREHOUSES[1];
var DEPOT_LOADER = WAREHOUSES[2];
var PROTOCOL_STASH = WAREHOUSES[3];
var DEPOT_BUS_PORT = WAREHOUSES[4];
var DEPOT_BUS_SECTION = WAREHOUSES[5];
var BELT = CONVEYORS[0];
var BRIDGE = CONVEYORS[1];
var SPLITTER = CONVEYORS[2];
var CONVERGER = CONVEYORS[3];
var RELAY_TOWER = POWER_LINES[0];
var ELECTRIC_PYLON = POWER_LINES[1];
var machineById = new Map(MACHINES.map((m) => [m.id, m]));
var itemById = new Map(ITEMS.map((i) => [i.id, i]));
function getMachine(id) {
  const m = machineById.get(id);
  if (!m) throw new Error(`unknown machine: ${id}`);
  return m;
}
function getItem(id) {
  const i = itemById.get(id);
  if (!i) throw new Error(`unknown item: ${id}`);
  return i;
}
function itemName(id) {
  return getItem(id).name;
}
var recipesByProduct = /* @__PURE__ */ new Map();
for (const r of RECIPES) {
  const list = recipesByProduct.get(r.producedItemId) ?? [];
  list.push(r);
  recipesByProduct.set(r.producedItemId, list);
}
function getRecipesFor(itemId) {
  return recipesByProduct.get(itemId) ?? [];
}
function isRawItem(itemId) {
  return getRecipesFor(itemId).length === 0;
}

// src/engine.ts
function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a === 0 ? 1 : a;
}
function lcm(a, b) {
  return a / gcd(a, b) * b;
}
var Fraction = class _Fraction {
  num;
  den;
  constructor(num, den = 1) {
    if (den === 0) throw new Error("fraction denominator is 0");
    if (den < 0) {
      num = -num;
      den = -den;
    }
    const g = gcd(num, den);
    this.num = num / g;
    this.den = den / g;
  }
  static of(n) {
    return new _Fraction(n, 1);
  }
  add(o) {
    return new _Fraction(this.num * o.den + o.num * this.den, this.den * o.den);
  }
  sub(o) {
    return new _Fraction(this.num * o.den - o.num * this.den, this.den * o.den);
  }
  mul(o) {
    return new _Fraction(this.num * o.num, this.den * o.den);
  }
  div(o) {
    return new _Fraction(this.num * o.den, this.den * o.num);
  }
  isInteger() {
    return this.den === 1;
  }
  ceil() {
    return Math.ceil(this.num / this.den - 1e-12);
  }
  toNumber() {
    return this.num / this.den;
  }
};
var plantLoopCache = /* @__PURE__ */ new Map();
function getPlantLoop(item) {
  const cached = plantLoopCache.get(item);
  if (cached !== void 0) return cached;
  let result = null;
  for (const plantRecipe of getRecipesFor(item)) {
    if (plantRecipe.machineId !== "Planting Unit") continue;
    if (plantRecipe.ingredients.length !== 1) continue;
    const seedIng = plantRecipe.ingredients[0];
    for (const seedRecipe of getRecipesFor(seedIng.itemId)) {
      if (seedRecipe.machineId !== "Seed-Picking Unit") continue;
      if (seedRecipe.ingredients.length !== 1) continue;
      const plantIng = seedRecipe.ingredients[0];
      if (plantIng.itemId !== item) continue;
      const a = new Fraction(seedIng.count, plantRecipe.producedCount);
      const b = new Fraction(seedRecipe.producedCount, plantIng.count);
      const diff = b.sub(a);
      if (diff.num <= 0) continue;
      result = {
        plantItem: item,
        seedItem: seedIng.itemId,
        plantRecipe,
        seedRecipe,
        seedPerPlant: a,
        seedsPerPlant: b,
        grossFactor: b.div(diff)
      };
      break;
    }
    if (result) break;
  }
  plantLoopCache.set(item, result);
  return result;
}
var chosenRecipeCache = /* @__PURE__ */ new Map();
function unitMachineCost(item, visiting) {
  if (isRawItem(item)) return Fraction.of(0);
  const loop = getPlantLoop(item);
  if (loop) {
    const plantRate = new Fraction(loop.plantRecipe.producedCount, loop.plantRecipe.processingTime);
    const seedRate = new Fraction(loop.seedRecipe.producedCount, loop.seedRecipe.processingTime);
    const plantMachines = loop.grossFactor.div(plantRate);
    const seedMachines = loop.grossFactor.mul(loop.seedPerPlant).div(seedRate);
    return plantMachines.add(seedMachines);
  }
  if (visiting.has(item)) return null;
  const recipe = chooseRecipe(item, visiting);
  if (!recipe) return null;
  visiting.add(item);
  let cost = Fraction.of(1).div(new Fraction(recipe.producedCount, recipe.processingTime));
  for (const ing of recipe.ingredients) {
    const sub = unitMachineCost(ing.itemId, visiting);
    if (sub === null) {
      visiting.delete(item);
      return null;
    }
    cost = cost.add(sub.mul(new Fraction(ing.count, recipe.producedCount)));
  }
  visiting.delete(item);
  return cost;
}
function chooseRecipe(item, visiting = /* @__PURE__ */ new Set()) {
  if (isRawItem(item)) return null;
  const loop = getPlantLoop(item);
  if (loop) {
    if (visiting.size === 0) chosenRecipeCache.set(item, loop.plantRecipe);
    return loop.plantRecipe;
  }
  if (visiting.size === 0) {
    const cached = chosenRecipeCache.get(item);
    if (cached !== void 0) return cached;
  }
  let best = null;
  let bestCost = null;
  for (const recipe of getRecipesFor(item)) {
    const trial = new Set(visiting);
    trial.add(item);
    let cost = Fraction.of(1).div(new Fraction(recipe.producedCount, recipe.processingTime));
    let ok = true;
    for (const ing of recipe.ingredients) {
      const sub = unitMachineCost(ing.itemId, trial);
      if (sub === null) {
        ok = false;
        break;
      }
      cost = cost.add(sub.mul(new Fraction(ing.count, recipe.producedCount)));
    }
    if (!ok) continue;
    if (bestCost === null || cost.toNumber() < bestCost - 1e-12) {
      best = recipe;
      bestCost = cost.toNumber();
    }
  }
  if (visiting.size === 0) chosenRecipeCache.set(item, best);
  return best;
}
function propagate(target, rate) {
  const machineCounts = /* @__PURE__ */ new Map();
  const rawRates = /* @__PURE__ */ new Map();
  const demand = /* @__PURE__ */ new Map();
  const done = /* @__PURE__ */ new Map();
  demand.set(target, rate);
  const queue = [target];
  while (queue.length > 0) {
    const item = queue.shift();
    const pending = demand.get(item) ?? Fraction.of(0);
    const already = done.get(item) ?? Fraction.of(0);
    const delta = pending.sub(already);
    if (delta.num <= 0) continue;
    done.set(item, pending);
    if (isRawItem(item)) {
      rawRates.set(item, (rawRates.get(item) ?? Fraction.of(0)).add(delta));
      continue;
    }
    const loop = getPlantLoop(item);
    if (loop) {
      const gross = delta.mul(loop.grossFactor);
      const plantRate = new Fraction(loop.plantRecipe.producedCount, loop.plantRecipe.processingTime);
      const seedRate = new Fraction(loop.seedRecipe.producedCount, loop.seedRecipe.processingTime);
      machineCounts.set(loop.plantRecipe, (machineCounts.get(loop.plantRecipe) ?? Fraction.of(0)).add(gross.div(plantRate)));
      machineCounts.set(loop.seedRecipe, (machineCounts.get(loop.seedRecipe) ?? Fraction.of(0)).add(gross.mul(loop.seedPerPlant).div(seedRate)));
      continue;
    }
    const recipe = chooseRecipe(item);
    if (!recipe) throw new Error(`no recipe for ${item}`);
    const machines = delta.div(new Fraction(recipe.producedCount, recipe.processingTime));
    machineCounts.set(recipe, (machineCounts.get(recipe) ?? Fraction.of(0)).add(machines));
    for (const ing of recipe.ingredients) {
      const ingredientRate = delta.mul(new Fraction(ing.count, recipe.producedCount));
      demand.set(ing.itemId, (demand.get(ing.itemId) ?? Fraction.of(0)).add(ingredientRate));
      queue.push(ing.itemId);
    }
  }
  return { machineCounts, rawRates };
}
function planProduction(target, requestedPerMin) {
  const targetRecipe = chooseRecipe(target);
  if (!targetRecipe) throw new Error(`${target} \u306F\u751F\u7523\u3067\u304D\u307E\u305B\u3093`);
  const unitRateOfOne = new Fraction(targetRecipe.producedCount, targetRecipe.processingTime);
  const one = propagate(target, unitRateOfOne);
  let scale = 1;
  for (const count of one.machineCounts.values()) {
    scale = lcm(scale, count.den);
  }
  const unitCounts = /* @__PURE__ */ new Map();
  for (const [recipe, count] of one.machineCounts) {
    unitCounts.set(recipe, count.mul(Fraction.of(scale)).num);
  }
  let unitRateFrac = unitRateOfOne.mul(Fraction.of(scale));
  let common = 0;
  for (const count of unitCounts.values()) common = gcd(common, count);
  if (common > 1) {
    for (const [recipe, count] of unitCounts) {
      unitCounts.set(recipe, count / common);
    }
    unitRateFrac = unitRateFrac.div(Fraction.of(common));
  }
  const unitRate = unitRateFrac.toNumber();
  const unitRaw = propagate(target, unitRateFrac);
  const requested = requestedPerMin / 60;
  const ratio = requested / unitRate;
  const adoptedScale = Math.max(1, Math.ceil(ratio - 1e-9));
  const lower = Math.max(1, Math.floor(ratio + 1e-9));
  const upper = Math.max(1, Math.ceil(ratio - 1e-9));
  const recipes = [];
  let totalMachines = 0;
  for (const [recipe, count] of unitCounts) {
    const n = count * adoptedScale;
    recipes.push({ recipe, count: n, utilization: 1, surplusRate: 0 });
    totalMachines += n;
  }
  const rawInputs = [...unitRaw.rawRates.entries()].map(([item, rate]) => ({ item, rate: rate.toNumber() * adoptedScale }));
  let totalPower = 0;
  for (const rp of recipes) {
    totalPower += rp.count * getMachine(rp.recipe.machineId).powerRequired;
  }
  const surplus = recipes.filter((rp) => rp.surplusRate > 1e-9).map((rp) => ({ item: rp.recipe.producedItemId, rate: rp.surplusRate }));
  return {
    targetItem: target,
    requestedRate: requested,
    outputRate: unitRate * adoptedScale,
    unitRate,
    unitCounts,
    balanced: true,
    balancedScale: adoptedScale,
    nearestBalanced: { lower: lower * unitRate, upper: upper * unitRate },
    recipes,
    rawInputs,
    surplus,
    totalMachines,
    totalPower
  };
}

// src/utils.ts
function rotateDirection(dir, rotation) {
  const dirs = ["top", "right", "bottom", "left"];
  const idx = dirs.indexOf(dir);
  const offset = rotation / 90;
  return dirs[(idx + offset) % 4];
}
function getRotatedDimensions(w, h, rotation) {
  if (rotation === 90 || rotation === 270) {
    return { w: h, h: w };
  }
  return { w, h };
}
function rotatePort(port, w, h, rotation) {
  const rotatedSide = rotateDirection(port.side, rotation);
  let rotatedPosition = port.position;
  if (rotation === 90) {
    if (port.side === "top") rotatedPosition = port.position;
    else if (port.side === "right") rotatedPosition = h - 1 - port.position;
    else if (port.side === "bottom") rotatedPosition = port.position;
    else if (port.side === "left") rotatedPosition = h - 1 - port.position;
  } else if (rotation === 180) {
    if (port.side === "top" || port.side === "bottom") rotatedPosition = w - port.position - 1;
    else rotatedPosition = h - port.position - 1;
  } else if (rotation === 270) {
    if (port.side === "top") rotatedPosition = w - 1 - port.position;
    else if (port.side === "right") rotatedPosition = port.position;
    else if (port.side === "bottom") rotatedPosition = w - 1 - port.position;
    else if (port.side === "left") rotatedPosition = port.position;
  }
  return {
    side: rotatedSide,
    position: rotatedPosition,
    type: port.type
  };
}

// src/factory.ts
var FactoryMap = class {
  facilities = [];
  addFacility(pf) {
    this.facilities.push(pf);
  }
  getFacilities() {
    return this.facilities;
  }
  getFacilityAt(x, y) {
    return this.facilities.find((pf) => {
      const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
      return x >= pf.x && x < pf.x + w && y >= pf.y && y < pf.y + h;
    });
  }
  getInputs(pf) {
    const ports = [];
    const { w, h } = pf.facility;
    const { w: rw, h: rh } = getRotatedDimensions(w, h, pf.rotation);
    if ("inputs" in pf.facility) {
      for (const port of pf.facility.inputs) {
        const rport = rotatePort(port, w, h, pf.rotation);
        ports.push(this.getGlobalPort(pf.x, pf.y, rw, rh, rport.side, rport.position, rport.type));
      }
    } else if ("patterns" in pf.facility) {
      const pattern = pf.facility.patterns[pf.conveyorPatternIndex ?? 0] ?? pf.facility.patterns[0];
      for (const conn of pattern) {
        const rside = rotateDirection(conn.from, pf.rotation);
        ports.push(this.getGlobalPort(pf.x, pf.y, rw, rh, rside, 0));
      }
    }
    return ports;
  }
  getOutputs(pf) {
    const ports = [];
    const { w, h } = pf.facility;
    const { w: rw, h: rh } = getRotatedDimensions(w, h, pf.rotation);
    if ("outputs" in pf.facility) {
      for (const port of pf.facility.outputs) {
        const rport = rotatePort(port, w, h, pf.rotation);
        ports.push(this.getGlobalPort(pf.x, pf.y, rw, rh, rport.side, rport.position, rport.type));
      }
    } else if ("patterns" in pf.facility) {
      const pattern = pf.facility.patterns[pf.conveyorPatternIndex ?? 0] ?? pf.facility.patterns[0];
      for (const conn of pattern) {
        const rside = rotateDirection(conn.to, pf.rotation);
        ports.push(this.getGlobalPort(pf.x, pf.y, rw, rh, rside, 0));
      }
    }
    return ports;
  }
  getGlobalPort(x, y, rw, rh, side, pos, type) {
    let gx = x;
    let gy = y;
    if (side === "top") {
      gx += pos;
    } else if (side === "bottom") {
      gx += pos;
      gy += rh - 1;
    } else if (side === "left") {
      gy += pos;
    } else if (side === "right") {
      gx += rw - 1;
      gy += pos;
    }
    return { x: gx, y: gy, dir: side, type };
  }
  getAllPortsWithStatus() {
    const results = [];
    for (const pf of this.facilities) {
      const inputs = this.getInputs(pf);
      for (const inp of inputs) {
        const { nx, ny } = this.getNeighbor(inp.x, inp.y, inp.dir);
        const neighborPf = this.getFacilityAt(nx, ny);
        let connected = false;
        if (neighborPf) {
          const neighborOutputs = this.getOutputs(neighborPf);
          const expectedDir = this.getOpposite(inp.dir);
          connected = neighborOutputs.some((out) => out.x === nx && out.y === ny && out.dir === expectedDir);
        }
        results.push({ pf, port: inp, connected, isInput: true });
      }
      const outputs = this.getOutputs(pf);
      for (const out of outputs) {
        const { nx, ny } = this.getNeighbor(out.x, out.y, out.dir);
        const neighborPf = this.getFacilityAt(nx, ny);
        let connected = false;
        if (neighborPf) {
          const neighborInputs = this.getInputs(neighborPf);
          const expectedDir = this.getOpposite(out.dir);
          connected = neighborInputs.some((inp) => inp.x === nx && inp.y === ny && inp.dir === expectedDir);
        }
        results.push({ pf, port: out, connected, isInput: false });
      }
    }
    return results;
  }
  checkConnections() {
    const results = [];
    for (const pf of this.facilities) {
      const outputs = this.getOutputs(pf);
      for (const out of outputs) {
        const { nx, ny } = this.getNeighbor(out.x, out.y, out.dir);
        const neighborPf = this.getFacilityAt(nx, ny);
        let connected = false;
        if (neighborPf) {
          const neighborInputs = this.getInputs(neighborPf);
          const expectedDir = this.getOpposite(out.dir);
          connected = neighborInputs.some((inp) => inp.x === nx && inp.y === ny && inp.dir === expectedDir);
        }
        results.push({
          from: pf,
          port: out,
          neighbor: neighborPf,
          connected
        });
      }
    }
    return results;
  }
  getNeighbor(x, y, side) {
    if (side === "top") return { nx: x, ny: y - 1 };
    if (side === "bottom") return { nx: x, ny: y + 1 };
    if (side === "left") return { nx: x - 1, ny: y };
    return { nx: x + 1, ny: y };
  }
  getOpposite(side) {
    if (side === "top") return "bottom";
    if (side === "bottom") return "top";
    if (side === "left") return "right";
    return "left";
  }
  static getConveyorConfig(from, to) {
    const conveyor = CONVEYORS[0];
    const rotations = [0, 90, 180, 270];
    for (let r of rotations) {
      for (let i = 0; i < conveyor.patterns.length; i++) {
        const pattern = conveyor.patterns[i];
        if (pattern.length === 1) {
          const conn = pattern[0];
          if (rotateDirection(conn.from, r) === from && rotateDirection(conn.to, r) === to) {
            return { rotation: r, conveyorPatternIndex: i };
          }
        }
      }
    }
    return { rotation: 0, conveyorPatternIndex: 0 };
  }
};

// src/audit.ts
var HUB_DELTA = {
  top: { dx: 0, dy: -1 },
  bottom: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 }
};
function isHubFacilityId(id) {
  return id === "Depot Bus Port" || id === "Depot Bus Section";
}
function hubNetworkState(placements) {
  const hubIndices = /* @__PURE__ */ new Set();
  placements.forEach((pf, i) => {
    if (isHubFacilityId(pf.facility.id)) hubIndices.add(i);
  });
  const cellsOf = (i) => {
    const pf = placements[i];
    const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
    const cells = [];
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) cells.push({ x: pf.x + dx, y: pf.y + dy });
    return cells;
  };
  const cellOwner = /* @__PURE__ */ new Map();
  for (const i of hubIndices) {
    for (const c of cellsOf(i)) cellOwner.set(`${c.x},${c.y}`, i);
  }
  const adjacentHubs = (i) => {
    const out = /* @__PURE__ */ new Set();
    for (const c of cellsOf(i)) {
      for (const d of Object.values(HUB_DELTA)) {
        const j = cellOwner.get(`${c.x + d.dx},${c.y + d.dy}`);
        if (j !== void 0 && j !== i) out.add(j);
      }
    }
    return out;
  };
  const activeHubs = /* @__PURE__ */ new Set();
  const queue = [];
  for (const i of hubIndices) {
    if (placements[i].facility.id === "Depot Bus Port") {
      activeHubs.add(i);
      queue.push(i);
    }
  }
  while (queue.length > 0) {
    const i = queue.shift();
    for (const j of adjacentHubs(i)) {
      if (!activeHubs.has(j)) {
        activeHubs.add(j);
        queue.push(j);
      }
    }
  }
  return { hubIndices, activeHubs };
}
function depotAttachState(map, placements, index, activeHubs) {
  const pf = placements[index];
  if (!pf) return null;
  const isUnloader = pf.facility.id === "Depot Unloader";
  const isLoader = pf.facility.id === "Depot Loader";
  if (!isUnloader && !isLoader) return null;
  const kind = isUnloader ? "unloader" : "loader";
  const port = (isUnloader ? map.getOutputs(pf) : map.getInputs(pf))[0];
  if (!port) return { status: "detached", kind };
  const active = activeHubs ?? hubNetworkState(placements).activeHubs;
  const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
  const back = HUB_DELTA[port.dir];
  let adjacentHub;
  for (let dy = 0; dy < h && adjacentHub === void 0; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const bx = pf.x + dx - back.dx;
      const by = pf.y + dy - back.dy;
      for (let j = 0; j < placements.length; j++) {
        if (j === index) continue;
        const hub = placements[j];
        if (!isHubFacilityId(hub.facility.id)) continue;
        const hd = getRotatedDimensions(hub.facility.w, hub.facility.h, hub.rotation);
        if (bx >= hub.x && bx < hub.x + hd.w && by >= hub.y && by < hub.y + hd.h) {
          adjacentHub = j;
          break;
        }
      }
      if (adjacentHub !== void 0) break;
    }
  }
  if (adjacentHub === void 0) return { status: "detached", kind };
  if (!active.has(adjacentHub)) return { status: "inactive-hub", kind, hubIndex: adjacentHub };
  return { status: "attached", kind, hubIndex: adjacentHub };
}
function checkOccupancy(result) {
  const errors = [];
  const cells = /* @__PURE__ */ new Map();
  for (const pf of result.facilities) {
    const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const k = `${pf.x + dx},${pf.y + dy}`;
        const prev = cells.get(k);
        if (prev) {
          errors.push(`\u5360\u6709\u91CD\u8907: ${k} \u306B ${prev} \u3068 ${pf.facility.name}`);
        } else {
          cells.set(k, pf.facility.name);
        }
      }
    }
  }
  return errors;
}
function checkFlowRules(result) {
  const errors = [];
  for (const c of result.connections) {
    if (c.flow > BELT_RATE + 1e-9) {
      errors.push(`\u6D41\u91CF\u4E0A\u9650\u9055\u53CD: ${c.item} ${c.flow}/s (${c.kind})`);
    }
  }
  return errors;
}
function checkBounds(result) {
  const errors = [];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const pf of result.facilities) {
    const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
    if (pf.x < 0 || pf.y < 0) {
      errors.push(`\u8CA0\u5EA7\u6A19\u306E\u65BD\u8A2D: ${pf.facility.name} (${pf.x},${pf.y})`);
    }
    if (pf.x + w > result.width || pf.y + h > result.height) {
      errors.push(`\u5916\u63A5\u77E9\u5F62\u304B\u3089\u306F\u307F\u51FA\u3059\u65BD\u8A2D: ${pf.facility.name} (${pf.x},${pf.y}) ${w}x${h} (\u7533\u544A ${result.width}x${result.height})`);
    }
    minX = Math.min(minX, pf.x);
    minY = Math.min(minY, pf.y);
    maxX = Math.max(maxX, pf.x + w - 1);
    maxY = Math.max(maxY, pf.y + h - 1);
  }
  if (result.facilities.length > 0) {
    if (minX !== 0 || minY !== 0) {
      errors.push(`\u6700\u5C0F\u5EA7\u6A19\u304C\u539F\u70B9\u306B\u63C3\u3063\u3066\u3044\u306A\u3044: (${minX},${minY})`);
    }
    if (maxX - minX + 1 !== result.width || maxY - minY + 1 !== result.height) {
      errors.push(`\u5916\u63A5\u77E9\u5F62\u306E\u7533\u544A\u3068\u5B9F\u5EA7\u6A19\u304C\u4E0D\u4E00\u81F4: \u7533\u544A ${result.width}x${result.height} / \u5B9F\u6E2C ${maxX - minX + 1}x${maxY - minY + 1}`);
    }
  }
  return errors;
}
function checkPhysicalConnectivity(result) {
  const errors = [];
  const placements = result.facilities;
  const DELTA = {
    top: { dx: 0, dy: -1 },
    bottom: { dx: 0, dy: 1 },
    left: { dx: -1, dy: 0 },
    right: { dx: 1, dy: 0 }
  };
  const OPP = { top: "bottom", bottom: "top", left: "right", right: "left" };
  const map = new FactoryMap();
  for (const pf of placements) map.addFacility(pf);
  const cellIdx = /* @__PURE__ */ new Map();
  placements.forEach((pf, i) => {
    const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) cellIdx.set(`${pf.x + dx},${pf.y + dy}`, i);
  });
  const pkey = (p) => `${p.f}:${p.kind}:${p.x},${p.y},${p.dir}`;
  const internal = /* @__PURE__ */ new Map();
  const addInt = (a, b) => {
    const k = pkey(a);
    if (!internal.has(k)) internal.set(k, []);
    internal.get(k).push(pkey(b));
  };
  placements.forEach((pf, i) => {
    const ins = map.getInputs(pf).map((p) => ({ f: i, kind: "in", x: p.x, y: p.y, dir: p.dir }));
    const outs = map.getOutputs(pf).map((p) => ({ f: i, kind: "out", x: p.x, y: p.y, dir: p.dir }));
    if ("patterns" in pf.facility) {
      const pattern = pf.facility.patterns[pf.conveyorPatternIndex ?? 0] ?? pf.facility.patterns[0];
      if (!pattern) return;
      for (const c of pattern) {
        const ip = ins.find((p) => p.dir === rotateDirection(c.from, pf.rotation));
        const op = outs.find((p) => p.dir === rotateDirection(c.to, pf.rotation));
        if (ip && op) addInt(ip, op);
      }
    } else {
      for (const ip of ins) for (const op of outs) addInt(ip, op);
    }
  });
  const ext = /* @__PURE__ */ new Map();
  const extIn = /* @__PURE__ */ new Set();
  placements.forEach((pf, i) => {
    for (const p of map.getOutputs(pf)) {
      const nx = p.x + DELTA[p.dir].dx;
      const ny = p.y + DELTA[p.dir].dy;
      const j = cellIdx.get(`${nx},${ny}`);
      if (j === void 0 || j === i) continue;
      const inp = map.getInputs(placements[j]).find((q) => q.x === nx && q.y === ny && q.dir === OPP[p.dir]);
      if (inp) {
        const ok = pkey({ f: i, kind: "out", x: p.x, y: p.y, dir: p.dir });
        const ik = pkey({ f: j, kind: "in", x: inp.x, y: inp.y, dir: inp.dir });
        ext.set(ok, ik);
        extIn.add(ik);
      }
    }
  });
  const liveOut = /* @__PURE__ */ new Set();
  const liveIn = /* @__PURE__ */ new Set();
  const { activeHubs } = hubNetworkState(placements);
  placements.forEach((pf, i) => {
    if (pf.facility.id === "Agreement Core") {
      for (const p of map.getOutputs(pf)) liveOut.add(pkey({ f: i, kind: "out", x: p.x, y: p.y, dir: p.dir }));
    }
    if (pf.facility.id === "Depot Unloader" && depotAttachState(map, placements, i, activeHubs)?.status === "attached") {
      for (const p of map.getOutputs(pf)) liveOut.add(pkey({ f: i, kind: "out", x: p.x, y: p.y, dir: p.dir }));
    }
  });
  placements.forEach((pf, i) => {
    if (pf.facility.id === "Depot Bus Section" && !activeHubs.has(i)) {
      errors.push(`\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u90E8\u54C1\u304C\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u57FA\u790E\u306B\u63A5\u7D9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093: ${pf.facility.name} (${pf.x},${pf.y})`);
    }
    if (pf.facility.id === "Depot Unloader" || pf.facility.id === "Depot Loader") {
      const attach = depotAttachState(map, placements, i, activeHubs);
      if (attach?.status === "detached") {
        errors.push(`\u5009\u5EAB\u306E\u5165\u51FA\u8A2D\u5099\u304C\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u306B\u4ED8\u7740\u3057\u3066\u3044\u307E\u305B\u3093: ${pf.facility.name} (${pf.x},${pf.y})`);
      } else if (attach?.status === "inactive-hub") {
        errors.push(`\u5009\u5EAB\u306E\u5165\u51FA\u8A2D\u5099\u306E\u4ED8\u7740\u5148\u30CF\u30D6\u304C\u7A3C\u50CD\u3057\u3066\u3044\u307E\u305B\u3093 (\u57FA\u790E\u306B\u672A\u63A5\u7D9A): ${pf.facility.name} (${pf.x},${pf.y})`);
      }
    }
  });
  const propagateLive = () => {
    let changed = true;
    while (changed) {
      changed = false;
      for (const [o, inp] of ext) {
        if (liveOut.has(o) && !liveIn.has(inp)) {
          liveIn.add(inp);
          changed = true;
        }
      }
      for (const [inp, outs] of internal) {
        if (liveIn.has(inp)) {
          for (const o of outs) {
            if (!liveOut.has(o)) {
              liveOut.add(o);
              changed = true;
            }
          }
        }
      }
    }
  };
  propagateLive();
  {
    const recipeByPlacement = /* @__PURE__ */ new Map();
    for (const m of result.machines) {
      const idx = placements.findIndex((pf) => pf.x === m.x && pf.y === m.y && pf.facility.id === m.recipe.machineId);
      if (idx >= 0) {
        recipeByPlacement.set(idx, {
          producedItemId: m.recipe.producedItemId,
          ingredients: m.recipe.ingredients.map((ing) => ing.itemId)
        });
      }
    }
    const machineIdx = [...recipeByPlacement.keys()];
    const feedEdges = /* @__PURE__ */ new Map();
    for (const i of machineIdx) {
      const fed = /* @__PURE__ */ new Set();
      for (const p of map.getOutputs(placements[i])) {
        const startKey = pkey({ f: i, kind: "out", x: p.x, y: p.y, dir: p.dir });
        const seen = /* @__PURE__ */ new Set();
        const stack = [startKey];
        while (stack.length > 0) {
          const ok = stack.pop();
          const ik = ext.get(ok);
          if (!ik || seen.has(ik)) continue;
          seen.add(ik);
          const target = Number(ik.split(":")[0]);
          if (recipeByPlacement.has(target)) {
            fed.add(target);
            continue;
          }
          for (const o of internal.get(ik) ?? []) stack.push(o);
        }
      }
      feedEdges.set(i, fed);
    }
    const isFed = (i) => map.getInputs(placements[i]).some((p) => liveIn.has(pkey({ f: i, kind: "in", x: p.x, y: p.y, dir: p.dir })));
    const reach = /* @__PURE__ */ new Map();
    for (const i of machineIdx) {
      const seen = /* @__PURE__ */ new Set();
      const stack = [...feedEdges.get(i) ?? []];
      while (stack.length > 0) {
        const j = stack.pop();
        if (seen.has(j)) continue;
        seen.add(j);
        for (const k of feedEdges.get(j) ?? []) stack.push(k);
      }
      reach.set(i, seen);
    }
    const assigned = /* @__PURE__ */ new Set();
    let seeded = true;
    while (seeded) {
      seeded = false;
      for (const i of machineIdx) {
        if (assigned.has(i)) continue;
        const scc = machineIdx.filter((j) => j === i || reach.get(i).has(j) && reach.get(j).has(i));
        for (const j of scc) assigned.add(j);
        const hasCycle = scc.length > 1 || (feedEdges.get(i)?.has(i) ?? false);
        if (!hasCycle) continue;
        if (scc.some((j) => isFed(j))) continue;
        const produced = new Set(scc.map((j) => recipeByPlacement.get(j).producedItemId));
        const closed = scc.every((j) => recipeByPlacement.get(j).ingredients.every((ing) => produced.has(ing)));
        if (!closed) continue;
        const fedInternally = scc.every((j) => scc.some((k) => feedEdges.get(k)?.has(j)));
        if (!fedInternally) continue;
        for (const j of scc) {
          for (const p of map.getInputs(placements[j])) {
            liveIn.add(pkey({ f: j, kind: "in", x: p.x, y: p.y, dir: p.dir }));
          }
        }
        propagateLive();
        seeded = true;
      }
    }
  }
  placements.forEach((pf, i) => {
    if (!("inputs" in pf.facility) || "patterns" in pf.facility) return;
    if (pf.facility.id === "Agreement Core" || pf.facility.id === "Depot Loader" || pf.facility.id === "Depot Unloader") return;
    if (isHubFacilityId(pf.facility.id)) return;
    const ins = map.getInputs(pf);
    if (ins.length === 0) return;
    const fed = ins.some((p) => liveIn.has(pkey({ f: i, kind: "in", x: p.x, y: p.y, dir: p.dir })));
    if (!fed) {
      errors.push(`\u7269\u7406\u7684\u306B\u672A\u4F9B\u7D66\u306E\u6A5F\u68B0: ${pf.facility.name} (${pf.x},${pf.y}) \u306B\u306F\u5009\u5EAB\u304B\u3089\u306E\u6D41\u308C\u304C\u5C4A\u3044\u3066\u3044\u307E\u305B\u3093`);
    }
  });
  placements.forEach((pf, i) => {
    if (pf.facility.id !== "Belt Bridge") return;
    const pattern = pf.facility.patterns[0];
    if (!pattern) return;
    for (const c of pattern) {
      const from = rotateDirection(c.from, pf.rotation);
      const to = rotateDirection(c.to, pf.rotation);
      const inK = pkey({ f: i, kind: "in", x: pf.x, y: pf.y, dir: from });
      const outK = pkey({ f: i, kind: "out", x: pf.x, y: pf.y, dir: to });
      const hasInEdge = extIn.has(inK);
      const hasOutEdge = ext.has(outK);
      if (hasOutEdge && (!hasInEdge || !liveIn.has(inK))) {
        errors.push(`\u30D6\u30EA\u30C3\u30B8 (${pf.x},${pf.y}) \u306E\u8EF8 ${from}->${to}: \u51FA\u53E3\u5074\u306B\u63A5\u7D9A\u304C\u3042\u308B\u306E\u306B\u5165\u53E3\u306B\u5B9F\u30D5\u30ED\u30FC\u304C\u3042\u308A\u307E\u305B\u3093`);
      }
      if (hasInEdge && liveIn.has(inK) && !hasOutEdge) {
        errors.push(`\u30D6\u30EA\u30C3\u30B8 (${pf.x},${pf.y}) \u306E\u8EF8 ${from}->${to}: \u6D41\u308C\u304C\u5C4A\u304F\u306E\u306B\u51FA\u53E3\u5074\u304C\u672A\u63A5\u7D9A\u3067\u3059`);
      }
    }
  });
  return errors;
}
function auditLayout(result) {
  return [
    ...checkOccupancy(result),
    ...checkFlowRules(result),
    ...checkBounds(result),
    ...checkPhysicalConnectivity(result),
    ...result.violations
  ];
}

// src/router.ts
var BRIDGE_COST = 3;
var TURN_COST = 0.3;
var BRIDGE_SELECT_EXTRA = 3;
var ORDER_PENALTY = 12;
var DUP_RETRIES = 5;
var DUP_PENALTY = 3;
var DIR_DELTA = {
  top: { dx: 0, dy: -1 },
  bottom: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 }
};
var OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" };
var TURN_LEFT = { top: "left", left: "bottom", bottom: "right", right: "top" };
var TURN_RIGHT = { top: "right", right: "bottom", bottom: "left", left: "top" };
var key = (x, y) => `${x},${y}`;
function frontCell(p) {
  return { x: p.x + DIR_DELTA[p.dir].dx, y: p.y + DIR_DELTA[p.dir].dy };
}
function frontDist(a, b) {
  const fa = frontCell(a);
  const fb = frontCell(b);
  return Math.abs(fa.x - fb.x) + Math.abs(fa.y - fb.y);
}
function searchRouteOnce(enter, startX, startY, startDir, goalX, goalY, goalDir, opts, cellPenalty, dupOut) {
  const maxCost = opts.maxCost;
  const bounds = opts.bounds ?? null;
  const enterInfo = (x, y, travelDir) => {
    const info = enter(x, y, travelDir);
    if (!info) return null;
    const extra = cellPenalty?.get(key(x, y)) ?? 0;
    return { cost: info.cost + extra, bridge: info.bridge };
  };
  const startInfo = enterInfo(startX, startY, startDir);
  if (!startInfo) return null;
  const open = [];
  const best = /* @__PURE__ */ new Map();
  const stateKey = (s) => `${s.x},${s.y},${s.dir},${s.bridge ? 1 : 0}`;
  const pushState = (s) => {
    const k = stateKey(s);
    if ((best.get(k) ?? Infinity) <= s.cost) return;
    best.set(k, s.cost);
    open.push(s);
    let i = open.length - 1;
    while (i > 0) {
      const p = i - 1 >> 1;
      if (open[p].cost <= open[i].cost) break;
      const tmp = open[p];
      open[p] = open[i];
      open[i] = tmp;
      i = p;
    }
  };
  const popState = () => {
    const top = open[0];
    const last = open.pop();
    if (open.length > 0) {
      open[0] = last;
      let i = 0;
      for (; ; ) {
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        let m = i;
        if (l < open.length && open[l].cost < open[m].cost) m = l;
        if (r < open.length && open[r].cost < open[m].cost) m = r;
        if (m === i) break;
        const tmp = open[m];
        open[m] = open[i];
        open[i] = tmp;
        i = m;
      }
    }
    return top;
  };
  for (const d of [startDir, TURN_LEFT[startDir], TURN_RIGHT[startDir]]) {
    if (startInfo.bridge && d !== startDir) continue;
    pushState({ x: startX, y: startY, dir: d, bridge: startInfo.bridge, cost: startInfo.cost + (d === startDir ? 0 : TURN_COST), parent: null });
  }
  while (open.length > 0) {
    const cur = popState();
    if (cur.cost > (best.get(stateKey(cur)) ?? Infinity)) continue;
    if (cur.cost > maxCost) continue;
    if (cur.x === goalX && cur.y === goalY && cur.dir === goalDir) {
      const cells = [];
      const conversions = [];
      let node = cur;
      while (node) {
        cells.unshift({ x: node.x, y: node.y, dir: node.dir });
        if (node.bridge) conversions.push({ x: node.x, y: node.y });
        node = node.parent;
      }
      const seen = /* @__PURE__ */ new Set();
      let dup = false;
      for (const c of cells) {
        const k = key(c.x, c.y);
        if (seen.has(k)) {
          dup = true;
          break;
        }
        seen.add(k);
      }
      if (dup) {
        dupOut.cells = cells;
        return null;
      }
      return { cells, conversions, cost: cur.cost };
    }
    const nx = cur.x + DIR_DELTA[cur.dir].dx;
    const ny = cur.y + DIR_DELTA[cur.dir].dy;
    if (bounds && (nx < bounds.minX || nx > bounds.maxX || ny < bounds.minY || ny > bounds.maxY)) continue;
    const info = enterInfo(nx, ny, cur.dir);
    if (!info) continue;
    const nextDirs = info.bridge ? [cur.dir] : [cur.dir, TURN_LEFT[cur.dir], TURN_RIGHT[cur.dir]];
    for (const nd of nextDirs) {
      pushState({ x: nx, y: ny, dir: nd, bridge: info.bridge, cost: cur.cost + info.cost + (nd === cur.dir ? 0 : TURN_COST), parent: cur });
    }
  }
  return null;
}
function searchRoute(enter, startX, startY, startDir, goalX, goalY, goalDir, opts) {
  const dupRetries = opts.dupRetries ?? DUP_RETRIES;
  const dupPenalty = opts.dupPenalty ?? DUP_PENALTY;
  const dupOut = { cells: null };
  const readDup = () => dupOut.cells;
  const penalty = /* @__PURE__ */ new Map();
  for (let attempt = 0; attempt <= dupRetries; attempt++) {
    dupOut.cells = null;
    const res = searchRouteOnce(enter, startX, startY, startDir, goalX, goalY, goalDir, opts, penalty.size > 0 ? penalty : opts.cellPenalty ?? null, dupOut);
    if (res) return res;
    const dupCells = readDup();
    if (!dupCells) return null;
    for (const c of dupCells) {
      const k = key(c.x, c.y);
      penalty.set(k, (penalty.get(k) ?? 0) + dupPenalty);
    }
  }
  return null;
}
function selectBestRoute(candidates, tryRoute, opts = {}) {
  const score = opts.score ?? ((route, c) => route.cost + BRIDGE_SELECT_EXTRA * route.conversions.length + (c.penalty ?? 0));
  const sorted = [...candidates].sort((a, b) => a.lowerBound - b.lowerBound);
  const minBound = sorted.length > 0 ? sorted[0].lowerBound : Infinity;
  const maxTries = opts.maxTries ?? sorted.length;
  const maxEvals = opts.maxEvals ?? Infinity;
  const earlyExit = opts.earlyExit ?? true;
  let best = null;
  let bestTie = Infinity;
  let evals = 0;
  for (const c of sorted.slice(0, maxTries)) {
    if (best && c.lowerBound >= best.selCost) break;
    if (evals >= maxEvals) break;
    evals++;
    const route = tryRoute(c);
    if (!route) continue;
    const selCost = score(route, c);
    if (best && selCost > best.selCost) continue;
    const tie = opts.tieBreak ? opts.tieBreak(route, c) : 0;
    if (!best || selCost < best.selCost || selCost === best.selCost && tie < bestTie) {
      best = { candidate: c, route, selCost };
      bestTie = tie;
    }
    if (earlyExit && best.selCost <= minBound + 1) break;
  }
  return best;
}
function monotoneMatch(targets, portCoords, fixed, lo, hi, blocked) {
  const n = targets.length;
  const m = portCoords.length;
  const canUse = (i2, j2) => {
    if (fixed[i2] !== null) return fixed[i2] === j2;
    return !blocked.has(j2) && j2 >= lo[i2] && j2 <= hi[i2];
  };
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(Infinity));
  for (let j2 = 0; j2 <= m; j2++) dp[0][j2] = 0;
  for (let i2 = 1; i2 <= n; i2++) {
    for (let j2 = 1; j2 <= m; j2++) {
      let best = dp[i2][j2 - 1];
      if (canUse(i2 - 1, j2 - 1) && dp[i2 - 1][j2 - 1] !== Infinity) {
        best = Math.min(best, dp[i2 - 1][j2 - 1] + Math.abs(targets[i2 - 1] - portCoords[j2 - 1]));
      }
      dp[i2][j2] = best;
    }
  }
  if (dp[n][m] === Infinity) return null;
  const assign = new Array(n).fill(-1);
  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    if (dp[i][j] === dp[i][j - 1]) {
      j--;
    } else {
      assign[i - 1] = j - 1;
      i--;
      j--;
    }
  }
  return assign;
}

// src/goalbuild.ts
var BELT_RATE2 = 0.5;
var CORE_X = 70;
var CORE_Y = 5;
var DELIVERY_COL_X = PLOT_WIDTH - 1;
var CORE_FRONT_ROW_Y = CORE_Y + AGREEMENT_CORE.h;
var key2 = (x, y) => `${x},${y}`;
function globalPorts(w, h, ports, x, y, rotation) {
  const { w: rw, h: rh } = getRotatedDimensions(w, h, rotation);
  return ports.map((p) => {
    const rp = rotatePort({ side: p.side, position: p.position }, w, h, rotation);
    let gx = x;
    let gy = y;
    if (rp.side === "top") gx += rp.position;
    else if (rp.side === "bottom") {
      gx += rp.position;
      gy += rh - 1;
    } else if (rp.side === "left") gy += rp.position;
    else {
      gx += rw - 1;
      gy += rp.position;
    }
    return { x: gx, y: gy, dir: rp.side };
  });
}
var CELL_FREE = 0;
var CELL_SOLID = 1;
var CELL_BELT = 2;
var CELL_BRIDGE = 3;
var Grid = class {
  state = new Uint8Array(PLOT_WIDTH * PLOT_HEIGHT);
  /** 機械を置けないセル (インフラ前面・搬入予約など) */
  machineBlock = new Uint8Array(PLOT_WIDTH * PLOT_HEIGHT);
  belts = /* @__PURE__ */ new Map();
  bridges = /* @__PURE__ */ new Map();
  idx(x, y) {
    return y * PLOT_WIDTH + x;
  }
  inBounds(x, y) {
    return x >= 0 && y >= 0 && x < PLOT_WIDTH && y < PLOT_HEIGHT;
  }
  at(x, y) {
    return this.state[this.idx(x, y)];
  }
  setSolidRect(x, y, w, h) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        this.state[this.idx(x + dx, y + dy)] = CELL_SOLID;
      }
    }
  }
  clearRect(x, y, w, h) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        this.state[this.idx(x + dx, y + dy)] = CELL_FREE;
      }
    }
  }
  blockRect(x, y, w, h) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        if (this.inBounds(x + dx, y + dy)) this.machineBlock[this.idx(x + dx, y + dy)] = 1;
      }
    }
  }
  /** 機械矩形が置けるか (空き・ブロックなし・区画内) */
  canPlaceMachine(x, y, w, h) {
    if (x < 0 || y < 0 || x + w > PLOT_WIDTH || y + h > PLOT_HEIGHT) return false;
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const i = this.idx(x + dx, y + dy);
        if (this.state[i] !== CELL_FREE || this.machineBlock[i] === 1) return false;
      }
    }
    return true;
  }
};
function routeCells(grid, startX, startY, startDir, goalX, goalY, goalDir, opts) {
  const soft = opts.softRect ?? null;
  const outsidePenalty = opts.outsidePenalty ?? 0;
  const delivery = opts.delivery ?? false;
  const enter = (x, y, travelDir) => {
    const st = grid.at(x, y);
    if (st === CELL_FREE) {
      if (!delivery && x === DELIVERY_COL_X) return null;
      if (!delivery && y === CORE_FRONT_ROW_Y && x >= CORE_X) return null;
      let cost = 1;
      if (soft && (x < soft.x0 || x > soft.x1 || y < soft.y0 || y > soft.y1)) cost += outsidePenalty;
      if (TRUNK_COLS.has(x)) cost += opts.trunkPenalty ?? 0;
      if (opts.supplyChannel && !(opts.channelCells?.has(key2(x, y)) ?? false)) cost += 1.2;
      return { cost, bridge: false };
    }
    if (st === CELL_BELT) {
      const info = grid.belts.get(key2(x, y));
      if (!info) return null;
      if (OPPOSITE[info.from] !== info.to) return null;
      const axisVertical = info.to === "top" || info.to === "bottom";
      const travelVertical = travelDir === "top" || travelDir === "bottom";
      if (axisVertical === travelVertical) return null;
      return { cost: BRIDGE_COST, bridge: true };
    }
    return null;
  };
  return searchRoute(enter, startX, startY, startDir, goalX, goalY, goalDir, {
    bounds: { minX: 0, maxX: PLOT_WIDTH - 1, minY: 0, maxY: PLOT_HEIGHT - 1 },
    maxCost: opts.maxCost,
    cellPenalty: opts.cellPenalty ?? null
  });
}
function routePorts(grid, from, to, opts) {
  const sx = from.x + DIR_DELTA[from.dir].dx;
  const sy = from.y + DIR_DELTA[from.dir].dy;
  const gx = to.x + DIR_DELTA[to.dir].dx;
  const gy = to.y + DIR_DELTA[to.dir].dy;
  return routeCells(grid, sx, sy, from.dir, gx, gy, OPPOSITE[to.dir], opts);
}
function computeStages(plan) {
  const stages = /* @__PURE__ */ new Map();
  stages.set(plan.targetItem, 0);
  const loopInternalEdges = /* @__PURE__ */ new Set();
  const loopPairs = [];
  for (const rp of plan.recipes) {
    const loop = getPlantLoop(rp.recipe.producedItemId);
    if (loop && rp.recipe === loop.plantRecipe) {
      loopInternalEdges.add(`${loop.plantItem}->${loop.seedItem}`);
      loopInternalEdges.add(`${loop.seedItem}->${loop.plantItem}`);
      loopPairs.push({ plant: loop.plantItem, seed: loop.seedItem });
    }
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const rp of plan.recipes) {
      const product = rp.recipe.producedItemId;
      const s = stages.get(product);
      if (s === void 0) continue;
      for (const ing of rp.recipe.ingredients) {
        if (loopInternalEdges.has(`${product}->${ing.itemId}`)) continue;
        const cur = stages.get(ing.itemId) ?? -1;
        if (cur < s + 1) {
          stages.set(ing.itemId, s + 1);
          changed = true;
        }
      }
    }
  }
  for (const { plant, seed } of loopPairs) {
    const s = stages.get(plant);
    if (s !== void 0) stages.set(seed, s);
  }
  return stages;
}
function recipeRate(recipe) {
  return recipe.producedCount / recipe.processingTime;
}
function buildLinks(plan, instances) {
  const links = [];
  let nextId = 0;
  const push = (l) => {
    links.push({ ...l, id: nextId++, source: null, cells: null, conversions: [], startDir: null, fromPort: null, toPort: null, fromKey: null, toKey: null });
  };
  const demandsByItem = /* @__PURE__ */ new Map();
  const suppliesByItem = /* @__PURE__ */ new Map();
  const addDemand = (item, consumer, totalRate) => {
    let remaining = totalRate;
    const list = demandsByItem.get(item) ?? [];
    while (remaining > 1e-9) {
      const f = Math.min(BELT_RATE2, remaining);
      list.push({ inst: consumer, consumer, flow: f });
      remaining -= f;
    }
    demandsByItem.set(item, list);
  };
  for (const consumer of instances) {
    for (const ing of consumer.recipe.ingredients) {
      const totalRate = ing.count / consumer.recipe.producedCount * recipeRate(consumer.recipe) * consumer.utilization;
      if (isRawItem(ing.itemId)) {
        let remaining = totalRate;
        while (remaining > 1e-9) {
          const f = Math.min(BELT_RATE2, remaining);
          push({ kind: "supply", item: ing.itemId, flow: f, from: null, to: consumer });
          remaining -= f;
        }
        continue;
      }
      addDemand(ing.itemId, consumer, totalRate);
    }
  }
  for (const producer of instances) {
    const totalRate = recipeRate(producer.recipe) * producer.utilization;
    let remaining = totalRate;
    const list = suppliesByItem.get(producer.recipe.producedItemId) ?? [];
    while (remaining > 1e-9) {
      const f = Math.min(BELT_RATE2, remaining);
      list.push({ inst: producer, flow: f });
      remaining -= f;
    }
    suppliesByItem.set(producer.recipe.producedItemId, list);
  }
  const byStageIndex = (a, b) => a.stage - b.stage || instances.indexOf(a) - instances.indexOf(b);
  const takeSupply = (item, flow, pool) => {
    for (let i = 0; i < pool.length; i++) {
      if (Math.abs(pool[i].flow - flow) < 1e-9) return pool.splice(i, 1)[0];
    }
    return null;
  };
  const matchDemand = (item, demand, pool) => {
    const s = takeSupply(item, demand.flow, pool);
    if (!s) return false;
    push({ kind: "stage", item, flow: demand.flow, from: s.inst, to: demand.consumer });
    return true;
  };
  const loopItems = /* @__PURE__ */ new Set();
  for (const rp of plan.recipes) {
    const loop = getPlantLoop(rp.recipe.producedItemId);
    if (loop) loopItems.add(loop.plantItem);
  }
  for (const plantItem of loopItems) {
    const loop = getPlantLoop(plantItem);
    const seedItem = loop.seedItem;
    const seedPool = [...suppliesByItem.get(seedItem) ?? []].sort((a, b) => byStageIndex(a.inst, b.inst));
    const plantPool = [...suppliesByItem.get(plantItem) ?? []].sort((a, b) => byStageIndex(a.inst, b.inst));
    for (const d of [...demandsByItem.get(seedItem) ?? []].sort((a, b) => byStageIndex(a.consumer, b.consumer))) {
      if (matchDemand(seedItem, d, seedPool)) {
        const list = demandsByItem.get(seedItem);
        list.splice(list.indexOf(d), 1);
      }
    }
    for (const d of [...demandsByItem.get(plantItem) ?? []].filter((d2) => d2.consumer.recipe === loop.seedRecipe)) {
      if (matchDemand(plantItem, d, plantPool)) {
        const list = demandsByItem.get(plantItem);
        list.splice(list.indexOf(d), 1);
      }
    }
    suppliesByItem.set(seedItem, seedPool);
    suppliesByItem.set(plantItem, plantPool);
  }
  const items = /* @__PURE__ */ new Set([...demandsByItem.keys(), ...suppliesByItem.keys()]);
  for (const item of items) {
    const pool = [...suppliesByItem.get(item) ?? []].sort((a, b) => byStageIndex(a.inst, b.inst));
    const demands = [...demandsByItem.get(item) ?? []].sort((a, b) => byStageIndex(a.consumer, b.consumer));
    for (const d of demands) matchDemand(item, d, pool);
    suppliesByItem.set(item, pool);
  }
  for (const [item, pool] of suppliesByItem) {
    for (const s of pool) {
      if (item === plan.targetItem) {
        push({ kind: "delivery", item, flow: s.flow, from: s.inst, to: null });
      } else {
        push({ kind: "surplus", item, flow: s.flow, from: s.inst, to: null });
      }
    }
  }
  for (const inst of instances) {
    let remaining = inst.surplusRate;
    while (remaining > 1e-9) {
      const f = Math.min(BELT_RATE2, remaining);
      push({ kind: "surplus", item: inst.recipe.producedItemId, flow: f, from: inst, to: null });
      remaining -= f;
    }
  }
  return links;
}
function placeInfra(grid) {
  const facilities = [];
  const sources = [];
  facilities.push({ facility: DEPOT_BUS_PORT, x: 0, y: 0, rotation: 0 });
  grid.setSolidRect(0, 0, DEPOT_BUS_PORT.w, DEPOT_BUS_PORT.h);
  for (let sx = 4; sx + DEPOT_BUS_SECTION.w <= 68; sx += DEPOT_BUS_SECTION.w) {
    facilities.push({ facility: DEPOT_BUS_SECTION, x: sx, y: 0, rotation: 0 });
    grid.setSolidRect(sx, 0, DEPOT_BUS_SECTION.w, DEPOT_BUS_SECTION.h);
  }
  for (let sy = 4; sy + DEPOT_BUS_SECTION.w <= 40; sy += DEPOT_BUS_SECTION.w) {
    facilities.push({ facility: DEPOT_BUS_SECTION, x: 0, y: sy, rotation: 90 });
    grid.setSolidRect(0, sy, DEPOT_BUS_SECTION.h, DEPOT_BUS_SECTION.w);
  }
  facilities.push({ facility: AGREEMENT_CORE, x: CORE_X, y: CORE_Y, rotation: 0 });
  grid.setSolidRect(CORE_X, CORE_Y, AGREEMENT_CORE.w, AGREEMENT_CORE.h);
  for (const p of globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.outputs, CORE_X, CORE_Y, 0)) {
    sources.push({ kind: "core", port: p, item: null, remaining: BELT_RATE2, unloader: null, used: false });
  }
  const deliveryPorts = globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.inputs, CORE_X, CORE_Y, 0).sort((a, b) => (a.dir === "bottom" ? 0 : 1) - (b.dir === "bottom" ? 0 : 1));
  for (let sx = 4; sx + DEPOT_BUS_SECTION.w <= 68; sx += DEPOT_BUS_SECTION.w) {
    for (const ox of [sx, sx + 3]) {
      const pf = { facility: DEPOT_UNLOADER, x: ox, y: 4, rotation: 0 };
      const port = globalPorts(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, DEPOT_UNLOADER.outputs, ox, 4, 0)[0];
      sources.push({ kind: "unloader", port, item: null, remaining: BELT_RATE2, unloader: pf, used: false });
    }
  }
  for (let sy = 4; sy + DEPOT_BUS_SECTION.w <= 40; sy += DEPOT_BUS_SECTION.w) {
    for (const oy of [sy + 1, sy + 4]) {
      const pf = { facility: DEPOT_UNLOADER, x: 4, y: oy, rotation: 270 };
      const port = globalPorts(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, DEPOT_UNLOADER.outputs, 4, oy, 270)[0];
      sources.push({ kind: "unloader", port, item: null, remaining: BELT_RATE2, unloader: pf, used: false });
    }
  }
  for (const s of sources) {
    if (!s.unloader) continue;
    const { w, h } = getRotatedDimensions(s.unloader.facility.w, s.unloader.facility.h, s.unloader.rotation);
    grid.setSolidRect(s.unloader.x, s.unloader.y, w, h);
    const fx = s.port.x + DIR_DELTA[s.port.dir].dx;
    const fy = s.port.y + DIR_DELTA[s.port.dir].dy;
    grid.blockRect(fx, fy, 1, 1);
  }
  for (const p of [...sources.filter((s) => s.kind === "core").map((s) => s.port), ...deliveryPorts]) {
    grid.blockRect(p.x + DIR_DELTA[p.dir].dx, p.y + DIR_DELTA[p.dir].dy, 1, 1);
  }
  grid.blockRect(DELIVERY_COL_X, 0, 1, PLOT_HEIGHT);
  grid.blockRect(CORE_X, CORE_FRONT_ROW_Y, AGREEMENT_CORE.w, 1);
  for (const tx of TRUNK_COLS) grid.blockRect(tx, 0, 1, PLOT_HEIGHT);
  return { facilities, sources, deliveryPorts };
}
var TRUNK_COLS = /* @__PURE__ */ new Set([5, 24, 48, 68]);
function placeMachines(grid, plan, instances, links) {
  const consumersOf = /* @__PURE__ */ new Map();
  for (const l of links) {
    if (l.kind !== "stage" || !l.from || !l.to) continue;
    if (!consumersOf.has(l.from)) consumersOf.set(l.from, []);
    consumersOf.get(l.from).push(l.to);
  }
  const protectedCells = /* @__PURE__ */ new Set();
  const protectFrontRow = (inst) => {
    const m = getMachine(inst.recipe.machineId);
    for (const p of globalPorts(m.w, m.h, m.inputs, inst.x, inst.y, inst.rotation)) {
      protectedCells.add(key2(p.x + DIR_DELTA[p.dir].dx, p.y + DIR_DELTA[p.dir].dy));
    }
    for (const p of globalPorts(m.w, m.h, m.outputs, inst.x, inst.y, inst.rotation)) {
      protectedCells.add(key2(p.x + DIR_DELTA[p.dir].dx, p.y + DIR_DELTA[p.dir].dy));
    }
  };
  const coversProtected = (x, y, w, h, self) => {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        if (protectedCells.has(key2(x + dx, y + dy))) return true;
      }
    }
    return false;
  };
  const commit = (inst, x, y, rotation) => {
    const m = getMachine(inst.recipe.machineId);
    const { w, h } = getRotatedDimensions(m.w, m.h, rotation);
    inst.x = x;
    inst.y = y;
    inst.rotation = rotation;
    inst.w = w;
    inst.h = h;
    inst.placed = true;
    grid.setSolidRect(x, y, w, h);
    protectFrontRow(inst);
  };
  const frontCellsOf = (inst, side) => {
    const m = getMachine(inst.recipe.machineId);
    const ports = side === "in" ? m.inputs : m.outputs;
    return globalPorts(m.w, m.h, ports, inst.x, inst.y, inst.rotation).map(
      (p) => key2(p.x + DIR_DELTA[p.dir].dx, p.y + DIR_DELTA[p.dir].dy)
    );
  };
  const supplyTargets = /* @__PURE__ */ new Set();
  for (const tx of TRUNK_COLS) {
    for (let y = 0; y < PLOT_HEIGHT; y++) supplyTargets.add(key2(tx, y));
  }
  for (let x = 0; x < PLOT_WIDTH; x++) {
    for (let y = 0; y <= 5; y++) supplyTargets.add(key2(x, y));
  }
  const deliveryTargets = /* @__PURE__ */ new Set();
  for (let y = 0; y < PLOT_HEIGHT; y++) deliveryTargets.add(key2(DELIVERY_COL_X, y));
  for (let x = CORE_X; x < PLOT_WIDTH; x++) deliveryTargets.add(key2(x, CORE_FRONT_ROW_Y));
  const stagePairs = [];
  for (const l of links) {
    if (l.kind === "stage" && l.from && l.to) stagePairs.push({ from: l.from, to: l.to });
  }
  const checkAllConnectivity = () => {
    const label = new Int32Array(PLOT_WIDTH * PLOT_HEIGHT).fill(-1);
    let nextLabel = 0;
    const stack = [];
    for (let i = 0; i < label.length; i++) {
      if (label[i] !== -1 || grid.state[i] === CELL_SOLID) continue;
      const cur = nextLabel++;
      label[i] = cur;
      stack.push(i);
      while (stack.length > 0) {
        const c = stack.pop();
        const cx = c % PLOT_WIDTH;
        const cy = c / PLOT_WIDTH | 0;
        for (const d of ["top", "right", "bottom", "left"]) {
          const nx = cx + DIR_DELTA[d].dx;
          const ny = cy + DIR_DELTA[d].dy;
          if (!grid.inBounds(nx, ny)) continue;
          const ni = ny * PLOT_WIDTH + nx;
          if (label[ni] !== -1 || grid.state[ni] === CELL_SOLID) continue;
          label[ni] = cur;
          stack.push(ni);
        }
      }
    }
    const compOf = (k) => {
      const [cx, cy] = k.split(",").map(Number);
      return label[cy * PLOT_WIDTH + cx];
    };
    const shares = (a, b) => {
      const bComps = /* @__PURE__ */ new Set();
      for (const k of b) {
        const c = compOf(k);
        if (c >= 0) bComps.add(c);
      }
      for (const k of a) {
        const c = compOf(k);
        if (c >= 0 && bComps.has(c)) return true;
      }
      return false;
    };
    for (const p of stagePairs) {
      if (!p.from.placed || !p.to.placed) continue;
      if (!shares(frontCellsOf(p.from, "out"), frontCellsOf(p.to, "in"))) return false;
    }
    for (const inst of instances) {
      if (!inst.placed) continue;
      if (inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) {
        if (!shares(frontCellsOf(inst, "in"), supplyTargets)) return false;
      }
      if (inst.stage === 0) {
        if (!shares(frontCellsOf(inst, "out"), deliveryTargets)) return false;
      }
    }
    return true;
  };
  const commitChecked = (inst, x, y, rotation) => {
    const m = getMachine(inst.recipe.machineId);
    const { w, h } = getRotatedDimensions(m.w, m.h, rotation);
    if (!grid.canPlaceMachine(x, y, w, h)) return false;
    if (coversProtected(x, y, w, h)) return false;
    inst.x = x;
    inst.y = y;
    inst.rotation = rotation;
    inst.w = w;
    inst.h = h;
    inst.placed = true;
    grid.setSolidRect(x, y, w, h);
    if (!checkAllConnectivity()) {
      grid.clearRect(x, y, w, h);
      inst.placed = false;
      return false;
    }
    protectFrontRow(inst);
    return true;
  };
  {
    const stage0 = instances.filter((i) => i.stage === 0);
    const y = PLOT_HEIGHT - 6;
    let cursor = 6;
    for (const inst of stage0) {
      const m = getMachine(inst.recipe.machineId);
      if (grid.canPlaceMachine(cursor, y, m.w, m.h)) {
        commit(inst, cursor, y, 0);
        cursor += m.w + 18;
        continue;
      }
      let placedHere = false;
      for (let x = 0; x + m.w <= PLOT_WIDTH && !placedHere; x++) {
        if (grid.canPlaceMachine(x, y, m.w, m.h)) {
          commit(inst, x, y, 0);
          placedHere = true;
        }
      }
      if (!placedHere) inst.placed = false;
    }
  }
  const bbox = () => {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const i of instances) {
      if (!i.placed) continue;
      x0 = Math.min(x0, i.x);
      y0 = Math.min(y0, i.y);
      x1 = Math.max(x1, i.x + i.w - 1);
      y1 = Math.max(y1, i.y + i.h - 1);
    }
    return { x0, y0, x1, y1 };
  };
  {
    const loopKind = /* @__PURE__ */ new Map();
    for (const rp of plan.recipes) {
      const loop = getPlantLoop(rp.recipe.producedItemId);
      if (loop) {
        loopKind.set(loop.plantRecipe, "plant");
        loopKind.set(loop.seedRecipe, "seed");
      }
    }
    const pickers = instances.filter((i) => loopKind.get(i.recipe) === "seed" && !i.placed);
    const planters = instances.filter((i) => loopKind.get(i.recipe) === "plant" && !i.placed);
    const fedPlanters = /* @__PURE__ */ new Map();
    for (const l of links) {
      if (l.kind !== "stage" || !l.from || !l.to) continue;
      if (loopKind.get(l.from.recipe) !== "seed") continue;
      if (loopKind.get(l.to.recipe) !== "plant") continue;
      if (!fedPlanters.has(l.from)) fedPlanters.set(l.from, []);
      fedPlanters.get(l.from).push(l.to);
    }
    let cursor = 6;
    for (const picker of pickers) {
      const pm = getMachine(picker.recipe.machineId);
      let px = -1;
      for (let x = cursor; x + pm.w <= PLOT_WIDTH - 2; x++) {
        if (commitChecked(picker, x, 6, 0)) {
          px = x;
          break;
        }
      }
      if (px < 0) continue;
      const fed = fedPlanters.get(picker) ?? [];
      fed.forEach((planter, j) => {
        const offsets = j === 0 ? [-3, 3, -4, 4, 0, -5, 5] : [3, -3, 4, -4, 0, 5, -5];
        let done = false;
        for (const off of offsets) {
          if (commitChecked(planter, px + off, 12, 0)) {
            done = true;
            break;
          }
        }
        if (!done) {
          for (let x = 6; x + planter.w <= PLOT_WIDTH - 2 && !done; x++) {
            if (commitChecked(planter, x, 12, 0)) done = true;
          }
        }
      });
      cursor = px + 13;
    }
    for (const planter of planters) {
      if (planter.placed) continue;
      let done = false;
      for (let x = 6; x + planter.w <= PLOT_WIDTH - 2 && !done; x++) {
        if (commitChecked(planter, x, 12, 0)) done = true;
      }
      if (!done) planter.placed = false;
    }
  }
  const maxStage = Math.max(0, ...instances.map((i) => i.stage));
  for (let stage = 1; stage <= maxStage; stage++) {
    const group = instances.filter((i) => i.stage === stage && !i.placed);
    const anchorX = (inst) => {
      const cs = (consumersOf.get(inst) ?? []).filter((c) => c.placed);
      if (cs.length === 0) return 0;
      return Math.min(...cs.map((c) => c.x));
    };
    group.sort((a, b) => anchorX(a) - anchorX(b) || instances.indexOf(a) - instances.indexOf(b));
    for (const inst of group) {
      const m = getMachine(inst.recipe.machineId);
      const consumers = [...new Set((consumersOf.get(inst) ?? []).filter((c) => c.placed))];
      const cands = [];
      const bb = bbox();
      const tryCand = (x, y, rotation, alignBonus) => {
        const { w, h } = getRotatedDimensions(m.w, m.h, rotation);
        if (!grid.canPlaceMachine(x, y, w, h)) return;
        if (coversProtected(x, y, w, h)) return;
        const nx0 = Math.min(bb.x0, x);
        const ny0 = Math.min(bb.y0, y);
        const nx1 = Math.max(bb.x1, x + w - 1);
        const ny1 = Math.max(bb.y1, y + h - 1);
        const growth = (nx1 - nx0 + 1) * (ny1 - ny0 + 1) - (bb.x1 - bb.x0 + 1) * (bb.y1 - bb.y0 + 1);
        let linkDist = 0;
        const myOuts = globalPorts(m.w, m.h, m.outputs, x, y, rotation);
        for (const c of consumers) {
          const cm = getMachine(c.recipe.machineId);
          const cIns = globalPorts(cm.w, cm.h, cm.inputs, c.x, c.y, c.rotation);
          let bestD = Infinity;
          for (const po of myOuts) {
            for (const ci of cIns) {
              const d = Math.abs(po.x + DIR_DELTA[po.dir].dx - (ci.x + DIR_DELTA[ci.dir].dx)) + Math.abs(po.y + DIR_DELTA[po.dir].dy - (ci.y + DIR_DELTA[ci.dir].dy));
              if (d < bestD) bestD = d;
            }
          }
          linkDist += bestD;
        }
        const rawBias = inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId)) ? y * 0.05 : 0;
        cands.push({ x, y, rotation, score: growth * 0.08 + linkDist + alignBonus * 0.5 + rawBias });
      };
      for (const c of consumers) {
        const cm = getMachine(c.recipe.machineId);
        const cIns = globalPorts(cm.w, cm.h, cm.inputs, c.x, c.y, c.rotation);
        const oPorts = globalPorts(m.w, m.h, m.outputs, 0, 0, 0);
        for (const ci of cIns) {
          for (const po of oPorts) {
            for (const gap of [1, 2, 3, 4, 5, 6, 8]) {
              for (const dx of [0, -1, 1, -2, 2, -3, 3]) {
                const ax = ci.x - po.x + dx;
                const ay = c.y - gap - m.h;
                tryCand(ax, ay, 0, gap * 2 + Math.abs(dx));
              }
            }
          }
        }
        for (const rotation of [90, 270]) {
          const { w, h } = getRotatedDimensions(m.w, m.h, rotation);
          tryCand(c.x + c.w + 1, c.y + c.h - h, rotation, 120);
          tryCand(c.x - w - 1, c.y + c.h - h, rotation, 120);
        }
      }
      cands.sort((a, b) => a.score - b.score);
      let placedOk = false;
      for (const cand of cands.slice(0, 24)) {
        if (commitChecked(inst, cand.x, cand.y, cand.rotation)) {
          placedOk = true;
          break;
        }
      }
      if (placedOk) continue;
      let done = false;
      let checks = 0;
      for (let y = 5; y < PLOT_HEIGHT && !done && checks < 160; y++) {
        for (let x = 0; x < PLOT_WIDTH && !done && checks < 160; x++) {
          if (grid.canPlaceMachine(x, y, m.w, m.h) && !coversProtected(x, y, m.w, m.h)) {
            checks++;
            if (commitChecked(inst, x, y, 0)) done = true;
          }
        }
      }
      if (!done) {
        for (const cand of cands.slice(0, 24)) {
          const { w, h } = getRotatedDimensions(m.w, m.h, cand.rotation);
          if (grid.canPlaceMachine(cand.x, cand.y, w, h) && !coversProtected(cand.x, cand.y, w, h)) {
            commit(inst, cand.x, cand.y, cand.rotation);
            done = true;
            break;
          }
        }
      }
      if (!done) {
        for (let y = 5; y < PLOT_HEIGHT && !done; y++) {
          for (let x = 0; x < PLOT_WIDTH && !done; x++) {
            if (grid.canPlaceMachine(x, y, m.w, m.h) && !coversProtected(x, y, m.w, m.h)) {
              commit(inst, x, y, 0);
              done = true;
            }
          }
        }
      }
      if (!done) {
        inst.placed = false;
      }
    }
  }
}
function commitPath(grid, link, res, fromPort, toPort) {
  const convSet = new Set(res.conversions.map((c) => key2(c.x, c.y)));
  link.cells = res.cells;
  link.conversions = res.conversions;
  link.startDir = fromPort.dir;
  link.fromPort = fromPort;
  link.toPort = toPort;
  for (let i = 0; i < res.cells.length; i++) {
    const cell = res.cells[i];
    const entryDir = i === 0 ? fromPort.dir : res.cells[i - 1].dir;
    const from = OPPOSITE[entryDir];
    const to = cell.dir;
    const k = key2(cell.x, cell.y);
    if (convSet.has(k)) {
      const exist = grid.belts.get(k);
      const existVertical = exist.to === "top" || exist.to === "bottom";
      const bridge = existVertical ? { vLink: exist.link, vFrom: exist.from, vTo: exist.to, hLink: link.id, hFrom: from, hTo: to } : { vLink: link.id, vFrom: from, vTo: to, hLink: exist.link, hFrom: exist.from, hTo: exist.to };
      grid.belts.delete(k);
      grid.bridges.set(k, bridge);
      grid.state[grid.idx(cell.x, cell.y)] = CELL_BRIDGE;
    } else {
      grid.belts.set(k, { link: link.id, from, to });
      grid.state[grid.idx(cell.x, cell.y)] = CELL_BELT;
    }
  }
}
function removePath(grid, link) {
  if (!link.cells) return;
  for (const cell of link.cells) {
    const k = key2(cell.x, cell.y);
    const bridge = grid.bridges.get(k);
    if (bridge) {
      if (bridge.vLink === link.id && bridge.hLink === link.id) {
        grid.bridges.delete(k);
        grid.state[grid.idx(cell.x, cell.y)] = CELL_FREE;
      } else if (bridge.vLink === link.id) {
        grid.bridges.delete(k);
        grid.belts.set(k, { link: bridge.hLink, from: bridge.hFrom, to: bridge.hTo });
        grid.state[grid.idx(cell.x, cell.y)] = CELL_BELT;
      } else if (bridge.hLink === link.id) {
        grid.bridges.delete(k);
        grid.belts.set(k, { link: bridge.vLink, from: bridge.vFrom, to: bridge.vTo });
        grid.state[grid.idx(cell.x, cell.y)] = CELL_BELT;
      }
      continue;
    }
    const belt = grid.belts.get(k);
    if (belt && belt.link === link.id) {
      grid.belts.delete(k);
      grid.state[grid.idx(cell.x, cell.y)] = CELL_FREE;
    }
  }
  link.cells = null;
  link.conversions = [];
  link.startDir = null;
  link.fromPort = null;
  link.toPort = null;
}
function instPortKey(inst, side, p) {
  return `${instancesIndex.get(inst)}:${side}:${p.x},${p.y}`;
}
var instancesIndex = /* @__PURE__ */ new Map();
function portCapacityOk(ctx, k, flow) {
  return (ctx.portUse.get(k) ?? 0) + flow <= BELT_RATE2 + 1e-9;
}
function addPortUse(ctx, k, flow) {
  ctx.portUse.set(k, (ctx.portUse.get(k) ?? 0) + flow);
}
function portAxisCoord(p) {
  return p.dir === "top" || p.dir === "bottom" ? p.x : p.y;
}
function centerAxisCoord(inst, vertical) {
  return vertical ? inst.x + (inst.w - 1) / 2 : inst.y + (inst.h - 1) / 2;
}
function portsOf(inst, side) {
  const m = getMachine(inst.recipe.machineId);
  return globalPorts(m.w, m.h, side === "in" ? m.inputs : m.outputs, inst.x, inst.y, inst.rotation);
}
function designatePort(ctx, links, link, side) {
  const self = side === "out" ? link.from : link.to;
  if (!self) return null;
  const ports = portsOf(self, side);
  if (ports.length < 2) return null;
  const dir = ports[0].dir;
  if (!ports.every((p) => p.dir === dir)) return null;
  const vertical = dir === "top" || dir === "bottom";
  const siblings = links.filter(
    (l) => l.kind === "stage" && l.item === link.item && (side === "out" ? l.from === self && (l.to?.placed ?? false) : l.to === self && (l.from?.placed ?? false))
  );
  if (siblings.length < 2 || !siblings.includes(link)) return null;
  const sortedPorts = [...ports].sort((a, b) => portAxisCoord(a) - portAxisCoord(b) || a.x - b.x || a.y - b.y);
  const portIndex = new Map(sortedPorts.map((p, i) => [`${p.x},${p.y}`, i]));
  const items = siblings.map((l) => {
    const committed = side === "out" ? l.fromPort : l.toPort;
    const other = side === "out" ? l.to : l.from;
    return {
      link: l,
      ord: l.id,
      target: centerAxisCoord(other, vertical),
      fixed: committed ? portIndex.get(`${committed.x},${committed.y}`) ?? null : null
    };
  });
  items.sort((a, b) => a.target - b.target || a.ord - b.ord);
  const portCoords = sortedPorts.map(portAxisCoord);
  const blocked = /* @__PURE__ */ new Set();
  for (const it of items) if (it.fixed !== null) blocked.add(it.fixed);
  sortedPorts.forEach((p, i) => {
    if (!portCapacityOk(ctx, instPortKey(self, side, p), link.flow)) blocked.add(i);
  });
  const run = (useBounds) => {
    const lo = items.map((it) => {
      let v = 0;
      if (useBounds && it.fixed === null) {
        for (const a of items) if (a.fixed !== null && a.target < it.target) v = Math.max(v, a.fixed + 1);
      }
      return v;
    });
    const hi = items.map((it) => {
      let v = portCoords.length - 1;
      if (useBounds && it.fixed === null) {
        for (const a of items) if (a.fixed !== null && a.target > it.target) v = Math.min(v, a.fixed - 1);
      }
      return v;
    });
    return monotoneMatch(
      items.map((it) => it.target),
      portCoords,
      items.map((it) => it.fixed),
      lo,
      hi,
      blocked
    );
  };
  const assign = run(true) ?? run(false);
  if (!assign) return null;
  const myIdx = items.findIndex((it) => it.link === link);
  const pi = assign[myIdx];
  return pi >= 0 ? sortedPorts[pi] : null;
}
function enumeratePairs(ctx, link) {
  const pairs = [];
  const pushPair = (from, to, fromKey, toKey) => {
    pairs.push({ from, to, fromKey, toKey, dist: frontDist(from, to) });
  };
  if (link.kind === "supply") {
    if (!link.source || !link.to) return pairs;
    const from = link.source.port;
    const fromKey = `src:${ctx.infra.sources.indexOf(link.source)}`;
    const m = getMachine(link.to.recipe.machineId);
    for (const to of globalPorts(m.w, m.h, m.inputs, link.to.x, link.to.y, link.to.rotation)) {
      pushPair(from, to, fromKey, instPortKey(link.to, "in", to));
    }
  } else if (link.kind === "delivery") {
    if (!link.from) return pairs;
    const m = getMachine(link.from.recipe.machineId);
    for (const from of globalPorts(m.w, m.h, m.outputs, link.from.x, link.from.y, link.from.rotation)) {
      for (const to of ctx.infra.deliveryPorts) {
        pushPair(from, to, instPortKey(link.from, "out", from), `core-in:${to.x},${to.y}`);
      }
    }
  } else if (link.kind === "surplus") {
    if (!link.from || !ctx.stash) return pairs;
    const m = getMachine(link.from.recipe.machineId);
    const stashPorts = globalPorts(PROTOCOL_STASH.w, PROTOCOL_STASH.h, PROTOCOL_STASH.inputs, ctx.stash.x, ctx.stash.y, 0);
    for (const from of globalPorts(m.w, m.h, m.outputs, link.from.x, link.from.y, link.from.rotation)) {
      for (const to of stashPorts) {
        pushPair(from, to, instPortKey(link.from, "out", from), `stash-in:${to.x},${to.y}`);
      }
    }
  } else {
    if (!link.from || !link.to) return pairs;
    const fm = getMachine(link.from.recipe.machineId);
    const tm = getMachine(link.to.recipe.machineId);
    for (const from of globalPorts(fm.w, fm.h, fm.outputs, link.from.x, link.from.y, link.from.rotation)) {
      for (const to of globalPorts(tm.w, tm.h, tm.inputs, link.to.x, link.to.y, link.to.rotation)) {
        pushPair(from, to, instPortKey(link.from, "out", from), instPortKey(link.to, "in", to));
      }
    }
  }
  return pairs;
}
function findRouteForLink(ctx, links, link, maxCost) {
  const grid = ctx.grid;
  const pairs = enumeratePairs(ctx, link);
  if (pairs.length === 0) return null;
  const anchorDist = link.from && link.to ? Math.abs(link.from.x - link.to.x) + Math.abs(link.from.y - link.to.y) : 999;
  const trunkPenalty = link.kind === "stage" && anchorDist < 25 ? 0.7 : 0;
  let softRect = ctx.softRect;
  let outsidePenalty = 0.15;
  if (link.kind === "stage" && link.from && link.to) {
    const fFronts = portsOf(link.from, "out").map((p) => frontCell(p));
    const tFronts = portsOf(link.to, "in").map((p) => frontCell(p));
    const all = [...fFronts, ...tFronts];
    const margin = anchorDist < 25 ? 1 : 3;
    softRect = {
      x0: Math.max(0, Math.min(...all.map((p) => p.x)) - margin),
      y0: Math.max(0, Math.min(...all.map((p) => p.y)) - margin),
      x1: Math.min(PLOT_WIDTH - 1, Math.max(...all.map((p) => p.x)) + margin),
      y1: Math.min(PLOT_HEIGHT - 1, Math.max(...all.map((p) => p.y)) + margin)
    };
    outsidePenalty = 1.5;
  }
  const desFrom = link.kind === "stage" ? designatePort(ctx, links, link, "out") : null;
  const desTo = link.kind === "stage" ? designatePort(ctx, links, link, "in") : null;
  const penaltyOf = (pair) => (desFrom && (pair.from.x !== desFrom.x || pair.from.y !== desFrom.y) ? ORDER_PENALTY : 0) + (desTo && (pair.to.x !== desTo.x || pair.to.y !== desTo.y) ? ORDER_PENALTY : 0);
  const isDelivery = link.kind === "delivery";
  const outsideVariants = isDelivery ? [1.5, 0.15, 0] : [outsidePenalty];
  const candidates = [];
  for (const pair of pairs.slice(0, 48)) {
    for (const outside of outsideVariants) {
      candidates.push({ value: { pair, outside }, lowerBound: pair.dist + penaltyOf(pair), penalty: penaltyOf(pair) });
    }
  }
  const best = selectBestRoute(
    candidates,
    (c) => {
      const { pair, outside } = c.value;
      if (!portCapacityOk(ctx, pair.fromKey, link.flow)) return null;
      if (!portCapacityOk(ctx, pair.toKey, link.flow)) return null;
      return routePorts(grid, pair.from, pair.to, {
        maxCost,
        delivery: isDelivery,
        softRect,
        outsidePenalty: outside,
        trunkPenalty,
        supplyChannel: link.kind === "supply",
        channelCells: ctx.channelCells
      });
    },
    {
      // 選択は物理コスト (セル数 + ブリッジ換算 + 指定ペナルティ) で
      // 比較する。経路コストには回廊・トランク・チャネルの人工
      // ペナルティが含まれており、それで選ぶと「ペナルティを避けて
      // 長く迂回する経路」が勝ち、ベルトが増えて後続リンクを塞ぐ
      // (実測: 鋼180で悪化)。ペナルティは経路の形を決める候補生成
      // 器であって、選択の物差しではない — 搬入と同じ原則。
      // 同点時は経路コスト (回廊に収まる方) で決める。
      earlyExit: isDelivery ? false : true,
      score: (res, c) => res.cells.length + (BRIDGE_COST + BRIDGE_SELECT_EXTRA) * res.conversions.length + (c.penalty ?? 0),
      tieBreak: (res) => {
        if (!isDelivery) return res.cost;
        const rect = ctx.softRect;
        if (!rect) return 0;
        let n = 0;
        for (const c of res.cells) {
          if (c.x >= rect.x0 && c.x <= rect.x1 && c.y >= rect.y0 && c.y <= rect.y1) n++;
        }
        return n;
      }
    }
  );
  if (!best) return null;
  return { res: best.route, pair: best.candidate.value.pair };
}
function tryRouteLink(ctx, links, link, maxCost) {
  if (link.cells) return true;
  const found = findRouteForLink(ctx, links, link, maxCost);
  if (!found) return false;
  commitPath(ctx.grid, link, found.res, found.pair.from, found.pair.to);
  link.fromKey = found.pair.fromKey;
  link.toKey = found.pair.toKey;
  addPortUse(ctx, found.pair.fromKey, link.flow);
  addPortUse(ctx, found.pair.toKey, link.flow);
  if (link.source) link.source.used = true;
  return true;
}
function releaseLink(ctx, link) {
  if (!link.cells) return;
  removePath(ctx.grid, link);
  if (link.fromKey) addPortUse(ctx, link.fromKey, -link.flow);
  if (link.toKey) addPortUse(ctx, link.toKey, -link.flow);
  link.fromKey = null;
  link.toKey = null;
}
function assignSources(ctx, links) {
  const supplies = links.filter((l) => l.kind === "supply" && l.to);
  supplies.sort((a, b) => a.to.y - b.to.y || a.to.x - b.to.x);
  for (const link of supplies) {
    let best = null;
    let bestDist = Infinity;
    for (const s of ctx.infra.sources) {
      if (s.item !== null && s.item !== link.item) continue;
      if (s.remaining < link.flow - 1e-9) continue;
      const d = Math.abs(s.port.x - link.to.x) + Math.abs(s.port.y - link.to.y);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    if (best) {
      best.item = link.item;
      best.remaining -= link.flow;
      link.source = best;
    }
  }
}
function clearAllRoutes(ctx, links) {
  const grid = ctx.grid;
  for (let i = 0; i < grid.state.length; i++) {
    if (grid.state[i] === CELL_BELT || grid.state[i] === CELL_BRIDGE) grid.state[i] = CELL_FREE;
  }
  grid.belts.clear();
  grid.bridges.clear();
  ctx.portUse.clear();
  for (const l of links) {
    l.cells = null;
    l.conversions = [];
    l.startDir = null;
    l.fromPort = null;
    l.toPort = null;
    l.fromKey = null;
    l.toKey = null;
  }
  for (const s of ctx.infra.sources) s.used = false;
}
function snapshotRoutes(ctx, links) {
  let failures = 0;
  let totalCells = 0;
  const linkStates = links.map((link) => {
    if (link.cells) totalCells += link.cells.length;
    else failures++;
    return {
      link,
      cells: link.cells,
      conversions: link.conversions,
      startDir: link.startDir,
      fromPort: link.fromPort,
      toPort: link.toPort,
      fromKey: link.fromKey,
      toKey: link.toKey
    };
  });
  return {
    state: new Uint8Array(ctx.grid.state),
    belts: new Map(ctx.grid.belts),
    bridges: new Map(ctx.grid.bridges),
    portUse: new Map(ctx.portUse),
    linkStates,
    usedFlags: ctx.infra.sources.map((s) => s.used),
    failures,
    totalCells
  };
}
function restoreRoutes(ctx, snap) {
  ctx.grid.state.set(snap.state);
  ctx.grid.belts.clear();
  for (const [k, v] of snap.belts) ctx.grid.belts.set(k, v);
  ctx.grid.bridges.clear();
  for (const [k, v] of snap.bridges) ctx.grid.bridges.set(k, v);
  ctx.portUse.clear();
  for (const [k, v] of snap.portUse) ctx.portUse.set(k, v);
  for (const ls of snap.linkStates) {
    ls.link.cells = ls.cells;
    ls.link.conversions = ls.conversions;
    ls.link.startDir = ls.startDir;
    ls.link.fromPort = ls.fromPort;
    ls.link.toPort = ls.toPort;
    ls.link.fromKey = ls.fromKey;
    ls.link.toKey = ls.toKey;
  }
  ctx.infra.sources.forEach((s, i) => {
    s.used = snap.usedFlags[i] ?? false;
  });
}
function routePass(ctx, links, failedFirst, maxCost) {
  const kindRank = (l) => l.kind === "supply" ? 0 : l.kind === "stage" ? 1 : l.kind === "delivery" ? 2 : 3;
  const anchorDist = (l) => {
    if (l.from && l.to) return Math.abs(l.from.x - l.to.x) + Math.abs(l.from.y - l.to.y);
    return 0;
  };
  const ordered = [...links].sort((a, b) => {
    const fa = failedFirst.has(a) ? 0 : 1;
    const fb = failedFirst.has(b) ? 0 : 1;
    if (fa !== fb) return fa - fb;
    const ka = kindRank(a);
    const kb = kindRank(b);
    if (ka !== kb) return ka - kb;
    return anchorDist(a) - anchorDist(b);
  });
  for (const l of ordered) {
    const mc = l.kind === "supply" || l.kind === "surplus" ? maxCost * 2 : l.kind === "delivery" ? maxCost * 3 : maxCost;
    tryRouteLink(ctx, links, l, mc);
  }
}
function routeAll(ctx, links, maxCost = 220) {
  routePass(ctx, links, /* @__PURE__ */ new Set(), maxCost);
  let best = snapshotRoutes(ctx, links);
  for (let round = 0; round < 5 && best.failures > 0; round++) {
    const failed = new Set(links.filter((l) => !l.cells));
    clearAllRoutes(ctx, links);
    routePass(ctx, links, failed, maxCost);
    const snap = snapshotRoutes(ctx, links);
    if (snap.failures < best.failures || snap.failures === best.failures && snap.totalCells < best.totalCells) {
      best = snap;
    } else {
      restoreRoutes(ctx, best);
    }
  }
  if (links.some((l) => !l.cells)) {
    const cur = snapshotRoutes(ctx, links);
    if (cur.failures > best.failures) restoreRoutes(ctx, best);
  }
  for (let round = 0; round < 3; round++) {
    let progressed = false;
    for (const f of links.filter((l) => !l.cells)) {
      if (ripUpForLink(ctx, links, f, maxCost)) progressed = true;
    }
    if (!progressed) break;
  }
}
function reassignProducers(ctx, links, maxCost) {
  const stageLinks = links.filter((l) => l.kind === "stage" && l.from && l.to && l.from.placed && l.to.placed);
  if (stageLinks.length < 2) return;
  const frontGap = (a, b) => {
    let best = Infinity;
    for (const fp of portsOf(a, "out")) {
      for (const tp of portsOf(b, "in")) best = Math.min(best, frontDist(fp, tp));
    }
    return best;
  };
  let probes = 0;
  const probeCost = (producer, link) => {
    probes++;
    const old = link.from;
    link.from = producer;
    const found = findRouteForLink(ctx, links, link, maxCost);
    link.from = old;
    return found ? found.res.cost : Infinity;
  };
  let improved = true;
  let guard = 0;
  while (improved && guard++ < 8) {
    improved = false;
    for (const link of stageLinks) {
      if (link.cells) continue;
      if (probes > 400) return;
      const cur = link.from;
      const cands = stageLinks.filter(
        (other) => other !== link && other.from !== cur && other.from.recipe === cur.recipe && other.from.recipe.producedItemId === link.item && frontGap(other.from, link.to) < frontGap(cur, link.to)
      );
      for (const other of cands) {
        if (probes > 400) return;
        const otherProducer = other.from;
        const before = snapshotRoutes(ctx, links);
        releaseLink(ctx, link);
        releaseLink(ctx, other);
        const curTotal = probeCost(cur, link) + probeCost(otherProducer, other);
        const swappedTotal = probeCost(otherProducer, link) + probeCost(cur, other);
        if (swappedTotal < curTotal - 1e-9) {
          link.from = otherProducer;
          other.from = cur;
          const okA = tryRouteLink(ctx, links, link, maxCost);
          const okB = tryRouteLink(ctx, links, other, maxCost);
          if (okA && okB) {
            improved = true;
            break;
          }
          restoreRoutes(ctx, before);
          link.from = cur;
          other.from = otherProducer;
        } else {
          restoreRoutes(ctx, before);
        }
      }
      if (improved) break;
    }
  }
}
function ripUpForLink(ctx, links, f, maxCost) {
  const pts = [];
  const pushFronts = (inst, side) => {
    const m = getMachine(inst.recipe.machineId);
    const ports = side === "in" ? m.inputs : m.outputs;
    for (const p of globalPorts(m.w, m.h, ports, inst.x, inst.y, inst.rotation)) {
      pts.push({ x: p.x + DIR_DELTA[p.dir].dx, y: p.y + DIR_DELTA[p.dir].dy });
    }
  };
  if (f.kind === "supply" && f.source) {
    pts.push({ x: f.source.port.x + DIR_DELTA[f.source.port.dir].dx, y: f.source.port.y + DIR_DELTA[f.source.port.dir].dy });
  } else if (f.from) {
    pushFronts(f.from, "out");
  }
  if (f.to) pushFronts(f.to, "in");
  if (pts.length === 0) return false;
  const x0 = Math.min(...pts.map((p) => p.x)) - 1;
  const x1 = Math.max(...pts.map((p) => p.x)) + 1;
  const y0 = Math.min(...pts.map((p) => p.y)) - 1;
  const y1 = Math.max(...pts.map((p) => p.y)) + 1;
  const blockers = links.filter(
    (l) => l !== f && l.cells && l.cells.some((c) => c.x >= x0 && c.x <= x1 && c.y >= y0 && c.y <= y1)
  );
  if (blockers.length === 0 || blockers.length > 5) return false;
  const before = snapshotRoutes(ctx, links);
  for (const b of blockers) releaseLink(ctx, b);
  if (!tryRouteLink(ctx, links, f, maxCost * 2)) {
    restoreRoutes(ctx, before);
    return false;
  }
  for (const b of blockers) {
    if (!tryRouteLink(ctx, links, b, maxCost * 2)) {
      restoreRoutes(ctx, before);
      return false;
    }
  }
  return true;
}
function improveLayout(ctx, instances, links, budgetMs) {
  const grid = ctx.grid;
  const startedAt = Date.now();
  const machineBBoxArea = () => {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const i of instances) {
      if (!i.placed) continue;
      x0 = Math.min(x0, i.x);
      y0 = Math.min(y0, i.y);
      x1 = Math.max(x1, i.x + i.w - 1);
      y1 = Math.max(y1, i.y + i.h - 1);
    }
    return x1 >= x0 ? (x1 - x0 + 1) * (y1 - y0 + 1) : 0;
  };
  const beltCellsTotal = () => links.reduce((s, l) => s + (l.cells ? l.cells.length : 0), 0);
  const unroutedTotal = () => links.filter((l) => !l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true)).length;
  const totalCost = () => unroutedTotal() * 1e5 + beltCellsTotal() + grid.bridges.size * 4 + machineBBoxArea() * 0.25;
  const coversOthersFront = (self, x, y, w, h) => {
    for (const other of instances) {
      if (other === self || !other.placed) continue;
      const m = getMachine(other.recipe.machineId);
      for (const p of globalPorts(m.w, m.h, m.inputs, other.x, other.y, other.rotation)) {
        const fx = p.x + DIR_DELTA[p.dir].dx;
        const fy = p.y + DIR_DELTA[p.dir].dy;
        if (fx >= x && fx < x + w && fy >= y && fy < y + h) return true;
      }
    }
    return false;
  };
  let improved = true;
  while (improved && Date.now() - startedAt < budgetMs) {
    improved = false;
    const order = [...instances.filter((i) => i.placed)].sort((a, b) => {
      const ua = links.some((l) => !l.cells && (l.from === a || l.to === a)) ? 0 : 1;
      const ub = links.some((l) => !l.cells && (l.from === b || l.to === b)) ? 0 : 1;
      return ua - ub;
    });
    for (const inst of order) {
      if (Date.now() - startedAt >= budgetMs) break;
      const m = getMachine(inst.recipe.machineId);
      const moves = [];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [4, 0], [-4, 0], [0, 4], [0, -4], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        moves.push({ dx, dy, rotation: inst.rotation });
      }
      for (const rotation of [90, 180, 270]) {
        if (rotation !== inst.rotation) moves.push({ dx: 0, dy: 0, rotation });
      }
      for (const move of moves) {
        if (Date.now() - startedAt >= budgetMs) break;
        const nx = inst.x + move.dx;
        const ny = inst.y + move.dy;
        const { w: nw, h: nh } = getRotatedDimensions(m.w, m.h, move.rotation);
        if (nx === inst.x && ny === inst.y && move.rotation === inst.rotation) continue;
        const affected = links.filter(
          (l) => l.from === inst || l.to === inst || l.cells !== null && l.cells.some((c) => c.x >= nx && c.x < nx + nw && c.y >= ny && c.y < ny + nh)
        );
        const before = snapshotRoutes(ctx, links);
        const beforeCost = totalCost();
        const old = { x: inst.x, y: inst.y, rotation: inst.rotation, w: inst.w, h: inst.h };
        for (const l of affected) releaseLink(ctx, l);
        for (let dy = 0; dy < inst.h; dy++) {
          for (let dx = 0; dx < inst.w; dx++) {
            grid.state[grid.idx(inst.x + dx, inst.y + dy)] = CELL_FREE;
          }
        }
        const ok = grid.canPlaceMachine(nx, ny, nw, nh) && !coversOthersFront(inst, nx, ny, nw, nh);
        if (!ok) {
          restoreRoutes(ctx, before);
          continue;
        }
        inst.x = nx;
        inst.y = ny;
        inst.rotation = move.rotation;
        inst.w = nw;
        inst.h = nh;
        grid.setSolidRect(nx, ny, nw, nh);
        const reroute = [...affected].sort((a, b) => {
          const da = a.from && a.to ? Math.abs(a.from.x - a.to.x) + Math.abs(a.from.y - a.to.y) : 0;
          const db = b.from && b.to ? Math.abs(b.from.x - b.to.x) + Math.abs(b.from.y - b.to.y) : 0;
          return da - db;
        });
        for (const l of reroute) tryRouteLink(ctx, links, l, 220);
        const afterCost = totalCost();
        if (afterCost < beforeCost - 1e-9) {
          improved = true;
          break;
        }
        restoreRoutes(ctx, before);
        inst.x = old.x;
        inst.y = old.y;
        inst.rotation = old.rotation;
        inst.w = old.w;
        inst.h = old.h;
      }
    }
  }
}
function placePower(grid, instances, stash) {
  const targets = instances.filter((i) => i.placed).map((i) => ({ x: i.x, y: i.y, w: i.w, h: i.h, label: getMachine(i.recipe.machineId).name }));
  if (stash) targets.push({ x: stash.x, y: stash.y, w: PROTOCOL_STASH.w, h: PROTOCOL_STASH.h, label: PROTOCOL_STASH.name });
  const covers = (px, py, pw, ph, r, t) => {
    const rx0 = px - r;
    const ry0 = py - r;
    const rx1 = px + pw - 1 + r;
    const ry1 = py + ph - 1 + r;
    return t.x <= rx1 && t.x + t.w - 1 >= rx0 && t.y <= ry1 && t.y + t.h - 1 >= ry0;
  };
  const pylons = [];
  const uncovered = new Set(targets);
  for (const kind of [ELECTRIC_PYLON, RELAY_TOWER]) {
    while (uncovered.size > 0) {
      let bestPos = null;
      for (let y = 0; y + kind.h <= PLOT_HEIGHT; y++) {
        for (let x = 0; x + kind.w <= PLOT_WIDTH; x++) {
          let free = true;
          for (let dy = 0; dy < kind.h && free; dy++) {
            for (let dx = 0; dx < kind.w && free; dx++) {
              if (grid.at(x + dx, y + dy) !== CELL_FREE) free = false;
            }
          }
          if (!free) continue;
          const covered = [...uncovered].filter((t) => covers(x, y, kind.w, kind.h, kind.inradius, t));
          if (covered.length === 0) continue;
          if (!bestPos || covered.length > bestPos.covered.length) bestPos = { x, y, covered };
        }
      }
      if (!bestPos) break;
      grid.setSolidRect(bestPos.x, bestPos.y, kind.w, kind.h);
      pylons.push({ facility: kind, x: bestPos.x, y: bestPos.y });
      for (const t of bestPos.covered) uncovered.delete(t);
    }
    if (uncovered.size === 0) break;
  }
  return { pylons, uncovered: [...uncovered].map((t) => t.label) };
}
function beltConfig(from, to) {
  for (const rotation of [0, 90, 180, 270]) {
    for (let i = 0; i < BELT.patterns.length; i++) {
      const conn = BELT.patterns[i][0];
      if (rotateDirection(conn.from, rotation) === from && rotateDirection(conn.to, rotation) === to) {
        return { rotation, patternIndex: i };
      }
    }
  }
  return { rotation: 0, patternIndex: 0 };
}
function bridgeRotation(vTo, hTo) {
  if (vTo === "top" && hTo === "right") return 0;
  if (vTo === "bottom" && hTo === "right") return 90;
  if (vTo === "bottom" && hTo === "left") return 180;
  return 270;
}
function assemble(plan, instances, links, ctx, infra, stash, pylons, violations) {
  const facilities = [...infra.facilities];
  const usedUnloaders = /* @__PURE__ */ new Set();
  for (const l of links) {
    if (l.kind === "supply" && l.cells && l.source?.unloader) usedUnloaders.add(l.source.unloader);
  }
  for (const pf of usedUnloaders) facilities.push(pf);
  if (stash) facilities.push({ facility: PROTOCOL_STASH, x: stash.x, y: stash.y, rotation: 0 });
  const machines = [];
  for (const inst of instances) {
    if (!inst.placed) continue;
    const m = getMachine(inst.recipe.machineId);
    facilities.push({ facility: m, x: inst.x, y: inst.y, rotation: inst.rotation });
    machines.push({
      recipe: inst.recipe,
      index: inst.index,
      stage: inst.stage,
      x: inst.x,
      y: inst.y,
      w: inst.w,
      h: inst.h,
      rotation: inst.rotation,
      utilization: inst.utilization,
      surplusRate: inst.surplusRate
    });
  }
  for (const [k, info] of ctx.grid.belts) {
    const [x, y] = k.split(",").map(Number);
    const cfg = beltConfig(info.from, info.to);
    facilities.push({ facility: BELT, x, y, rotation: cfg.rotation, conveyorPatternIndex: cfg.patternIndex });
  }
  for (const [k, info] of ctx.grid.bridges) {
    const [x, y] = k.split(",").map(Number);
    facilities.push({ facility: BRIDGE, x, y, rotation: bridgeRotation(info.vTo, info.hTo) });
  }
  for (const p of pylons) facilities.push({ facility: p.facility, x: p.x, y: p.y, rotation: 0 });
  let maxX = 0;
  let maxY = 0;
  for (const pf of facilities) {
    const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
    maxX = Math.max(maxX, pf.x + w);
    maxY = Math.max(maxY, pf.y + h);
  }
  const connections = [];
  let maxBeltRun = 0;
  for (const l of links) {
    if (!l.cells) continue;
    connections.push({ item: l.item, flow: l.flow, kind: l.kind, beltCells: l.cells.length, horizontalRun: false });
    if (l.kind === "stage") maxBeltRun = Math.max(maxBeltRun, l.cells.length);
  }
  return {
    plan,
    facilities,
    machines,
    connections,
    core: { x: CORE_X, y: CORE_Y },
    pylons,
    width: maxX,
    height: maxY,
    maxBeltRun,
    horizontalRunCount: 0,
    violations
  };
}
function isGoalScale(plan) {
  if (plan.totalMachines > 40) return true;
  let slots = 0;
  for (const rp of plan.recipes) {
    const perMachine = recipeRate(rp.recipe);
    for (const ing of rp.recipe.ingredients) {
      const raw = plan.rawInputs.find((r) => r.item === ing.itemId);
      if (!raw) continue;
      const perInstance = ing.count / rp.recipe.producedCount * perMachine * rp.utilization;
      slots += rp.count * Math.ceil(perInstance / BELT_RATE2 - 1e-9);
    }
  }
  return slots > AGREEMENT_CORE.outputs.length;
}
function buildGoalLayout(plan, options = {}) {
  const stages = computeStages(plan);
  const instances = [];
  instancesIndex.clear();
  for (const rp of plan.recipes) {
    const m = getMachine(rp.recipe.machineId);
    for (let i = 0; i < rp.count; i++) {
      const inst = {
        recipe: rp.recipe,
        index: i,
        stage: stages.get(rp.recipe.producedItemId) ?? 0,
        x: 0,
        y: 0,
        rotation: 0,
        w: m.w,
        h: m.h,
        utilization: rp.utilization,
        surplusRate: rp.count > 0 ? rp.surplusRate / rp.count : 0,
        placed: false
      };
      instancesIndex.set(inst, instances.length);
      instances.push(inst);
    }
  }
  const links = buildLinks(plan, instances);
  const grid = new Grid();
  const infra = placeInfra(grid);
  placeMachines(grid, plan, instances, links);
  let stash = null;
  if (links.some((l) => l.kind === "surplus")) {
    outer: for (let y = CORE_FRONT_ROW_Y + 2; y + PROTOCOL_STASH.h <= PLOT_HEIGHT; y++) {
      for (let x = CORE_X - 14; x + PROTOCOL_STASH.w <= CORE_X; x++) {
        if (grid.canPlaceMachine(x, y, PROTOCOL_STASH.w, PROTOCOL_STASH.h)) {
          stash = { x, y };
          break outer;
        }
      }
    }
    if (stash) grid.setSolidRect(stash.x, stash.y, PROTOCOL_STASH.w, PROTOCOL_STASH.h);
  }
  let sx0 = Infinity;
  let sy0 = Infinity;
  let sx1 = -Infinity;
  let sy1 = -Infinity;
  for (const i of instances) {
    if (!i.placed) continue;
    sx0 = Math.min(sx0, i.x);
    sy0 = Math.min(sy0, i.y);
    sx1 = Math.max(sx1, i.x + i.w - 1);
    sy1 = Math.max(sy1, i.y + i.h - 1);
  }
  const channelCells = /* @__PURE__ */ new Set();
  for (const tx of TRUNK_COLS) {
    for (let y = 0; y < PLOT_HEIGHT; y++) channelCells.add(key2(tx, y));
  }
  for (const inst of instances) {
    if (!inst.placed) continue;
    const m = getMachine(inst.recipe.machineId);
    for (const p of globalPorts(m.w, m.h, m.inputs, inst.x, inst.y, inst.rotation)) {
      channelCells.add(key2(p.x + DIR_DELTA[p.dir].dx, p.y + DIR_DELTA[p.dir].dy));
    }
  }
  const ctx = {
    grid,
    infra,
    portUse: /* @__PURE__ */ new Map(),
    stash,
    softRect: sx1 >= sx0 ? { x0: Math.max(0, sx0 - 3), y0: Math.max(0, sy0 - 3), x1: Math.min(PLOT_WIDTH - 1, sx1 + 3), y1: Math.min(PLOT_HEIGHT - 1, sy1 + 3) } : null,
    channelCells
  };
  assignSources(ctx, links);
  routeAll(ctx, links);
  reassignProducers(ctx, links, 220);
  const improveMs = options.improveMs ?? Math.min(12e3, Math.max(0, plan.totalMachines * 130));
  if (improveMs > 0) improveLayout(ctx, instances, links, improveMs);
  for (const l of links) {
    if (!l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true)) tryRouteLink(ctx, links, l, 700);
  }
  const { pylons, uncovered } = placePower(grid, instances, stash);
  const violations = [];
  for (const inst of instances) {
    if (!inst.placed) violations.push(`\u6A5F\u68B0\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${getMachine(inst.recipe.machineId).name}`);
  }
  for (const l of links) {
    if (l.cells) continue;
    if (l.kind === "stage" && l.from && l.to) {
      violations.push(
        `\u6BB5\u9593\u63A5\u7D9A\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${itemName(l.item)} (${getMachine(l.from.recipe.machineId).name} -> ${getMachine(l.to.recipe.machineId).name})`
      );
    } else if (l.kind === "supply" && l.to) {
      violations.push(`\u9271\u77F3\u4F9B\u7D66\u30E9\u30A4\u30F3\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${itemName(l.item)} -> ${getMachine(l.to.recipe.machineId).name}`);
    } else if (l.kind === "delivery") {
      violations.push(`\u642C\u5165\u63A5\u7D9A\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${itemName(l.item)}`);
    } else if (l.kind === "surplus") {
      violations.push(`\u4F59\u308A\u306E\u642C\u51FA\u30E9\u30A4\u30F3\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${itemName(l.item)}`);
    }
  }
  for (const inst of instances) {
    if (!inst.placed) continue;
    for (const ing of inst.recipe.ingredients) {
      const required = ing.count / inst.recipe.producedCount * recipeRate(inst.recipe) * inst.utilization;
      let delivered = 0;
      for (const l of links) {
        if (l.to === inst && l.item === ing.itemId && l.cells) delivered += l.flow;
      }
      if (delivered < required - 1e-6) {
        violations.push(
          `\u6750\u6599\u304C\u4E0D\u8DB3\u3057\u3066\u3044\u307E\u3059: ${getMachine(inst.recipe.machineId).name} \u306B\u306F ${itemName(ing.itemId)} \u304C ${required.toFixed(3)}/s \u5FC5\u8981\u306A\u306E\u306B ${delivered.toFixed(3)}/s \u3057\u304B\u5C4A\u3044\u3066\u3044\u307E\u305B\u3093`
        );
      }
    }
  }
  for (const label of uncovered) {
    violations.push(`\u9001\u96FB\u7BC4\u56F2\u306B\u53CE\u3081\u3089\u308C\u306A\u3044\u65BD\u8A2D\u304C\u3042\u308A\u307E\u3059: ${label}`);
  }
  return assemble(plan, instances, links, ctx, infra, stash, pylons, violations);
}
function isComplete(result) {
  return result.width <= PLOT_WIDTH && result.height <= PLOT_HEIGHT && auditLayout(result).length === 0;
}
function buildGoalLayoutWithFallback(plan) {
  const full = buildGoalLayout(plan);
  if (isComplete(full)) return full;
  const requestedPerMin = plan.requestedRate * 60;
  const unitPerMin = plan.unitRate * 60;
  const ladder = [];
  if (plan.balanced && plan.balancedScale > 1) {
    for (let k = plan.balancedScale - 1; k >= 1; k--) ladder.push(unitPerMin * k);
  }
  for (const divisor of [2, 3, 4, 6]) {
    const r = unitPerMin / divisor;
    if (r > 0 && r < requestedPerMin - 1e-9 && !ladder.some((x) => Math.abs(x - r) < 1e-9)) ladder.push(r);
  }
  for (const rate of ladder) {
    const sub = planProduction(plan.targetItem, rate);
    const result = buildGoalLayout(sub);
    if (isComplete(result)) {
      const unrouted = full.violations.length;
      result.fallbackNote = `\u6307\u5B9A\u30EC\u30FC\u30C8 ${Math.round(requestedPerMin * 10) / 10}\u500B/\u5206\u306F1\u533A\u753B (${PLOT_WIDTH}x${PLOT_HEIGHT}) \u306B\u53CE\u307E\u308B\u5B8C\u6210\u5F62\u304C\u5F97\u3089\u308C\u307E\u305B\u3093\u3067\u3057\u305F (\u672A\u89E3\u6C7A\u306E\u554F\u984C ${unrouted}\u4EF6)\u3002\u533A\u753B\u5185\u306B\u53CE\u307E\u308B ${Math.round(rate * 10) / 10}\u500B/\u5206\u306E\u5358\u4F4D\u30E9\u30A4\u30F3\u3092\u8868\u793A\u3057\u3066\u3044\u307E\u3059\u3002\u6307\u5B9A\u30EC\u30FC\u30C8\u306B\u306F\u533A\u753B\u3092\u5206\u3051\u308B\u304B\u3001\u4F9B\u7D66\u70B9\u3092\u5206\u3051\u305F\u8907\u6570\u30E9\u30A4\u30F3\u3067\u69CB\u6210\u3057\u3066\u304F\u3060\u3055\u3044\u3002`;
      return result;
    }
  }
  return full;
}

// src/layout.ts
var key3 = (x, y) => `${x},${y}`;
var Occupancy = class _Occupancy {
  cells = /* @__PURE__ */ new Map();
  clone() {
    const o = new _Occupancy();
    o.cells = new Map(this.cells);
    return o;
  }
  /** 矩形が空いているか */
  isFree(x, y, w, h) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        if (this.cells.has(key3(x + dx, y + dy))) return false;
      }
    }
    return true;
  }
  isFreeCell(x, y) {
    return !this.cells.has(key3(x, y));
  }
  occupy(x, y, w, h, label) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        this.cells.set(key3(x + dx, y + dy), label);
      }
    }
  }
  occupyCell(x, y, label) {
    this.cells.set(key3(x, y), label);
  }
  /** 指定ラベルのセルを全て解放する (トランク列・ポケットの予約解除用) */
  releaseLabel(label) {
    for (const [k, v] of this.cells) {
      if (v === label) this.cells.delete(k);
    }
  }
  label(x, y) {
    return this.cells.get(key3(x, y));
  }
  entries() {
    return this.cells.entries();
  }
};
var ROTATIONS = [0, 90, 180, 270];
function rotatedDims(w, h, rotation) {
  return rotation === 90 || rotation === 270 ? { w: h, h: w } : { w, h };
}
function globalPorts2(w, h, ports, x, y, rotation) {
  const { w: rw, h: rh } = rotatedDims(w, h, rotation);
  return ports.map((p) => {
    const rp = rotatePort(p, w, h, rotation);
    let gx = x;
    let gy = y;
    if (rp.side === "top") gx += rp.position;
    else if (rp.side === "bottom") {
      gx += rp.position;
      gy += rh - 1;
    } else if (rp.side === "left") gy += rp.position;
    else {
      gx += rw - 1;
      gy += rp.position;
    }
    return { local: p, dir: rp.side, x: gx, y: gy };
  });
}
function portKey(p) {
  return `${p.local.side}:${p.local.position}`;
}
function beltConfig2(from, to) {
  const dirs = ["top", "right", "bottom", "left"];
  const rot = (d, r) => dirs[(dirs.indexOf(d) + r / 90) % 4];
  for (const r of ROTATIONS) {
    for (let i = 0; i < BELT.patterns.length; i++) {
      const pattern = BELT.patterns[i];
      if (pattern.length !== 1) continue;
      const conn = pattern[0];
      if (rot(conn.from, r) === from && rot(conn.to, r) === to) {
        return { rotation: r, patternIndex: i };
      }
    }
  }
  throw new Error(`no belt config for ${from} -> ${to}`);
}
function beltLabel(from, to, item) {
  if (from === "top" && to === "bottom" || from === "bottom" && to === "top") return `belt-v:${item}`;
  if (from === "left" && to === "right" || from === "right" && to === "left") return `belt-h:${item}`;
  return `belt-t:${item}`;
}
var PORT_PAIR_TRIES = 16;
function routeCells2(occ, startX, startY, startDir, goalX, goalY, goalDir, opts) {
  const interior = opts.interiorRect ?? null;
  const interiorPenalty = opts.interiorPenalty ?? 0;
  const soft = opts.softRect ?? null;
  const outsidePenalty = opts.outsidePenalty ?? 0;
  const enter = (x, y, travelDir) => {
    const label = occ.label(x, y);
    if (label === void 0 || label === "reserve") {
      let cost = 1;
      if (interior && x >= interior.x0 && x <= interior.x1 && y >= interior.y0 && y <= interior.y1) cost += interiorPenalty;
      if (soft && (x < soft.x0 || x > soft.x1 || y < soft.y0 || y > soft.y1)) cost += outsidePenalty;
      return { cost, bridge: false };
    }
    if (opts.freeOnly) return null;
    if (label.startsWith("belt-v") && (travelDir === "left" || travelDir === "right")) return { cost: BRIDGE_COST, bridge: true };
    if (label.startsWith("belt-h") && (travelDir === "top" || travelDir === "bottom")) return { cost: BRIDGE_COST, bridge: true };
    return null;
  };
  const res = searchRoute(enter, startX, startY, startDir, goalX, goalY, goalDir, {
    bounds: opts.bounds,
    maxCost: opts.maxCost ?? 90
  });
  if (!res) return null;
  return { cells: res.cells, startDir, conversions: res.conversions, cost: res.cost };
}
function routePorts2(occ, from, to, opts) {
  const sx = from.x + DIR_DELTA[from.dir].dx;
  const sy = from.y + DIR_DELTA[from.dir].dy;
  const gx = to.x + DIR_DELTA[to.dir].dx;
  const gy = to.y + DIR_DELTA[to.dir].dy;
  return routeCells2(occ, sx, sy, from.dir, gx, gy, OPPOSITE[to.dir], opts);
}
function computeStages2(plan) {
  const stages = /* @__PURE__ */ new Map();
  stages.set(plan.targetItem, 0);
  const loopInternalEdges = /* @__PURE__ */ new Set();
  const loopPairs = [];
  for (const rp of plan.recipes) {
    const loop = getPlantLoop(rp.recipe.producedItemId);
    if (loop && rp.recipe === loop.plantRecipe) {
      loopInternalEdges.add(`${loop.plantItem}->${loop.seedItem}`);
      loopInternalEdges.add(`${loop.seedItem}->${loop.plantItem}`);
      loopPairs.push({ plant: loop.plantItem, seed: loop.seedItem });
    }
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const rp of plan.recipes) {
      const product = rp.recipe.producedItemId;
      const s = stages.get(product);
      if (s === void 0) continue;
      for (const ing of rp.recipe.ingredients) {
        if (loopInternalEdges.has(`${product}->${ing.itemId}`)) continue;
        const cur = stages.get(ing.itemId) ?? -1;
        if (cur < s + 1) {
          stages.set(ing.itemId, s + 1);
          changed = true;
        }
      }
    }
  }
  for (const { plant, seed } of loopPairs) {
    const s = stages.get(plant);
    if (s !== void 0) stages.set(seed, s);
  }
  return stages;
}
function recipeRate2(recipe) {
  return recipe.producedCount / recipe.processingTime;
}
function buildLayout(plan, options = {}) {
  const violations = [];
  const connections = [];
  const facilities = [];
  const occ = new Occupancy();
  const beltAt = /* @__PURE__ */ new Map();
  const connectionCells = /* @__PURE__ */ new Map();
  const stages = computeStages2(plan);
  const instances = [];
  for (const rp of plan.recipes) {
    const machine = getMachine(rp.recipe.machineId);
    const stage = stages.get(rp.recipe.producedItemId) ?? 0;
    for (let i = 0; i < rp.count; i++) {
      instances.push({
        recipe: rp.recipe,
        index: i,
        stage,
        x: 0,
        y: 0,
        w: machine.w,
        h: machine.h,
        rotation: 0,
        utilization: rp.utilization,
        surplusRate: rp.surplusRate
      });
    }
  }
  const placed = /* @__PURE__ */ new Set();
  const portFlow = /* @__PURE__ */ new Map();
  const instId = /* @__PURE__ */ new Map();
  instances.forEach((inst, i) => instId.set(inst, i));
  const portFlowKey = (inst, side, p) => `${instId.get(inst)}:${side}:${portKey(p)}`;
  const portAvailable = (inst, side, p, flow) => (portFlow.get(portFlowKey(inst, side, p)) ?? 0) + flow <= BELT_RATE + 1e-9;
  const addPortFlow = (inst, side, p, flow) => {
    const k = portFlowKey(inst, side, p);
    portFlow.set(k, (portFlow.get(k) ?? 0) + flow);
  };
  const outPortsOf = (inst) => {
    const m = getMachine(inst.recipe.machineId);
    return globalPorts2(m.w, m.h, m.outputs, inst.x, inst.y, inst.rotation);
  };
  const inPortsOf = (inst) => {
    const m = getMachine(inst.recipe.machineId);
    return globalPorts2(m.w, m.h, m.inputs, inst.x, inst.y, inst.rotation);
  };
  const convertToBridge = (x, y, crossDir) => {
    const pf = beltAt.get(key3(x, y));
    if (!pf || pf.facility !== BELT) return false;
    const basePattern = BELT.patterns[pf.conveyorPatternIndex ?? 0] ?? BELT.patterns[0];
    const conn = basePattern[0];
    if (!conn) return false;
    const existFrom = rotateDirection(conn.from, pf.rotation);
    const existTo = rotateDirection(conn.to, pf.rotation);
    if (OPPOSITE[existFrom] !== existTo) return false;
    const existVertical = existTo === "top" || existTo === "bottom";
    const crossVertical = crossDir === "top" || crossDir === "bottom";
    if (existVertical === crossVertical) return false;
    const vExit = existVertical ? existTo : crossDir;
    const hExit = existVertical ? crossDir : existTo;
    pf.facility = BRIDGE;
    pf.rotation = vExit === "top" && hExit === "right" ? 0 : vExit === "bottom" && hExit === "right" ? 90 : vExit === "bottom" && hExit === "left" ? 180 : 270;
    delete pf.conveyorPatternIndex;
    occ.occupyCell(x, y, `bridge:${occ.label(x, y)?.split(":")[1] ?? ""}`);
    return true;
  };
  const applyPlan = (target, planPath, item, writeFacilities) => {
    let count = 0;
    const convSet = new Set(planPath.conversions.map((c) => key3(c.x, c.y)));
    for (let i = 0; i < planPath.cells.length; i++) {
      const cell = planPath.cells[i];
      if (convSet.has(key3(cell.x, cell.y))) {
        if (writeFacilities) {
          if (!convertToBridge(cell.x, cell.y, cell.dir)) {
            violations.push(`\u30D6\u30EA\u30C3\u30B8\u5316\u3067\u304D\u306A\u3044\u30BB\u30EB\u3092\u4EA4\u5DEE\u7D4C\u8DEF\u304C\u901A\u3063\u3066\u3044\u307E\u3059: (${cell.x},${cell.y})`);
          }
        } else target.occupyCell(cell.x, cell.y, "bridge:");
        count++;
        continue;
      }
      const entryDir = i === 0 ? planPath.startDir : planPath.cells[i - 1].dir;
      const from = OPPOSITE[entryDir];
      const to = cell.dir;
      if (writeFacilities) {
        const cfg = beltConfig2(from, to);
        const pf = { facility: BELT, x: cell.x, y: cell.y, rotation: cfg.rotation, conveyorPatternIndex: cfg.patternIndex };
        facilities.push(pf);
        beltAt.set(key3(cell.x, cell.y), pf);
      }
      target.occupyCell(cell.x, cell.y, beltLabel(from, to, item));
      count++;
    }
    return count;
  };
  const flowLinks = [];
  {
    const demands = [];
    const supplies = [];
    for (const consumer of instances) {
      for (const ing of consumer.recipe.ingredients) {
        if (isRawItem(ing.itemId)) continue;
        const totalRate = ing.count / consumer.recipe.producedCount * recipeRate2(consumer.recipe) * consumer.utilization;
        let remaining = totalRate;
        while (remaining > 1e-9) {
          const f = Math.min(BELT_RATE, remaining);
          demands.push({ inst: consumer, item: ing.itemId, flow: f });
          remaining -= f;
        }
      }
    }
    for (const producer of instances) {
      const totalRate = recipeRate2(producer.recipe) * producer.utilization;
      let remaining = totalRate;
      while (remaining > 1e-9) {
        const f = Math.min(BELT_RATE, remaining);
        supplies.push({ inst: producer, item: producer.recipe.producedItemId, flow: f });
        remaining -= f;
      }
    }
    const matchSlots = (ds, ss, item) => {
      let di = 0;
      let si = 0;
      let dRem = ds[0]?.flow ?? 0;
      let sRem = ss[0]?.flow ?? 0;
      while (di < ds.length && si < ss.length) {
        const flow = Math.min(dRem, sRem);
        if (flow > 1e-9) flowLinks.push({ producer: ss[si].inst, consumer: ds[di].inst, item, flow });
        dRem -= flow;
        sRem -= flow;
        if (dRem <= 1e-9) {
          di++;
          dRem = ds[di]?.flow ?? 0;
        }
        if (sRem <= 1e-9) {
          si++;
          sRem = ss[si]?.flow ?? 0;
        }
      }
      const remDemands = [];
      if (di < ds.length) {
        remDemands.push({ inst: ds[di].inst, item, flow: dRem });
        for (let i = di + 1; i < ds.length; i++) remDemands.push(ds[i]);
      }
      const remSupplies = [];
      if (si < ss.length) {
        remSupplies.push({ inst: ss[si].inst, item, flow: sRem });
        for (let i = si + 1; i < ss.length; i++) remSupplies.push(ss[i]);
      }
      return { remDemands, remSupplies };
    };
    const reduceSlots = (pool, item, inst, amount) => {
      let reduced = 0;
      for (let i = 0; i < pool.length && reduced < amount - 1e-9; i++) {
        const s = pool[i];
        if (s.item !== item || s.inst !== inst) continue;
        const cut = Math.min(s.flow, amount - reduced);
        s.flow -= cut;
        reduced += cut;
        if (s.flow <= 1e-9) {
          pool.splice(i, 1);
          i--;
        }
      }
      return reduced;
    };
    for (const rp of plan.recipes) {
      const loop = getPlantLoop(rp.recipe.producedItemId);
      if (!loop || rp.recipe !== loop.plantRecipe) continue;
      const units = instances.filter((i) => i.recipe === loop.plantRecipe);
      const pickers = instances.filter((i) => i.recipe === loop.seedRecipe);
      if (units.length === 0 || pickers.length === 0) continue;
      const seedIng = loop.plantRecipe.ingredients[0];
      const plantIng = loop.seedRecipe.ingredients[0];
      const unitSeedDemand = (u) => seedIng.count / loop.plantRecipe.producedCount * recipeRate2(loop.plantRecipe) * u.utilization;
      const pickerPlantDemand = (p) => plantIng.count / loop.seedRecipe.producedCount * recipeRate2(loop.seedRecipe) * p.utilization;
      const seedSupplyLeft = new Map(pickers.map((p) => [p, recipeRate2(loop.seedRecipe) * p.utilization]));
      const plantSupplyLeft = new Map(units.map((u) => [u, recipeRate2(loop.plantRecipe) * u.utilization]));
      const linkLoop = (producer, consumer, item, amount) => {
        let made = 0;
        let rest = amount;
        while (rest > 1e-9) {
          const flow = Math.min(BELT_RATE, rest);
          flowLinks.push({ producer, consumer, item, flow });
          made += flow;
          rest -= flow;
        }
        if (made > 0) {
          reduceSlots(supplies, item, producer, made);
          reduceSlots(demands, item, consumer, made);
        }
        return made;
      };
      units.forEach((u, j) => {
        const home = pickers[j % pickers.length];
        let need = unitSeedDemand(u);
        const fromHome = Math.min(need, seedSupplyLeft.get(home));
        if (fromHome > 1e-9) {
          const made = linkLoop(home, u, loop.seedItem, fromHome);
          seedSupplyLeft.set(home, seedSupplyLeft.get(home) - made);
          need -= made;
        }
        for (const p of pickers) {
          if (need <= 1e-9) break;
          if (p === home) continue;
          const take = Math.min(need, seedSupplyLeft.get(p));
          if (take <= 1e-9) continue;
          const made = linkLoop(p, u, loop.seedItem, take);
          seedSupplyLeft.set(p, seedSupplyLeft.get(p) - made);
          need -= made;
        }
      });
      pickers.forEach((p, k) => {
        let need = pickerPlantDemand(p);
        const paired = units[k];
        if (paired) {
          const take = Math.min(need, plantSupplyLeft.get(paired));
          if (take > 1e-9) {
            const made = linkLoop(paired, p, loop.plantItem, take);
            plantSupplyLeft.set(paired, plantSupplyLeft.get(paired) - made);
            need -= made;
          }
        }
        for (const u of units) {
          if (need <= 1e-9) break;
          if (u === paired) continue;
          const take = Math.min(need, plantSupplyLeft.get(u));
          if (take <= 1e-9) continue;
          const made = linkLoop(u, p, loop.plantItem, take);
          plantSupplyLeft.set(u, plantSupplyLeft.get(u) - made);
          need -= made;
        }
      });
    }
    const items = /* @__PURE__ */ new Set([...demands.map((d) => d.item), ...supplies.map((s) => s.item)]);
    for (const item of items) {
      const ds = demands.filter((d) => d.item === item);
      const ss = supplies.filter((s) => s.item === item);
      matchSlots(ds, ss, item);
    }
  }
  const linksFrom = (inst) => flowLinks.filter((l) => l.producer === inst);
  const linksTo = (inst) => flowLinks.filter((l) => l.consumer === inst);
  const routedLinks = /* @__PURE__ */ new Set();
  const linkPorts = /* @__PURE__ */ new Map();
  const clusterBounds = (pad) => {
    let minX2 = Infinity;
    let minY2 = Infinity;
    let maxX2 = -Infinity;
    let maxY2 = -Infinity;
    for (const [k, lbl] of occ.entries()) {
      if (lbl === "reserve" || lbl === "pocket") continue;
      const [x, y] = k.split(",").map(Number);
      minX2 = Math.min(minX2, x);
      minY2 = Math.min(minY2, y);
      maxX2 = Math.max(maxX2, x);
      maxY2 = Math.max(maxY2, y);
    }
    if (!Number.isFinite(minX2)) return { minX: -pad, maxX: pad, minY: -pad, maxY: pad };
    return { minX: minX2 - pad, maxX: maxX2 + pad, minY: minY2 - pad, maxY: maxY2 + pad };
  };
  const portAxisCoord2 = (p) => p.dir === "top" || p.dir === "bottom" ? p.x : p.y;
  const centerAxisCoord2 = (inst, vertical) => vertical ? inst.x + (inst.w - 1) / 2 : inst.y + (inst.h - 1) / 2;
  const designatePort2 = (link, side) => {
    const self = side === "out" ? link.producer : link.consumer;
    const ports = side === "out" ? outPortsOf(self) : inPortsOf(self);
    if (ports.length < 2) return null;
    const dir = ports[0].dir;
    if (!ports.every((p) => p.dir === dir)) return null;
    const vertical = dir === "top" || dir === "bottom";
    const siblings = flowLinks.filter(
      (l) => side === "out" ? l.producer === self && l.item === link.item && placed.has(l.consumer) : l.consumer === self && l.item === link.item && placed.has(l.producer)
    );
    if (siblings.length < 2 || !siblings.includes(link)) return null;
    const sortedPorts = [...ports].sort((a, b) => portAxisCoord2(a) - portAxisCoord2(b) || (portKey(a) < portKey(b) ? -1 : 1));
    const portIndex = new Map(sortedPorts.map((p, i) => [portKey(p), i]));
    const items = siblings.map((l) => {
      const committed = linkPorts.get(l);
      const fixedPort = committed ? side === "out" ? committed.fromPort : committed.toPort : null;
      return {
        link: l,
        ord: flowLinks.indexOf(l),
        target: centerAxisCoord2(side === "out" ? l.consumer : l.producer, vertical),
        fixed: fixedPort ? portIndex.get(portKey(fixedPort)) ?? null : null
      };
    });
    items.sort((a, b) => a.target - b.target || a.ord - b.ord);
    const portCoords = sortedPorts.map(portAxisCoord2);
    const blocked = /* @__PURE__ */ new Set();
    for (const it of items) if (it.fixed !== null) blocked.add(it.fixed);
    sortedPorts.forEach((p, i) => {
      if (!portAvailable(self, side, p, link.flow)) blocked.add(i);
    });
    const run = (useBounds) => {
      const lo = items.map((it) => {
        let v = 0;
        if (useBounds && it.fixed === null) {
          for (const a of items) if (a.fixed !== null && a.target < it.target) v = Math.max(v, a.fixed + 1);
        }
        return v;
      });
      const hi = items.map((it) => {
        let v = portCoords.length - 1;
        if (useBounds && it.fixed === null) {
          for (const a of items) if (a.fixed !== null && a.target > it.target) v = Math.min(v, a.fixed - 1);
        }
        return v;
      });
      return monotoneMatch(
        items.map((it) => it.target),
        portCoords,
        items.map((it) => it.fixed),
        lo,
        hi,
        blocked
      );
    };
    const assign = run(true) ?? run(false);
    if (!assign) return null;
    const myIdx = items.findIndex((it) => it.link === link);
    const pi = assign[myIdx];
    return pi >= 0 ? sortedPorts[pi] : null;
  };
  const routeMachineLink = (target, link, extra) => {
    const outs = outPortsOf(link.producer).filter((p) => portAvailable(link.producer, "out", p, link.flow));
    const ins = inPortsOf(link.consumer).filter((p) => portAvailable(link.consumer, "in", p, link.flow));
    const bounds = clusterBounds(8);
    const desFrom = designatePort2(link, "out");
    const desTo = designatePort2(link, "in");
    const pairs = [];
    for (const fp of outs) {
      for (const tp of ins) {
        const fx = fp.x + DIR_DELTA[fp.dir].dx;
        const fy = fp.y + DIR_DELTA[fp.dir].dy;
        const tx = tp.x + DIR_DELTA[tp.dir].dx;
        const ty = tp.y + DIR_DELTA[tp.dir].dy;
        const penalty = (desFrom && portKey(fp) !== portKey(desFrom) ? ORDER_PENALTY : 0) + (desTo && portKey(tp) !== portKey(desTo) ? ORDER_PENALTY : 0);
        pairs.push({ fp, tp, manhattan: Math.abs(fx - tx) + Math.abs(fy - ty), penalty });
      }
    }
    pairs.sort((a, b) => a.manhattan + a.penalty - (b.manhattan + b.penalty));
    const best = selectBestRoute(
      pairs.map(({ fp, tp, manhattan, penalty }) => ({ value: { fp, tp }, lowerBound: manhattan + penalty, penalty })),
      (c) => routePorts2(target, c.value.fp, c.value.tp, { bounds, interiorRect: extra?.interiorRect ?? null, interiorPenalty: extra?.interiorPenalty ?? 0 }),
      { maxTries: PORT_PAIR_TRIES }
    );
    return best ? { plan: best.route, fromPort: best.candidate.value.fp, toPort: best.candidate.value.tp } : null;
  };
  const commitMachineLink = (link, routed) => {
    routedLinks.add(link);
    linkPorts.set(link, { fromPort: routed.fromPort, toPort: routed.toPort });
    const cells = applyPlan(occ, routed.plan, link.item, true);
    addPortFlow(link.producer, "out", routed.fromPort, link.flow);
    addPortFlow(link.consumer, "in", routed.toPort, link.flow);
    const rec = {
      item: link.item,
      flow: link.flow,
      kind: "stage",
      beltCells: cells,
      horizontalRun: cells > 2
    };
    connections.push(rec);
    connectionCells.set(rec, routed.plan.cells.map((c) => ({ x: c.x, y: c.y })));
  };
  const placedEndpoints = [];
  const hasDirectAdjacency = (w, h, portsIn, portsOut, x, y, rotation) => {
    const ins = globalPorts2(w, h, portsIn, x, y, rotation);
    const outs = globalPorts2(w, h, portsOut, x, y, rotation);
    const faces = (mine, theirs) => {
      for (const p of mine) {
        const nx = p.x + DIR_DELTA[p.dir].dx;
        const ny = p.y + DIR_DELTA[p.dir].dy;
        for (const q of theirs) {
          if (q.x === nx && q.y === ny && q.dir === OPPOSITE[p.dir]) return true;
        }
      }
      return false;
    };
    for (const e of placedEndpoints) {
      if (faces(outs, e.ins)) return true;
      if (faces(ins, e.outs)) return true;
    }
    return false;
  };
  const placeMachine = (inst, x, y, rotation) => {
    const machine = getMachine(inst.recipe.machineId);
    const dims = rotatedDims(machine.w, machine.h, rotation);
    inst.x = x;
    inst.y = y;
    inst.w = dims.w;
    inst.h = dims.h;
    inst.rotation = rotation;
    facilities.push({ facility: machine, x, y, rotation });
    occ.occupy(x, y, dims.w, dims.h, `machine:${machine.id}`);
    placedEndpoints.push({ x, y, w: dims.w, h: dims.h, ins: inPortsOf(inst), outs: outPortsOf(inst) });
    placed.add(inst);
  };
  const machineBBox = () => {
    if (placed.size === 0) return null;
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const m of placed) {
      x0 = Math.min(x0, m.x);
      y0 = Math.min(y0, m.y);
      x1 = Math.max(x1, m.x + m.w - 1);
      y1 = Math.max(y1, m.y + m.h - 1);
    }
    return { x0, y0, x1, y1 };
  };
  {
    let x = 0;
    const r0 = options.stage0Rotation ?? 0;
    for (const inst of instances.filter((i) => i.stage === 0)) {
      const pin0 = (options.pinMachines ?? []).find((p) => p.machineId === inst.recipe.machineId && p.index === inst.index);
      if (pin0) {
        const m0 = getMachine(inst.recipe.machineId);
        const d0 = rotatedDims(m0.w, m0.h, pin0.rotation);
        if (occ.isFree(pin0.x, pin0.y, d0.w, d0.h) && !hasDirectAdjacency(m0.w, m0.h, m0.inputs, m0.outputs, pin0.x, pin0.y, pin0.rotation)) {
          placeMachine(inst, pin0.x, pin0.y, pin0.rotation);
          if (pin0.y === 0) x = Math.max(x, pin0.x + d0.w);
          continue;
        }
        if (options.pinStrict) continue;
      }
      placeMachine(inst, x, 0, r0);
      x += inst.w;
    }
  }
  const s0Box = machineBBox();
  let plannedCoreX = null;
  const trunkReserve = options.trunkReserve ?? 0;
  if (trunkReserve > 0 && s0Box) {
    plannedCoreX = Math.round((s0Box.x0 + s0Box.x1 + 1 - AGREEMENT_CORE.w) / 2) + (options.coreOffsetX ?? 0);
    const cols = [];
    for (let i = 1; i <= trunkReserve; i++) {
      cols.push(plannedCoreX - i, plannedCoreX + AGREEMENT_CORE.w - 1 + i);
    }
    for (const cx of cols) {
      for (let y = s0Box.y0 - 48; y <= s0Box.y1; y++) {
        if (occ.isFreeCell(cx, y)) occ.occupyCell(cx, y, "reserve");
      }
    }
  }
  let pocketCell = null;
  if (options.pocketPos) {
    const anchor = instances.find((i) => i.stage === 0);
    if (anchor) {
      const px = anchor.x + options.pocketPos.dx;
      const py = anchor.y + options.pocketPos.dy;
      let okPocket = true;
      for (let dy = 0; dy < ELECTRIC_PYLON.h; dy++) {
        for (let dx = 0; dx < ELECTRIC_PYLON.w; dx++) {
          const lbl = occ.label(px + dx, py + dy);
          if (lbl !== void 0 && lbl !== "reserve") okPocket = false;
        }
      }
      if (okPocket) {
        pocketCell = { x: px, y: py };
        for (let dy = 0; dy < ELECTRIC_PYLON.h; dy++) {
          for (let dx = 0; dx < ELECTRIC_PYLON.w; dx++) occ.occupyCell(px + dx, py + dy, "pocket");
        }
      }
    }
  }
  let reserveFreed = false;
  const freeReserve = () => {
    if (reserveFreed) return;
    reserveFreed = true;
    occ.releaseLabel("reserve");
  };
  let pocketFreed = false;
  const freePocket = () => {
    if (!pocketCell || pocketFreed) return;
    pocketFreed = true;
    occ.releaseLabel("pocket");
  };
  let pocket = null;
  if (options.pocketOffset) {
    const anchor = instances.find((i) => i.stage === 0);
    if (anchor) {
      pocket = { x: anchor.x + options.pocketOffset.dx, y: anchor.y + options.pocketOffset.dy };
    }
  }
  const overlapsPocket = (x, y, w, h) => pocket !== null && x < pocket.x + ELECTRIC_PYLON.w && pocket.x < x + w && y < pocket.y + ELECTRIC_PYLON.h && pocket.y < y + h;
  const evaluateCandidate = (inst, x, y, rotation, costCeiling = Infinity) => {
    const machine = getMachine(inst.recipe.machineId);
    const dims = rotatedDims(machine.w, machine.h, rotation);
    if (!occ.isFree(x, y, dims.w, dims.h)) return null;
    if (hasDirectAdjacency(machine.w, machine.h, machine.inputs, machine.outputs, x, y, rotation)) return null;
    if (!options.allowRawDown && inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) {
      const inSides = globalPorts2(machine.w, machine.h, machine.inputs, x, y, rotation).map((p) => p.dir);
      if (inSides.length > 0 && inSides.every((d) => d === "bottom")) return null;
    }
    const faceSealed = (mx, my, mw, mh, mrot, mdef, blockers) => {
      const dirs = new Set(globalPorts2(mdef.w, mdef.h, mdef.inputs, mx, my, mrot).map((p) => p.dir));
      const depths = (options.faceSealDepth ?? 2) === 1 ? [1] : [1, 2];
      for (const d of dirs) {
        for (const depth of depths) {
          const cells = [];
          if (d === "top") for (let cx = mx; cx < mx + mw; cx++) cells.push({ x: cx, y: my - depth });
          else if (d === "bottom") for (let cx = mx; cx < mx + mw; cx++) cells.push({ x: cx, y: my + mh - 1 + depth });
          else if (d === "left") for (let cy = my; cy < my + mh; cy++) cells.push({ x: mx - depth, y: cy });
          else for (let cy = my; cy < my + mh; cy++) cells.push({ x: mx + mw - 1 + depth, y: cy });
          const allCovered = cells.every((c) => blockers.some((b) => c.x >= b.x && c.x < b.x + b.w && c.y >= b.y && c.y < b.y + b.h));
          if (allCovered) return true;
        }
      }
      return false;
    };
    {
      const candRect = { x, y, w: dims.w, h: dims.h };
      const placedRects = [...placed].map((o) => ({ x: o.x, y: o.y, w: o.w, h: o.h }));
      if (faceSealed(x, y, dims.w, dims.h, rotation, machine, placedRects)) return null;
      for (const other of placed) {
        const linked = linksFrom(inst).some((l) => l.consumer === other) || linksFrom(other).some((l) => l.consumer === inst);
        if (linked) continue;
        const om = getMachine(other.recipe.machineId);
        if (faceSealed(other.x, other.y, other.w, other.h, other.rotation, om, [...placedRects, candRect])) return null;
      }
    }
    const frontBlocked = (ports) => ports.every((p) => {
      const fx = p.x + DIR_DELTA[p.dir].dx;
      const fy = p.y + DIR_DELTA[p.dir].dy;
      const lbl = occ.label(fx, fy);
      return lbl !== void 0 && !lbl.startsWith("belt") && !lbl.startsWith("bridge");
    });
    if (frontBlocked(globalPorts2(machine.w, machine.h, machine.inputs, x, y, rotation))) return null;
    if (frontBlocked(globalPorts2(machine.w, machine.h, machine.outputs, x, y, rotation))) return null;
    const myConsumers = [...new Set(linksFrom(inst).map((l) => l.consumer).filter((c) => placed.has(c)))];
    if (!options.allowBelow) {
      for (const c of myConsumers) {
        if (y >= c.y + c.h) return null;
      }
    }
    if (options.serviceGap ?? true) {
      for (const c of myConsumers) {
        const xOverlap = x < c.x + c.w && c.x < x + dims.w;
        if (xOverlap && y + dims.h > c.y - 2) return null;
      }
    }
    const frontReserveMode = options.frontReserveMode ?? "all";
    for (const other of instances) {
      if (other === inst || !placed.has(other)) continue;
      const om = getMachine(other.recipe.machineId);
      const portGroups = [
        globalPorts2(om.w, om.h, om.inputs, other.x, other.y, other.rotation),
        globalPorts2(om.w, om.h, om.outputs, other.x, other.y, other.rotation)
      ];
      for (const ports of portGroups) {
        const byDir = /* @__PURE__ */ new Map();
        for (const p of ports) {
          const arr = byDir.get(p.dir) ?? [];
          arr.push(p);
          byDir.set(p.dir, arr);
        }
        for (const facePorts of byDir.values()) {
          const cells = facePorts.map((p) => ({ fx: p.x + DIR_DELTA[p.dir].dx, fy: p.y + DIR_DELTA[p.dir].dy }));
          const inCand = (c) => c.fx >= x && c.fx < x + dims.w && c.fy >= y && c.fy < y + dims.h;
          if (frontReserveMode === "all") {
            if (cells.some(inCand)) return null;
          } else {
            const inPlaced = (c) => [...placed].some((o) => o !== inst && c.fx >= o.x && c.fx < o.x + o.w && c.fy >= o.y && c.fy < o.y + o.h);
            if (cells.every((c) => inCand(c) || inPlaced(c))) return null;
          }
        }
      }
    }
    const saved = { x: inst.x, y: inst.y, w: inst.w, h: inst.h, rotation: inst.rotation };
    inst.x = x;
    inst.y = y;
    inst.w = dims.w;
    inst.h = dims.h;
    inst.rotation = rotation;
    const trial = occ.clone();
    trial.occupy(x, y, dims.w, dims.h, `machine:${machine.id}`);
    const myLinks = linksFrom(inst).filter((l) => placed.has(l.consumer));
    const sorted = [...myLinks].sort((a, b) => {
      const da = Math.abs(a.consumer.x + a.consumer.w / 2 - (x + dims.w / 2)) + Math.abs(a.consumer.y - y);
      const db = Math.abs(b.consumer.x + b.consumer.w / 2 - (x + dims.w / 2)) + Math.abs(b.consumer.y - y);
      return da - db;
    });
    const routed = [];
    let cost = 0;
    let ok = true;
    const usedOut = /* @__PURE__ */ new Map();
    const usedIn = /* @__PURE__ */ new Map();
    for (const link of sorted) {
      const outs = outPortsOf(inst).filter((p) => portAvailable(inst, "out", p, link.flow) && (usedOut.get(portKey(p)) ?? 0) + link.flow <= BELT_RATE + 1e-9);
      const ins = inPortsOf(link.consumer).filter((p) => {
        const used = usedIn.get(link.consumer)?.get(portKey(p)) ?? 0;
        return portAvailable(link.consumer, "in", p, link.flow) && used + link.flow <= BELT_RATE + 1e-9;
      });
      const desFrom = designatePort2(link, "out");
      const desTo = designatePort2(link, "in");
      const pairs = [];
      for (const fp of outs) {
        for (const tp of ins) {
          const fx = fp.x + DIR_DELTA[fp.dir].dx;
          const fy = fp.y + DIR_DELTA[fp.dir].dy;
          const tx = tp.x + DIR_DELTA[tp.dir].dx;
          const ty = tp.y + DIR_DELTA[tp.dir].dy;
          const penalty = (desFrom && portKey(fp) !== portKey(desFrom) ? ORDER_PENALTY : 0) + (desTo && portKey(tp) !== portKey(desTo) ? ORDER_PENALTY : 0);
          pairs.push({ fp, tp, fx, fy, tx, ty, dist: Math.abs(fx - tx) + Math.abs(fy - ty) + penalty });
        }
      }
      pairs.sort((a, b) => a.dist - b.dist);
      let found = null;
      for (const { fp, tp, fx, fy, tx, ty } of pairs.slice(0, PORT_PAIR_TRIES)) {
        const bounds = {
          minX: Math.min(fx, tx) - 8,
          maxX: Math.max(fx, tx) + 8,
          minY: Math.min(fy, ty) - 8,
          maxY: Math.max(fy, ty) + 8
        };
        const planPath = routePorts2(trial, fp, tp, { bounds, maxCost: 90 });
        if (planPath) {
          found = { plan: planPath, fromPort: fp, toPort: tp };
          break;
        }
      }
      if (!found) {
        ok = false;
        break;
      }
      applyPlan(trial, found.plan, link.item, false);
      usedOut.set(portKey(found.fromPort), (usedOut.get(portKey(found.fromPort)) ?? 0) + link.flow);
      if (!usedIn.has(link.consumer)) usedIn.set(link.consumer, /* @__PURE__ */ new Map());
      const cm = usedIn.get(link.consumer);
      cm.set(portKey(found.toPort), (cm.get(portKey(found.toPort)) ?? 0) + link.flow);
      routed.push({ link, r: found });
      cost += found.plan.cost * 2 + found.plan.cells.length * 6 + Math.max(0, found.plan.cells.length - 2) * 10;
      if (cost > costCeiling) {
        ok = false;
        break;
      }
    }
    if (ok && (options.corridorGuard ?? !(options.serviceGap ?? true))) {
      let bx0 = Infinity;
      let by0 = Infinity;
      let bx1 = -Infinity;
      let by1 = -Infinity;
      for (const [k, lbl] of trial.entries()) {
        if (lbl === "reserve" || lbl === "pocket") continue;
        const [cx, cy] = k.split(",").map(Number);
        if (cx < bx0) bx0 = cx;
        if (cy < by0) by0 = cy;
        if (cx > bx1) bx1 = cx;
        if (cy > by1) by1 = cy;
      }
      if (Number.isFinite(bx0)) {
        bx0 -= 2;
        by0 -= 2;
        bx1 += 2;
        by1 += 2;
        const passable = (cx, cy) => {
          const lbl = trial.label(cx, cy);
          if (lbl === void 0 || lbl === "reserve" || lbl === "pocket") return true;
          return lbl.startsWith("belt-v") || lbl.startsWith("belt-h");
        };
        const visited = /* @__PURE__ */ new Set();
        const queue = [];
        const seedCell = (cx, cy) => {
          const k = key3(cx, cy);
          if (visited.has(k) || !passable(cx, cy)) return;
          visited.add(k);
          queue.push({ x: cx, y: cy });
        };
        for (let cx = bx0; cx <= bx1; cx++) {
          seedCell(cx, by0);
          seedCell(cx, by1);
        }
        for (let cy = by0; cy <= by1; cy++) {
          seedCell(bx0, cy);
          seedCell(bx1, cy);
        }
        while (queue.length > 0) {
          const cur = queue.pop();
          for (const d of ["top", "right", "bottom", "left"]) {
            const nx = cur.x + DIR_DELTA[d].dx;
            const ny = cur.y + DIR_DELTA[d].dy;
            if (nx < bx0 || nx > bx1 || ny < by0 || ny > by1) continue;
            seedCell(nx, ny);
          }
        }
        const demandOf = (m) => {
          let total = 0;
          for (const ing of m.recipe.ingredients) {
            total += ing.count / m.recipe.producedCount * recipeRate2(m.recipe) * m.utilization;
          }
          return total;
        };
        for (const m of [...placed, inst]) {
          let routedIn = 0;
          for (const p of inPortsOf(m)) routedIn += portFlow.get(portFlowKey(m, "in", p)) ?? 0;
          const trialIn = usedIn.get(m);
          if (trialIn) for (const v of trialIn.values()) routedIn += v;
          const remaining = demandOf(m) - routedIn;
          if (remaining <= 1e-9) continue;
          const slots = Math.ceil(remaining / BELT_RATE - 1e-9);
          let reachable = 0;
          for (const p of inPortsOf(m)) {
            const fx = p.x + DIR_DELTA[p.dir].dx;
            const fy = p.y + DIR_DELTA[p.dir].dy;
            const lbl = trial.label(fx, fy);
            const dropAxis = p.dir === "top" || p.dir === "bottom" ? "belt-v" : "belt-h";
            if (lbl !== void 0 && lbl.startsWith(dropAxis)) continue;
            if (!passable(fx, fy)) continue;
            if (visited.has(key3(fx, fy))) reachable++;
          }
          if (reachable < slots) {
            ok = false;
            break;
          }
        }
      }
    }
    inst.x = saved.x;
    inst.y = saved.y;
    inst.w = saved.w;
    inst.h = saved.h;
    inst.rotation = saved.rotation;
    if (!ok) return null;
    if (overlapsPocket(x, y, dims.w, dims.h)) cost += 60;
    const bb = machineBBox();
    if (bb) {
      const nx0 = Math.min(bb.x0, x);
      const ny0 = Math.min(bb.y0, y);
      const nx1 = Math.max(bb.x1, x + dims.w - 1);
      const ny1 = Math.max(bb.y1, y + dims.h - 1);
      const bandWeight = options.bandShareWeight ?? 0;
      if (bandWeight > 0) {
        const newRows = Math.max(0, ny1 - ny0 + 1 - (bb.y1 - bb.y0 + 1));
        const newCols = Math.max(0, nx1 - nx0 + 1 - (bb.x1 - bb.x0 + 1));
        const coreRows = AGREEMENT_CORE.h + 1;
        cost += (newRows * (nx1 - nx0 + 1) + newCols * (dims.h + coreRows)) * bandWeight;
      } else {
        const growth = (nx1 - nx0 + 1) * (ny1 - ny0 + 1) - (bb.x1 - bb.x0 + 1) * (bb.y1 - bb.y0 + 1);
        cost += growth * (options.growthWeight ?? 0.3);
        const heightGrowth = Math.max(0, ny1 - ny0 + 1 - (bb.y1 - bb.y0 + 1)) * (nx1 - nx0 + 1);
        cost += heightGrowth * (options.heightWeight ?? 0);
      }
      const newColsAll = Math.max(0, nx1 - nx0 + 1 - (bb.x1 - bb.x0 + 1));
      const maxW = options.maxClusterWidth;
      if (maxW !== void 0 && nx1 - nx0 + 1 > maxW) {
        cost += (nx1 - nx0 + 1 - maxW) * 60;
      }
      const coreDeadW = options.coreRowDeadWeight ?? 0;
      if (coreDeadW > 0 && newColsAll > 0) {
        cost += newColsAll * (AGREEMENT_CORE.h + (options.coreGap ?? 1)) * coreDeadW;
      }
      const depthWeight = options.supplyDepthWeight ?? 0;
      if (depthWeight > 0 && inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) {
        const inPorts = globalPorts2(machine.w, machine.h, machine.inputs, x, y, rotation);
        if (inPorts.length > 0) {
          const minFrontY = Math.min(...inPorts.map((p) => p.y + DIR_DELTA[p.dir].dy));
          cost += Math.max(0, minFrontY - bb.y0) * depthWeight;
        }
      }
    }
    const coopBonus = options.coopStage1Band ?? 0;
    if (coopBonus > 0 && inst.stage === 1 && !inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) {
      let overlap = 0;
      for (const m of placed) {
        if (m.stage !== 0) continue;
        overlap += Math.max(0, Math.min(y + dims.h, m.y + m.h) - Math.max(y, m.y));
      }
      cost -= overlap * coopBonus;
    }
    return { cost, routed };
  };
  const generateCandidates = (inst) => {
    const machine = getMachine(inst.recipe.machineId);
    const map = /* @__PURE__ */ new Map();
    const add = (x, y, rotation, cls = 0) => {
      const k = `${x},${y},${rotation}`;
      const prev = map.get(k);
      if (!prev || cls < prev.cls) map.set(k, { x, y, rotation, cls });
    };
    const consumers = [...new Set(linksFrom(inst).map((l) => l.consumer).filter((c) => placed.has(c)))];
    const portCellOffset = (rp, dims) => {
      if (rp.side === "top") return { dx: rp.position, dy: 0 };
      if (rp.side === "bottom") return { dx: rp.position, dy: dims.h - 1 };
      if (rp.side === "left") return { dx: 0, dy: rp.position };
      return { dx: dims.w - 1, dy: rp.position };
    };
    for (const consumer of consumers) {
      for (const tp of inPortsOf(consumer)) {
        const ex = tp.x + DIR_DELTA[tp.dir].dx;
        const ey = tp.y + DIR_DELTA[tp.dir].dy;
        const flowDir = OPPOSITE[tp.dir];
        for (const r of ROTATIONS) {
          const dims = rotatedDims(machine.w, machine.h, r);
          for (const lp of machine.outputs) {
            const rp = rotatePort(lp, machine.w, machine.h, r);
            const off = portCellOffset(rp, dims);
            const front = { dx: off.dx + DIR_DELTA[rp.side].dx, dy: off.dy + DIR_DELTA[rp.side].dy };
            const place = (fx, fy) => add(fx - front.dx, fy - front.dy, r);
            if (rp.side === flowDir) {
              place(ex, ey);
              place(ex - DIR_DELTA[flowDir].dx, ey - DIR_DELTA[flowDir].dy);
              place(ex - 2 * DIR_DELTA[flowDir].dx, ey - 2 * DIR_DELTA[flowDir].dy);
            }
            if (rp.side === TURN_LEFT[flowDir] || rp.side === TURN_RIGHT[flowDir]) {
              place(ex, ey);
            }
            for (const t of [TURN_LEFT[flowDir], TURN_RIGHT[flowDir]]) {
              if (t === OPPOSITE[rp.side]) continue;
              place(ex - DIR_DELTA[t].dx, ey - DIR_DELTA[t].dy);
            }
          }
        }
      }
      for (const r of ROTATIONS) {
        const dims = rotatedDims(machine.w, machine.h, r);
        for (let dx = -dims.w + 1; dx < consumer.w; dx++) {
          add(consumer.x + dx, consumer.y - 1 - dims.h, r, 1);
          add(consumer.x + dx, consumer.y - 2 - 2 * dims.h, r, 1);
        }
        for (let dy = -dims.h + 1; dy < consumer.h; dy++) {
          for (const gap of [0, 1, 2]) {
            add(consumer.x - gap - dims.w, consumer.y + dy, r, 2);
            add(consumer.x + consumer.w + gap, consumer.y + dy, r, 2);
          }
        }
      }
    }
    for (const m of placed) {
      if (consumers.includes(m)) continue;
      for (const r of ROTATIONS) {
        const dims = rotatedDims(machine.w, machine.h, r);
        for (const gap of [0, 1, 2]) {
          add(m.x - gap - dims.w, m.y, r, 3);
          add(m.x + m.w + gap, m.y, r, 3);
          add(m.x - gap - dims.w, m.y + m.h - dims.h, r, 3);
          add(m.x + m.w + gap, m.y + m.h - dims.h, r, 3);
        }
      }
    }
    return [...map.values()];
  };
  const fallbackPlace = (inst) => {
    const machine = getMachine(inst.recipe.machineId);
    const bb = machineBBox() ?? { x0: 0, y0: 0, x1: 0, y1: 0 };
    for (let ring = 0; ring < 12; ring++) {
      for (const r of ROTATIONS) {
        const dims = rotatedDims(machine.w, machine.h, r);
        for (let y = bb.y0 - ring - dims.h; y <= bb.y1 + ring; y++) {
          for (let x = bb.x0 - ring; x <= bb.x1 + ring; x++) {
            if (!occ.isFree(x, y, dims.w, dims.h)) continue;
            if (overlapsPocket(x, y, dims.w, dims.h)) continue;
            if (hasDirectAdjacency(machine.w, machine.h, machine.inputs, machine.outputs, x, y, r)) continue;
            placeMachine(inst, x, y, r);
            return true;
          }
        }
      }
    }
    return false;
  };
  const pickEvaluated = (list) => {
    if (list.length === 0) return null;
    const sorted = [...list].sort((a, b) => a.cost - b.cost);
    const k = Math.min(options.pickTopK ?? 1, sorted.length);
    if (k <= 1 || !options.rng) return sorted[0];
    const idx = Math.min(k - 1, Math.floor(Math.pow(options.rng(), 2) * k));
    return sorted[idx];
  };
  const orderMode = options.orderMode ?? 0;
  const order = [...instances].filter((i) => i.stage > 0);
  if (orderMode === 1) {
    order.sort((a, b) => a.stage - b.stage || linksTo(b).length - linksTo(a).length);
  } else if (orderMode === 2 && options.rng) {
    const keys = /* @__PURE__ */ new Map();
    for (const i of order) keys.set(i, options.rng());
    order.sort((a, b) => a.stage - b.stage || keys.get(a) - keys.get(b));
  } else if (orderMode === 3) {
    const areaOf = (i) => {
      const m = getMachine(i.recipe.machineId);
      return m.w * m.h;
    };
    order.sort((a, b) => a.stage - b.stage || areaOf(b) - areaOf(a) || linksTo(a).length - linksTo(b).length);
  } else if (orderMode === 4) {
    const remaining = [...order];
    const readyPlaced = new Set(instances.filter((i) => i.stage === 0));
    const kahn = [];
    while (remaining.length > 0) {
      const ready = remaining.filter((m) => linksFrom(m).every((l) => readyPlaced.has(l.consumer)));
      if (ready.length === 0) {
        remaining.sort((a, b) => a.stage - b.stage || linksTo(a).length - linksTo(b).length);
        kahn.push(...remaining);
        break;
      }
      ready.sort((a, b) => b.stage - a.stage || linksTo(b).length - linksTo(a).length);
      const pick = ready[0];
      kahn.push(pick);
      readyPlaced.add(pick);
      remaining.splice(remaining.indexOf(pick), 1);
    }
    order.length = 0;
    order.push(...kahn);
  } else {
    order.sort((a, b) => a.stage - b.stage || linksTo(a).length - linksTo(b).length);
  }
  if (options.rawLast) {
    const isPureRaw = (i) => i.recipe.ingredients.every((ing) => isRawItem(ing.itemId));
    order.sort((a, b) => Number(isPureRaw(a)) - Number(isPureRaw(b)));
  }
  for (const inst of order) {
    const pin = (options.pinMachines ?? []).find((p) => p.machineId === inst.recipe.machineId && p.index === inst.index);
    if (pin) {
      const pinMachine = getMachine(inst.recipe.machineId);
      const pinDims = rotatedDims(pinMachine.w, pinMachine.h, pin.rotation);
      if (occ.isFree(pin.x, pin.y, pinDims.w, pinDims.h) && !hasDirectAdjacency(pinMachine.w, pinMachine.h, pinMachine.inputs, pinMachine.outputs, pin.x, pin.y, pin.rotation)) {
        placeMachine(inst, pin.x, pin.y, pin.rotation);
        const pinLinks = linksFrom(inst).filter((l) => placed.has(l.consumer));
        const pinSorted = [...pinLinks].sort((a, b) => {
          const da = Math.abs(a.consumer.x + a.consumer.w / 2 - (inst.x + inst.w / 2)) + Math.abs(a.consumer.y - inst.y);
          const db = Math.abs(b.consumer.x + b.consumer.w / 2 - (inst.x + inst.w / 2)) + Math.abs(b.consumer.y - inst.y);
          return da - db;
        });
        for (const link of pinSorted) {
          const routed = routeMachineLink(occ, link);
          if (!routed) {
            violations.push(`\u6BB5\u9593\u63A5\u7D9A\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${link.item} (${link.producer.recipe.machineId} -> ${link.consumer.recipe.machineId})`);
            continue;
          }
          commitMachineLink(link, routed);
        }
        continue;
      }
      if (options.pinStrict) continue;
    }
    const rawCandidates = generateCandidates(inst);
    const candidates = rawCandidates.filter((c) => {
      const m = getMachine(inst.recipe.machineId);
      const dims = rotatedDims(m.w, m.h, c.rotation);
      return occ.isFree(c.x, c.y, dims.w, dims.h);
    });
    const bb = machineBBox();
    const heuristic = (c) => {
      const machine = getMachine(inst.recipe.machineId);
      const dims = rotatedDims(machine.w, machine.h, c.rotation);
      const outs = globalPorts2(machine.w, machine.h, machine.outputs, c.x, c.y, c.rotation);
      let d = 0;
      for (const link of linksFrom(inst).filter((l) => placed.has(l.consumer))) {
        let bestLink = Infinity;
        for (const fp of outs) {
          const fx = fp.x + DIR_DELTA[fp.dir].dx;
          const fy = fp.y + DIR_DELTA[fp.dir].dy;
          for (const tp of inPortsOf(link.consumer)) {
            const tx = tp.x + DIR_DELTA[tp.dir].dx;
            const ty = tp.y + DIR_DELTA[tp.dir].dy;
            bestLink = Math.min(bestLink, Math.abs(fx - tx) + Math.abs(fy - ty));
          }
        }
        d += bestLink;
      }
      if (bb) {
        const nx1 = Math.max(bb.x1, c.x + dims.w - 1);
        const nx0 = Math.min(bb.x0, c.x);
        const ny1 = Math.max(bb.y1, c.y + dims.h - 1);
        const ny0 = Math.min(bb.y0, c.y);
        const bandWeight = options.bandShareWeight ?? 0;
        if (bandWeight > 0) {
          const newRows = Math.max(0, ny1 - ny0 + 1 - (bb.y1 - bb.y0 + 1));
          const newCols = Math.max(0, nx1 - nx0 + 1 - (bb.x1 - bb.x0 + 1));
          const coreRows = AGREEMENT_CORE.h + 1;
          d += (newRows * (nx1 - nx0 + 1) + newCols * (dims.h + coreRows)) * bandWeight * 0.25;
        } else {
          const growth = (nx1 - nx0 + 1) * (ny1 - ny0 + 1) - (bb.x1 - bb.x0 + 1) * (bb.y1 - bb.y0 + 1);
          d += growth * 0.25;
        }
        const newW = nx1 - nx0 + 1;
        const maxW = options.maxClusterWidth;
        if (maxW !== void 0 && newW > maxW) d += (newW - maxW) * 60 * 0.25;
        const coreDeadW = options.coreRowDeadWeight ?? 0;
        if (coreDeadW > 0) {
          const newColsAll = Math.max(0, newW - (bb.x1 - bb.x0 + 1));
          d += newColsAll * (AGREEMENT_CORE.h + (options.coreGap ?? 1)) * coreDeadW * 0.25;
        }
      }
      const coopBonus = options.coopStage1Band ?? 0;
      if (coopBonus > 0 && inst.stage === 1 && !inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) {
        let overlap = 0;
        for (const m of placed) {
          if (m.stage !== 0) continue;
          overlap += Math.max(0, Math.min(c.y + dims.h, m.y + m.h) - Math.max(c.y, m.y));
        }
        d -= overlap * coopBonus;
      }
      return d;
    };
    const shortlistSize = options.shortlistSize ?? 128;
    const byHeuristic = [...candidates].sort((a, b) => heuristic(a) - heuristic(b));
    const quotas = /* @__PURE__ */ new Map([
      [0, Math.ceil(shortlistSize * 0.45)],
      [2, Math.ceil(shortlistSize * 0.25)],
      [3, Math.ceil(shortlistSize * 0.2)],
      [1, Math.ceil(shortlistSize * 0.1)]
    ]);
    const picked = /* @__PURE__ */ new Set();
    for (const [cls, quota] of quotas) {
      let taken = 0;
      for (const c of byHeuristic) {
        if (taken >= quota || picked.size >= shortlistSize) break;
        if (c.cls !== cls || picked.has(c)) continue;
        picked.add(c);
        taken++;
      }
    }
    for (const c of byHeuristic) {
      if (picked.size >= shortlistSize) break;
      picked.add(c);
    }
    const shortlist = [...picked];
    let ceiling = Infinity;
    const evaluated = [];
    for (const c of shortlist) {
      const ev = evaluateCandidate(inst, c.x, c.y, c.rotation, ceiling);
      if (ev) {
        evaluated.push({ cost: ev.cost, x: c.x, y: c.y, rotation: c.rotation });
        if (ev.cost < ceiling) ceiling = ev.cost;
      }
    }
    let best = pickEvaluated(evaluated);
    if (!best) {
      const bb2 = machineBBox();
      if (bb2) {
        const machine = getMachine(inst.recipe.machineId);
        const scan = [];
        for (const r of ROTATIONS) {
          const dims = rotatedDims(machine.w, machine.h, r);
          for (let y = bb2.y0 - dims.h - 1; y <= bb2.y1 + 1; y++) {
            for (let x = bb2.x0 - dims.w - 1; x <= bb2.x1 + 1; x++) {
              if (occ.isFree(x, y, dims.w, dims.h)) scan.push({ x, y, rotation: r });
            }
          }
        }
        scan.sort((a, b) => heuristic(a) - heuristic(b));
        const evaluated2 = [];
        for (const c of scan.slice(0, 120)) {
          const ev = evaluateCandidate(inst, c.x, c.y, c.rotation, ceiling);
          if (ev) {
            evaluated2.push({ cost: ev.cost, x: c.x, y: c.y, rotation: c.rotation });
            if (ev.cost < ceiling) ceiling = ev.cost;
          }
        }
        best = pickEvaluated(evaluated2);
      }
    }
    if (best) {
      placeMachine(inst, best.x, best.y, best.rotation);
      const myLinks = linksFrom(inst).filter((l) => placed.has(l.consumer));
      const sorted = [...myLinks].sort((a, b) => {
        const da = Math.abs(a.consumer.x + a.consumer.w / 2 - (inst.x + inst.w / 2)) + Math.abs(a.consumer.y - inst.y);
        const db = Math.abs(b.consumer.x + b.consumer.w / 2 - (inst.x + inst.w / 2)) + Math.abs(b.consumer.y - inst.y);
        return da - db;
      });
      for (const link of sorted) {
        const routed = routeMachineLink(occ, link);
        if (!routed) {
          violations.push(`\u6BB5\u9593\u63A5\u7D9A\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${link.item} (${link.producer.recipe.machineId} -> ${link.consumer.recipe.machineId})`);
          continue;
        }
        commitMachineLink(link, routed);
      }
    } else if (!fallbackPlace(inst)) {
      violations.push(`\u6A5F\u68B0\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${inst.recipe.machineId}`);
    } else {
      for (const link of linksFrom(inst).filter((l) => placed.has(l.consumer))) {
        const routed = routeMachineLink(occ, link);
        if (!routed) {
          violations.push(`\u6BB5\u9593\u63A5\u7D9A\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${link.item} (${link.producer.recipe.machineId} -> ${link.consumer.recipe.machineId})`);
          continue;
        }
        commitMachineLink(link, routed);
      }
    }
  }
  for (const inst of instances) {
    if (placed.has(inst)) continue;
    if (!fallbackPlace(inst)) {
      violations.push(`\u6A5F\u68B0\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${inst.recipe.machineId}`);
      continue;
    }
    for (const link of linksFrom(inst).filter((l) => placed.has(l.consumer))) {
      const routed = routeMachineLink(occ, link);
      if (routed) commitMachineLink(link, routed);
    }
    for (const link of linksTo(inst).filter((l) => placed.has(l.producer))) {
      const routed = routeMachineLink(occ, link);
      if (routed) commitMachineLink(link, routed);
    }
  }
  {
    const supplyOf = (inst) => recipeRate2(inst.recipe) * inst.utilization;
    const outflowOf = (inst) => {
      let s = 0;
      for (const l of flowLinks) if (l.producer === inst) s += l.flow;
      return s;
    };
    const frontGap = (a, b) => {
      let bestGap = Infinity;
      for (const fp of outPortsOf(a)) {
        const fx = fp.x + DIR_DELTA[fp.dir].dx;
        const fy = fp.y + DIR_DELTA[fp.dir].dy;
        for (const tp of inPortsOf(b)) {
          const tx = tp.x + DIR_DELTA[tp.dir].dx;
          const ty = tp.y + DIR_DELTA[tp.dir].dy;
          bestGap = Math.min(bestGap, Math.abs(fx - tx) + Math.abs(fy - ty));
        }
      }
      return bestGap;
    };
    const probeCost = (producer, link) => {
      const tmp = { producer, consumer: link.consumer, item: link.item, flow: link.flow };
      const r = routeMachineLink(occ, tmp);
      return r ? r.plan.cost : Infinity;
    };
    let probes = 0;
    let improved = true;
    let guard = 0;
    while (improved && guard++ < 24) {
      improved = false;
      for (const link of flowLinks) {
        if (routedLinks.has(link)) continue;
        if (!placed.has(link.producer) || !placed.has(link.consumer)) continue;
        const cur = link.producer;
        const cands = instances.filter(
          (c) => c !== cur && c.recipe === cur.recipe && c.recipe.producedItemId === link.item && placed.has(c) && frontGap(c, link.consumer) < frontGap(cur, link.consumer) && outflowOf(c) + link.flow <= supplyOf(c) + 1e-9
        );
        if (cands.length === 0) continue;
        const curCost = probeCost(cur, link);
        if (!Number.isFinite(curCost)) continue;
        for (const cand of cands) {
          if (probes++ > 400) break;
          const c = probeCost(cand, link);
          if (c < curCost - 1e-9) {
            link.producer = cand;
            improved = true;
            break;
          }
        }
      }
    }
  }
  {
    const frontDist2 = (l) => {
      let bestDist = Infinity;
      for (const fp of outPortsOf(l.producer)) {
        const fx = fp.x + DIR_DELTA[fp.dir].dx;
        const fy = fp.y + DIR_DELTA[fp.dir].dy;
        for (const tp of inPortsOf(l.consumer)) {
          const tx = tp.x + DIR_DELTA[tp.dir].dx;
          const ty = tp.y + DIR_DELTA[tp.dir].dy;
          bestDist = Math.min(bestDist, Math.abs(fx - tx) + Math.abs(fy - ty));
        }
      }
      return bestDist;
    };
    const sweep = flowLinks.filter((l) => !routedLinks.has(l) && placed.has(l.producer) && placed.has(l.consumer)).sort((a, b) => frontDist2(a) - frontDist2(b) || flowLinks.indexOf(a) - flowLinks.indexOf(b));
    for (const link of sweep) {
      const routed = routeMachineLink(occ, link);
      if (routed) {
        commitMachineLink(link, routed);
      } else {
        violations.push(`\u6BB5\u9593\u63A5\u7D9A\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${link.item} (${link.producer.recipe.machineId} -> ${link.consumer.recipe.machineId})`);
      }
    }
  }
  const mbb = machineBBox() ?? { x0: 0, y0: 0, x1: 0, y1: 0 };
  const coreGap = options.coreGap ?? 1;
  let coreX = mbb.x0;
  let coreY = mbb.y0 - coreGap - AGREEMENT_CORE.h;
  const coreInRect = (cx, cy, fx, fy) => fx >= cx && fx < cx + AGREEMENT_CORE.w && fy >= cy && fy < cy + AGREEMENT_CORE.h;
  const coreBlocksSupply = (cx, cy) => {
    for (const inst of instances) {
      if (!inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) continue;
      const ins = inPortsOf(inst);
      if (ins.length === 0) continue;
      const allBlocked = ins.every((p) => coreInRect(cx, cy, p.x + DIR_DELTA[p.dir].dx, p.y + DIR_DELTA[p.dir].dy));
      if (allBlocked) return true;
    }
    return false;
  };
  const coreSupplyBlockedCells = (cx, cy) => {
    let n = 0;
    for (const inst of instances) {
      if (!inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) continue;
      for (const p of inPortsOf(inst)) {
        if (coreInRect(cx, cy, p.x + DIR_DELTA[p.dir].dx, p.y + DIR_DELTA[p.dir].dy)) n++;
      }
    }
    return n;
  };
  const coreBottomIns = (cx, cy) => globalPorts2(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.inputs, cx, cy, 180).filter((p) => p.dir === "bottom");
  const coreDeliveryBlockedCells = (cx, cy) => {
    let n = 0;
    for (const p of coreBottomIns(cx, cy)) {
      const fx = p.x + DIR_DELTA[p.dir].dx;
      const fy = p.y + DIR_DELTA[p.dir].dy;
      const lbl = occ.label(fx, fy);
      if (lbl !== void 0 && lbl.startsWith("machine:")) n++;
    }
    return n;
  };
  const coreBlocksDelivery = (cx, cy) => {
    const bottomIns = coreBottomIns(cx, cy);
    return bottomIns.length > 0 && coreDeliveryBlockedCells(cx, cy) >= bottomIns.length;
  };
  let coreFixed = false;
  if (plannedCoreX !== null && occ.isFree(plannedCoreX, coreY, AGREEMENT_CORE.w, AGREEMENT_CORE.h) && !coreBlocksSupply(plannedCoreX, coreY) && !coreBlocksDelivery(plannedCoreX, coreY)) {
    coreX = plannedCoreX;
    coreFixed = true;
  }
  if (!coreFixed) {
    const coreInsGlobal = (cx, cy) => globalPorts2(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.inputs, cx, cy, 180);
    const coreOutsGlobal = (cx, cy) => globalPorts2(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.outputs, cx, cy, 180);
    let bestScore = Infinity;
    for (let dy = 0; dy <= 4; dy++) {
      const cy = mbb.y0 - coreGap - AGREEMENT_CORE.h - dy;
      for (let cx = mbb.x0 - AGREEMENT_CORE.w; cx <= mbb.x1; cx++) {
        if (!occ.isFree(cx, cy, AGREEMENT_CORE.w, AGREEMENT_CORE.h)) continue;
        if (coreBlocksSupply(cx, cy) || coreBlocksDelivery(cx, cy)) continue;
        let score = dy * 4 + coreSupplyBlockedCells(cx, cy) * 10 + coreDeliveryBlockedCells(cx, cy) * 10;
        const outs = coreOutsGlobal(cx, cy);
        const bottomIns = coreInsGlobal(cx, cy).filter((p) => p.dir === "bottom");
        for (const inst of instances) {
          const ins = inPortsOf(inst);
          for (const ing of inst.recipe.ingredients) {
            if (!isRawItem(ing.itemId)) continue;
            const tp = ins[Math.floor(ins.length / 2)];
            let d = Infinity;
            for (const op of outs) {
              d = Math.min(d, Math.abs(op.x + DIR_DELTA[op.dir].dx - (tp.x + DIR_DELTA[tp.dir].dx)) + Math.abs(op.y + DIR_DELTA[op.dir].dy - (tp.y + DIR_DELTA[tp.dir].dy)));
            }
            score += d;
          }
        }
        for (const inst of instances.filter((i) => i.stage === 0)) {
          const outsM = outPortsOf(inst);
          const op = outsM[Math.floor(outsM.length / 2)];
          let d = Infinity;
          for (const tp of bottomIns) {
            d = Math.min(d, Math.abs(op.x + DIR_DELTA[op.dir].dx - (tp.x + DIR_DELTA[tp.dir].dx)) + Math.abs(op.y + DIR_DELTA[op.dir].dy - (tp.y + DIR_DELTA[tp.dir].dy)));
          }
          score += d;
        }
        if (score < bestScore) {
          bestScore = score;
          coreX = cx;
          coreY = cy;
        }
      }
      if (bestScore < Infinity) break;
    }
  }
  const coreOffsetX = options.coreOffsetX ?? 0;
  if (!coreFixed && coreOffsetX !== 0 && occ.isFree(coreX + coreOffsetX, coreY, AGREEMENT_CORE.w, AGREEMENT_CORE.h) && !coreBlocksSupply(coreX + coreOffsetX, coreY) && !coreBlocksDelivery(coreX + coreOffsetX, coreY)) {
    coreX += coreOffsetX;
  }
  if (pocketCell && pocketCell.x < coreX + AGREEMENT_CORE.w && coreX < pocketCell.x + ELECTRIC_PYLON.w && pocketCell.y < coreY + AGREEMENT_CORE.h && coreY < pocketCell.y + ELECTRIC_PYLON.h) {
    freePocket();
    pocketCell = null;
  }
  facilities.push({ facility: AGREEMENT_CORE, x: coreX, y: coreY, rotation: 180 });
  occ.occupy(coreX, coreY, AGREEMENT_CORE.w, AGREEMENT_CORE.h, "core");
  placedEndpoints.push({
    x: coreX,
    y: coreY,
    w: AGREEMENT_CORE.w,
    h: AGREEMENT_CORE.h,
    ins: globalPorts2(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.inputs, coreX, coreY, 180),
    outs: globalPorts2(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.outputs, coreX, coreY, 180)
  });
  const coreOutPorts = globalPorts2(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.outputs, coreX, coreY, 180);
  const coreInPorts = globalPorts2(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.inputs, coreX, coreY, 180);
  const corePortFlow = /* @__PURE__ */ new Map();
  const corePortAvailable = (p, flow) => (corePortFlow.get(portKey(p)) ?? 0) + flow <= BELT_RATE + 1e-9;
  const addCorePortFlow = (p, flow) => {
    corePortFlow.set(portKey(p), (corePortFlow.get(portKey(p)) ?? 0) + flow);
  };
  let stashPos = null;
  if (plan.surplus.length > 0) {
    const candidates = [
      { x: mbb.x1 + 2, y: mbb.y0 },
      { x: mbb.x0 - 2 - PROTOCOL_STASH.w, y: mbb.y0 },
      { x: mbb.x1 + 2, y: mbb.y1 - PROTOCOL_STASH.h + 1 },
      { x: mbb.x0 - 2 - PROTOCOL_STASH.w, y: mbb.y1 - PROTOCOL_STASH.h + 1 },
      { x: mbb.x0, y: mbb.y1 + 2 }
    ];
    for (const cand of candidates) {
      if (!occ.isFree(cand.x, cand.y, PROTOCOL_STASH.w, PROTOCOL_STASH.h)) continue;
      if (hasDirectAdjacency(PROTOCOL_STASH.w, PROTOCOL_STASH.h, PROTOCOL_STASH.inputs, PROTOCOL_STASH.outputs, cand.x, cand.y, 0)) continue;
      facilities.push({ facility: PROTOCOL_STASH, x: cand.x, y: cand.y, rotation: 0 });
      occ.occupy(cand.x, cand.y, PROTOCOL_STASH.w, PROTOCOL_STASH.h, "stash");
      placedEndpoints.push({
        x: cand.x,
        y: cand.y,
        w: PROTOCOL_STASH.w,
        h: PROTOCOL_STASH.h,
        ins: globalPorts2(PROTOCOL_STASH.w, PROTOCOL_STASH.h, PROTOCOL_STASH.inputs, cand.x, cand.y, 0),
        outs: globalPorts2(PROTOCOL_STASH.w, PROTOCOL_STASH.h, PROTOCOL_STASH.outputs, cand.x, cand.y, 0)
      });
      stashPos = cand;
      break;
    }
    if (!stashPos) violations.push("\u4F59\u308A\u306E\u642C\u5165\u5148\u3068\u3057\u3066\u5354\u7D04\u8CAF\u8535\u7BB1\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F");
  }
  const pylons = [];
  let powerPlaced = false;
  const placePower2 = () => {
    if (powerPlaced) return;
    powerPlaced = true;
    const powerTargets = instances.map((m) => ({ x: m.x, y: m.y, w: m.w, h: m.h, label: getMachine(m.recipe.machineId).name }));
    if (stashPos) powerTargets.push({ x: stashPos.x, y: stashPos.y, w: PROTOCOL_STASH.w, h: PROTOCOL_STASH.h, label: PROTOCOL_STASH.name });
    const covers = (px, py, pw, ph, r, t) => {
      const rx0 = px - r;
      const ry0 = py - r;
      const rx1 = px + pw - 1 + r;
      const ry1 = py + ph - 1 + r;
      return t.x <= rx1 && t.x + t.w - 1 >= rx0 && t.y <= ry1 && t.y + t.h - 1 >= ry0;
    };
    if (pocketCell) {
      const pc = pocketCell;
      freePocket();
      pocketCell = null;
      const kind = ELECTRIC_PYLON;
      if (occ.isFree(pc.x, pc.y, kind.w, kind.h) && powerTargets.every((t) => covers(pc.x, pc.y, kind.w, kind.h, kind.inradius, t))) {
        facilities.push({ facility: kind, x: pc.x, y: pc.y, rotation: 0 });
        occ.occupy(pc.x, pc.y, kind.w, kind.h, `power:${kind.id}`);
        pylons.push({ facility: kind, x: pc.x, y: pc.y });
        return;
      }
    }
    {
      const uncovered = new Set(powerTargets);
      const allMinX = Math.min(mbb.x0, coreX);
      const allMaxX = Math.max(mbb.x1, coreX + AGREEMENT_CORE.w - 1);
      const allMinY = coreY;
      const allMaxY = Math.max(mbb.y1, stashPos ? stashPos.y + PROTOCOL_STASH.h - 1 : mbb.y1);
      const feedRowY = coreY + AGREEMENT_CORE.h;
      while (uncovered.size > 0) {
        const cands = [];
        for (const kind of [ELECTRIC_PYLON, RELAY_TOWER]) {
          for (let py = allMinY - kind.inradius - 2; py <= allMaxY + 2; py++) {
            for (let px = allMinX - kind.inradius - 2; px <= allMaxX + 2; px++) {
              if (!occ.isFree(px, py, kind.w, kind.h)) continue;
              const covered = [...uncovered].filter((t) => covers(px, py, kind.w, kind.h, kind.inradius, t));
              if (covered.length === 0) continue;
              const inside = px >= mbb.x0 && py >= mbb.y0 && px + kind.w - 1 <= mbb.x1 && py + kind.h - 1 <= mbb.y1 ? 0 : 1;
              const growth = (Math.max(allMaxX, px + kind.w - 1) - Math.min(allMinX, px) + 1) * (Math.max(allMaxY, py + kind.h - 1) - Math.min(allMinY, py) + 1) - (allMaxX - allMinX + 1) * (allMaxY - allMinY + 1);
              let lanePenalty = 0;
              for (let dy = 0; dy < kind.h; dy++) if (py + dy === feedRowY) lanePenalty += 2;
              for (let dx = 0; dx < kind.w; dx++) {
                if (px + dx === mbb.x0 - 1 || px + dx === mbb.x1 + 1) lanePenalty += 1;
              }
              const score = -covered.length * 1e3 + inside * 10 + growth * 0.5 + lanePenalty;
              cands.push({ facility: kind, x: px, y: py, covered, score });
            }
          }
          if (kind === ELECTRIC_PYLON && cands.length > 0) break;
        }
        cands.sort((a, b) => a.score - b.score);
        const bestCand = cands[0] ?? null;
        if (!bestCand) {
          for (const t of uncovered) violations.push(`\u9001\u96FB\u7BC4\u56F2\u306B\u53CE\u3081\u3089\u308C\u306A\u3044\u65BD\u8A2D\u304C\u3042\u308A\u307E\u3059: ${t.label}`);
          break;
        }
        facilities.push({ facility: bestCand.facility, x: bestCand.x, y: bestCand.y, rotation: 0 });
        occ.occupy(bestCand.x, bestCand.y, bestCand.facility.w, bestCand.facility.h, `power:${bestCand.facility.id}`);
        pylons.push({ facility: bestCand.facility, x: bestCand.x, y: bestCand.y });
        for (const t of bestCand.covered) uncovered.delete(t);
      }
    }
  };
  if (options.powerEarly) placePower2();
  const overallRect = {
    x0: Math.min(mbb.x0, coreX),
    y0: Math.min(mbb.y0, coreY),
    x1: Math.max(mbb.x1, coreX + AGREEMENT_CORE.w - 1),
    y1: Math.max(mbb.y1, coreY + AGREEMENT_CORE.h - 1)
  };
  const supplySlots = [];
  for (const inst of instances) {
    for (const ing of inst.recipe.ingredients) {
      if (!isRawItem(ing.itemId)) continue;
      const totalRate = ing.count / inst.recipe.producedCount * recipeRate2(inst.recipe) * inst.utilization;
      let remaining = totalRate;
      while (remaining > 1e-9) {
        const f = Math.min(BELT_RATE, remaining);
        supplySlots.push({ inst, item: ing.itemId, flow: f });
        remaining -= f;
      }
    }
  }
  const constructTrunkPath = (cp, column, tp) => {
    const sx = cp.x + DIR_DELTA[cp.dir].dx;
    const sy = cp.y + DIR_DELTA[cp.dir].dy;
    const fx = tp.x + DIR_DELTA[tp.dir].dx;
    const fy = tp.y + DIR_DELTA[tp.dir].dy;
    if (fy < sy) return null;
    if (cp.dir !== "left" && cp.dir !== "right") return null;
    if (cp.dir === "left" && column > sx) return null;
    if (cp.dir === "right" && column < sx) return null;
    const pos = [];
    const pushPos = (x, y) => {
      const last = pos[pos.length - 1];
      if (!last || last.x !== x || last.y !== y) pos.push({ x, y });
    };
    const stepX = column > sx ? 1 : -1;
    for (let x = sx; ; x += stepX) {
      pushPos(x, sy);
      if (x === column) break;
    }
    for (let y = sy; ; y += 1) {
      pushPos(column, y);
      if (y === fy) break;
    }
    const stepX2 = fx > column ? 1 : -1;
    for (let x = column; ; x += stepX2) {
      pushPos(x, fy);
      if (x === fx) break;
    }
    if (pos.length === 0) return null;
    const intoDir = OPPOSITE[tp.dir];
    const dirBetween = (a, b) => b.x > a.x ? "right" : b.x < a.x ? "left" : b.y > a.y ? "bottom" : "top";
    const cells = pos.map((p, i) => ({
      x: p.x,
      y: p.y,
      dir: i + 1 < pos.length ? dirBetween(p, pos[i + 1]) : intoDir
    }));
    const conversions = [];
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      const entry = i === 0 ? cp.dir : cells[i - 1].dir;
      if (cell.dir === OPPOSITE[entry]) return null;
      const label = occ.label(cell.x, cell.y);
      if (label === void 0 || label === "reserve") continue;
      const vertical = label.startsWith("belt-v");
      const horizontal = label.startsWith("belt-h");
      if (!vertical && !horizontal) return null;
      if (entry !== cell.dir) return null;
      const myVertical = cell.dir === "top" || cell.dir === "bottom";
      if (vertical === myVertical) return null;
      conversions.push({ x: cell.x, y: cell.y });
    }
    return { cells, startDir: cp.dir, conversions, cost: cells.length };
  };
  const tryTrunkRoute = (slot) => {
    const coreCenterX = coreX + (AGREEMENT_CORE.w - 1) / 2;
    const tps = inPortsOf(slot.inst).filter((p) => portAvailable(slot.inst, "in", p, slot.flow)).map((p) => {
      const fx = p.x + DIR_DELTA[p.dir].dx;
      const fy = p.y + DIR_DELTA[p.dir].dy;
      return { p, fx, fy };
    }).sort((a, b) => a.fy - b.fy || Math.abs(a.fx - coreCenterX) - Math.abs(b.fx - coreCenterX));
    const cands = [];
    for (const { p: tp, fx, fy } of tps) {
      for (const cp of coreOutPorts) {
        if (!corePortAvailable(cp, slot.flow)) continue;
        if (cp.dir !== "left" && cp.dir !== "right") continue;
        const sx = cp.x + DIR_DELTA[cp.dir].dx;
        const sy = cp.y + DIR_DELTA[cp.dir].dy;
        if (fy < sy) continue;
        const faceX = cp.dir === "left" ? coreX - 1 : coreX + AGREEMENT_CORE.w;
        const colSet = /* @__PURE__ */ new Set();
        for (let d = 0; d <= 4; d++) colSet.add(faceX + (cp.dir === "left" ? -d : d));
        colSet.add(fx);
        colSet.add(mbb.x0 - 1);
        colSet.add(mbb.x1 + 1);
        for (const column of colSet) {
          if (cp.dir === "left" && column > sx) continue;
          if (cp.dir === "right" && column < sx) continue;
          const len = Math.abs(column - sx) + (fy - sy) + Math.abs(fx - column);
          cands.push({ cp, tp, column, len, inner: Math.abs(column - faceX) });
        }
      }
    }
    const pref = options.trunkPref ?? 0;
    cands.sort((a, b) => a.len - b.len || (pref === 0 ? a.inner - b.inner : b.inner - a.inner));
    for (const cand of cands.slice(0, 32)) {
      const plan2 = constructTrunkPath(cand.cp, cand.column, cand.tp);
      if (plan2) return { plan: plan2, cp: cand.cp, tp: cand.tp };
    }
    return null;
  };
  {
    const totalDemands = supplySlots.length;
    if (totalDemands > coreOutPorts.length) {
      violations.push(
        `\u5354\u7D04\u6838\u5FC3\u306E\u4F9B\u7D66\u30DD\u30FC\u30C8\u5BB9\u91CF\u3092\u8D85\u3048\u3066\u3044\u307E\u3059: \u5FC5\u8981 ${totalDemands} \u672C > \u30DD\u30FC\u30C8 ${coreOutPorts.length} \u672C (\u3053\u306E\u898F\u6A21\u306F\u6838\u5FC3\u3092\u5206\u3051\u305F\u8907\u6570\u30E9\u30A4\u30F3\u3067\u69CB\u6210\u3057\u3066\u304F\u3060\u3055\u3044)`
      );
    }
    const slotEstimate = (slot) => {
      let best = Infinity;
      for (const tp of inPortsOf(slot.inst)) {
        const fx = tp.x + DIR_DELTA[tp.dir].dx;
        const fy = tp.y + DIR_DELTA[tp.dir].dy;
        for (const cp of coreOutPorts) {
          const sx = cp.x + DIR_DELTA[cp.dir].dx;
          const sy = cp.y + DIR_DELTA[cp.dir].dy;
          best = Math.min(best, Math.abs(fx - sx) + Math.abs(fy - sy));
        }
      }
      return best;
    };
    const sorted = (options.supplyOrder ?? "shortest") === "longest" ? [...supplySlots].sort((a, b) => slotEstimate(b) - slotEstimate(a) || a.inst.y - b.inst.y || a.inst.x - b.inst.x) : (options.supplyOrder ?? "shortest") === "shortest" ? [...supplySlots].sort((a, b) => slotEstimate(a) - slotEstimate(b) || a.inst.y - b.inst.y || a.inst.x - b.inst.x) : [...supplySlots].sort((a, b) => a.inst.y - b.inst.y || a.inst.x - b.inst.x);
    for (const slot of sorted) {
      let done = false;
      if ((options.supplyMode ?? "trunk") === "trunk") {
        const trunk = tryTrunkRoute(slot);
        if (trunk) {
          const cells = applyPlan(occ, trunk.plan, slot.item, true);
          addPortFlow(slot.inst, "in", trunk.tp, slot.flow);
          addCorePortFlow(trunk.cp, slot.flow);
          const rec = { item: slot.item, flow: slot.flow, kind: "supply", beltCells: cells, horizontalRun: true };
          connections.push(rec);
          connectionCells.set(rec, trunk.plan.cells.map((c) => ({ x: c.x, y: c.y })));
          done = true;
        }
      }
      if (done) continue;
      const targets = inPortsOf(slot.inst).filter((p) => portAvailable(slot.inst, "in", p, slot.flow)).map((p) => ({
        p,
        d: Math.min(...coreOutPorts.map((cp) => Math.abs(cp.x - p.x) + Math.abs(cp.y - p.y)))
      })).sort((a, b) => a.d - b.d);
      for (const { p: tp } of targets) {
        if (done) break;
        const sources = coreOutPorts.filter((cp) => corePortAvailable(cp, slot.flow)).sort((a, b) => Math.abs(a.x - tp.x) + Math.abs(a.y - tp.y) - (Math.abs(b.x - tp.x) + Math.abs(b.y - tp.y)));
        for (const cp of sources) {
          const planPath = routePorts2(occ, cp, tp, { bounds: clusterBounds(12), softRect: overallRect, outsidePenalty: 1, maxCost: 240 });
          if (!planPath) continue;
          const cells = applyPlan(occ, planPath, slot.item, true);
          addPortFlow(slot.inst, "in", tp, slot.flow);
          addCorePortFlow(cp, slot.flow);
          const rec = { item: slot.item, flow: slot.flow, kind: "supply", beltCells: cells, horizontalRun: true };
          connections.push(rec);
          connectionCells.set(rec, planPath.cells.map((c) => ({ x: c.x, y: c.y })));
          done = true;
          break;
        }
      }
      if (!done) violations.push(`\u9271\u77F3\u4F9B\u7D66\u30E9\u30A4\u30F3\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${slot.item} -> ${slot.inst.recipe.machineId}`);
    }
  }
  {
    const bottomIns = coreInPorts.filter((p) => p.dir === "bottom");
    const slots = [];
    for (const inst of instances.filter((i) => i.stage === 0 && i.recipe.producedItemId === plan.targetItem)) {
      let internalUse = 0;
      for (const l of flowLinks) {
        if (l.producer === inst && l.item === plan.targetItem && routedLinks.has(l)) internalUse += l.flow;
      }
      let remaining = recipeRate2(inst.recipe) * inst.utilization - internalUse;
      while (remaining > 1e-9) {
        const f = Math.min(BELT_RATE, remaining);
        slots.push({ inst, flow: f });
        remaining -= f;
      }
    }
    const interiorRect = { x0: mbb.x0, y0: mbb.y0, x1: mbb.x1, y1: mbb.y1 };
    const targetSets = [bottomIns, coreInPorts.filter((p) => p.dir === "top")];
    for (const slot of slots) {
      const outs = outPortsOf(slot.inst).filter((p) => portAvailable(slot.inst, "out", p, slot.flow));
      let done = false;
      for (const targets of targetSets) {
        if (done) break;
        const pairs = [];
        for (const fp of outs) {
          for (const tp of targets) {
            if (!corePortAvailable(tp, slot.flow)) continue;
            const fx = fp.x + DIR_DELTA[fp.dir].dx;
            const fy = fp.y + DIR_DELTA[fp.dir].dy;
            const tx = tp.x + DIR_DELTA[tp.dir].dx;
            const ty = tp.y + DIR_DELTA[tp.dir].dy;
            pairs.push({ fp, tp, dist: Math.abs(fx - tx) + Math.abs(fy - ty) });
          }
        }
        pairs.sort((a, b) => a.dist - b.dist);
        const best = selectBestRoute(
          pairs.slice(0, PORT_PAIR_TRIES).flatMap(
            ({ fp, tp, dist }) => [16, 4, 0].map((penalty) => ({ value: { fp, tp, penalty }, lowerBound: dist }))
          ),
          (c) => routePorts2(occ, c.value.fp, c.value.tp, {
            bounds: clusterBounds(12),
            interiorRect,
            interiorPenalty: c.value.penalty,
            softRect: overallRect,
            outsidePenalty: 1,
            maxCost: 240
          }),
          {
            maxEvals: 24,
            earlyExit: false,
            score: (planPath) => planPath.cells.length + (BRIDGE_COST + BRIDGE_SELECT_EXTRA) * planPath.conversions.length,
            tieBreak: (planPath) => {
              let interiorCells = 0;
              for (const c of planPath.cells) {
                if (c.x >= interiorRect.x0 && c.x <= interiorRect.x1 && c.y >= interiorRect.y0 && c.y <= interiorRect.y1) interiorCells++;
              }
              return interiorCells;
            }
          }
        );
        if (best) {
          const cells = applyPlan(occ, best.route, plan.targetItem, true);
          addPortFlow(slot.inst, "out", best.candidate.value.fp, slot.flow);
          addCorePortFlow(best.candidate.value.tp, slot.flow);
          const rec = { item: plan.targetItem, flow: slot.flow, kind: "delivery", beltCells: cells, horizontalRun: cells > 1 };
          connections.push(rec);
          connectionCells.set(rec, best.route.cells.map((c) => ({ x: c.x, y: c.y })));
          done = true;
        }
      }
      if (!done) violations.push(`\u642C\u5165\u63A5\u7D9A\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${plan.targetItem}`);
    }
  }
  if (stashPos && plan.surplus.length > 0) {
    const stashIns = globalPorts2(PROTOCOL_STASH.w, PROTOCOL_STASH.h, PROTOCOL_STASH.inputs, stashPos.x, stashPos.y, 0);
    const surplusRect = {
      x0: Math.min(overallRect.x0, stashPos.x),
      y0: Math.min(overallRect.y0, stashPos.y),
      x1: Math.max(overallRect.x1, stashPos.x + PROTOCOL_STASH.w - 1),
      y1: Math.max(overallRect.y1, stashPos.y + PROTOCOL_STASH.h - 1)
    };
    const stashFlow = /* @__PURE__ */ new Map();
    for (const rp of plan.recipes) {
      if (rp.surplusRate <= 1e-9) continue;
      let remaining = rp.surplusRate;
      const producers = instances.filter((m) => m.recipe === rp.recipe);
      const surplusLoop = getPlantLoop(rp.recipe.producedItemId);
      if (surplusLoop && rp.recipe === surplusLoop.plantRecipe) {
        const hasReturn = (m) => flowLinks.some((l) => l.producer === m && l.item === surplusLoop.plantItem && l.consumer.recipe === surplusLoop.seedRecipe) ? 1 : 0;
        producers.sort((a, b) => hasReturn(a) - hasReturn(b));
      }
      for (const producer of producers) {
        if (remaining <= 1e-9) break;
        for (const fp of outPortsOf(producer)) {
          if (remaining <= 1e-9) break;
          if (!portAvailable(producer, "out", fp, Math.min(BELT_RATE, remaining))) continue;
          const flow = Math.min(BELT_RATE, remaining, BELT_RATE - (portFlow.get(portFlowKey(producer, "out", fp)) ?? 0));
          if (flow <= 1e-9) continue;
          for (const tp of stashIns) {
            if ((stashFlow.get(portKey(tp)) ?? 0) + flow > BELT_RATE + 1e-9) continue;
            const planPath = routePorts2(occ, fp, tp, { bounds: clusterBounds(12), softRect: surplusRect, outsidePenalty: 1, maxCost: 240 });
            if (!planPath) continue;
            const cells = applyPlan(occ, planPath, rp.recipe.producedItemId, true);
            addPortFlow(producer, "out", fp, flow);
            stashFlow.set(portKey(tp), (stashFlow.get(portKey(tp)) ?? 0) + flow);
            const rec = { item: rp.recipe.producedItemId, flow, kind: "surplus", beltCells: cells, horizontalRun: true };
            connections.push(rec);
            connectionCells.set(rec, planPath.cells.map((c) => ({ x: c.x, y: c.y })));
            remaining -= flow;
            break;
          }
        }
      }
      if (remaining > 1e-6) violations.push(`\u4F59\u308A\u306E\u642C\u51FA\u30E9\u30A4\u30F3\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${rp.recipe.producedItemId}`);
    }
  }
  freeReserve();
  placePower2();
  {
    let bx0 = Infinity;
    let by0 = Infinity;
    let bx1 = -Infinity;
    let by1 = -Infinity;
    for (const pf of facilities) {
      const dims = rotatedDims(pf.facility.w, pf.facility.h, pf.rotation);
      bx0 = Math.min(bx0, pf.x);
      by0 = Math.min(by0, pf.y);
      bx1 = Math.max(bx1, pf.x + dims.w - 1);
      by1 = Math.max(by1, pf.y + dims.h - 1);
    }
    const connsOf = (pf) => {
      if (!("patterns" in pf.facility)) return [];
      const pattern = pf.facility.patterns[pf.conveyorPatternIndex ?? 0] ?? pf.facility.patterns[0];
      return pattern.map((c) => ({ from: rotateDirection(c.from, pf.rotation), to: rotateDirection(c.to, pf.rotation) }));
    };
    const labelItem = (x, y) => occ.label(x, y)?.split(":")[1] ?? "";
    const findDetour = (entryCell, entryTravelDir, exitCell, goalDirs) => {
      const open = [];
      const best = /* @__PURE__ */ new Map();
      const push = (s) => {
        const k = `${s.x},${s.y},${s.dir}`;
        if ((best.get(k) ?? Infinity) <= s.cost) return;
        best.set(k, s.cost);
        open.push(s);
      };
      for (const d of [TURN_LEFT[entryTravelDir], TURN_RIGHT[entryTravelDir]]) {
        const nx = entryCell.x + DIR_DELTA[d].dx;
        const ny = entryCell.y + DIR_DELTA[d].dy;
        if (nx < bx0 || nx > bx1 || ny < by0 || ny > by1) continue;
        if (!occ.isFreeCell(nx, ny)) continue;
        for (const e of [d, TURN_LEFT[d], TURN_RIGHT[d]]) {
          push({ x: nx, y: ny, dir: e, cost: 1 + TURN_COST + (e === d ? 0 : TURN_COST), parent: null });
        }
      }
      while (open.length > 0) {
        let bi = 0;
        for (let i = 1; i < open.length; i++) if (open[i].cost < open[bi].cost) bi = i;
        const cur = open.splice(bi, 1)[0];
        const gx = cur.x + DIR_DELTA[cur.dir].dx;
        const gy = cur.y + DIR_DELTA[cur.dir].dy;
        if (gx === exitCell.x && gy === exitCell.y && goalDirs.has(cur.dir)) {
          const cells = [];
          let node = cur;
          while (node) {
            cells.unshift({ x: node.x, y: node.y, dir: node.dir });
            node = node.parent;
          }
          const first = cells[0];
          const startDir = first.x - entryCell.x === 1 ? "right" : first.x - entryCell.x === -1 ? "left" : first.y - entryCell.y === 1 ? "bottom" : "top";
          return { cells, startDir, conversions: [], cost: cur.cost };
        }
        const nx = cur.x + DIR_DELTA[cur.dir].dx;
        const ny = cur.y + DIR_DELTA[cur.dir].dy;
        if (nx < bx0 || nx > bx1 || ny < by0 || ny > by1) continue;
        if (!occ.isFreeCell(nx, ny)) continue;
        for (const nd of [cur.dir, TURN_LEFT[cur.dir], TURN_RIGHT[cur.dir]]) {
          push({ x: nx, y: ny, dir: nd, cost: cur.cost + 1 + (nd === cur.dir ? 0 : TURN_COST), parent: cur });
        }
      }
      return null;
    };
    const tryDissolve = (bridgePf, c, other) => {
      const bx = bridgePf.x;
      const by = bridgePf.y;
      const entryCell = { x: bx + DIR_DELTA[c.from].dx, y: by + DIR_DELTA[c.from].dy };
      const exitCell = { x: bx + DIR_DELTA[c.to].dx, y: by + DIR_DELTA[c.to].dy };
      const entryPf = beltAt.get(key3(entryCell.x, entryCell.y));
      const exitPf = beltAt.get(key3(exitCell.x, exitCell.y));
      if (!entryPf || entryPf.facility !== BELT) return false;
      if (!exitPf || exitPf.facility !== BELT) return false;
      const entryConn = connsOf(entryPf)[0];
      const exitConn = connsOf(exitPf)[0];
      if (!entryConn || !exitConn) return false;
      if (entryCell.x + DIR_DELTA[entryConn.to].dx !== bx || entryCell.y + DIR_DELTA[entryConn.to].dy !== by) return false;
      if (exitCell.x + DIR_DELTA[exitConn.from].dx !== bx || exitCell.y + DIR_DELTA[exitConn.from].dy !== by) return false;
      const goalDirs = /* @__PURE__ */ new Set();
      for (const side of ["top", "bottom", "left", "right"]) {
        if (side === exitConn.from || side === exitConn.to) continue;
        goalDirs.add(OPPOSITE[side]);
      }
      const detour = findDetour(entryCell, entryConn.to, exitCell, goalDirs);
      if (!detour) return false;
      const reroutedItem = labelItem(entryCell.x, entryCell.y);
      const stayEntryCell = { x: bx + DIR_DELTA[other.from].dx, y: by + DIR_DELTA[other.from].dy };
      const stayEntryPf = beltAt.get(key3(stayEntryCell.x, stayEntryCell.y));
      let stayingItem = stayEntryPf && stayEntryPf.facility === BELT ? labelItem(stayEntryCell.x, stayEntryCell.y) : "";
      if (!stayingItem || stayingItem === reroutedItem) {
        for (const [rec, cells] of connectionCells) {
          if (rec.item !== reroutedItem && cells.some((cc) => cc.x === bx && cc.y === by)) {
            stayingItem = rec.item;
            break;
          }
        }
      }
      if (!stayingItem) stayingItem = labelItem(bx, by);
      const stayCfg = beltConfig2(other.from, other.to);
      bridgePf.facility = BELT;
      bridgePf.rotation = stayCfg.rotation;
      bridgePf.conveyorPatternIndex = stayCfg.patternIndex;
      occ.occupyCell(bx, by, beltLabel(other.from, other.to, stayingItem));
      const firstDir = detour.startDir;
      const entryCfg = beltConfig2(entryConn.from, firstDir);
      entryPf.rotation = entryCfg.rotation;
      entryPf.conveyorPatternIndex = entryCfg.patternIndex;
      occ.occupyCell(entryCell.x, entryCell.y, beltLabel(entryConn.from, firstDir, reroutedItem));
      const lastCell = detour.cells[detour.cells.length - 1];
      const exitFrom = OPPOSITE[lastCell.dir];
      const exitCfg = beltConfig2(exitFrom, exitConn.to);
      exitPf.rotation = exitCfg.rotation;
      exitPf.conveyorPatternIndex = exitCfg.patternIndex;
      occ.occupyCell(exitCell.x, exitCell.y, beltLabel(exitFrom, exitConn.to, reroutedItem));
      applyPlan(occ, detour, reroutedItem, true);
      for (const [rec, cells] of connectionCells) {
        if (rec.item !== reroutedItem) continue;
        const idx = cells.findIndex((cc) => cc.x === bx && cc.y === by);
        if (idx < 0) continue;
        cells.splice(idx, 1, ...detour.cells.map((cc) => ({ x: cc.x, y: cc.y })));
        rec.beltCells = cells.length;
        break;
      }
      return true;
    };
    let guard = 0;
    let progress = true;
    while (progress && guard++ < 500) {
      progress = false;
      for (const b of facilities.filter((f) => f.facility === BRIDGE)) {
        const conns = connsOf(b);
        if (conns.length !== 2) continue;
        if (tryDissolve(b, conns[0], conns[1]) || tryDissolve(b, conns[1], conns[0])) {
          progress = true;
          break;
        }
      }
    }
  }
  for (const [k, flow] of portFlow) {
    if (flow > BELT_RATE + 1e-9) violations.push(`\u30DD\u30FC\u30C8\u6D41\u91CF\u304C\u4E0A\u9650\u3092\u8D85\u3048\u3066\u3044\u307E\u3059: ${k} = ${flow}/s`);
  }
  for (const [k, flow] of corePortFlow) {
    if (flow > BELT_RATE + 1e-9) violations.push(`\u5354\u7D04\u6838\u5FC3\u306E\u30DD\u30FC\u30C8\u6D41\u91CF\u304C\u4E0A\u9650\u3092\u8D85\u3048\u3066\u3044\u307E\u3059: ${k} = ${flow}/s`);
  }
  for (const inst of instances) {
    for (const ing of inst.recipe.ingredients) {
      if (isRawItem(ing.itemId)) continue;
      const required = ing.count / inst.recipe.producedCount * recipeRate2(inst.recipe) * inst.utilization;
      const supplied = flowLinks.filter((l) => l.consumer === inst && l.item === ing.itemId && routedLinks.has(l)).reduce((sum, l) => sum + l.flow, 0);
      if (supplied < required - 1e-6) {
        violations.push(`\u6750\u6599\u304C\u4E0D\u8DB3\u3057\u3066\u3044\u307E\u3059: ${ing.itemId} -> ${inst.recipe.machineId} (\u5FC5\u8981 ${required}/s, \u4F9B\u7D66 ${supplied}/s)`);
      }
    }
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const pf of facilities) {
    const dims = rotatedDims(pf.facility.w, pf.facility.h, pf.rotation);
    minX = Math.min(minX, pf.x);
    minY = Math.min(minY, pf.y);
    maxX = Math.max(maxX, pf.x + dims.w - 1);
    maxY = Math.max(maxY, pf.y + dims.h - 1);
  }
  const shiftX = -minX;
  const shiftY = -minY;
  for (const pf of facilities) {
    pf.x += shiftX;
    pf.y += shiftY;
  }
  for (const inst of instances) {
    inst.x += shiftX;
    inst.y += shiftY;
  }
  for (const p of pylons) {
    p.x += shiftX;
    p.y += shiftY;
  }
  const stageConnections = connections.filter((c) => c.kind === "stage");
  const maxBeltRun = stageConnections.filter((c) => !c.horizontalRun).reduce((max, c) => Math.max(max, c.beltCells), 0);
  const horizontalRunCount = stageConnections.filter((c) => c.horizontalRun).length;
  return {
    plan,
    facilities,
    machines: instances,
    connections,
    core: { x: coreX + shiftX, y: coreY + shiftY },
    pylons,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
    maxBeltRun,
    horizontalRunCount,
    violations
  };
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function scoreLayout(result) {
  const errors = auditLayout(result).length;
  let prodOccupied = 0;
  let nonBelt = 0;
  let belts = 0;
  for (const pf of result.facilities) {
    const dims = rotatedDims(pf.facility.w, pf.facility.h, pf.rotation);
    if (pf.facility.id === BELT.id) belts++;
    else {
      nonBelt++;
      if (pf.facility.id !== BRIDGE.id && pf.facility.id !== ELECTRIC_PYLON.id && pf.facility.id !== RELAY_TOWER.id) {
        prodOccupied += dims.w * dims.h;
      }
    }
  }
  const area = result.width * result.height;
  const supplyDelivery = result.connections.filter((c) => c.kind === "supply" || c.kind === "delivery").reduce((sum, c) => sum + c.beltCells, 0);
  return [errors, area - prodOccupied, supplyDelivery, area, nonBelt, belts];
}
function scoreLess(a, b) {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i] < b[i];
  }
  return false;
}
function localSearchLayout(plan, start, baseOptions, search = {}) {
  const maxMs = search.maxMs ?? 1500;
  const maxNeighbors = search.maxNeighbors ?? 24;
  const maxCycles = search.maxCycles ?? 8;
  const startedAt = Date.now();
  const baseOpts = { ...baseOptions, rng: void 0, pickTopK: 1 };
  let current = start;
  let currentScore = scoreLayout(current);
  const pinsFrom = (machines) => machines.map((m) => ({ machineId: m.recipe.machineId, index: m.index, x: m.x, y: m.y, rotation: m.rotation }));
  const buildWithPins = (pins) => buildLayout(plan, { ...baseOpts, pinMachines: pins, pinStrict: true });
  const bboxOf = (machines) => {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const m of machines) {
      x0 = Math.min(x0, m.x);
      y0 = Math.min(y0, m.y);
      x1 = Math.max(x1, m.x + m.w - 1);
      y1 = Math.max(y1, m.y + m.h - 1);
    }
    return { area: (x1 - x0 + 1) * (y1 - y0 + 1), w: x1 - x0 + 1, h: y1 - y0 + 1 };
  };
  const generateNeighbors = (machines) => {
    const moves = /* @__PURE__ */ new Map();
    const rects = machines.map((m) => ({ x: m.x, y: m.y, w: m.w, h: m.h }));
    const overlapsOther = (self, x, y, w, h) => rects.some((r, i) => {
      if (machines[i] === self) return false;
      return x < r.x + r.w && r.x < x + w && y < r.y + r.h && r.y < y + h;
    });
    const add = (m, x, y, rotation) => {
      if (x === m.x && y === m.y && rotation === m.rotation) return;
      const d = rotatedDims(getMachine(m.recipe.machineId).w, getMachine(m.recipe.machineId).h, rotation);
      if (overlapsOther(m, x, y, d.w, d.h)) return;
      const k = `${m.recipe.machineId}#${m.index}:${x},${y},${rotation}`;
      if (!moves.has(k)) moves.set(k, { machineId: m.recipe.machineId, index: m.index, x, y, rotation });
    };
    const curBox = bboxOf(machines);
    for (const m of machines) {
      for (const r of ROTATIONS) add(m, m.x, m.y, r);
      for (const n of machines) {
        if (n === m) continue;
        for (const r of ROTATIONS) {
          const d = rotatedDims(getMachine(m.recipe.machineId).w, getMachine(m.recipe.machineId).h, r);
          for (const gap of [0, 1, 2]) {
            for (const y of [n.y, n.y + n.h - d.h, n.y - 1, n.y + 1]) {
              add(m, n.x - gap - d.w, y, r);
              add(m, n.x + n.w + gap, y, r);
            }
          }
          for (const gap of [0, 1]) {
            for (const x of [n.x, n.x + n.w - d.w, n.x - 1, n.x + 1]) {
              add(m, x, n.y - gap - d.h, r);
              add(m, x, n.y + n.h + gap, r);
            }
          }
        }
      }
    }
    const linkDeltaOf = (m, nx, ny, nw, nh) => {
      const oldCx = m.x + m.w / 2;
      const oldCy = m.y + m.h / 2;
      const newCx = nx + nw / 2;
      const newCy = ny + nh / 2;
      let delta = 0;
      for (const o of machines) {
        if (o === m) continue;
        const linked = o.recipe.ingredients.some((ing) => ing.itemId === m.recipe.producedItemId) || m.recipe.ingredients.some((ing) => ing.itemId === o.recipe.producedItemId);
        if (!linked) continue;
        const ocx = o.x + o.w / 2;
        const ocy = o.y + o.h / 2;
        delta += Math.abs(newCx - ocx) + Math.abs(newCy - ocy) - (Math.abs(oldCx - ocx) + Math.abs(oldCy - ocy));
      }
      if (m.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) {
        const ccx = current.core.x + AGREEMENT_CORE.w / 2;
        const ccy = current.core.y + AGREEMENT_CORE.h / 2;
        delta += Math.abs(newCx - ccx) + Math.abs(newCy - ccy) - (Math.abs(oldCx - ccx) + Math.abs(oldCy - ccy));
      }
      return delta;
    };
    const repairSet = new Set((search.repairMachines ?? []).map((r) => `${r.machineId}#${r.index}`));
    const scored = [...moves.values()].map((mv) => {
      const moved = machines.map((m) => {
        if (m.recipe.machineId === mv.machineId && m.index === mv.index) {
          const d2 = rotatedDims(getMachine(m.recipe.machineId).w, getMachine(m.recipe.machineId).h, mv.rotation);
          return { x: mv.x, y: mv.y, w: d2.w, h: d2.h };
        }
        return { x: m.x, y: m.y, w: m.w, h: m.h };
      });
      const b = bboxOf(moved);
      const self = machines.find((m) => m.recipe.machineId === mv.machineId && m.index === mv.index);
      const d = rotatedDims(getMachine(mv.machineId).w, getMachine(mv.machineId).h, mv.rotation);
      const ld = linkDeltaOf(self, mv.x, mv.y, d.w, d.h);
      const repairBonus = repairSet.has(`${mv.machineId}#${mv.index}`) ? -1e6 : 0;
      return { mv, key: repairBonus + (b.area - curBox.area) * 1e4 + (b.h - curBox.h) * 100 + (b.w - curBox.w), ld };
    });
    scored.sort((a, b) => a.key - b.key || a.ld - b.ld);
    return scored.slice(0, maxNeighbors).map((s) => s.mv);
  };
  const bestSingleMove = () => {
    const neighbors = generateNeighbors(current.machines);
    let best = null;
    let bestScore = currentScore;
    for (const mv of neighbors) {
      if (Date.now() - startedAt > maxMs) break;
      const pins = pinsFrom(current.machines).map(
        (p) => p.machineId === mv.machineId && p.index === mv.index ? { ...p, x: mv.x, y: mv.y, rotation: mv.rotation } : p
      );
      const cand = buildWithPins(pins);
      const s = scoreLayout(cand);
      if (scoreLess(s, bestScore)) {
        best = cand;
        bestScore = s;
      }
    }
    return best ? { result: best, score: bestScore } : null;
  };
  const bestPairSwap = () => {
    const ms = current.machines;
    const pairs = [];
    for (let i = 0; i < ms.length; i++) {
      for (let j = i + 1; j < ms.length; j++) {
        const a = ms[i];
        const b = ms[j];
        if (a.x === b.x && a.y === b.y) continue;
        pairs.push([a, b]);
      }
    }
    pairs.sort((p, q) => Math.abs(q[0].stage - q[1].stage) - Math.abs(p[0].stage - p[1].stage));
    let best = null;
    let bestScore = currentScore;
    for (const [a, b] of pairs) {
      if (Date.now() - startedAt > maxMs) break;
      const pins = pinsFrom(current.machines).map((p) => {
        if (p.machineId === a.recipe.machineId && p.index === a.index) return { ...p, x: b.x, y: b.y };
        if (p.machineId === b.recipe.machineId && p.index === b.index) return { ...p, x: a.x, y: a.y };
        return p;
      });
      const cand = buildWithPins(pins);
      const s = scoreLayout(cand);
      if (scoreLess(s, bestScore)) {
        best = cand;
        bestScore = s;
      }
    }
    return best ? { result: best, score: bestScore } : null;
  };
  for (let cycle = 0; cycle < maxCycles; cycle++) {
    if (Date.now() - startedAt > maxMs) break;
    let improvedInCycle = false;
    for (; ; ) {
      if (Date.now() - startedAt > maxMs) break;
      const improved = bestSingleMove();
      if (!improved) break;
      current = improved.result;
      currentScore = improved.score;
      improvedInCycle = true;
    }
    if (search.pairSwaps ?? true) {
      if (Date.now() - startedAt > maxMs) break;
      const swapped = bestPairSwap();
      if (swapped) {
        current = swapped.result;
        currentScore = swapped.score;
        improvedInCycle = true;
      }
    }
    if (!improvedInCycle) break;
  }
  return current;
}
function buildLayoutOptimized(plan, search = {}) {
  if (isGoalScale(plan)) return buildGoalLayoutWithFallback(plan);
  const attempts = search.attempts ?? 32;
  const maxMs = search.maxMs ?? 2500;
  const seed = search.seed ?? 1;
  const startedAt = Date.now();
  let best = buildLayout(plan);
  let bestScore = scoreLayout(best);
  let bestOptions = {};
  let bestNg = null;
  let bestNgScore = [Infinity, Infinity, Infinity, Infinity, Infinity, Infinity];
  let bestNgOptions = {};
  const families = [
    // 実行順はストリーム0の実測値の優先度で並べる (2026-12-06 実測)。
    // 1試行 200〜900ms・予算 2500ms では先頭の 8〜10 試行しか回らないため、
    // 実測で良い族を先頭に置くことが探索の到達点を決める。
    // 先頭は serviceGap を切ったトランク+rawLast 族: 単独で面積345・
    // 供給+搬入78・監査0件を出す (検証ターゲット)。
    { opts: { pickTopK: 2, growthWeight: 0.5, heightWeight: 0.35, orderMode: 0, coreOffsetX: 0, pocketOffset: null, powerEarly: false, supplyMode: "trunk", trunkPref: 0, supplyOrder: "longest", supplyDepthWeight: 2, rawLast: true, shortlistSize: 56, serviceGap: false }, streams: 2, priority: 0 },
    { opts: { pickTopK: 3, growthWeight: 0.3, heightWeight: 0, orderMode: 0, coreOffsetX: 0, pocketOffset: null, powerEarly: false, supplyMode: "dijkstra", supplyOrder: "position", shortlistSize: 64 }, streams: 2, priority: 1 },
    // 帯共有コスト + 協調配置の族 (2026-12-06)。帯共有コストで段の帯を
    // 重ね、協調ボーナスで原料を消費しない段1機械 (組立機) を包装機の
    // 帯の両側へ寄せる。rawLast と組み合わせると組立機が先に置かれて
    // 協調ボーナスが発火する (置き順が粉砕機先だと粉砕機が側面を
    // 先取りしてボーナスが死ぬ)。rawLast 族は供給スロットが落ちて
    // 厳密監査 NG になる試行が半数近くあるため、監査ゲートで弾かれる。
    // 供給順を "longest" にすると NG 率が下がる (6シードで 3/6 -> 1/6)
    // ため、rawLast 族は longest を使う。
    { opts: { pickTopK: 3, bandShareWeight: 1, coopStage1Band: 30, supplyDepthWeight: 2, rawLast: true, supplyMode: "trunk", supplyOrder: "longest", shortlistSize: 64 }, streams: 1, priority: 2 },
    { opts: { pickTopK: 2, growthWeight: 0.8, heightWeight: 0.7, orderMode: 0, coreOffsetX: 0, pocketOffset: null, powerEarly: false, supplyMode: "dijkstra", supplyOrder: "position", shortlistSize: 64 }, streams: 1, priority: 3 },
    { opts: { pickTopK: 4, growthWeight: 0.8, heightWeight: 0.7, orderMode: 3, coreOffsetX: -2, pocketOffset: null, powerEarly: true, supplyMode: "trunk", trunkPref: 1, shortlistSize: 64 }, streams: 1, priority: 4 },
    // 帯共有 + 深い生産者先置き + 核心密着の族 (2026-12-06)。orderMode 4
    // (Kahn法) で製錬炉を粉砕機より先に置き、上段の帯を先取りさせる。
    // coreGap 0 で核心をクラスタに密着させ、クラスタ高さを下げる。
    // 単独ビルドの実測では面積 440〜480 と悪化するため (核心が逃げて
    // 供給トランクが核心を迂回する)、後方に置いて局所探索の種にする。
    { opts: { pickTopK: 3, bandShareWeight: 1, coopStage1Band: 30, supplyDepthWeight: 2, rawLast: true, orderMode: 4, coreGap: 0, supplyMode: "trunk", supplyOrder: "longest", shortlistSize: 64, serviceGap: false }, streams: 1, priority: 5 },
    { opts: { pickTopK: 3, bandShareWeight: 1, coopStage1Band: 30, supplyDepthWeight: 2, supplyMode: "trunk", supplyOrder: "shortest", shortlistSize: 64, maxClusterWidth: 16 }, streams: 1, priority: 6 },
    { opts: { pickTopK: 3, bandShareWeight: 1, coopStage1Band: 30, supplyDepthWeight: 2, rawLast: true, supplyMode: "trunk", supplyOrder: "longest", shortlistSize: 64, maxClusterWidth: 14, coreRowDeadWeight: 1 }, streams: 1, priority: 7 },
    // 幅制御の族 (2026-12-06)。帯共有で高さ9行まで下がっても幅18〜19列に
    // 膨らむため、幅上限16列 + 核心の行のデッドコスト重み2で幅を抑える。
    { opts: { pickTopK: 3, bandShareWeight: 1, coopStage1Band: 30, supplyDepthWeight: 2, rawLast: true, supplyMode: "trunk", supplyOrder: "longest", shortlistSize: 64, maxClusterWidth: 16, coreRowDeadWeight: 2 }, streams: 1, priority: 8 },
    { opts: { pickTopK: 3, bandShareWeight: 1, coopStage1Band: 30, supplyDepthWeight: 2, rawLast: true, orderMode: 4, coreGap: 0, supplyMode: "trunk", supplyOrder: "longest", shortlistSize: 64 }, streams: 1, priority: 9 },
    { opts: { pickTopK: 3, bandShareWeight: 1, coopStage1Band: 30, supplyDepthWeight: 2, rawLast: true, orderMode: 4, coreGap: 0, supplyMode: "trunk", supplyOrder: "longest", shortlistSize: 64, maxClusterWidth: 16, coreRowDeadWeight: 1 }, streams: 1, priority: 10 },
    { opts: { pickTopK: 2, growthWeight: 0.3, heightWeight: 0, orderMode: 0, coreOffsetX: 0, pocketOffset: null, powerEarly: false, supplyMode: "trunk", trunkPref: 0, supplyOrder: "longest", supplyDepthWeight: 2, trunkReserve: 1, shortlistSize: 56 }, streams: 1, priority: 11 },
    { opts: { pickTopK: 2, growthWeight: 0.3, heightWeight: 0, orderMode: 0, coreOffsetX: 2, pocketOffset: null, powerEarly: false, supplyMode: "dijkstra", shortlistSize: 64 }, streams: 1, priority: 12 }
  ];
  const familyAttempts = [];
  families.forEach((fam, famIdx) => {
    for (let s = 0; s < fam.streams; s++) {
      familyAttempts.push({
        options: { ...fam.opts, rng: mulberry32((seed ^ famIdx * 7919 + s * 104729) >>> 0) },
        priority: fam.priority
      });
    }
  });
  familyAttempts.sort((a, b) => a.priority - b.priority);
  for (let attempt = 1; attempt < attempts; attempt++) {
    if (Date.now() - startedAt > maxMs) break;
    const fromFamily = familyAttempts[attempt - 1];
    let options;
    if (fromFamily) {
      options = fromFamily.options;
    } else {
      const rng = mulberry32(seed + attempt * 2654435769 >>> 0);
      options = {
        rng,
        pickTopK: [1, 2, 3, 4, 6][Math.floor(rng() * 5)],
        growthWeight: [0.3, 0.8, 1.5, 3, 6][Math.floor(rng() * 5)],
        heightWeight: [0, 0.7, 2][Math.floor(rng() * 3)],
        orderMode: Math.floor(rng() * 5),
        coreGap: rng() < 0.3 ? 0 : 1,
        coreOffsetX: Math.floor(rng() * 7) - 3,
        pocketOffset: rng() < 0.5 ? null : { dx: Math.floor(rng() * 6) - 1, dy: -2 - Math.floor(rng() * 2) },
        powerEarly: rng() < 0.5,
        supplyMode: rng() < 0.85 ? "trunk" : "dijkstra",
        trunkPref: rng() < 0.5 ? 0 : 1,
        supplyOrder: rng() < 0.35 ? "longest" : "position",
        supplyDepthWeight: [0, 0, 1, 2, 3, 5][Math.floor(rng() * 6)],
        trunkReserve: [0, 0, 1, 1, 2][Math.floor(rng() * 5)],
        rawLast: rng() < 0.6,
        maxClusterWidth: [void 0, void 0, 14, 16, 18][Math.floor(rng() * 5)],
        coreRowDeadWeight: [0, 0, 0.5, 1, 2][Math.floor(rng() * 5)],
        // 固定化を外して軸化した配置前提も多様化に混ぜる
        // (stage0Rotation は実測で搬入が壊れる/悪化するため混ぜない)
        serviceGap: rng() < 0.35 ? false : true,
        allowBelow: rng() < 0.25,
        allowRawDown: rng() < 0.25,
        frontReserveMode: rng() < 0.35 ? "face" : "all",
        faceSealDepth: rng() < 0.3 ? 1 : 2,
        shortlistSize: [40, 56, 80][Math.floor(rng() * 3)]
      };
    }
    const result = buildLayout(plan, options);
    const score = scoreLayout(result);
    if (scoreLess(score, bestScore)) {
      best = result;
      bestScore = score;
      bestOptions = options;
    }
    if (score[0] > 0 && scoreLess(score, bestNgScore)) {
      bestNg = result;
      bestNgScore = score;
      bestNgOptions = options;
    }
  }
  const localSearchMs = search.localSearchMs ?? 1500;
  if (localSearchMs > 0) {
    const winnerMs = bestNg ? Math.ceil(localSearchMs * 0.6) : localSearchMs;
    best = localSearchLayout(plan, best, bestOptions, { maxMs: winnerMs });
    if (bestNg) {
      const repairMachines = [];
      for (const err of auditLayout(bestNg)) {
        const m = /物理的に未供給の機械: .* \((-?\d+),(-?\d+)\)/.exec(err);
        if (!m) continue;
        const machine = bestNg.machines.find((mc) => mc.x === Number(m[1]) && mc.y === Number(m[2]));
        if (machine) repairMachines.push({ machineId: machine.recipe.machineId, index: machine.index });
      }
      const repaired = localSearchLayout(plan, bestNg, bestNgOptions, {
        maxMs: localSearchMs - winnerMs,
        repairMachines
      });
      if (scoreLess(scoreLayout(repaired), scoreLayout(best))) best = repaired;
    }
  }
  return best;
}

// src/manual.ts
var ALL_FACILITIES = [...MACHINES, ...CONVEYORS, ...POWER_LINES, ...WAREHOUSES];
var facilityById = new Map(ALL_FACILITIES.map((f) => [f.id, f]));
function getFacilityById(id) {
  return facilityById.get(id);
}
var machineIds = new Set(MACHINES.map((m) => m.id));
var conveyorIds = new Set(CONVEYORS.map((c) => c.id));
var powerIds = new Set(POWER_LINES.map((p) => p.id));
function isMachineFacility(f) {
  return machineIds.has(f.id);
}
function isConveyorFacility(f) {
  return conveyorIds.has(f.id);
}
function isPowerFacility(f) {
  return powerIds.has(f.id);
}
function facilityRect(pf) {
  const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
  return { x: pf.x, y: pf.y, w, h };
}
function rectsOverlap(a, b) {
  return a.x <= b.x + b.w - 1 && b.x <= a.x + a.w - 1 && a.y <= b.y + b.h - 1 && b.y <= a.y + a.h - 1;
}
function canPlace(placements, facility, x, y, rotation, ignoreIndex = -1) {
  if (x < 0 || y < 0) return false;
  const rect = { x, y, ...getRotatedDimensions(facility.w, facility.h, rotation) };
  for (let i = 0; i < placements.length; i++) {
    if (i === ignoreIndex) continue;
    const pf = placements[i];
    if (pf.facility.id === "Agreement Core" && facility.id === "Agreement Core") return false;
    if (rectsOverlap(rect, facilityRect(pf))) return false;
  }
  return true;
}
function findOverlaps(placements) {
  const pairs = [];
  for (let i = 0; i < placements.length; i++) {
    for (let j = i + 1; j < placements.length; j++) {
      if (rectsOverlap(facilityRect(placements[i]), facilityRect(placements[j]))) {
        pairs.push({ a: i, b: j });
      }
    }
  }
  return pairs;
}
function summarizePlacements(placements) {
  const counts = {};
  let maxX = 0;
  let maxY = 0;
  let nonBeltFacilities = 0;
  for (const pf of placements) {
    counts[pf.facility.id] = (counts[pf.facility.id] ?? 0) + 1;
    if (pf.facility.id !== "Belt Conveyor") nonBeltFacilities++;
    const r = facilityRect(pf);
    maxX = Math.max(maxX, r.x + r.w);
    maxY = Math.max(maxY, r.y + r.h);
  }
  return { width: maxX, height: maxY, area: maxX * maxY, totalFacilities: placements.length, nonBeltFacilities, counts };
}
function exportLayout(placements, target, checkProblems) {
  const summary = summarizePlacements(placements);
  return {
    version: 1,
    target,
    summary: { ...summary, checkProblems },
    placements: placements.map((pf) => {
      const entry = {
        facilityId: pf.facility.id,
        x: pf.x,
        y: pf.y,
        rotation: pf.rotation
      };
      if (isConveyorFacility(pf.facility)) {
        entry.conveyorPatternIndex = pf.conveyorPatternIndex ?? 0;
      }
      return entry;
    })
  };
}
var VALID_ROTATIONS = [0, 90, 180, 270];
function importLayout(data) {
  if (typeof data !== "object" || data === null) {
    throw new Error("JSON\u306E\u5F62\u5F0F\u304C\u6B63\u3057\u304F\u3042\u308A\u307E\u305B\u3093\uFF08\u30AA\u30D6\u30B8\u30A7\u30AF\u30C8\u3067\u306F\u3042\u308A\u307E\u305B\u3093\uFF09\u3002");
  }
  const root = data;
  if (root.version !== 1) {
    throw new Error(`\u672A\u5BFE\u5FDC\u306E\u30D0\u30FC\u30B8\u30E7\u30F3\u3067\u3059: ${String(root.version)}`);
  }
  if (!Array.isArray(root.placements)) {
    throw new Error("placements \u304C\u914D\u5217\u3067\u306F\u3042\u308A\u307E\u305B\u3093\u3002");
  }
  const errors = [];
  const placements = [];
  root.placements.forEach((raw, idx) => {
    const label = `${idx + 1}\u4EF6\u76EE`;
    if (typeof raw !== "object" || raw === null) {
      errors.push(`${label}: \u30AA\u30D6\u30B8\u30A7\u30AF\u30C8\u3067\u306F\u3042\u308A\u307E\u305B\u3093\u3002`);
      return;
    }
    const e = raw;
    const facility = typeof e.facilityId === "string" ? getFacilityById(e.facilityId) : void 0;
    if (!facility) {
      errors.push(`${label}: \u4E0D\u660E\u306A\u65BD\u8A2DID\u3067\u3059: ${String(e.facilityId)}`);
      return;
    }
    if (typeof e.x !== "number" || typeof e.y !== "number" || !Number.isInteger(e.x) || !Number.isInteger(e.y) || e.x < 0 || e.y < 0) {
      errors.push(`${label} (${facility.name}): \u5EA7\u6A19\u304C\u4E0D\u6B63\u3067\u3059\u3002`);
      return;
    }
    if (typeof e.rotation !== "number" || !VALID_ROTATIONS.includes(e.rotation)) {
      errors.push(`${label} (${facility.name}): \u56DE\u8EE2\u304C\u4E0D\u6B63\u3067\u3059\u3002`);
      return;
    }
    const pf = { facility, x: e.x, y: e.y, rotation: e.rotation };
    if (isConveyorFacility(facility) && "patterns" in facility) {
      const pi = e.conveyorPatternIndex;
      if (pi !== void 0) {
        if (typeof pi !== "number" || !Number.isInteger(pi) || pi < 0 || pi >= facility.patterns.length) {
          errors.push(`${label} (${facility.name}): \u30B3\u30F3\u30D9\u30A2\u30D1\u30BF\u30FC\u30F3\u304C\u4E0D\u6B63\u3067\u3059\u3002`);
          return;
        }
        pf.conveyorPatternIndex = pi;
      } else {
        pf.conveyorPatternIndex = 0;
      }
    }
    placements.push(pf);
  });
  if (errors.length > 0) {
    throw new Error(errors.join("\n"));
  }
  const overlaps = findOverlaps(placements);
  if (overlaps.length > 0) {
    const msgs = overlaps.map(({ a, b }) => {
      const pa = placements[a];
      const pb = placements[b];
      return `${pa.facility.name}\uFF08${pa.x},${pa.y}\uFF09\u3068${pb.facility.name}\uFF08${pb.x},${pb.y}\uFF09\u304C\u91CD\u306A\u3063\u3066\u3044\u307E\u3059\u3002`;
    });
    throw new Error(msgs.join("\n"));
  }
  const cores = placements.filter((pf) => pf.facility.id === "Agreement Core").length;
  if (cores > 1) {
    throw new Error("\u5354\u7D04\u6838\u5FC3\u304C\u8907\u6570\u542B\u307E\u308C\u3066\u3044\u307E\u3059\uFF081\u3064\u3060\u3051\u914D\u7F6E\u3067\u304D\u307E\u3059\uFF09\u3002");
  }
  let target = { itemId: null, ratePerMin: null };
  if (typeof root.target === "object" && root.target !== null) {
    const t = root.target;
    target = {
      itemId: typeof t.itemId === "string" ? t.itemId : null,
      ratePerMin: typeof t.ratePerMin === "number" ? t.ratePerMin : null
    };
  }
  return { placements, target };
}
var EPS = 1e-9;
var SIDE_NAMES = { top: "\u4E0A", bottom: "\u4E0B", left: "\u5DE6", right: "\u53F3" };
var ALL_ITEM_IDS = ITEMS.map((i) => i.id);
function emptyFlow() {
  return { items: /* @__PURE__ */ new Map(), unknown: 0 };
}
function flowTotal(f) {
  let t = f.unknown;
  for (const v of f.items.values()) t += v;
  return t;
}
function addFlow(dst, src) {
  dst.unknown += src.unknown;
  for (const [k, v] of src.items) dst.items.set(k, (dst.items.get(k) ?? 0) + v);
}
function scaledFlow(src, ratio) {
  const out = emptyFlow();
  out.unknown = src.unknown * ratio;
  for (const [k, v] of src.items) out.items.set(k, v * ratio);
  return out;
}
function neighborOf(port) {
  if (port.dir === "top") return { nx: port.x, ny: port.y - 1 };
  if (port.dir === "bottom") return { nx: port.x, ny: port.y + 1 };
  if (port.dir === "left") return { nx: port.x - 1, ny: port.y };
  return { nx: port.x + 1, ny: port.y };
}
function opposite(dir) {
  if (dir === "top") return "bottom";
  if (dir === "bottom") return "top";
  if (dir === "left") return "right";
  return "left";
}
var recipesByMachine = /* @__PURE__ */ new Map();
for (const r of RECIPES) {
  const list = recipesByMachine.get(r.machineId) ?? [];
  list.push(r);
  recipesByMachine.set(r.machineId, list);
}
function checkIntegrity(placements, targetItemId) {
  const issues = [];
  const push = (severity, category, message, facilities) => {
    issues.push({ severity, category, message, facilities });
  };
  const label = (i) => {
    const pf = placements[i];
    return `${pf.facility.name}\uFF08${pf.x},${pf.y}\uFF09`;
  };
  for (const { a, b } of findOverlaps(placements)) {
    push("error", "occupancy", `${label(a)} \u3068 ${label(b)} \u304C\u91CD\u306A\u3063\u3066\u3044\u307E\u3059\u3002`, [a, b]);
  }
  const map = new FactoryMap();
  for (const pf of placements) map.addFacility(pf);
  const cellIndex = /* @__PURE__ */ new Map();
  placements.forEach((pf, i) => {
    const r = facilityRect(pf);
    for (let dy = 0; dy < r.h; dy++) {
      for (let dx = 0; dx < r.w; dx++) {
        const k = `${r.x + dx},${r.y + dy}`;
        if (!cellIndex.has(k)) cellIndex.set(k, i);
      }
    }
  });
  const getInPorts = (i) => map.getInputs(placements[i]);
  const getOutPorts = (i) => map.getOutputs(placements[i]);
  const links = [];
  const connectedInputs = /* @__PURE__ */ new Map();
  const connectedOutputs = /* @__PURE__ */ new Map();
  const { activeHubs } = hubNetworkState(placements);
  const attachInfo = placements.map((_, i) => depotAttachState(map, placements, i, activeHubs));
  const directAdjacencies = [];
  const directPairKeys = /* @__PURE__ */ new Set();
  placements.forEach((pf, i) => {
    for (const out of getOutPorts(i)) {
      const { nx, ny } = neighborOf(out);
      const j = cellIndex.get(`${nx},${ny}`);
      if (j === void 0 || j === i) continue;
      const inp = getInPorts(j).find((p) => p.x === nx && p.y === ny && p.dir === opposite(out.dir));
      if (!inp) continue;
      if (!isConveyorFacility(pf.facility) && !isConveyorFacility(placements[j].facility)) {
        const pairKey = `${i}->${j}`;
        if (!directPairKeys.has(pairKey)) {
          directPairKeys.add(pairKey);
          directAdjacencies.push({ from: i, to: j, dir: out.dir });
        }
        continue;
      }
      const linkIdx = links.length;
      links.push({ from: i, fromPort: out, to: j, toPort: inp });
      if (!connectedOutputs.has(i)) connectedOutputs.set(i, /* @__PURE__ */ new Set());
      connectedOutputs.get(i).add(linkIdx);
      if (!connectedInputs.has(j)) connectedInputs.set(j, /* @__PURE__ */ new Set());
      connectedInputs.get(j).add(linkIdx);
    }
  });
  for (const d of directAdjacencies) {
    push(
      "error",
      "connection",
      `${label(d.from)}: ${SIDE_NAMES[d.dir]}\u5074\u306E\u30DD\u30FC\u30C8\u304C ${label(d.to)} \u3068\u76F4\u63A5\u5411\u304B\u3044\u5408\u3063\u3066\u3044\u307E\u3059\u3002\u65BD\u8A2D\u540C\u58EB\u306F\u76F4\u63A5\u63A5\u7D9A\u3067\u304D\u306A\u3044\u305F\u3081\u3001\u9593\u306B\u30D9\u30EB\u30C8\u30B3\u30F3\u30D9\u30A2\u30921\u30DE\u30B9\u4EE5\u4E0A\u631F\u3093\u3067\u304F\u3060\u3055\u3044\uFF08\u3053\u306E\u96A3\u63A5\u306F\u63A5\u7D9A\u3068\u3057\u3066\u6271\u308F\u308C\u307E\u305B\u3093\uFF09\u3002`,
      [d.from, d.to]
    );
  }
  placements.forEach((pf, i) => {
    if (pf.facility.id !== "Depot Unloader" && pf.facility.id !== "Depot Loader") return;
    const attach = attachInfo[i];
    if (attach?.status === "attached") return;
    if (attach?.status === "inactive-hub") {
      push(
        "error",
        "connection",
        `${label(i)}: \u4ED8\u7740\u5148\u306E\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u304C\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u57FA\u790E\u306B\u63A5\u7D9A\u3055\u308C\u3066\u3044\u306A\u3044\u305F\u3081\u6A5F\u80FD\u3057\u3066\u3044\u307E\u305B\u3093\u3002\u30CF\u30D6\u90E8\u54C1\u3092\u57FA\u790E\u307E\u305F\u306F\u7A3C\u50CD\u4E2D\u306E\u30CF\u30D6\u90E8\u54C1\u306B\u63A5\u7D9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002`,
        [i]
      );
    } else {
      push(
        "error",
        "connection",
        `${label(i)}: \u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u306B\u4ED8\u7740\u3057\u3066\u3044\u307E\u305B\u3093\u3002\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u57FA\u790E\u307E\u305F\u306F\u7A3C\u50CD\u4E2D\u306E\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u90E8\u54C1\u306B\u3001\u30DD\u30FC\u30C8\u3068\u53CD\u5BFE\u5074\u306E\u80CC\u9762\u3092\u63A5\u3057\u3066\u8A2D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\uFF08\u5354\u7D04\u6838\u5FC3\u306B\u4ED8\u3051\u308B\u8A2D\u5099\u3067\u306F\u3042\u308A\u307E\u305B\u3093\uFF09\u3002`,
        [i]
      );
    }
  });
  placements.forEach((pf, i) => {
    if (pf.facility.id !== "Depot Bus Section") return;
    if (activeHubs.has(i)) return;
    push(
      "error",
      "connection",
      `${label(i)}: \u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u57FA\u790E\u306B\u63A5\u7D9A\u3055\u308C\u3066\u3044\u306A\u3044\u305F\u3081\u6A5F\u80FD\u3057\u3066\u3044\u307E\u305B\u3093\u3002\u57FA\u790E\u307E\u305F\u306F\u7A3C\u50CD\u4E2D\u306E\u30CF\u30D6\u90E8\u54C1\u306B\u63A5\u3057\u3066\u8A2D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002`,
      [i]
    );
  });
  const inLinksOf = (i) => [...connectedInputs.get(i) ?? []];
  const outLinksOf = (i) => [...connectedOutputs.get(i) ?? []];
  const machineIdxs = placements.map((pf, i) => isMachineFacility(pf.facility) ? i : -1).filter((i) => i >= 0);
  const isSourceFacility = (i) => placements[i].facility.id === "Agreement Core" || placements[i].facility.id === "Depot Unloader" && attachInfo[i]?.status === "attached";
  const isSinkFacility = (i) => placements[i].facility.id === "Agreement Core" || placements[i].facility.id === "Depot Loader" && attachInfo[i]?.status === "attached";
  placements.forEach((pf, i) => {
    const f = pf.facility;
    if (isPowerFacility(f)) return;
    if (isConveyorFacility(f)) {
      if (inLinksOf(i).length === 0 && outLinksOf(i).length === 0) {
        push("warning", "connection", `${label(i)}: \u3069\u3053\u306B\u3082\u63A5\u7D9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002`, [i]);
      }
      return;
    }
    const hasInputs = "inputs" in f && f.inputs.length > 0;
    const hasOutputs = "outputs" in f && f.outputs.length > 0;
    if (isMachineFacility(f) || f.id === "Protocol Stash") {
      if (hasInputs && inLinksOf(i).length === 0) {
        push("error", "connection", `${label(i)}: \u5165\u529B\u304C1\u3064\u3082\u63A5\u7D9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002`, [i]);
      }
      if (hasOutputs && outLinksOf(i).length === 0) {
        push("error", "connection", `${label(i)}: \u51FA\u529B\u304C1\u3064\u3082\u63A5\u7D9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002`, [i]);
      }
    }
    if (f.id === "Depot Loader" && inLinksOf(i).length === 0) {
      push("warning", "connection", `${label(i)}: \u4F55\u3082\u63A5\u7D9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002`, [i]);
    }
    if (f.id === "Depot Unloader" && outLinksOf(i).length === 0) {
      push("warning", "connection", `${label(i)}: \u4F55\u3082\u63A5\u7D9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002`, [i]);
    }
    const checkFacing = (ports, isInput) => {
      const samePort = (a, b) => a.x === b.x && a.y === b.y && a.dir === b.dir;
      for (const port of ports) {
        const linked = isInput ? inLinksOf(i).some((li) => samePort(links[li].toPort, port)) : outLinksOf(i).some((li) => samePort(links[li].fromPort, port));
        if (linked) continue;
        const { nx, ny } = neighborOf(port);
        const j = cellIndex.get(`${nx},${ny}`);
        if (j === void 0 || j === i) continue;
        const neighborPorts = [...map.getInputs(placements[j]), ...map.getOutputs(placements[j])];
        const facing = neighborPorts.some((p) => p.x === nx && p.y === ny && p.dir === opposite(port.dir));
        if (facing) {
          push(
            "error",
            "connection",
            `${label(i)}: ${SIDE_NAMES[port.dir]}\u5074\u306E\u30DD\u30FC\u30C8\u304C ${label(j)} \u3068\u5411\u304B\u3044\u5408\u3063\u3066\u3044\u307E\u3059\u304C\u63A5\u7D9A\u3067\u304D\u3066\u3044\u307E\u305B\u3093\uFF08\u5165\u529B\u540C\u58EB\u30FB\u51FA\u529B\u540C\u58EB\u306E\u5411\u304B\u3044\u5408\u3044\u3001\u307E\u305F\u306F\u5411\u304D\u306E\u4E0D\u4E00\u81F4\uFF09\u3002`,
            [i, j]
          );
        }
      }
    };
    checkFacing(map.getInputs(pf), true);
    checkFacing(map.getOutputs(pf), false);
  });
  const pairedOutLinks = (i, inLink) => {
    const pf = placements[i];
    const f = pf.facility;
    if (isConveyorFacility(f) && "patterns" in f) {
      const pattern = f.patterns[pf.conveyorPatternIndex ?? 0] ?? f.patterns[0];
      if (!pattern) return [];
      const outs = [];
      for (const c of pattern) {
        if (rotateDirection(c.from, pf.rotation) !== inLink.toPort.dir) continue;
        const to = rotateDirection(c.to, pf.rotation);
        for (const li of outLinksOf(i)) {
          if (links[li].fromPort.dir === to) outs.push(li);
        }
      }
      return outs;
    }
    return outLinksOf(i);
  };
  const downstreamOf = (start) => {
    const consumers = /* @__PURE__ */ new Set();
    let sinkReached = false;
    const visitedLinks = /* @__PURE__ */ new Set();
    const queue = [...outLinksOf(start)];
    while (queue.length > 0) {
      const li = queue.shift();
      if (visitedLinks.has(li)) continue;
      visitedLinks.add(li);
      const nxt = links[li].to;
      if (isMachineFacility(placements[nxt].facility)) {
        consumers.add(nxt);
      } else if (placements[nxt].facility.id === "Protocol Stash" || isSinkFacility(nxt)) {
        sinkReached = true;
      } else if (isConveyorFacility(placements[nxt].facility)) {
        for (const nli of pairedOutLinks(nxt, links[li])) queue.push(nli);
      }
    }
    return { consumers, sinkReached };
  };
  const downstream = /* @__PURE__ */ new Map();
  for (const m of machineIdxs) downstream.set(m, downstreamOf(m));
  const viable = /* @__PURE__ */ new Map();
  for (const m of machineIdxs) {
    let candidates = recipesByMachine.get(placements[m].facility.id) ?? [];
    if (targetItemId && downstream.get(m)?.sinkReached) {
      const forTarget = candidates.filter((r) => r.producedItemId === targetItemId);
      if (forTarget.length > 0) candidates = forTarget;
    }
    viable.set(m, [...candidates]);
  }
  const computeLinkPossible = () => {
    const possible = links.map(() => /* @__PURE__ */ new Set());
    for (let iter = 0; iter < placements.length + links.length + 5; iter++) {
      let changed = false;
      const setLink = (li, items) => {
        for (const item of items) {
          if (!possible[li].has(item)) {
            possible[li].add(item);
            changed = true;
          }
        }
      };
      placements.forEach((pf, i) => {
        const f = pf.facility;
        const outLinks = outLinksOf(i);
        if (isSourceFacility(i)) {
          for (const li of outLinks) setLink(li, ALL_ITEM_IDS);
          return;
        }
        if (isMachineFacility(f)) {
          const products = new Set((viable.get(i) ?? []).map((r) => r.producedItemId));
          for (const li of outLinks) setLink(li, products);
          return;
        }
        if (f.id === "Protocol Stash") {
          const union = /* @__PURE__ */ new Set();
          for (const li of inLinksOf(i)) for (const item of possible[li]) union.add(item);
          for (const li of outLinks) setLink(li, union);
          return;
        }
        if (isConveyorFacility(f) && "patterns" in f) {
          const pattern = f.patterns[pf.conveyorPatternIndex ?? 0] ?? f.patterns[0];
          const conns = pattern.map((c) => ({ from: rotateDirection(c.from, pf.rotation), to: rotateDirection(c.to, pf.rotation) }));
          if (f.id === "Splitter" || f.id === "Converger") {
            const union = /* @__PURE__ */ new Set();
            for (const li of inLinksOf(i)) for (const item of possible[li]) union.add(item);
            for (const li of outLinks) setLink(li, union);
          } else {
            for (const c of conns) {
              const inflow = /* @__PURE__ */ new Set();
              for (const li of inLinksOf(i)) {
                if (links[li].toPort.dir === c.from) for (const item of possible[li]) inflow.add(item);
              }
              for (const li of outLinks) {
                if (links[li].fromPort.dir === c.to) setLink(li, inflow);
              }
            }
          }
        }
      });
      if (!changed) break;
    }
    return possible;
  };
  let linkPossible = computeLinkPossible();
  for (let round = 0; round < 20; round++) {
    let pruned = false;
    for (const m of machineIdxs) {
      const current = viable.get(m) ?? [];
      if (current.length === 0) continue;
      const inLinks = inLinksOf(m);
      if (inLinks.length === 0) continue;
      const usableInLinks = inLinks.filter((li) => linkPossible[li].size > 0);
      const { consumers, sinkReached } = downstream.get(m);
      const consumerIngredients = /* @__PURE__ */ new Set();
      for (const c of consumers) {
        const consumerRecipes = (viable.get(c) ?? []).length > 0 ? viable.get(c) : recipesByMachine.get(placements[c].facility.id) ?? [];
        for (const r of consumerRecipes) for (const g of r.ingredients) consumerIngredients.add(g.itemId);
      }
      const next = current.filter((r) => {
        if (usableInLinks.length > 0) {
          for (const g of r.ingredients) {
            if (!usableInLinks.some((li) => linkPossible[li].has(g.itemId))) return false;
          }
          for (const li of usableInLinks) {
            if (!r.ingredients.some((g) => linkPossible[li].has(g.itemId))) return false;
          }
        }
        if (consumers.size > 0 && !sinkReached) {
          if (!consumerIngredients.has(r.producedItemId)) return false;
        }
        return true;
      });
      if (next.length !== current.length) {
        viable.set(m, next);
        pruned = true;
      }
    }
    linkPossible = computeLinkPossible();
    if (!pruned) break;
  }
  const linkFlows = links.map(() => emptyFlow());
  const machineStates = /* @__PURE__ */ new Map();
  const chosenRecipe = (m) => {
    const v = viable.get(m) ?? [];
    if (v.length === 1) return v[0];
    if (v.length > 1 && v.every((r) => r.producedItemId === v[0].producedItemId)) return v[0];
    return null;
  };
  const computeOutflows = (i) => {
    const result = /* @__PURE__ */ new Map();
    const pf = placements[i];
    const f = pf.facility;
    const inLinks = inLinksOf(i);
    const outLinks = outLinksOf(i);
    const setOut = (linkIdx, flow) => {
      const cur = result.get(linkIdx) ?? emptyFlow();
      addFlow(cur, flow);
      result.set(linkIdx, cur);
    };
    if (isConveyorFacility(f) && "patterns" in f) {
      const pattern = f.patterns[pf.conveyorPatternIndex ?? 0] ?? f.patterns[0];
      const conns = pattern.map((c) => ({ from: rotateDirection(c.from, pf.rotation), to: rotateDirection(c.to, pf.rotation) }));
      if (f.id === "Splitter") {
        const inflow = emptyFlow();
        for (const li of inLinks) addFlow(inflow, linkFlows[li]);
        const targets = conns.map((c) => outLinks.find((li) => links[li].fromPort.dir === c.to)).filter((v) => v !== void 0);
        const uniqueTargets = [...new Set(targets)];
        if (uniqueTargets.length > 0) {
          for (const li of uniqueTargets) setOut(li, scaledFlow(inflow, 1 / uniqueTargets.length));
        }
      } else if (f.id === "Converger") {
        const inflow = emptyFlow();
        for (const li of inLinks) addFlow(inflow, linkFlows[li]);
        for (const li of outLinks) setOut(li, inflow);
      } else {
        for (const c of conns) {
          const inflow = emptyFlow();
          for (const li of inLinks) {
            if (links[li].toPort.dir === c.from) addFlow(inflow, linkFlows[li]);
          }
          for (const li of outLinks) {
            if (links[li].fromPort.dir === c.to) setOut(li, inflow);
          }
        }
      }
      return result;
    }
    if (isSourceFacility(i)) {
      for (const li of outLinks) {
        const flow = emptyFlow();
        flow.unknown = BELT_RATE;
        setOut(li, flow);
      }
      return result;
    }
    if (f.id === "Protocol Stash") {
      if (outLinks.length > 0) {
        const inflow = emptyFlow();
        for (const li of inLinks) addFlow(inflow, linkFlows[li]);
        for (const li of outLinks) setOut(li, scaledFlow(inflow, 1 / outLinks.length));
      }
      return result;
    }
    if (isMachineFacility(f)) {
      const inflow = emptyFlow();
      for (const li of inLinks) addFlow(inflow, linkFlows[li]);
      const recipe = chosenRecipe(i);
      let state;
      if (recipe) {
        const maxCycles = 1 / recipe.processingTime;
        let cycles = maxCycles;
        let unknownLeft = inflow.unknown;
        for (const g of recipe.ingredients) {
          const known = inflow.items.get(g.itemId) ?? 0;
          const avail = known + unknownLeft;
          cycles = Math.min(cycles, avail / g.count);
          unknownLeft = Math.max(0, unknownLeft - Math.max(0, cycles * g.count - known));
        }
        if (!Number.isFinite(cycles) || cycles < 0) cycles = 0;
        const outRate = cycles * recipe.producedCount;
        state = { recipe, cycles, outRate };
        if (outLinks.length > 0 && outRate > 0) {
          for (const li of outLinks) {
            const flow = emptyFlow();
            flow.items.set(recipe.producedItemId, outRate / outLinks.length);
            setOut(li, flow);
          }
        }
      } else {
        state = { recipe: null, cycles: 0, outRate: 0 };
        const total = flowTotal(inflow);
        if (outLinks.length > 0 && total > 0) {
          for (const li of outLinks) {
            const flow = emptyFlow();
            flow.unknown = Math.min(BELT_RATE, total) / outLinks.length;
            setOut(li, flow);
          }
        }
      }
      machineStates.set(i, state);
      return result;
    }
    return result;
  };
  for (let iter = 0; iter < 100; iter++) {
    let maxDelta = 0;
    const next = links.map(() => emptyFlow());
    placements.forEach((_, i) => {
      for (const [li, flow] of computeOutflows(i)) {
        addFlow(next[li], flow);
      }
    });
    for (let li = 0; li < links.length; li++) {
      maxDelta = Math.max(maxDelta, Math.abs(flowTotal(next[li]) - flowTotal(linkFlows[li])));
      linkFlows[li] = next[li];
    }
    if (maxDelta < 1e-9) break;
  }
  for (const m of machineIdxs) {
    const f = placements[m].facility;
    if (inLinksOf(m).length === 0) continue;
    const candidates = recipesByMachine.get(f.id) ?? [];
    if (candidates.length === 0) {
      push("warning", "material", `${label(m)}: \u30EC\u30B7\u30D4\u30C7\u30FC\u30BF\u304C\u306A\u3044\u305F\u3081\u7D20\u6750\u306E\u6574\u5408\u6027\u3092\u691C\u8A3C\u3067\u304D\u307E\u305B\u3093\u3002`, [m]);
      continue;
    }
    const v = viable.get(m) ?? [];
    const inLinks = inLinksOf(m);
    const delivered = /* @__PURE__ */ new Set();
    for (const li of inLinks) for (const item of linkPossible[li]) delivered.add(item);
    if (v.length === 0) {
      const itemsText = delivered.size > 0 && delivered.size < ALL_ITEM_IDS.length ? `\uFF08\u5C4A\u3044\u3066\u3044\u308B\u7D20\u6750: ${[...delivered].map((k) => itemName(k)).join("\u30FB")}\uFF09` : "";
      push("error", "material", `${label(m)}: \u5C4A\u3044\u3066\u3044\u308B\u7D20\u6750\u306B\u5BFE\u5FDC\u3059\u308B\u30EC\u30B7\u30D4\u304C\u3042\u308A\u307E\u305B\u3093${itemsText}\u3002`, [m]);
      continue;
    }
    if (v.length === 1) {
      const recipe = v[0];
      for (const g of recipe.ingredients) {
        const suppliable = inLinks.some((li) => linkPossible[li].size === 0 || linkPossible[li].has(g.itemId));
        if (!suppliable) {
          push("error", "material", `${label(m)}: \u7D20\u6750\u300C${itemName(g.itemId)}\u300D\u304C\u5C4A\u3044\u3066\u3044\u307E\u305B\u3093\u3002`, [m]);
        }
      }
    } else {
      const products = new Set(v.map((r) => r.producedItemId));
      if (products.size > 1) {
        push("warning", "material", `${label(m)}: \u63A5\u7D9A\u95A2\u4FC2\u304B\u3089\u306F\u30EC\u30B7\u30D4\u30921\u3064\u306B\u7279\u5B9A\u3067\u304D\u307E\u305B\u3093\uFF08\u5019\u88DC: ${[...products].map((p) => itemName(p)).join("\u30FB")}\uFF09\u3002`, [m]);
      }
    }
  }
  links.forEach((link, li) => {
    const kinds = [...linkFlows[li].items.entries()].filter(([, v]) => v > EPS).map(([k]) => k);
    if (kinds.length >= 2) {
      push(
        "error",
        "material",
        `${label(link.from)} \u2192 ${label(link.to)} \u306E\u30E9\u30A4\u30F3\u3067\u7D20\u6750\u304C\u6DF7\u3056\u3063\u3066\u3044\u307E\u3059\uFF08${kinds.map((k) => itemName(k)).join("\u30FB")}\uFF09\u3002`,
        [link.from, link.to]
      );
    }
  });
  placements.forEach((pf, i) => {
    if (pf.facility.id !== "Converger") return;
    const kinds = /* @__PURE__ */ new Set();
    let fastInputs = 0;
    for (const li of inLinksOf(i)) {
      for (const [item, rate] of linkFlows[li].items) {
        if (rate > EPS) kinds.add(item);
      }
      if (flowTotal(linkFlows[li]) >= BELT_RATE - 1e-9) fastInputs++;
    }
    if (kinds.size >= 2) {
      push("error", "material", `${label(i)}: \u5408\u6D41\u5668\u3067\u7570\u306A\u308B\u7D20\u6750\uFF08${[...kinds].map((k) => itemName(k)).join("\u30FB")}\uFF09\u304C\u5408\u6D41\u3057\u3066\u3044\u307E\u3059\u3002`, [i]);
    }
    if (fastInputs >= 2) {
      push("error", "flow", `${label(i)}: \u901F\u3044\u6D41\u308C\uFF080.5\u500B/s\uFF09\u540C\u58EB\u304C\u5408\u6D41\u5668\u3067\u5408\u6D41\u3057\u3066\u3044\u307E\u3059\u3002`, [i]);
    }
  });
  links.forEach((link, li) => {
    const total = flowTotal(linkFlows[li]);
    if (total > BELT_RATE + 1e-9) {
      push(
        "error",
        "flow",
        `${label(link.from)} \u2192 ${label(link.to)} \u306E\u6D41\u91CF\u304C ${Math.round(total * 100) / 100}\u500B/s \u3067\u4E0A\u96500.5\u500B/s\u3092\u8D85\u3048\u3066\u3044\u307E\u3059\u3002`,
        [link.from, link.to]
      );
    }
  });
  placements.forEach((pf, i) => {
    if (!isConveyorFacility(pf.facility) || pf.facility.id === "Splitter") return;
    if (inLinksOf(i).length === 0 || outLinksOf(i).length > 0) return;
    const inflow = emptyFlow();
    for (const li of inLinksOf(i)) addFlow(inflow, linkFlows[li]);
    if (flowTotal(inflow) > EPS) {
      push("warning", "flow", `${label(i)}: \u30D9\u30EB\u30C8\u306E\u5148\u304C\u3069\u3053\u306B\u3082\u63A5\u7D9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093\uFF08\u6D41\u308C\u304C\u884C\u304D\u6B62\u307E\u308A\u3067\u3059\uFF09\u3002`, [i]);
    }
  });
  const powerFacilities = placements.map((pf, i) => ({ pf, i })).filter(({ pf }) => isPowerFacility(pf.facility));
  const isCovered = (targetIdx) => {
    const t = facilityRect(placements[targetIdx]);
    return powerFacilities.some(({ pf }) => {
      if (!("inradius" in pf.facility)) return false;
      const r = pf.facility.inradius;
      const dims = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
      const rx0 = pf.x - r;
      const ry0 = pf.y - r;
      const rx1 = pf.x + dims.w - 1 + r;
      const ry1 = pf.y + dims.h - 1 + r;
      return t.x <= rx1 && t.x + t.w - 1 >= rx0 && t.y <= ry1 && t.y + t.h - 1 >= ry0;
    });
  };
  placements.forEach((pf, i) => {
    if (!("powerRequired" in pf.facility) || pf.facility.powerRequired <= 0) return;
    if (!isCovered(i)) {
      push("error", "power", `${label(i)}: \u9001\u96FB\u7BC4\u56F2\u5916\u306E\u305F\u3081\u7A3C\u50CD\u3067\u304D\u307E\u305B\u3093\u3002`, [i]);
    }
  });
  const reachableFrom = (starts) => {
    const seen = new Set(starts);
    const visitedLinks = /* @__PURE__ */ new Set();
    const queue = [];
    for (const s of starts) for (const li of outLinksOf(s)) queue.push(li);
    while (queue.length > 0) {
      const li = queue.shift();
      if (visitedLinks.has(li)) continue;
      visitedLinks.add(li);
      const nxt = links[li].to;
      seen.add(nxt);
      if (isConveyorFacility(placements[nxt].facility)) {
        for (const nli of pairedOutLinks(nxt, links[li])) queue.push(nli);
      } else {
        for (const nli of outLinksOf(nxt)) queue.push(nli);
      }
    }
    return seen;
  };
  const coreIdxs = placements.map((pf, i) => pf.facility.id === "Agreement Core" ? i : -1).filter((i) => i >= 0);
  const loaderIdxs = placements.map((pf, i) => pf.facility.id === "Depot Loader" ? i : -1).filter((i) => i >= 0);
  const stashIdxs = placements.map((pf, i) => pf.facility.id === "Protocol Stash" ? i : -1).filter((i) => i >= 0);
  const certifySelfSustainingLoops = (initialReached) => {
    const reached = new Set(initialReached);
    const feedEdges = /* @__PURE__ */ new Map();
    for (const m of machineIdxs) feedEdges.set(m, new Set(downstream.get(m)?.consumers ?? []));
    const reach = /* @__PURE__ */ new Map();
    for (const i of machineIdxs) {
      const seen = /* @__PURE__ */ new Set();
      const stack = [...feedEdges.get(i) ?? []];
      while (stack.length > 0) {
        const j = stack.pop();
        if (seen.has(j)) continue;
        seen.add(j);
        for (const k of feedEdges.get(j) ?? []) stack.push(k);
      }
      reach.set(i, seen);
    }
    let seeded = true;
    while (seeded) {
      seeded = false;
      for (const i of machineIdxs) {
        const scc = machineIdxs.filter((j) => j === i || reach.get(i).has(j) && reach.get(j).has(i));
        const hasCycle = scc.length > 1 || (feedEdges.get(i)?.has(i) ?? false);
        if (!hasCycle) continue;
        if (scc.some((j) => reached.has(j))) continue;
        const recipes = scc.map((j) => chosenRecipe(j));
        if (recipes.some((r) => r === null)) continue;
        const produced = new Set(recipes.map((r) => r.producedItemId));
        const closed = recipes.every((r) => r.ingredients.every((g) => produced.has(g.itemId)));
        if (!closed) continue;
        const fedInternally = scc.every((j) => scc.some((k) => feedEdges.get(k)?.has(j)));
        if (!fedInternally) continue;
        for (const j of scc) reached.add(j);
        for (const j of reachableFrom(scc)) reached.add(j);
        seeded = true;
      }
    }
    return reached;
  };
  if (coreIdxs.length === 0) {
    push("error", "completion", "\u5354\u7D04\u6838\u5FC3\u304C\u914D\u7F6E\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002", []);
  } else if (coreIdxs.length > 1) {
    push("error", "completion", "\u5354\u7D04\u6838\u5FC3\u306F1\u3064\u3060\u3051\u914D\u7F6E\u3057\u3066\u304F\u3060\u3055\u3044\u3002", coreIdxs);
  }
  const sources = placements.map((_, i) => i).filter((i) => isSourceFacility(i));
  if (machineIdxs.length > 0) {
    const reached = certifySelfSustainingLoops(reachableFrom(sources));
    if (sources.length === 0 || sources.every((s) => outLinksOf(s).length === 0)) {
      if (!machineIdxs.every((m) => reached.has(m))) {
        push("error", "completion", "\u7D20\u6750\u306E\u4F9B\u7D66\u5143\uFF08\u5354\u7D04\u6838\u5FC3\u306E\u51FA\u529B\u307E\u305F\u306F\u5009\u5EAB\u642C\u51FA\u53E3\uFF09\u304C\u63A5\u7D9A\u3055\u308C\u3066\u304A\u3089\u305A\u3001\u7D20\u6750\u304C\u4F9B\u7D66\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002", coreIdxs);
      }
    } else if (!machineIdxs.some((m) => reached.has(m))) {
      push("error", "completion", "\u5354\u7D04\u6838\u5FC3\u30FB\u5009\u5EAB\u642C\u51FA\u53E3\u304B\u3089\u306E\u4F9B\u7D66\u304C\u3001\u3069\u306E\u6A5F\u68B0\u306B\u3082\u5C4A\u3044\u3066\u3044\u307E\u305B\u3093\u3002", [...sources]);
    }
    const sinks = /* @__PURE__ */ new Set([...coreIdxs, ...loaderIdxs.filter((i) => attachInfo[i]?.status === "attached")]);
    const anyDelivered = machineIdxs.some((m) => {
      const reached2 = reachableFrom([m]);
      return [...sinks].some((s) => s !== m && reached2.has(s));
    });
    if (sinks.size > 0 && !anyDelivered) {
      push("error", "completion", "\u751F\u7523\u7269\u304C\u5354\u7D04\u6838\u5FC3\u306E\u5165\u529B\uFF08\u307E\u305F\u306F\u5009\u5EAB\u642C\u5165\u53E3\uFF09\u307E\u3067\u5C4A\u3044\u3066\u3044\u307E\u305B\u3093\u3002", machineIdxs.slice(0, 1));
    }
    const produced = /* @__PURE__ */ new Map();
    const consumed = /* @__PURE__ */ new Map();
    for (const m of machineIdxs) {
      const state = machineStates.get(m);
      if (!state?.recipe) continue;
      const entry = produced.get(state.recipe.producedItemId) ?? { rate: 0, producers: [] };
      entry.rate += state.outRate;
      entry.producers.push(m);
      produced.set(state.recipe.producedItemId, entry);
      for (const g of state.recipe.ingredients) {
        consumed.set(g.itemId, (consumed.get(g.itemId) ?? 0) + state.cycles * g.count);
      }
    }
    for (const [item, entry] of produced) {
      const excess = entry.rate - (consumed.get(item) ?? 0);
      if (excess <= 1e-6) continue;
      const escaped = entry.producers.some((m) => {
        const reached2 = reachableFrom([m]);
        return stashIdxs.some((s) => reached2.has(s)) || [...sinks].some((s) => reached2.has(s));
      });
      if (!escaped) {
        push(
          "error",
          "completion",
          `\u300C${itemName(item)}\u300D\u306E\u4F59\u308A\uFF08\u7D04${Math.round(excess * 60 * 10) / 10}\u500B/\u5206\uFF09\u306E\u9003\u3052\u5148\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u5354\u7D04\u8CAF\u8535\u7BB1\u3078\u63A5\u7D9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002`,
          entry.producers
        );
      }
    }
  }
  return issues;
}

// src/renderer.ts
var CELL_SIZE = 20;
var MapRenderer = class {
  canvas;
  ctx;
  width;
  height;
  cellSize = CELL_SIZE;
  constructor(canvasId, width, height) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext("2d");
    this.width = width;
    this.height = height;
    const dpr = typeof window !== "undefined" && window.devicePixelRatio || 1;
    this.canvas.width = Math.round(width * this.cellSize * dpr);
    this.canvas.height = Math.round(height * this.cellSize * dpr);
    if (this.canvas.style) {
      this.canvas.style.width = `${width * this.cellSize}px`;
      this.canvas.style.height = `${height * this.cellSize}px`;
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  drawGrid() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.strokeStyle = "#ccc";
    for (let i = 0; i <= this.width; i++) {
      this.ctx.beginPath();
      this.ctx.moveTo(i * this.cellSize, 0);
      this.ctx.lineTo(i * this.cellSize, this.height * this.cellSize);
      this.ctx.stroke();
    }
    for (let j = 0; j <= this.height; j++) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, j * this.cellSize);
      this.ctx.lineTo(this.width * this.cellSize, j * this.cellSize);
      this.ctx.stroke();
    }
  }
  drawMap(map) {
    this.drawGrid();
    for (const pf of map.getFacilities()) {
      this.drawPlacedFacility(pf);
    }
    this.drawPortIndicators(map.getAllPortsWithStatus());
  }
  drawPlacedFacility(pf) {
    if ("patterns" in pf.facility) {
      this.drawConveyor(pf);
    } else if ("inradius" in pf.facility) {
      this.drawPowerLine(pf);
    } else if ("inputs" in pf.facility) {
      const isWarehouse = "restriction" in pf.facility;
      const color = isWarehouse ? "rgba(128, 128, 128, 0.5)" : "rgba(0, 0, 255, 0.5)";
      const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
      this.drawBaseFacility(pf.x, pf.y, w, h, color, pf.facility.name);
    }
  }
  drawBaseFacility(x, y, w, h, color, name) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x * this.cellSize, y * this.cellSize, w * this.cellSize, h * this.cellSize);
    this.ctx.fillStyle = "black";
    this.ctx.font = "12px sans-serif";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.fillText(name, (x + w / 2) * this.cellSize, (y + h / 2) * this.cellSize);
    this.ctx.textAlign = "left";
    this.ctx.textBaseline = "alphabetic";
  }
  drawConveyor(pf) {
    const conveyor = pf.facility;
    const { w, h } = getRotatedDimensions(conveyor.w, conveyor.h, pf.rotation);
    this.ctx.fillStyle = "rgba(0, 255, 0, 0.5)";
    this.ctx.fillRect(pf.x * this.cellSize, pf.y * this.cellSize, w * this.cellSize, h * this.cellSize);
    const pattern = conveyor.patterns[pf.conveyorPatternIndex || 0] || conveyor.patterns[0];
    if (!pattern) return;
    this.ctx.strokeStyle = "black";
    this.ctx.lineWidth = 2.5;
    for (const conn of pattern) {
      const rFrom = rotateDirection(conn.from, pf.rotation);
      const rTo = rotateDirection(conn.to, pf.rotation);
      const start = this.getSideCenter(pf.x, pf.y, w, h, rFrom);
      const end = this.getSideCenter(pf.x, pf.y, w, h, rTo);
      if (this.isOpposite(rFrom, rTo)) {
        this.drawArrow(start.x, start.y, end.x, end.y);
      } else {
        this.drawBentArrow(pf.x, pf.y, w, h, rFrom, rTo);
      }
    }
  }
  isOpposite(d1, d2) {
    if (d1 === "top") return d2 === "bottom";
    if (d1 === "bottom") return d2 === "top";
    if (d1 === "left") return d2 === "right";
    return d2 === "left";
  }
  drawArrow(sx, sy, ex, ey) {
    this.ctx.beginPath();
    this.ctx.moveTo(sx, sy);
    this.ctx.lineTo(ex, ey);
    this.ctx.stroke();
    const angle = Math.atan2(ey - sy, ex - sx);
    this.ctx.beginPath();
    this.ctx.moveTo(ex, ey);
    this.ctx.lineTo(ex - 6 * Math.cos(angle - Math.PI / 6), ey - 6 * Math.sin(angle - Math.PI / 6));
    this.ctx.moveTo(ex, ey);
    this.ctx.lineTo(ex - 6 * Math.cos(angle + Math.PI / 6), ey - 6 * Math.sin(angle + Math.PI / 6));
    this.ctx.stroke();
  }
  drawBentArrow(x, y, w, h, from, to) {
    const start = this.getSideCenter(x, y, w, h, from);
    const end = this.getSideCenter(x, y, w, h, to);
    this.ctx.beginPath();
    this.ctx.moveTo(start.x, start.y);
    this.ctx.lineTo(end.x, end.y);
    this.ctx.stroke();
    const angle = Math.atan2(end.y - start.y, end.x - start.x);
    this.ctx.beginPath();
    this.ctx.moveTo(end.x, end.y);
    this.ctx.lineTo(end.x - 6 * Math.cos(angle - Math.PI / 6), end.y - 6 * Math.sin(angle - Math.PI / 6));
    this.ctx.moveTo(end.x, end.y);
    this.ctx.lineTo(end.x - 6 * Math.cos(angle + Math.PI / 6), end.y - 6 * Math.sin(angle + Math.PI / 6));
    this.ctx.stroke();
  }
  getSideCenter(x, y, w, h, side) {
    let cx = (x + w / 2) * this.cellSize;
    let cy = (y + h / 2) * this.cellSize;
    if (side === "top") cy = y * this.cellSize;
    if (side === "bottom") cy = (y + h) * this.cellSize;
    if (side === "left") cx = x * this.cellSize;
    if (side === "right") cx = (x + w) * this.cellSize;
    return { x: cx, y: cy };
  }
  drawPowerLine(pf) {
    const powerLine = pf.facility;
    const { w, h } = getRotatedDimensions(powerLine.w, powerLine.h, pf.rotation);
    this.ctx.fillStyle = "rgba(255, 255, 0, 0.8)";
    this.ctx.fillRect(pf.x * this.cellSize, pf.y * this.cellSize, w * this.cellSize, h * this.cellSize);
    const rangeX = (pf.x - powerLine.inradius) * this.cellSize;
    const rangeY = (pf.y - powerLine.inradius) * this.cellSize;
    const rangeW = (w + 2 * powerLine.inradius) * this.cellSize;
    const rangeH = (h + 2 * powerLine.inradius) * this.cellSize;
    this.ctx.strokeStyle = "rgba(255, 255, 0, 0.3)";
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(rangeX, rangeY, rangeW, rangeH);
  }
  drawWarehouse(pf) {
  }
  drawPortIndicators(ports) {
    const connectedProcessed = /* @__PURE__ */ new Set();
    for (const { pf, port, connected, isInput } of ports) {
      if ("patterns" in pf.facility || "inradius" in pf.facility) continue;
      if (connected) {
        const boundaryKey = this.getBoundaryKey(port.x, port.y, port.dir);
        if (connectedProcessed.has(boundaryKey)) continue;
        connectedProcessed.add(boundaryKey);
        const pos = this.getGridBoundaryPosition(port.x, port.y, port.dir);
        this.ctx.fillStyle = "lime";
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, 2.5, 0, Math.PI * 2);
        this.ctx.fill();
      } else {
        const pos = this.getInsidePortPosition(port.x, port.y, port.dir);
        this.ctx.lineWidth = 1;
        if (isInput) {
          this.ctx.fillStyle = "blue";
          this.ctx.fillRect(pos.x - 2, pos.y - 2, 4, 4);
        } else {
          this.ctx.fillStyle = "red";
          this.ctx.beginPath();
          this.ctx.arc(pos.x, pos.y, 2, 0, Math.PI * 2);
          this.ctx.fill();
        }
      }
    }
  }
  getBoundaryKey(x, y, side) {
    let gx = x, gy = y, dir = side;
    if (side === "bottom") {
      gy += 1;
      dir = "top";
    }
    if (side === "right") {
      gx += 1;
      dir = "left";
    }
    return `${gx},${gy},${dir}`;
  }
  getGridBoundaryPosition(gx, gy, side) {
    let px = gx * this.cellSize;
    let py = gy * this.cellSize;
    if (side === "top") px += 0.5 * this.cellSize;
    else if (side === "bottom") {
      px += 0.5 * this.cellSize;
      py += 1 * this.cellSize;
    } else if (side === "left") py += 0.5 * this.cellSize;
    else if (side === "right") {
      px += 1 * this.cellSize;
      py += 0.5 * this.cellSize;
    }
    return { x: px, y: py };
  }
  getInsidePortPosition(gx, gy, side) {
    let px = gx * this.cellSize;
    let py = gy * this.cellSize;
    const offset = 4;
    if (side === "top") {
      px += 0.5 * this.cellSize;
      py += offset;
    } else if (side === "bottom") {
      px += 0.5 * this.cellSize;
      py += 1 * this.cellSize - offset;
    } else if (side === "left") {
      px += offset;
      py += 0.5 * this.cellSize;
    } else if (side === "right") {
      px += 1 * this.cellSize - offset;
      py += 0.5 * this.cellSize;
    }
    return { x: px, y: py };
  }
};

// src/render.ts
function renderLayout(canvasId, layout) {
  const map = new FactoryMap();
  for (const pf of layout.facilities) {
    map.addFacility(pf);
  }
  const renderer = new MapRenderer(canvasId, layout.width, layout.height);
  renderer.drawMap(map);
}
function renderManual(canvasId, placements, gridW, gridH, issueFacilities, selectedIndex) {
  const map = new FactoryMap();
  for (const pf of placements) {
    map.addFacility(pf);
  }
  const renderer = new MapRenderer(canvasId, gridW, gridH);
  renderer.drawMap(map);
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const strokeRect = (r, color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.strokeRect(r.x * CELL_SIZE + 1, r.y * CELL_SIZE + 1, r.w * CELL_SIZE - 2, r.h * CELL_SIZE - 2);
  };
  for (const idx of issueFacilities) {
    const pf = placements[idx];
    if (pf) strokeRect(facilityRect(pf), "rgba(220, 38, 38, 0.9)", 2.5);
  }
  if (selectedIndex >= 0 && placements[selectedIndex]) {
    strokeRect(facilityRect(placements[selectedIndex]), "rgba(37, 99, 235, 0.95)", 2.5);
  }
}

// src/index.ts
function perMin(ratePerSec) {
  const v = ratePerSec * 60;
  return `${Math.round(v * 10) / 10}`;
}
function percent(ratio) {
  return `${Math.round(ratio * 1e3) / 10}%`;
}
function el(id) {
  return document.getElementById(id);
}
var lastPlan = null;
var lastLayout = null;
function buildSummary(plan, layout) {
  const lines = [];
  if (layout.fallbackNote) {
    lines.push(`<p class="warn">\u26A0\uFE0F ${layout.fallbackNote}</p>`);
  }
  if (plan.outputRate > plan.requestedRate + 1e-9) {
    lines.push(`<p class="ok">\u2705 \u6307\u5B9A\u30EC\u30FC\u30C8\u306F\u6700\u4F4E\u5024\u3068\u3057\u3066\u6271\u3044\u307E\u3059\u3002\u3053\u306E\u69CB\u6210\u306E\u51FA\u529B\u306F ${perMin(plan.outputRate)}\u500B/\u5206\uFF08\u6307\u5B9A ${perMin(plan.requestedRate)}\u500B/\u5206\u4EE5\u4E0A\u3001\u57FA\u672C\u5358\u4F4D \xD7${plan.balancedScale}\u3001\u5168\u6A5F\u68B0\u7A3C\u50CD\u7387100%\uFF09\u3067\u3059</p>`);
  } else {
    lines.push(`<p class="ok">\u2705 \u91E3\u308A\u5408\u3044\u69CB\u6210\u3067\u3059\uFF08\u57FA\u672C\u5358\u4F4D \xD7${plan.balancedScale}\u3001\u5168\u6A5F\u68B0\u7A3C\u50CD\u7387100%\uFF09</p>`);
  }
  const pylonText = layout.pylons.length === 0 ? "\u306A\u3057" : layout.pylons.map((p) => p.facility.name).join("\u3001");
  const totalFacilities = layout.facilities.length;
  const nonBeltFacilities = layout.facilities.filter((pf) => pf.facility.id !== "Belt Conveyor").length;
  lines.push(`<table class="stats">
		<tr><th>\u6A5F\u68B0\u53F0\u6570</th><td>${plan.totalMachines}\u53F0</td><th>\u7DCF\u96FB\u529B</th><td>${plan.totalPower}</td></tr>
		<tr><th>\u5360\u6709\u9762\u7A4D</th><td>${layout.width}\xD7${layout.height}\uFF1D${layout.width * layout.height}\u30DE\u30B9</td><th>\u9001\u96FB\u8A2D\u5099</th><td>${layout.pylons.length}\u57FA\uFF08${pylonText}\uFF09</td></tr>
		<tr><th>\u6BB5\u9593\u30D9\u30EB\u30C8\u6700\u9577</th><td>${layout.maxBeltRun}\u30DE\u30B9</td><th>\u6A2A\u5F15\u304D\u4F8B\u5916</th><td>${layout.horizontalRunCount}\u4EF6</td></tr>
		<tr><th>\u65BD\u8A2D\u7DCF\u6570</th><td>${totalFacilities}\u4EF6</td><th>\u30D9\u30EB\u30C8\u30B3\u30F3\u30D9\u30A2\u4EE5\u5916\u306E\u65BD\u8A2D\u6570</th><td>${nonBeltFacilities}\u4EF6</td></tr>
	</table>`);
  lines.push(`<h2>\u6A5F\u68B0\u69CB\u6210</h2><table class="machines">`);
  for (const rp of plan.recipes) {
    const machine = getMachine(rp.recipe.machineId);
    lines.push(`<tr><td>${machine.name}\uFF08${itemName(rp.recipe.producedItemId)}\uFF09</td><td>\xD7${rp.count}</td><td>\u7A3C\u50CD\u7387 ${percent(rp.utilization)}</td></tr>`);
  }
  lines.push(`</table>`);
  if (plan.rawInputs.length > 0) {
    lines.push(`<h2>\u5354\u7D04\u6838\u5FC3\u304B\u3089\u306E\u4F9B\u7D66</h2><ul>`);
    for (const raw of plan.rawInputs) {
      lines.push(`<li>${itemName(raw.item)}: ${perMin(raw.rate)}\u500B/\u5206</li>`);
    }
    lines.push(`</ul>`);
  }
  if (layout.violations.length > 0) {
    lines.push(`<h2>\u26A0\uFE0F \u554F\u984C</h2><ul class="violations">`);
    for (const v of layout.violations) {
      lines.push(`<li>${v}</li>`);
    }
    lines.push(`</ul>`);
  }
  return lines.join("\n");
}
function design() {
  const select = el("targetItem");
  const rateInput = el("rateInput");
  const summary = el("summary");
  const item = select.value;
  const rate = Number(rateInput.value);
  if (!item || !Number.isFinite(rate) || rate <= 0) {
    summary.innerHTML = `<p class="warn">\u76EE\u6A19\u30A2\u30A4\u30C6\u30E0\u3068\u6B63\u306E\u30EC\u30FC\u30C8\uFF08\u500B/\u5206\uFF09\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002</p>`;
    return;
  }
  const plan = planProduction(item, rate);
  const layout = buildLayoutOptimized(plan);
  lastPlan = plan;
  lastLayout = layout;
  const problems = auditLayout(layout);
  const incomplete = problems.some(
    (p) => p.includes("\u7269\u7406\u7684\u306B\u672A\u4F9B\u7D66\u306E\u6A5F\u68B0") || p.includes("\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F") || p.includes("\u5B9F\u30D5\u30ED\u30FC\u304C\u3042\u308A\u307E\u305B\u3093") || p.includes("\u6750\u6599\u304C\u4E0D\u8DB3\u3057\u3066\u3044\u307E\u3059")
  );
  if (incomplete) {
    const canvas = el("mapCanvas");
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    const shown = problems.slice(0, 20);
    summary.innerHTML = `<p class="warn">\u26D4 \u672A\u5B8C\u6210\u306E\u305F\u3081\u8A2D\u8A08\u7D50\u679C\u3068\u3057\u3066\u8868\u793A\u3067\u304D\u307E\u305B\u3093\uFF08\u554F\u984C ${problems.length}\u4EF6\uFF09\u3002</p>` + (layout.fallbackNote ? `<p class="warn">\u26A0\uFE0F ${layout.fallbackNote}</p>` : "") + `<h2>\u8A3A\u65AD</h2><ul class="violations">${shown.map((p) => `<li>${p}</li>`).join("")}${problems.length > shown.length ? `<li>\u2026\u4ED6 ${problems.length - shown.length}\u4EF6</li>` : ""}</ul>`;
    return;
  }
  renderLayout("mapCanvas", layout);
  summary.innerHTML = buildSummary(layout.plan, layout);
  for (const chip of summary.querySelectorAll(".rate-chip")) {
    chip.addEventListener("click", () => {
      rateInput.value = chip.dataset.rate ?? rateInput.value;
      design();
    });
  }
}
var manual = {
  placements: [],
  gridW: 40,
  gridH: 40,
  target: { itemId: null, ratePerMin: null },
  selected: -1,
  armed: null,
  armedRotation: 0,
  armedPattern: 0,
  issues: []
};
var mode = "auto";
function manualMessage(text) {
  el("manualMessage").textContent = text;
}
function patternText(facility, patternIndex) {
  if (!("patterns" in facility)) return "";
  return `\u3001\u30D1\u30BF\u30FC\u30F3 ${patternIndex + 1}/${facility.patterns.length}`;
}
function updateArmedInfo() {
  const info = el("armedInfo");
  if (manual.armed) {
    info.textContent = `\u914D\u7F6E\u4E88\u5B9A: ${manual.armed.name}\uFF08\u56DE\u8EE2 ${manual.armedRotation}\xB0${patternText(manual.armed, manual.armedPattern)}\uFF09\u2014 \u30B0\u30EA\u30C3\u30C9\u3092\u30BF\u30C3\u30D7\u3057\u3066\u914D\u7F6E\u3057\u307E\u3059\u3002`;
  } else {
    info.textContent = "\u30D1\u30EC\u30C3\u30C8\u304B\u3089\u65BD\u8A2D\u3092\u9078\u3076\u3068\u3001\u30B0\u30EA\u30C3\u30C9\u3092\u30BF\u30C3\u30D7\u3057\u3066\u914D\u7F6E\u3067\u304D\u307E\u3059\u3002";
  }
  for (const btn of document.querySelectorAll(".palette-buttons button")) {
    btn.classList.toggle("armed", btn.dataset.facilityId === manual.armed?.id);
  }
}
function updateSelectedInfo() {
  const info = el("selectedInfo");
  const pf = manual.placements[manual.selected];
  if (pf) {
    info.textContent = `\u9078\u629E\u4E2D: ${pf.facility.name}\uFF08${pf.x},${pf.y}\u3001\u56DE\u8EE2 ${pf.rotation}\xB0${isConveyorFacility(pf.facility) ? patternText(pf.facility, pf.conveyorPatternIndex ?? 0) : ""}\uFF09\u2014 \u7A7A\u304D\u30DE\u30B9\u3092\u30BF\u30C3\u30D7\u3059\u308B\u3068\u79FB\u52D5\u3057\u307E\u3059\u3002`;
  } else {
    info.textContent = "\u65BD\u8A2D\u3092\u30BF\u30C3\u30D7\u3059\u308B\u3068\u9078\u629E\u3067\u304D\u307E\u3059\u3002\u9078\u629E\u4E2D\u306B\u7A7A\u304D\u30DE\u30B9\u3092\u30BF\u30C3\u30D7\u3059\u308B\u3068\u79FB\u52D5\u3057\u307E\u3059\u3002";
  }
}
function updateCheckPanel() {
  const summary = el("checkSummary");
  const list = el("issueList");
  list.innerHTML = "";
  if (manual.issues.length === 0) {
    summary.innerHTML = `<span class="ok">\u6574\u5408\u6027\u30C1\u30A7\u30C3\u30AF: \u554F\u984C\u306A\u3057</span>`;
    return;
  }
  const errors = manual.issues.filter((i) => i.severity === "error").length;
  const warnings = manual.issues.length - errors;
  summary.textContent = `\u6574\u5408\u6027\u30C1\u30A7\u30C3\u30AF: \u554F\u984C ${manual.issues.length}\u4EF6\uFF08\u30A8\u30E9\u30FC ${errors}\u4EF6\u30FB\u8B66\u544A ${warnings}\u4EF6\uFF09\u2014 \u56F3\u9762\u3067\u306F\u8D64\u67A0\u3067\u8868\u793A\u3057\u3066\u3044\u307E\u3059\u3002`;
  for (const issue of manual.issues) {
    const li = document.createElement("li");
    li.className = issue.severity;
    li.textContent = `${issue.severity === "error" ? "\u26D4" : "\u26A0\uFE0F"} ${issue.message}`;
    if (issue.facilities.length > 0) {
      li.style.cursor = "pointer";
      li.addEventListener("click", () => {
        manual.selected = issue.facilities[0];
        refreshManual();
      });
    }
    list.appendChild(li);
  }
}
function updateLayoutSummary() {
  const s = summarizePlacements(manual.placements);
  const counts = Object.entries(s.counts).map(([id, n]) => {
    const f = [...MACHINES, ...CONVEYORS, ...POWER_LINES, ...WAREHOUSES].find((x) => x.id === id);
    return `${f?.name ?? id}\xD7${n}`;
  }).join("\u3001");
  el("layoutSummary").textContent = s.totalFacilities === 0 ? "\u914D\u7F6E\u306F\u7A7A\u3067\u3059\u3002" : `\u5360\u6709\u9762\u7A4D: ${s.width}\xD7${s.height}\uFF1D${s.area}\u30DE\u30B9 / \u65BD\u8A2D ${s.totalFacilities}\u4EF6\uFF08\u3046\u3061\u30D9\u30EB\u30C8\u30B3\u30F3\u30D9\u30A2\u4EE5\u5916 ${s.nonBeltFacilities}\u4EF6\uFF09\uFF08${counts}\uFF09`;
}
function refreshManual() {
  manual.issues = checkIntegrity(manual.placements, manual.target.itemId);
  const issueFacilities = /* @__PURE__ */ new Set();
  for (const issue of manual.issues) {
    for (const idx of issue.facilities) issueFacilities.add(idx);
  }
  renderManual("mapCanvas", manual.placements, manual.gridW, manual.gridH, issueFacilities, manual.selected);
  updateArmedInfo();
  updateSelectedInfo();
  updateCheckPanel();
  updateLayoutSummary();
}
function buildPalette() {
  const palette = el("palette");
  const groups = [
    { name: "\u6A5F\u68B0", facilities: MACHINES },
    { name: "\u30B3\u30F3\u30D9\u30A2", facilities: CONVEYORS },
    { name: "\u5009\u5EAB\u7CFB", facilities: WAREHOUSES },
    { name: "\u9001\u96FB", facilities: POWER_LINES }
  ];
  for (const group of groups) {
    const wrap = document.createElement("div");
    wrap.className = "palette-group";
    const name = document.createElement("p");
    name.className = "group-name";
    name.textContent = group.name;
    wrap.appendChild(name);
    const buttons = document.createElement("div");
    buttons.className = "palette-buttons";
    for (const facility of group.facilities) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = facility.name;
      btn.dataset.facilityId = facility.id;
      btn.addEventListener("click", () => {
        manual.armed = facility;
        manual.armedRotation = 0;
        manual.armedPattern = 0;
        manual.selected = -1;
        manualMessage("");
        refreshManual();
      });
      buttons.appendChild(btn);
    }
    wrap.appendChild(buttons);
    palette.appendChild(wrap);
  }
}
function onCanvasTap(cellX, cellY) {
  if (mode !== "manual") return;
  manualMessage("");
  let hit = -1;
  for (let i = manual.placements.length - 1; i >= 0; i--) {
    const r = facilityRect(manual.placements[i]);
    if (cellX >= r.x && cellX < r.x + r.w && cellY >= r.y && cellY < r.y + r.h) {
      hit = i;
      break;
    }
  }
  if (manual.armed) {
    const f = manual.armed;
    if (!canPlace(manual.placements, f, cellX, cellY, manual.armedRotation)) {
      manualMessage("\u305D\u3053\u306B\u306F\u7F6E\u3051\u307E\u305B\u3093\uFF08\u4ED6\u306E\u65BD\u8A2D\u3068\u91CD\u306A\u308B\u3001\u307E\u305F\u306F\u5354\u7D04\u6838\u5FC3\u304C\u65E2\u306B\u3042\u308A\u307E\u3059\uFF09\u3002");
      return;
    }
    const pf = { facility: f, x: cellX, y: cellY, rotation: manual.armedRotation };
    if (isConveyorFacility(f)) pf.conveyorPatternIndex = manual.armedPattern;
    manual.placements.push(pf);
    manual.selected = manual.placements.length - 1;
    refreshManual();
    return;
  }
  if (hit >= 0) {
    manual.selected = hit;
    refreshManual();
    return;
  }
  if (manual.selected >= 0) {
    const pf = manual.placements[manual.selected];
    if (canPlace(manual.placements, pf.facility, cellX, cellY, pf.rotation, manual.selected)) {
      pf.x = cellX;
      pf.y = cellY;
      refreshManual();
    } else {
      manualMessage("\u305D\u3053\u3078\u306F\u79FB\u52D5\u3067\u304D\u307E\u305B\u3093\uFF08\u4ED6\u306E\u65BD\u8A2D\u3068\u91CD\u306A\u308A\u307E\u3059\uFF09\u3002");
    }
    return;
  }
  manual.selected = -1;
  refreshManual();
}
function rotateSelected() {
  const pf = manual.placements[manual.selected];
  if (!pf) {
    manualMessage("\u307E\u305A\u65BD\u8A2D\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    return;
  }
  const rotations = [0, 90, 180, 270];
  const start = rotations.indexOf(pf.rotation);
  for (let step = 1; step <= 3; step++) {
    const next = rotations[(start + step) % 4];
    if (canPlace(manual.placements, pf.facility, pf.x, pf.y, next, manual.selected)) {
      pf.rotation = next;
      manualMessage("");
      refreshManual();
      return;
    }
  }
  manualMessage("\u56DE\u8EE2\u3067\u304D\u307E\u305B\u3093\uFF08\u3069\u306E\u5411\u304D\u3067\u3082\u4ED6\u306E\u65BD\u8A2D\u3068\u91CD\u306A\u308A\u307E\u3059\uFF09\u3002");
}
function cyclePatternSelected() {
  const pf = manual.placements[manual.selected];
  if (!pf) {
    manualMessage("\u307E\u305A\u65BD\u8A2D\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
    return;
  }
  if (!("patterns" in pf.facility)) {
    manualMessage("\u9078\u629E\u4E2D\u306E\u65BD\u8A2D\u306B\u306F\u30D1\u30BF\u30FC\u30F3\u304C\u3042\u308A\u307E\u305B\u3093\u3002");
    return;
  }
  pf.conveyorPatternIndex = ((pf.conveyorPatternIndex ?? 0) + 1) % pf.facility.patterns.length;
  manualMessage("");
  refreshManual();
}
function setMode(next) {
  mode = next;
  el("tabAuto").classList.toggle("active", next === "auto");
  el("tabManual").classList.toggle("active", next === "manual");
  el("autoPanel").hidden = next !== "auto";
  el("manualPanel").hidden = next !== "manual";
  if (next === "auto") {
    if (lastLayout) renderLayout("mapCanvas", lastLayout);
  } else {
    refreshManual();
  }
}
function handoverToManual() {
  if (!lastLayout) design();
  if (!lastLayout) return;
  manual.placements = lastLayout.facilities.map((pf) => ({ ...pf }));
  manual.gridW = Math.max(10, lastLayout.width);
  manual.gridH = Math.max(10, lastLayout.height);
  el("gridWInput").value = String(manual.gridW);
  el("gridHInput").value = String(manual.gridH);
  const select = el("targetItem");
  const rateInput = el("rateInput");
  manual.target = { itemId: select.value || null, ratePerMin: Number(rateInput.value) || null };
  manual.selected = -1;
  manual.armed = null;
  manualMessage("");
  setMode("manual");
}
function doExport() {
  const data = exportLayout(manual.placements, manual.target, manual.issues.length);
  el("ioText").value = JSON.stringify(data, null, 2);
  manualMessage("");
  updateLayoutSummary();
}
async function doCopy() {
  const text = el("ioText");
  if (!text.value) doExport();
  text.select();
  try {
    await navigator.clipboard.writeText(text.value);
    manualMessage("\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F\u3002");
  } catch {
    document.execCommand("copy");
    manualMessage("\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F\u3002");
  }
}
function doDownload() {
  const text = el("ioText");
  if (!text.value) doExport();
  const blob = new Blob([text.value], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "endfield-layout.json";
  a.click();
  URL.revokeObjectURL(url);
}
function doImport() {
  const text = el("ioText").value;
  if (!text.trim()) {
    manualMessage("Import\u3059\u308BJSON\u3092\u8CBC\u308A\u4ED8\u3051\u3066\u304F\u3060\u3055\u3044\u3002");
    return;
  }
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    manualMessage("JSON\u3068\u3057\u3066\u8AAD\u307F\u53D6\u308C\u307E\u305B\u3093\u3067\u3057\u305F\u3002");
    return;
  }
  try {
    const { placements, target } = importLayout(parsed);
    manual.placements = placements;
    manual.target = target;
    const s = summarizePlacements(placements);
    manual.gridW = Math.min(200, Math.max(10, s.width));
    manual.gridH = Math.min(200, Math.max(10, s.height));
    el("gridWInput").value = String(manual.gridW);
    el("gridHInput").value = String(manual.gridH);
    manual.selected = -1;
    manual.armed = null;
    refreshManual();
    manualMessage(`Import\u3057\u307E\u3057\u305F\uFF08\u65BD\u8A2D ${placements.length}\u4EF6\uFF09\u3002`);
  } catch (e) {
    manualMessage(e instanceof Error ? e.message : String(e));
  }
}
window.onload = () => {
  const select = el("targetItem");
  for (const item of ITEMS) {
    if (getRecipesFor(item.id).length === 0) continue;
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name;
    select.appendChild(option);
  }
  select.value = "SC Valley Battery";
  el("designButton").addEventListener("click", design);
  el("toManualButton").addEventListener("click", handoverToManual);
  el("tabAuto").addEventListener("click", () => setMode("auto"));
  el("tabManual").addEventListener("click", () => setMode("manual"));
  buildPalette();
  el("rotateArmedButton").addEventListener("click", () => {
    if (!manual.armed) {
      manualMessage("\u307E\u305A\u30D1\u30EC\u30C3\u30C8\u304B\u3089\u65BD\u8A2D\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
      return;
    }
    manual.armedRotation = (manual.armedRotation + 90) % 360;
    refreshManual();
  });
  el("patternArmedButton").addEventListener("click", () => {
    if (!manual.armed) {
      manualMessage("\u307E\u305A\u30D1\u30EC\u30C3\u30C8\u304B\u3089\u65BD\u8A2D\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
      return;
    }
    if (!("patterns" in manual.armed)) {
      manualMessage("\u9078\u629E\u4E2D\u306E\u65BD\u8A2D\u306B\u306F\u30D1\u30BF\u30FC\u30F3\u304C\u3042\u308A\u307E\u305B\u3093\u3002");
      return;
    }
    manual.armedPattern = (manual.armedPattern + 1) % manual.armed.patterns.length;
    refreshManual();
  });
  el("disarmButton").addEventListener("click", () => {
    manual.armed = null;
    refreshManual();
  });
  el("rotateSelectedButton").addEventListener("click", rotateSelected);
  el("patternSelectedButton").addEventListener("click", cyclePatternSelected);
  el("deleteSelectedButton").addEventListener("click", () => {
    if (manual.selected < 0) {
      manualMessage("\u307E\u305A\u65BD\u8A2D\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
      return;
    }
    manual.placements.splice(manual.selected, 1);
    manual.selected = -1;
    manualMessage("");
    refreshManual();
  });
  el("deselectButton").addEventListener("click", () => {
    manual.selected = -1;
    refreshManual();
  });
  el("gridApplyButton").addEventListener("click", () => {
    const w = Number(el("gridWInput").value);
    const h = Number(el("gridHInput").value);
    const s = summarizePlacements(manual.placements);
    manual.gridW = Math.min(200, Math.max(1, Number.isFinite(w) ? w : manual.gridW, s.width));
    manual.gridH = Math.min(200, Math.max(1, Number.isFinite(h) ? h : manual.gridH, s.height));
    el("gridWInput").value = String(manual.gridW);
    el("gridHInput").value = String(manual.gridH);
    refreshManual();
  });
  el("clearAllButton").addEventListener("click", () => {
    manual.placements = [];
    manual.selected = -1;
    manual.armed = null;
    manualMessage("");
    refreshManual();
  });
  el("exportButton").addEventListener("click", doExport);
  el("copyButton").addEventListener("click", () => void doCopy());
  el("downloadButton").addEventListener("click", doDownload);
  el("importButton").addEventListener("click", doImport);
  el("manualMessage").style.whiteSpace = "pre-line";
  const canvas = el("mapCanvas");
  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const cellX = Math.floor((e.clientX - rect.left) / CELL_SIZE);
    const cellY = Math.floor((e.clientY - rect.top) / CELL_SIZE);
    onCanvasTap(cellX, cellY);
  });
  design();
};
//# sourceMappingURL=index.js.map
