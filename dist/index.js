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
    // 協約貯蔵箱: 3x3・電力5・入力3/出力3。通電中は倉庫へ転送でき、
    // 分流・合流・溢れ吸収にも使える。1箱1アイテム種が原則。
    // (2x2という情報は量産コピーサイト由来の誤り。詳細は
    // docs/protocol-stash-spec.md)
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
  { id: "HC Valley Battery", name: "\u5927\u5BB9\u91CF\u8C37\u5730\u30D0\u30C3\u30C6\u30EA\u30FC" },
  { id: "Buckflower", name: "\u854E\u82B1" },
  { id: "Buckflower Seed", name: "\u854E\u82B1\u306E\u7A2E" },
  { id: "Buckflower Powder", name: "\u854E\u82B1\u7C89\u672B" },
  { id: "Ground Buckflower Powder", name: "\u854E\u82B1\u7D30\u7C89" },
  { id: "Citrome", name: "\u30B7\u30C8\u30ED\u30FC\u30E0" },
  { id: "Citrome Seed", name: "\u30B7\u30C8\u30ED\u30FC\u30E0\u306E\u7A2E" },
  { id: "Citrome Powder", name: "\u30B7\u30C8\u30ED\u30FC\u30E0\u7C89\u672B" },
  { id: "Ground Citrome Powder", name: "\u30B7\u30C8\u30ED\u30FC\u30E0\u7D30\u7C89" },
  { id: "Steel Bottle", name: "\u92FC\u88FD\u30DC\u30C8\u30EB" },
  { id: "Buck Capsule C", name: "\u854E\u82B1\u30AB\u30D7\u30BB\u30EB\u2160" },
  { id: "Buck Capsule B", name: "\u854E\u82B1\u30AB\u30D7\u30BB\u30EB\u2161" },
  { id: "Buck Capsule A", name: "\u854E\u82B1\u30AB\u30D7\u30BB\u30EB\u2162" },
  { id: "Canned Citrome C", name: "\u30B7\u30C8\u30ED\u30FC\u30E0\u306E\u7F36\u8A70\u2160" },
  { id: "Canned Citrome B", name: "\u30B7\u30C8\u30ED\u30FC\u30E0\u306E\u7F36\u8A70\u2161" },
  { id: "Canned Citrome A", name: "\u30B7\u30C8\u30ED\u30FC\u30E0\u306E\u7F36\u8A70\u2162" }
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
  },
  // 回復薬シリーズ (蕎花カプセル / シトロームの缶詰 I〜III)。
  // レシピは AppMedia と ごくらくブログ、Game8 (英語版) で裏取り。
  // I: 粉末5+紫晶製ボトル5、II: 粉末10+鋼製ボトル10、
  // III: 細粉10+鋼製ボトル10、いずれも充填機10秒で1個。
  {
    machineId: "Seed-Picking Unit",
    ingredients: [{ count: 1, itemId: "Buckflower" }],
    producedItemId: "Buckflower Seed",
    producedCount: 2,
    processingTime: 2
  },
  {
    machineId: "Planting Unit",
    ingredients: [{ count: 1, itemId: "Buckflower Seed" }],
    producedItemId: "Buckflower",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Shredding Unit",
    ingredients: [{ count: 1, itemId: "Buckflower" }],
    producedItemId: "Buckflower Powder",
    producedCount: 2,
    processingTime: 2
  },
  {
    machineId: "Grinding Unit",
    ingredients: [
      { count: 2, itemId: "Buckflower Powder" },
      { count: 1, itemId: "Sandleaf Powder" }
    ],
    producedItemId: "Ground Buckflower Powder",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Seed-Picking Unit",
    ingredients: [{ count: 1, itemId: "Citrome" }],
    producedItemId: "Citrome Seed",
    producedCount: 2,
    processingTime: 2
  },
  {
    machineId: "Planting Unit",
    ingredients: [{ count: 1, itemId: "Citrome Seed" }],
    producedItemId: "Citrome",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Shredding Unit",
    ingredients: [{ count: 1, itemId: "Citrome" }],
    producedItemId: "Citrome Powder",
    producedCount: 2,
    processingTime: 2
  },
  {
    machineId: "Grinding Unit",
    ingredients: [
      { count: 2, itemId: "Citrome Powder" },
      { count: 1, itemId: "Sandleaf Powder" }
    ],
    producedItemId: "Ground Citrome Powder",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Moulding Unit",
    ingredients: [{ count: 2, itemId: "Steel" }],
    producedItemId: "Steel Bottle",
    producedCount: 1,
    processingTime: 2
  },
  {
    machineId: "Filling Unit",
    ingredients: [
      { count: 5, itemId: "Buckflower Powder" },
      { count: 5, itemId: "Amethyst Bottle" }
    ],
    producedItemId: "Buck Capsule C",
    producedCount: 1,
    processingTime: 10
  },
  {
    machineId: "Filling Unit",
    ingredients: [
      { count: 10, itemId: "Buckflower Powder" },
      { count: 10, itemId: "Steel Bottle" }
    ],
    producedItemId: "Buck Capsule B",
    producedCount: 1,
    processingTime: 10
  },
  {
    machineId: "Filling Unit",
    ingredients: [
      { count: 10, itemId: "Ground Buckflower Powder" },
      { count: 10, itemId: "Steel Bottle" }
    ],
    producedItemId: "Buck Capsule A",
    producedCount: 1,
    processingTime: 10
  },
  {
    machineId: "Filling Unit",
    ingredients: [
      { count: 5, itemId: "Citrome Powder" },
      { count: 5, itemId: "Amethyst Bottle" }
    ],
    producedItemId: "Canned Citrome C",
    producedCount: 1,
    processingTime: 10
  },
  {
    machineId: "Filling Unit",
    ingredients: [
      { count: 10, itemId: "Citrome Powder" },
      { count: 10, itemId: "Steel Bottle" }
    ],
    producedItemId: "Canned Citrome B",
    producedCount: 1,
    processingTime: 10
  },
  {
    machineId: "Filling Unit",
    ingredients: [
      { count: 10, itemId: "Ground Citrome Powder" },
      { count: 10, itemId: "Steel Bottle" }
    ],
    producedItemId: "Canned Citrome A",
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
function planProductionExact(target, requestedPerMin) {
  const base = planProduction(target, requestedPerMin);
  const rate = new Fraction(requestedPerMin, 60);
  const { machineCounts, rawRates } = propagate(target, rate);
  const recipes = [];
  let totalMachines = 0;
  let totalPower = 0;
  for (const [recipe, countF] of machineCounts) {
    const exact = countF.toNumber();
    const count = Math.max(1, Math.ceil(exact - 1e-9));
    const utilizations = [];
    let remaining = exact;
    for (let i = 0; i < count; i++) {
      const u = Math.min(1, remaining);
      utilizations.push(u);
      remaining -= u;
    }
    recipes.push({ recipe, count, utilization: exact / count, utilizations, surplusRate: 0 });
    totalMachines += count;
    totalPower += count * getMachine(recipe.machineId).powerRequired;
  }
  return {
    ...base,
    requestedRate: requestedPerMin / 60,
    outputRate: requestedPerMin / 60,
    balanced: false,
    balancedScale: 1,
    recipes,
    rawInputs: [...rawRates.entries()].map(([item, r]) => ({ item, rate: r.toNumber() })),
    surplus: [],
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

// src/hub.ts
var HUB_PATTERNS = [
  { id: "valley-core-fixed", name: "\u56DB\u53F7\u8C37\u5730\u30FB\u4E2D\u67A2\u30A8\u30EA\u30A2\uFF08\u5916\u5468\u56FA\u5B9A\u30FBL\u5B57\u578B\u30FB\u534A\u5206\u306F\u7BC4\u56F2\u5916\uFF09", placement: "fixed-perimeter", shape: "L\u5B57\u578B\uFF08\u4E0A\u8FBA+\u5DE6\u8FBA\uFF09", baseRequired: false, sectionLimit: null, edges: ["top", "left"], insideDepth: 2, permanentObstacle: true, areaSide: 70, areaSideConfirmed: false },
  { id: "valley-sub-fixed", name: "\u56DB\u53F7\u8C37\u5730\u30FB\u305D\u306E\u4ED6\u30A8\u30EA\u30A2\uFF08\u5916\u5468\u56FA\u5B9A\u30FB\u4E00\u8FBA\u306E\u307F\u30FB\u534A\u5206\u306F\u7BC4\u56F2\u5916\uFF09", placement: "fixed-perimeter", shape: "\u4E00\u8FBA\u306E\u307F\uFF08\u4E0A\u8FBA\uFF09", baseRequired: false, sectionLimit: null, edges: ["top"], insideDepth: 2, permanentObstacle: true, areaSide: 40, areaSideConfirmed: false },
  { id: "wuling-city-free", name: "\u6B66\u9675\u57CE\uFF08\u81EA\u7531\u914D\u7F6E\u30FB\u90E8\u54C1\u4E0A\u965025\uFF09", placement: "free", shape: "\u81EA\u7531", baseRequired: true, sectionLimit: 25, edges: [], insideDepth: 4, permanentObstacle: false, areaSide: 80, areaSideConfirmed: true },
  { id: "wuling-jingyu-free", name: "\u6B66\u9675\u30FB\u666F\u7389\u8C37\uFF08\u81EA\u7531\u914D\u7F6E\u30FB\u90E8\u54C1\u4E0A\u965012\uFF09", placement: "free", shape: "\u81EA\u7531", baseRequired: true, sectionLimit: 12, edges: [], insideDepth: 4, permanentObstacle: false, areaSide: 50, areaSideConfirmed: true },
  { id: "wuling-shouso-free", name: "\u6B66\u9675\u30FB\u9996\u790E\uFF08\u81EA\u7531\u914D\u7F6E\u30FB\u90E8\u54C1\u4E0A\u965012\uFF09", placement: "free", shape: "\u81EA\u7531", baseRequired: true, sectionLimit: 12, edges: [], insideDepth: 4, permanentObstacle: false, areaSide: 50, areaSideConfirmed: true }
];
function hubPattern(id) {
  return HUB_PATTERNS.find((p) => p.id === id) ?? HUB_PATTERNS[2];
}
function completeFixedHub(facilities, width, height, patternId) {
  const pat = hubPattern(patternId);
  if (pat.placement !== "fixed-perimeter") return { facilities: [...facilities], width, height };
  const hubIds = /* @__PURE__ */ new Set(["Depot Bus Port", "Depot Bus Section", "Depot Unloader", "Depot Loader"]);
  if (!facilities.some((pf) => hubIds.has(pf.facility.id))) {
    return { facilities: [...facilities], width, height };
  }
  const depth = pat.insideDepth;
  const out = DEPOT_BUS_SECTION.h - depth;
  const belt = (x, y, from, to) => {
    for (const rotation of [0, 90, 180, 270]) {
      const idx = BELT.patterns.findIndex(
        (pattern) => pattern.length === 1 && rotateDirection(pattern[0].from, rotation) === from && rotateDirection(pattern[0].to, rotation) === to
      );
      if (idx >= 0) return { facility: BELT, x, y, rotation, conveyorPatternIndex: idx };
    }
    return { facility: BELT, x, y, rotation: 0, conveyorPatternIndex: 0 };
  };
  const kept = [];
  const bridges = [];
  for (const pf of facilities) {
    if (pf.facility.id === "Depot Bus Port" || pf.facility.id === "Depot Bus Section") continue;
    if (pf.facility.id === "Depot Unloader" || pf.facility.id === "Depot Loader") {
      const isLoader = pf.facility.id === "Depot Loader";
      if (pf.rotation === 0 && (pf.y === 4 || pf.y === depth)) {
        if (!pat.edges.includes("top")) return null;
        if (pf.y === 4) {
          bridges.push(belt(pf.x + 1, 3, isLoader ? "bottom" : "top", isLoader ? "top" : "bottom"));
          bridges.push(belt(pf.x + 1, 4, isLoader ? "bottom" : "top", isLoader ? "top" : "bottom"));
        }
        kept.push({ ...pf, y: depth });
        continue;
      }
      if (pf.rotation === 270 && (pf.x === 4 || pf.x === depth)) {
        if (!pat.edges.includes("left")) return null;
        if (pf.x === 4) {
          bridges.push(belt(3, pf.y + 1, isLoader ? "right" : "left", isLoader ? "left" : "right"));
          bridges.push(belt(4, pf.y + 1, isLoader ? "right" : "left", isLoader ? "left" : "right"));
        }
        kept.push({ ...pf, x: depth });
        continue;
      }
      return null;
    }
    kept.push(pf);
  }
  const sections = [];
  let newWidth = width;
  let newHeight = height;
  const side = pat.areaSide ?? Infinity;
  if (pat.edges.includes("top")) {
    for (let x = -6; x < width; x += DEPOT_BUS_SECTION.w) {
      sections.push({ facility: DEPOT_BUS_SECTION, x, y: -out, rotation: 0 });
      newWidth = Math.max(newWidth, Math.min(x + DEPOT_BUS_SECTION.w, Math.max(width, side)));
    }
  }
  if (pat.edges.includes("left")) {
    for (let y = depth; y < height; y += DEPOT_BUS_SECTION.w) {
      sections.push({ facility: DEPOT_BUS_SECTION, x: -out, y, rotation: 90 });
      newHeight = Math.max(newHeight, Math.min(y + DEPOT_BUS_SECTION.w, Math.max(height, side)));
    }
  }
  const occupied = /* @__PURE__ */ new Set();
  for (const pf of [...kept, ...bridges]) {
    const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) occupied.add(`${pf.x + dx},${pf.y + dy}`);
  }
  for (const pf of sections) {
    const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const cx = pf.x + dx;
        const cy = pf.y + dy;
        if (cx >= 0 && cy >= 0 && occupied.has(`${cx},${cy}`)) return null;
      }
    }
  }
  return { facilities: [...sections, ...kept, ...bridges], width: newWidth, height: newHeight };
}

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
function hubNetworkState(placements, patternId) {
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
  const fixed = hubPattern(patternId).placement === "fixed-perimeter";
  for (const i of hubIndices) {
    if (fixed || placements[i].facility.id === "Depot Bus Port") {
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
  const pat = hubPattern(result.hubPattern);
  const fixed = pat.placement === "fixed-perimeter";
  const out = 4 - pat.insideDepth;
  for (const pf of result.facilities) {
    const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
    const isFixedSection = fixed && pf.facility.id === "Depot Bus Section";
    const allowedNegX = isFixedSection && pf.rotation === 90 ? -out : isFixedSection && pf.y === -out ? -6 : 0;
    const allowedNegY = isFixedSection && pf.rotation === 0 ? -out : 0;
    if (pf.x < allowedNegX || pf.y < allowedNegY) {
      errors.push(`\u8CA0\u5EA7\u6A19\u306E\u65BD\u8A2D: ${pf.facility.name} (${pf.x},${pf.y})`);
    }
    if (!isFixedSection && (pf.x + w > result.width || pf.y + h > result.height)) {
      errors.push(`\u5916\u63A5\u77E9\u5F62\u304B\u3089\u306F\u307F\u51FA\u3059\u65BD\u8A2D: ${pf.facility.name} (${pf.x},${pf.y}) ${w}x${h} (\u7533\u544A ${result.width}x${result.height})`);
    }
    minX = Math.min(minX, Math.max(pf.x, 0));
    minY = Math.min(minY, Math.max(pf.y, 0));
    maxX = Math.max(maxX, isFixedSection ? Math.min(pf.x + w - 1, result.width - 1) : pf.x + w - 1);
    maxY = Math.max(maxY, isFixedSection ? Math.min(pf.y + h - 1, result.height - 1) : pf.y + h - 1);
  }
  if (pat.areaSide !== null && (result.width > pat.areaSide || result.height > pat.areaSide)) {
    errors.push(`\u30DE\u30C3\u30D7\u56FA\u5B9A\u30B5\u30A4\u30BA\u8D85\u904E: ${result.width}x${result.height} > ${pat.areaSide}x${pat.areaSide} (${pat.name}${pat.areaSideConfirmed ? "" : "\u3001\u30B5\u30A4\u30BA\u306F\u53C2\u8003\u5024"})`);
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
  const DELTA2 = {
    top: { dx: 0, dy: -1 },
    bottom: { dx: 0, dy: 1 },
    left: { dx: -1, dy: 0 },
    right: { dx: 1, dy: 0 }
  };
  const OPP2 = { top: "bottom", bottom: "top", left: "right", right: "left" };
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
      const nx = p.x + DELTA2[p.dir].dx;
      const ny = p.y + DELTA2[p.dir].dy;
      const j = cellIdx.get(`${nx},${ny}`);
      if (j === void 0 || j === i) continue;
      const inp = map.getInputs(placements[j]).find((q) => q.x === nx && q.y === ny && q.dir === OPP2[p.dir]);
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
  const { activeHubs } = hubNetworkState(placements, result.hubPattern);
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
  {
    const cores = placements.filter((pf) => pf.facility.id === "Agreement Core").length;
    if (cores !== 1) errors.push(`\u5354\u7D04\u6838\u5FC3\u306F1\u3064\u3060\u3051\u8A2D\u7F6E\u3055\u308C\u307E\u3059 (\u73FE\u5728${cores}\u500B)`);
  }
  {
    const pat = hubPattern(result.hubPattern);
    const sections = placements.filter((pf) => pf.facility.id === "Depot Bus Section");
    const bases = placements.filter((pf) => pf.facility.id === "Depot Bus Port");
    if (pat.placement === "fixed-perimeter") {
      if (bases.length > 0) errors.push(`${pat.name}\u3067\u306F\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u57FA\u790E\u306F\u5B58\u5728\u3057\u307E\u305B\u3093 (\u56FA\u5B9A\u90E8\u54C1\u304C\u65E2\u8A2D)`);
      const usesHub = sections.length > 0 || placements.some((pf) => pf.facility.id === "Depot Unloader" || pf.facility.id === "Depot Loader");
      if (usesHub) {
        const out = 4 - pat.insideDepth;
        const topCover = new Array(result.width).fill(false);
        const leftCover = new Array(result.height).fill(false);
        for (let y = 0; y < Math.min(pat.insideDepth, result.height); y++) leftCover[y] = true;
        for (const pf of sections) {
          if (pf.rotation === 0 && pf.y === -out && pat.edges.includes("top")) {
            for (let x = Math.max(pf.x, 0); x < Math.min(pf.x + 8, result.width); x++) topCover[x] = true;
          } else if (pf.rotation === 90 && pf.x === -out && pat.edges.includes("left")) {
            for (let y = Math.max(pf.y, 0); y < Math.min(pf.y + 8, result.height); y++) leftCover[y] = true;
          } else {
            errors.push(`\u56FA\u5B9A\u30CF\u30D6\u90E8\u54C1\u304C${pat.shape} (\u4E0A\u8FBA y=${-out}${pat.edges.includes("left") ? ` / \u5DE6\u8FBA x=${-out}` : ""}) \u306B\u3042\u308A\u307E\u305B\u3093: (${pf.x},${pf.y}) \u56DE\u8EE2${pf.rotation}`);
          }
        }
        if (pat.edges.includes("top") && topCover.some((c) => !c)) errors.push(`\u56FA\u5B9A\u30CF\u30D6\u306E\u4E0A\u8FBA\u306B\u6B20\u3051\u304C\u3042\u308A\u307E\u3059 (\u5E38\u8A2D\u969C\u5BB3\u7269\u3068\u3057\u3066\u7AEF\u304B\u3089\u7AEF\u307E\u3067\u5FC5\u8981)`);
        if (pat.edges.includes("left") && leftCover.some((c) => !c)) errors.push(`\u56FA\u5B9A\u30CF\u30D6\u306E\u5DE6\u8FBA\u306B\u6B20\u3051\u304C\u3042\u308A\u307E\u3059 (\u5E38\u8A2D\u969C\u5BB3\u7269\u3068\u3057\u3066\u7AEF\u304B\u3089\u7AEF\u307E\u3067\u5FC5\u8981)`);
      }
    } else {
      if (sections.length > 0 && bases.length === 0) errors.push(`${pat.name}\u3067\u306F\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u57FA\u790E\u304C\u8D77\u70B9\u3068\u3057\u3066\u5FC5\u8981\u3067\u3059`);
      if (pat.sectionLimit !== null && sections.length > pat.sectionLimit)
        errors.push(`\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u90E8\u54C1\u304C${pat.name}\u306E\u4E0A\u9650${pat.sectionLimit}\u500B\u3092\u8D85\u3048\u3066\u3044\u307E\u3059 (${sections.length}\u500B)`);
    }
  }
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

// src/progress.ts
function* mapSteps(steps, map) {
  let r = steps.next();
  while (!r.done) {
    yield map(r.value);
    r = steps.next();
  }
  return r.value;
}
var suspendedMs = 0;
function activeNow() {
  return Date.now() - suspendedMs;
}
function addSuspended(ms) {
  if (ms > 0) suspendedMs += ms;
}

// src/router.ts
var BRIDGE_COST = 3;
var TURN_COST = 2;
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
var BRIDGE_FLAG = 100;
function searchRouteOnce(enter, startX, startY, startDir, goalX, goalY, goalDir, opts, cellPenalty, dupOut) {
  const maxCost = opts.maxCost;
  const bounds = opts.bounds ?? null;
  const enterInfo = (x, y, travelDir) => {
    const info = enter(x, y, travelDir);
    if (info < 0 || !cellPenalty) return info;
    return info + (cellPenalty.get(key(x, y)) ?? 0);
  };
  const DIR_INDEX2 = { top: 0, bottom: 1, left: 2, right: 3 };
  const DIR_NAME = ["top", "bottom", "left", "right"];
  const DX = [0, 0, -1, 1];
  const DY = [-1, 1, 0, 0];
  const TURN_L = [2, 3, 1, 0];
  const TURN_R = [3, 2, 0, 1];
  const startInfo = enterInfo(startX, startY, startDir);
  if (startInfo < 0) return null;
  const startBridge = startInfo >= BRIDGE_FLAG;
  const startCost = startBridge ? startInfo - BRIDGE_FLAG : startInfo;
  const open = [];
  const bw = bounds ? bounds.maxX - bounds.minX + 1 : 0;
  const bh = bounds ? bounds.maxY - bounds.minY + 1 : 0;
  const useArray = bounds !== null && bw * bh <= 65536 && startX >= bounds.minX && startX <= bounds.maxX && startY >= bounds.minY && startY <= bounds.maxY;
  const bestArr = useArray ? acquireBestScratch(bw * bh * 8) : null;
  const touched = [];
  const bestMap = useArray ? null : /* @__PURE__ */ new Map();
  const stateKey = (x, y, di, bridge) => useArray ? ((x - bounds.minX) * bh + (y - bounds.minY)) * 8 + di * 2 + (bridge ? 1 : 0) : ((x + 4096) * 8192 + (y + 4096)) * 8 + di * 2 + (bridge ? 1 : 0);
  const getBest = (k) => bestArr ? bestArr[k] : bestMap.get(k) ?? Infinity;
  const setBest = (k, v) => {
    if (bestArr) {
      if (bestArr[k] === Infinity) touched.push(k);
      bestArr[k] = v;
    } else bestMap.set(k, v);
  };
  const releaseScratch = () => {
    if (!bestArr) return;
    for (const k of touched) bestArr[k] = Infinity;
  };
  const pushState = (x, y, di, bridge, cost, parent) => {
    const k = stateKey(x, y, di, bridge);
    if (getBest(k) <= cost) return;
    setBest(k, cost);
    open.push({ x, y, di, bridge, cost, f: cost + Math.abs(x - goalX) + Math.abs(y - goalY), parent });
    let i = open.length - 1;
    while (i > 0) {
      const p = i - 1 >> 1;
      if (open[p].f <= open[i].f) break;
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
        if (l < open.length && open[l].f < open[m].f) m = l;
        if (r < open.length && open[r].f < open[m].f) m = r;
        if (m === i) break;
        const tmp = open[m];
        open[m] = open[i];
        open[i] = tmp;
        i = m;
      }
    }
    return top;
  };
  const startDi = DIR_INDEX2[startDir];
  const goalDi = DIR_INDEX2[goalDir];
  pushState(startX, startY, startDi, startBridge, startCost, null);
  if (!startBridge) {
    pushState(startX, startY, TURN_L[startDi], false, startCost + TURN_COST, null);
    pushState(startX, startY, TURN_R[startDi], false, startCost + TURN_COST, null);
  }
  while (open.length > 0) {
    const cur = popState();
    if (cur.cost > getBest(stateKey(cur.x, cur.y, cur.di, cur.bridge))) continue;
    if (cur.cost > maxCost) continue;
    if (cur.x === goalX && cur.y === goalY && cur.di === goalDi) {
      const cells = [];
      const conversions = [];
      let node = cur;
      while (node) {
        cells.unshift({ x: node.x, y: node.y, dir: DIR_NAME[node.di] });
        if (node.bridge) conversions.push({ x: node.x, y: node.y });
        node = node.parent;
      }
      const seen = /* @__PURE__ */ new Set();
      let dup = false;
      for (const c of cells) {
        const k = (c.x + 4096) * 8192 + (c.y + 4096);
        if (seen.has(k)) {
          dup = true;
          break;
        }
        seen.add(k);
      }
      if (dup) {
        dupOut.cells = cells;
        releaseScratch();
        return null;
      }
      releaseScratch();
      return { cells, conversions, cost: cur.cost };
    }
    const nx = cur.x + DX[cur.di];
    const ny = cur.y + DY[cur.di];
    if (bounds && (nx < bounds.minX || nx > bounds.maxX || ny < bounds.minY || ny > bounds.maxY)) continue;
    const info = enterInfo(nx, ny, DIR_NAME[cur.di]);
    if (info < 0) continue;
    const bridge = info >= BRIDGE_FLAG;
    const baseCost = cur.cost + (bridge ? info - BRIDGE_FLAG : info);
    pushState(nx, ny, cur.di, bridge, baseCost, cur);
    if (!bridge) {
      pushState(nx, ny, TURN_L[cur.di], false, baseCost + TURN_COST, cur);
      pushState(nx, ny, TURN_R[cur.di], false, baseCost + TURN_COST, cur);
    }
  }
  releaseScratch();
  return null;
}
var bestScratch = null;
function acquireBestScratch(size) {
  if (!bestScratch || bestScratch.length < size) {
    bestScratch = new Float64Array(size).fill(Infinity);
  }
  return bestScratch;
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
function* selectBestRouteSteps(candidates, tryRoute, opts = {}) {
  const score = opts.score ?? ((route, c) => route.cost + BRIDGE_SELECT_EXTRA * route.conversions.length + (c.penalty ?? 0));
  const sorted = [...candidates].sort((a, b) => a.lowerBound - b.lowerBound);
  const minBound = sorted.length > 0 ? sorted[0].lowerBound : Infinity;
  const maxTries = opts.maxTries ?? sorted.length;
  const maxEvals = opts.maxEvals ?? Infinity;
  const earlyExit = opts.earlyExit ?? true;
  const improveEvals = opts.improveEvals ?? Infinity;
  let best = null;
  let bestTie = Infinity;
  let evals = 0;
  let evalsAtFirstBest = -1;
  let lastYieldAt = 0;
  for (const c of sorted.slice(0, maxTries)) {
    if (best && c.lowerBound >= best.selCost) break;
    if (evals >= maxEvals) break;
    if (best && evalsAtFirstBest >= 0 && evals - evalsAtFirstBest >= improveEvals) break;
    evals++;
    const nowMs = activeNow();
    if (nowMs - lastYieldAt >= 8) {
      lastYieldAt = nowMs;
      yield { stage: "\u914D\u7DDA\u5019\u88DC\u8A55\u4FA1", detail: `${evals}\u4EF6\u76EE` };
    }
    const route = tryRoute(c);
    if (!route) continue;
    const selCost = score(route, c);
    if (best && selCost > best.selCost) continue;
    const tie = opts.tieBreak ? opts.tieBreak(route, c) : 0;
    if (!best || selCost < best.selCost || selCost === best.selCost && tie < bestTie) {
      if (!best) evalsAtFirstBest = evals;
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
  /**
   * 配置・配線を許す範囲の一辺。マップ固定サイズ (areaSide) が
   * あればそれ、無ければ区画上限。固定80のまま配線すると、小さい
   * マップでもベルトが範囲外へ逃げて外接が膨らむ (アンカー固定)。
   * セル配列のストライドは PLOT_WIDTH のままにし、範囲判定だけを
   * w/h で行う。
   */
  w;
  h;
  /** 供給トランク列。核心位置から導出する (placeInfra が設定) */
  trunkCols = /* @__PURE__ */ new Set();
  constructor(side = PLOT_WIDTH) {
    this.w = Math.min(PLOT_WIDTH, Math.max(16, side));
    this.h = Math.min(PLOT_HEIGHT, Math.max(16, side));
  }
  /** 協約核心の位置と搬入専用列 (placeInfra が設定する) */
  coreX = CORE_X;
  deliveryColX = DELIVERY_COL_X;
  state = new Uint8Array(PLOT_WIDTH * PLOT_HEIGHT);
  /** 機械を置けないセル (インフラ前面・搬入予約など) */
  machineBlock = new Uint8Array(PLOT_WIDTH * PLOT_HEIGHT);
  belts = /* @__PURE__ */ new Map();
  bridges = /* @__PURE__ */ new Map();
  idx(x, y) {
    return y * PLOT_WIDTH + x;
  }
  inBounds(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }
  at(x, y) {
    return this.state[this.idx(x, y)];
  }
  setSolidRect(x, y, w, h) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        if (this.inBounds(x + dx, y + dy)) this.state[this.idx(x + dx, y + dy)] = CELL_SOLID;
      }
    }
  }
  clearRect(x, y, w, h) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        if (this.inBounds(x + dx, y + dy)) this.state[this.idx(x + dx, y + dy)] = CELL_FREE;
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
    if (x < 0 || y < 0 || x + w > this.w || y + h > this.h) return false;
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
      if (!delivery && x === grid.deliveryColX) return -1;
      if (!delivery && y === CORE_FRONT_ROW_Y && x >= grid.coreX) return -1;
      let cost = 1;
      if (soft && (x < soft.x0 || x > soft.x1 || y < soft.y0 || y > soft.y1)) cost += outsidePenalty;
      if ((opts.trunkCols ?? grid.trunkCols).has(x)) cost += opts.trunkPenalty ?? 0;
      if (opts.supplyChannel && !(opts.channelCells?.has(key2(x, y)) ?? false)) cost += 1.2;
      return cost;
    }
    if (opts.relaxed && (st === CELL_BELT || st === CELL_BRIDGE)) return 6;
    if (st === CELL_BELT) {
      const info = grid.belts.get(key2(x, y));
      if (!info) return -1;
      if (OPPOSITE[info.from] !== info.to) return -1;
      const axisVertical = info.to === "top" || info.to === "bottom";
      const travelVertical = travelDir === "top" || travelDir === "bottom";
      if (axisVertical === travelVertical) return -1;
      return BRIDGE_COST + BRIDGE_FLAG;
    }
    return -1;
  };
  return searchRoute(enter, startX, startY, startDir, goalX, goalY, goalDir, {
    bounds: { minX: 0, maxX: grid.w - 1, minY: 0, maxY: grid.h - 1 },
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
    if (s) {
      push({ kind: "stage", item, flow: demand.flow, from: s.inst, to: demand.consumer });
      return true;
    }
    const total = pool.reduce((sum, x) => sum + x.flow, 0);
    if (total < demand.flow - 1e-9) return false;
    let remaining = demand.flow;
    while (remaining > 1e-9 && pool.length > 0) {
      const slot = pool[0];
      const flow = Math.min(slot.flow, remaining);
      push({ kind: "stage", item, flow, from: slot.inst, to: demand.consumer });
      slot.flow -= flow;
      remaining -= flow;
      if (slot.flow <= 1e-9) pool.shift();
    }
    return remaining <= 1e-9;
  };
  const loopItems = /* @__PURE__ */ new Set();
  for (const rp of plan.recipes) {
    const loop = getPlantLoop(rp.recipe.producedItemId);
    if (loop) loopItems.add(loop.plantItem);
  }
  for (const plantItem of loopItems) {
    const loop = getPlantLoop(plantItem);
    const seedItem = loop.seedItem;
    const seedSlotsByPicker = /* @__PURE__ */ new Map();
    for (const s of [...suppliesByItem.get(seedItem) ?? []].sort((a, b) => byStageIndex(a.inst, b.inst))) {
      const list = seedSlotsByPicker.get(s.inst) ?? [];
      list.push(s);
      seedSlotsByPicker.set(s.inst, list);
    }
    const seedPool = [];
    for (let round = 0; ; round++) {
      let added = false;
      for (const list of seedSlotsByPicker.values()) {
        if (round < list.length) {
          seedPool.push(list[round]);
          added = true;
        }
      }
      if (!added) break;
    }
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
function placeInfra(grid, blockTrunks = true, supplySlots = 30, coreX = CORE_X, supplySpines = [], hubPatternId) {
  grid.coreX = coreX;
  grid.deliveryColX = Math.min(grid.w - 1, coreX + AGREEMENT_CORE.w);
  grid.trunkCols = new Set(
    [5, 24, 48, 68].map((tx) => Math.round(tx * grid.w / PLOT_WIDTH)).filter((tx) => tx > 0 && tx < grid.w && tx !== grid.deliveryColX)
  );
  const pat = hubPattern(hubPatternId);
  const fixed = pat.placement === "fixed-perimeter";
  if (fixed) supplySpines = [];
  const unloadersNeeded = Math.max(0, supplySlots - 3);
  const freeOffered = unloadersNeeded > 0 ? unloadersNeeded + 2 : 0;
  const topUnloaders = unloadersNeeded === 0 ? 0 : fixed ? pat.edges.includes("left") ? 16 : Math.max(16, unloadersNeeded) : Math.ceil(freeOffered * 0.6);
  const leftUnloaders = unloadersNeeded === 0 || fixed && !pat.edges.includes("left") ? 0 : fixed ? supplySlots > 20 ? 18 : 10 : freeOffered - topUnloaders;
  const topSections = fixed ? Math.ceil(Math.max(0, grid.w - 4) / DEPOT_BUS_SECTION.w) : Math.min(Math.ceil(topUnloaders / 2), Math.max(1, Math.floor((coreX - 4) / DEPOT_BUS_SECTION.w)));
  const leftSections = Math.min(Math.ceil(leftUnloaders / 2), Math.max(0, Math.floor((grid.h - 4) / DEPOT_BUS_SECTION.w)));
  const facilities = [];
  const sources = [];
  facilities.push({ facility: DEPOT_BUS_PORT, x: 0, y: 0, rotation: 0 });
  grid.setSolidRect(0, 0, DEPOT_BUS_PORT.w, DEPOT_BUS_PORT.h);
  for (let i = 0, sx = 4; i < topSections; i++, sx += DEPOT_BUS_SECTION.w) {
    facilities.push({ facility: DEPOT_BUS_SECTION, x: sx, y: 0, rotation: 0 });
    grid.setSolidRect(sx, 0, DEPOT_BUS_SECTION.w, DEPOT_BUS_SECTION.h);
  }
  for (let i = 0, sy = 4; i < leftSections; i++, sy += DEPOT_BUS_SECTION.w) {
    facilities.push({ facility: DEPOT_BUS_SECTION, x: 0, y: sy, rotation: 90 });
    grid.setSolidRect(0, sy, DEPOT_BUS_SECTION.h, DEPOT_BUS_SECTION.w);
  }
  if (fixed && pat.edges.includes("top")) grid.setSolidRect(0, 0, grid.w, pat.insideDepth);
  if (fixed && pat.edges.includes("left")) grid.setSolidRect(0, 0, pat.insideDepth, grid.h);
  facilities.push({ facility: AGREEMENT_CORE, x: coreX, y: CORE_Y, rotation: 0 });
  grid.setSolidRect(coreX, CORE_Y, AGREEMENT_CORE.w, AGREEMENT_CORE.h);
  for (const p of globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.outputs, coreX, CORE_Y, 0)) {
    sources.push({ kind: "core", port: p, item: null, remaining: BELT_RATE2, unloader: null, used: false });
  }
  const deliveryPorts = globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.inputs, coreX, CORE_Y, 0).sort((a, b) => (a.dir === "bottom" ? 0 : 1) - (b.dir === "bottom" ? 0 : 1));
  const spreadPick = (positions, count) => {
    if (positions.length <= count) return positions;
    if (count <= 1) return positions.slice(0, count);
    const picked = [];
    for (let i = 0; i < count; i++) {
      const p = positions[Math.round(i * (positions.length - 1) / (count - 1))];
      if (!picked.includes(p)) picked.push(p);
    }
    return picked;
  };
  {
    const hubLen = 4 + topSections * DEPOT_BUS_SECTION.w;
    const positions = [];
    for (let ox = leftSections > 0 ? 4 : 0; ox + DEPOT_UNLOADER.w <= Math.min(grid.w, hubLen); ox += DEPOT_UNLOADER.w) {
      positions.push(ox);
    }
    for (const ox of spreadPick(positions, topUnloaders)) {
      const pf = { facility: DEPOT_UNLOADER, x: ox, y: 4, rotation: 0 };
      const port = globalPorts(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, DEPOT_UNLOADER.outputs, ox, 4, 0)[0];
      sources.push({ kind: "unloader", port, item: null, remaining: BELT_RATE2, unloader: pf, used: false });
    }
  }
  {
    const hubLen = 4 + leftSections * DEPOT_BUS_SECTION.w;
    const positions = [];
    for (let oy = 4; oy + DEPOT_UNLOADER.w <= Math.min(grid.h, hubLen); oy += DEPOT_UNLOADER.w) {
      positions.push(oy);
    }
    for (const oy of spreadPick(positions, leftUnloaders)) {
      const pf = { facility: DEPOT_UNLOADER, x: 4, y: oy, rotation: 270 };
      const port = globalPorts(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, DEPOT_UNLOADER.outputs, 4, oy, 270)[0];
      sources.push({ kind: "unloader", port, item: null, remaining: BELT_RATE2, unloader: pf, used: false });
    }
  }
  const spineSectionsEach = Math.floor((grid.h - 4) / DEPOT_BUS_SECTION.w);
  if (pat.sectionLimit !== null && topSections + leftSections + supplySpines.length * spineSectionsEach > pat.sectionLimit) {
    supplySpines = [];
  }
  supplySpines = supplySpines.filter((hubX) => hubX - 1 >= 0 && hubX + 5 <= grid.w);
  if (supplySpines.length > 0) {
    for (const hubX of supplySpines) {
      for (let sy = 4; sy + DEPOT_BUS_SECTION.w <= grid.h; sy += DEPOT_BUS_SECTION.w) {
        facilities.push({ facility: DEPOT_BUS_SECTION, x: hubX, y: sy, rotation: 90 });
        grid.setSolidRect(hubX, sy, DEPOT_BUS_SECTION.h, DEPOT_BUS_SECTION.w);
        for (const oy of [sy + 1, sy + 4]) {
          const leftPf = { facility: DEPOT_UNLOADER, x: hubX - 1, y: oy, rotation: 90 };
          const leftPort = globalPorts(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, DEPOT_UNLOADER.outputs, hubX - 1, oy, 90)[0];
          sources.push({ kind: "unloader", port: leftPort, item: null, remaining: BELT_RATE2, unloader: leftPf, used: false });
          const rightPf = { facility: DEPOT_UNLOADER, x: hubX + 4, y: oy, rotation: 270 };
          const rightPort = globalPorts(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, DEPOT_UNLOADER.outputs, hubX + 4, oy, 270)[0];
          sources.push({ kind: "unloader", port: rightPort, item: null, remaining: BELT_RATE2, unloader: rightPf, used: false });
        }
      }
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
  grid.blockRect(grid.deliveryColX, 0, 1, grid.h);
  grid.blockRect(coreX, CORE_FRONT_ROW_Y, AGREEMENT_CORE.w, 1);
  if (blockTrunks) for (const tx of grid.trunkCols) grid.blockRect(tx, 0, 1, grid.h);
  return { facilities, sources, deliveryPorts, coreX };
}
function* placeMachinesLattice(grid, plan, instances, cols = 9, pitchX = 7, pitchY = 7, originX = 8, originY = 7) {
  const loopKind = /* @__PURE__ */ new Map();
  for (const rp of plan.recipes) {
    const loop = getPlantLoop(rp.recipe.producedItemId);
    if (loop) {
      loopKind.set(loop.seedRecipe, 0);
      loopKind.set(loop.plantRecipe, 1);
    }
  }
  const ordered = [...instances].sort(
    (a, b) => b.stage - a.stage || (loopKind.get(a.recipe) ?? 2) - (loopKind.get(b.recipe) ?? 2) || instances.indexOf(a) - instances.indexOf(b)
  );
  let slot = 0;
  for (const inst of ordered) {
    const m = getMachine(inst.recipe.machineId);
    let done = false;
    while (!done && slot < cols * 12) {
      const x = originX + slot % cols * pitchX;
      const y = originY + Math.floor(slot / cols) * pitchY;
      slot++;
      if (grid.canPlaceMachine(x, y, m.w, m.h)) {
        inst.x = x;
        inst.y = y;
        inst.rotation = 0;
        inst.w = m.w;
        inst.h = m.h;
        inst.placed = true;
        grid.setSolidRect(x, y, m.w, m.h);
        done = true;
      }
    }
    yield {
      stage: "\u6A5F\u68B0\u914D\u7F6E",
      detail: `${instances.filter((i) => i.placed).length}/${instances.length}\u53F0`,
      fraction: 0.1 * instances.filter((i) => i.placed).length / Math.max(1, instances.length)
    };
  }
}
function* placeMachinesBands(grid, plan, instances, gapX = 3, gapY = 4, originX = 8, maxX = 68, startY = 7, bandOrder = 0) {
  const loopKind = /* @__PURE__ */ new Map();
  for (const rp of plan.recipes) {
    const loop = getPlantLoop(rp.recipe.producedItemId);
    if (loop) {
      loopKind.set(loop.seedRecipe, 0);
      loopKind.set(loop.plantRecipe, 1);
    }
  }
  const groups = [];
  for (const rp of plan.recipes) {
    const items = instances.filter((i) => i.recipe === rp.recipe);
    if (items.length === 0) continue;
    const m = getMachine(rp.recipe.machineId);
    groups.push({
      recipe: rp.recipe,
      stage: items[0].stage,
      items,
      w: m.w,
      h: m.h,
      width: items.length * (m.w + gapX) - gapX
    });
  }
  groups.sort((a, b) => {
    const base = b.stage - a.stage || (loopKind.get(a.recipe) ?? 2) - (loopKind.get(b.recipe) ?? 2);
    if (base !== 0) return base;
    const ai = plan.recipes.findIndex((r) => r.recipe === a.recipe);
    const bi = plan.recipes.findIndex((r) => r.recipe === b.recipe);
    if (bandOrder === 1) return bi - ai;
    if (bandOrder === 2) return b.width - a.width || ai - bi;
    if (bandOrder === 3) return a.width - b.width || ai - bi;
    return ai - bi;
  });
  let y = startY;
  let band = [];
  let bandWidth = 0;
  let bandHeight = 0;
  const flush = function* () {
    if (band.length === 0) return;
    let x = originX;
    for (const group of band) {
      for (const inst of group.items) {
        if (grid.canPlaceMachine(x, y, group.w, group.h)) {
          inst.x = x;
          inst.y = y;
          inst.rotation = 0;
          inst.w = group.w;
          inst.h = group.h;
          inst.placed = true;
          grid.setSolidRect(x, y, group.w, group.h);
        }
        x += group.w + gapX;
        yield {
          stage: "\u6A5F\u68B0\u914D\u7F6E",
          detail: `${instances.filter((i) => i.placed).length}/${instances.length}\u53F0`,
          fraction: 0.1 * instances.filter((i) => i.placed).length / Math.max(1, instances.length)
        };
      }
      x += gapX;
    }
    y += bandHeight + gapY;
    band = [];
    bandWidth = 0;
    bandHeight = 0;
  };
  for (const group of groups) {
    if (group.width > maxX - originX) {
      yield* flush();
      let x = originX;
      let rowY = y;
      for (const inst of group.items) {
        if (x + group.w > maxX) {
          x = originX;
          rowY += group.h + gapY;
        }
        if (grid.canPlaceMachine(x, rowY, group.w, group.h)) {
          inst.x = x;
          inst.y = rowY;
          inst.rotation = 0;
          inst.w = group.w;
          inst.h = group.h;
          inst.placed = true;
          grid.setSolidRect(x, rowY, group.w, group.h);
        }
        x += group.w + gapX;
        yield {
          stage: "\u6A5F\u68B0\u914D\u7F6E",
          detail: `${instances.filter((i) => i.placed).length}/${instances.length}\u53F0`,
          fraction: 0.1 * instances.filter((i) => i.placed).length / Math.max(1, instances.length)
        };
      }
      y = rowY + group.h + gapY;
      continue;
    }
    if (band.length > 0 && bandWidth + gapX + group.width > maxX - originX) yield* flush();
    band.push(group);
    bandWidth += (band.length > 1 ? gapX : 0) + group.width;
    bandHeight = Math.max(bandHeight, group.h);
  }
  yield* flush();
}
function* placeMachinesColumns(grid, plan, instances, columnHeight = 40, gapX = 2, gapY = 1, originX = 8, startY = 7) {
  const loopKind = /* @__PURE__ */ new Map();
  for (const rp of plan.recipes) {
    const loop = getPlantLoop(rp.recipe.producedItemId);
    if (loop) {
      loopKind.set(loop.seedRecipe, 0);
      loopKind.set(loop.plantRecipe, 1);
    }
  }
  const groups = [];
  for (const rp of plan.recipes) {
    const items = instances.filter((i) => i.recipe === rp.recipe);
    if (items.length === 0) continue;
    const m = getMachine(rp.recipe.machineId);
    const { w, h } = getRotatedDimensions(m.w, m.h, 90);
    groups.push({ recipe: rp.recipe, stage: items[0].stage, items, w, h });
  }
  groups.sort((a, b) => {
    const base = b.stage - a.stage || (loopKind.get(a.recipe) ?? 2) - (loopKind.get(b.recipe) ?? 2);
    if (base !== 0) return base;
    const ai = plan.recipes.findIndex((r) => r.recipe === a.recipe);
    const bi = plan.recipes.findIndex((r) => r.recipe === b.recipe);
    return ai - bi;
  });
  let x = originX;
  for (const group of groups) {
    const capacity = Math.max(1, Math.floor((columnHeight + gapY) / (group.h + gapY)));
    const subCols = Math.ceil(group.items.length / capacity);
    const perCol = Math.ceil(group.items.length / subCols);
    for (let c = 0; c < subCols; c++) {
      let y = startY;
      for (const inst of group.items.slice(c * perCol, (c + 1) * perCol)) {
        if (grid.canPlaceMachine(x, y, group.w, group.h)) {
          inst.x = x;
          inst.y = y;
          inst.rotation = 90;
          inst.w = group.w;
          inst.h = group.h;
          inst.placed = true;
          grid.setSolidRect(x, y, group.w, group.h);
        }
        y += group.h + gapY;
        yield {
          stage: "\u6A5F\u68B0\u914D\u7F6E",
          detail: `${instances.filter((i) => i.placed).length}/${instances.length}\u53F0`,
          fraction: 0.1 * instances.filter((i) => i.placed).length / Math.max(1, instances.length)
        };
      }
      x += group.w + gapX;
    }
  }
}
function* placeMachinesRows(grid, plan, instances, gapX = 2, gapY = 4, originX = 8, maxX = 68, startY = 7, orderMode = 0, subset) {
  const loopKind = /* @__PURE__ */ new Map();
  const loopGroup = /* @__PURE__ */ new Map();
  for (const rp of plan.recipes) {
    const loop = getPlantLoop(rp.recipe.producedItemId);
    if (loop) {
      loopKind.set(loop.seedRecipe, 0);
      loopKind.set(loop.plantRecipe, 1);
      const seedCount = Math.max(1, instances.filter((i) => i.recipe === loop.seedRecipe).length);
      for (const inst of instances) {
        if (inst.recipe === loop.seedRecipe) loopGroup.set(inst, inst.index);
        else if (inst.recipe === loop.plantRecipe) loopGroup.set(inst, inst.index % seedCount);
      }
    }
  }
  const produced = new Set(plan.recipes.map((rp) => rp.recipe.producedItemId));
  const rawConsumer = (inst) => inst.recipe.ingredients.some((ing) => !produced.has(ing.itemId)) ? 0 : 1;
  const consumerStage = /* @__PURE__ */ new Map();
  for (const rp of plan.recipes) {
    const st = instances.find((i) => i.recipe === rp.recipe)?.stage ?? 0;
    for (const ing of rp.recipe.ingredients) {
      const cur = consumerStage.get(ing.itemId);
      if (cur === void 0 || st < cur) consumerStage.set(ing.itemId, st);
    }
  }
  const effStage = (inst) => {
    if (orderMode === 3 && rawConsumer(inst) === 0) return inst.stage + 1;
    if (orderMode === 4) {
      const cs = consumerStage.get(inst.recipe.producedItemId);
      if (cs !== void 0) return Math.min(inst.stage, cs + 1);
    }
    return inst.stage;
  };
  const ordered = [...subset ?? instances].sort(
    (a, b) => (orderMode === 1 ? rawConsumer(a) - rawConsumer(b) : 0) || effStage(b) - effStage(a) || (loopKind.has(a.recipe) ? 0 : 1) - (loopKind.has(b.recipe) ? 0 : 1) || (loopGroup.get(a) ?? 0) - (loopGroup.get(b) ?? 0) || (loopKind.get(a.recipe) ?? 2) - (loopKind.get(b.recipe) ?? 2) || instances.indexOf(a) - instances.indexOf(b)
  );
  let x = originX;
  let y = startY;
  let rowH = 0;
  for (const inst of ordered) {
    const m = getMachine(inst.recipe.machineId);
    if (x + m.w > maxX && x > originX) {
      x = originX;
      y += rowH + gapY;
      rowH = 0;
    }
    let placedHere = false;
    for (let guard = 0; guard < 200 && !placedHere; guard++) {
      if (x + m.w > maxX && x > originX) {
        x = originX;
        y += rowH + gapY;
        rowH = 0;
        continue;
      }
      if (grid.canPlaceMachine(x, y, m.w, m.h)) {
        inst.x = x;
        inst.y = y;
        inst.rotation = 0;
        inst.w = m.w;
        inst.h = m.h;
        inst.placed = true;
        grid.setSolidRect(x, y, m.w, m.h);
        placedHere = true;
      } else {
        x += 1;
      }
    }
    x += m.w + gapX;
    rowH = Math.max(rowH, m.h);
    yield {
      stage: "\u6A5F\u68B0\u914D\u7F6E",
      detail: `${instances.filter((i) => i.placed).length}/${instances.length}\u53F0`,
      fraction: 0.1 * instances.filter((i) => i.placed).length / Math.max(1, instances.length)
    };
  }
}
function* placeMachinesModules(grid, plan, instances, moduleCount = 3, gapX = 2, gapY = 4, originX = 6, maxX = 77, startY = 7, supplySpines = false) {
  const modules = Array.from({ length: moduleCount }, () => []);
  const byRecipe = /* @__PURE__ */ new Map();
  for (const inst of instances) {
    const list = byRecipe.get(inst.recipe) ?? [];
    list.push(inst);
    byRecipe.set(inst.recipe, list);
  }
  for (const list of byRecipe.values()) {
    list.forEach((inst, i) => modules[i % moduleCount].push(inst));
  }
  if (supplySpines && moduleCount >= 2) {
    const sliceW2 = Math.max(12, Math.floor((maxX - originX) / moduleCount) - 8);
    for (let m = 0; m < moduleCount; m++) {
      const ox = originX - 1 + m * (sliceW2 + 8);
      yield* placeMachinesRows(grid, plan, instances, gapX, gapY, ox, ox + sliceW2, startY, 4, modules[m]);
    }
    return;
  }
  const sliceW = Math.floor((maxX - originX) / moduleCount);
  for (let m = 0; m < moduleCount; m++) {
    const ox = originX + m * (sliceW + 1);
    yield* placeMachinesRows(grid, plan, instances, gapX, gapY, ox, ox + sliceW, startY, 4, modules[m]);
  }
}
function* placeMachines(grid, plan, instances, links) {
  const placedCount = () => instances.filter((i) => i.placed).length;
  const tick = () => ({
    stage: "\u6A5F\u68B0\u914D\u7F6E",
    detail: `${placedCount()}/${instances.length}\u53F0`,
    fraction: 0.1 * placedCount() / Math.max(1, instances.length)
  });
  yield tick();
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
    return globalPorts(m.w, m.h, ports, inst.x, inst.y, inst.rotation).map((p) => {
      const fx = p.x + DIR_DELTA[p.dir].dx;
      const fy = p.y + DIR_DELTA[p.dir].dy;
      return grid.inBounds(fx, fy) ? fy * PLOT_WIDTH + fx : -1;
    });
  };
  const supplyTargets = /* @__PURE__ */ new Set();
  for (const tx of grid.trunkCols) {
    for (let y = 0; y < grid.h; y++) supplyTargets.add(y * PLOT_WIDTH + tx);
  }
  for (let x = 0; x < grid.w; x++) {
    for (let y = 0; y <= 5; y++) supplyTargets.add(y * PLOT_WIDTH + x);
  }
  const deliveryTargets = /* @__PURE__ */ new Set();
  for (let y = 0; y < grid.h; y++) deliveryTargets.add(y * PLOT_WIDTH + grid.deliveryColX);
  for (let x = grid.coreX; x < grid.w; x++) deliveryTargets.add(CORE_FRONT_ROW_Y * PLOT_WIDTH + x);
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
    const compOf = (k) => k >= 0 ? label[k] : -1;
    const compsOf = (cells) => {
      const comps = /* @__PURE__ */ new Set();
      for (const k of cells) {
        const c = compOf(k);
        if (c >= 0) comps.add(c);
      }
      return comps;
    };
    const shares = (a, bComps) => {
      for (const k of a) {
        const c = compOf(k);
        if (c >= 0 && bComps.has(c)) return true;
      }
      return false;
    };
    const supplyComps = compsOf(supplyTargets);
    const deliveryComps = compsOf(deliveryTargets);
    for (const p of stagePairs) {
      if (!p.from.placed || !p.to.placed) continue;
      if (!shares(frontCellsOf(p.from, "out"), compsOf(frontCellsOf(p.to, "in")))) return false;
    }
    for (const inst of instances) {
      if (!inst.placed) continue;
      if (inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) {
        if (!shares(frontCellsOf(inst, "in"), supplyComps)) return false;
      }
      if (inst.stage === 0) {
        if (!shares(frontCellsOf(inst, "out"), deliveryComps)) return false;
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
    const footprint = instances.reduce((sum, i) => sum + i.w * i.h, 0);
    const estSide = Math.min(grid.h, Math.max(24, Math.ceil(Math.sqrt(footprint) * 1.6)));
    const y = Math.min(grid.h - 6, Math.max(14, estSide - 6));
    let cursor = 6;
    for (const inst of stage0) {
      yield tick();
      const m = getMachine(inst.recipe.machineId);
      if (grid.canPlaceMachine(cursor, y, m.w, m.h)) {
        commit(inst, cursor, y, 0);
        cursor += m.w + Math.max(4, Math.floor(estSide / Math.max(1, stage0.length)) - m.w);
        continue;
      }
      let placedHere = false;
      for (let x = 0; x + m.w <= grid.w && !placedHere; x++) {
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
      for (let x = cursor; x + pm.w <= grid.w - 2; x++) {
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
          for (let x = 6; x + planter.w <= grid.w - 2 && !done; x++) {
            if (commitChecked(planter, x, 12, 0)) done = true;
          }
        }
      });
      cursor = px + Math.max(10, pm.w + 7);
    }
    for (const planter of planters) {
      if (planter.placed) continue;
      let done = false;
      for (let x = 6; x + planter.w <= grid.w - 2 && !done; x++) {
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
      yield tick();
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
        yield tick();
        if (commitChecked(inst, cand.x, cand.y, cand.rotation)) {
          placedOk = true;
          break;
        }
      }
      if (placedOk) continue;
      let done = false;
      let checks = 0;
      for (let y = 5; y < grid.h && !done && checks < 160; y++) {
        yield tick();
        for (let x = 0; x < grid.w && !done && checks < 160; x++) {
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
        for (let y = 5; y < grid.h && !done; y++) {
          for (let x = 0; x < grid.w && !done; x++) {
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
function overCtxDeadline(ctx) {
  return ctx.deadlineAt !== void 0 && activeNow() > ctx.deadlineAt;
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
  if (siblings.some((l) => l.flow < BELT_RATE2 - 1e-9)) {
    const committedSibling = items.find((it) => it.fixed !== null && it.link !== link);
    if (committedSibling) {
      const p = sortedPorts[committedSibling.fixed];
      if (portCapacityOk(ctx, instPortKey(self, side, p), link.flow)) return p;
    }
    let portIdx = 0;
    let packed = 0;
    for (const it of items) {
      while (portIdx < sortedPorts.length && (packed + it.link.flow > BELT_RATE2 + 1e-9 || !portCapacityOk(ctx, instPortKey(self, side, sortedPorts[portIdx]), it.link.flow))) {
        portIdx++;
        packed = 0;
      }
      if (portIdx >= sortedPorts.length) return null;
      if (it.link === link) return sortedPorts[portIdx];
      packed += it.link.flow;
    }
    return null;
  }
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
function* findRouteForLink(ctx, links, link, maxCost) {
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
      x1: Math.min(grid.w - 1, Math.max(...all.map((p) => p.x)) + margin),
      y1: Math.min(grid.h - 1, Math.max(...all.map((p) => p.y)) + margin)
    };
    outsidePenalty = 1.5;
  }
  const desFrom = link.kind === "stage" ? designatePort(ctx, links, link, "out") : null;
  const desTo = link.kind === "stage" ? designatePort(ctx, links, link, "in") : null;
  const penaltyOf = (pair) => (desFrom && (pair.from.x !== desFrom.x || pair.from.y !== desFrom.y) ? ORDER_PENALTY : 0) + (desTo && (pair.to.x !== desTo.x || pair.to.y !== desTo.y) ? ORDER_PENALTY : 0);
  const isDelivery = link.kind === "delivery";
  const outsideVariants = isDelivery ? [1.5, 0.15, 0] : [outsidePenalty];
  const candidates = [];
  pairs.sort((a, b) => a.dist + penaltyOf(a) - (b.dist + penaltyOf(b)));
  for (const pair of pairs.slice(0, 48)) {
    for (const outside of outsideVariants) {
      candidates.push({ value: { pair, outside }, lowerBound: pair.dist + penaltyOf(pair), penalty: penaltyOf(pair) });
    }
  }
  const best = yield* selectBestRouteSteps(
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
        channelCells: ctx.channelCells,
        trunkCols: ctx.trunkCols,
        cellPenalty: ctx.cellPenalty ?? null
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
      // 成功後の改善探索は最初の成功から2件まで。最初の成功は
      // 大抵1件目で得られ、成功後の探索が評価回数の大半を占める
      // ため、ここを縛ると速度が戻る。成功前の候補は削らない。
      improveEvals: 2,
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
function* tryRouteLink(ctx, links, link, maxCost) {
  if (link.cells) return true;
  const found = yield* findRouteForLink(ctx, links, link, maxCost);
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
  const usable = ctx.infra.sources.filter((s) => {
    const fx = s.port.x + DIR_DELTA[s.port.dir].dx;
    const fy = s.port.y + DIR_DELTA[s.port.dir].dy;
    return fx >= 0 && fx < ctx.grid.w && fy >= 0 && fy < ctx.grid.h && fx !== ctx.grid.deliveryColX;
  });
  const pairs = [];
  for (const link of supplies) {
    for (const source of usable) {
      const dist = Math.abs(source.port.x - link.to.x) + Math.abs(source.port.y - link.to.y);
      pairs.push({ link, source, dist });
    }
  }
  pairs.sort((a, b) => a.dist - b.dist || a.link.id - b.link.id);
  for (const { link, source } of pairs) {
    if (link.source) continue;
    if (source.item !== null && source.item !== link.item) continue;
    if (source.remaining < link.flow - 1e-9) continue;
    source.item = link.item;
    source.remaining -= link.flow;
    link.source = source;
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
function* routePass(ctx, links, failedFirst, maxCost, round = 0) {
  const hash = (l) => {
    let h = (links.indexOf(l) + 1) * 2654435761 + round * 40503;
    h ^= h >> 13;
    h = h * 1274126177 >>> 0;
    return h;
  };
  const kindRank = (l) => ctx.routeOrder === "stage-first" ? l.kind === "stage" ? 0 : l.kind === "supply" ? 1 : l.kind === "delivery" ? 2 : 3 : ctx.routeOrder === "short-first" ? 0 : l.kind === "supply" ? 0 : l.kind === "stage" ? 1 : l.kind === "delivery" ? 2 : 3;
  const anchorDist = (l) => {
    if (l.from && l.to) return Math.abs(l.from.x - l.to.x) + Math.abs(l.from.y - l.to.y);
    if (l.source && l.to) return Math.abs(l.source.port.x - l.to.x) + Math.abs(l.source.port.y - l.to.y);
    if (l.from) return Math.abs(ctx.grid.coreX - l.from.x) + Math.abs(CORE_Y - l.from.y);
    return 0;
  };
  const sliceOf = (l) => {
    const x = l.to?.x ?? l.from?.x ?? 0;
    return Math.max(0, Math.floor((x - 6) / 24));
  };
  const ordered = [...links].sort((a, b) => {
    const fa = failedFirst.has(a) ? 0 : 1;
    const fb = failedFirst.has(b) ? 0 : 1;
    if (fa !== fb) return fa - fb;
    if (ctx.routeOrder === "long-first" && round === 0) {
      return anchorDist(b) - anchorDist(a);
    }
    if (ctx.routeOrder === "modules" && round === 0) {
      const sa = sliceOf(a);
      const sb = sliceOf(b);
      if (sa !== sb) return sa - sb;
      return anchorDist(a) - anchorDist(b);
    }
    if (round % 4 === 3) return hash(a) - hash(b);
    const ka = kindRank(a);
    const kb = kindRank(b);
    if (ka !== kb) return round % 4 === 2 ? kb - ka : ka - kb;
    return round % 4 === 1 ? anchorDist(b) - anchorDist(a) : anchorDist(a) - anchorDist(b);
  });
  let routedIndex = 0;
  for (const l of ordered) {
    if (overCtxDeadline(ctx)) break;
    routedIndex++;
    yield { stage: "\u914D\u7DDA", detail: `${routedIndex}/${ordered.length}\u672C`, fraction: routedIndex / Math.max(1, ordered.length) };
    const mc = l.kind === "supply" || l.kind === "surplus" ? maxCost * 2 : l.kind === "delivery" ? maxCost * 3 : maxCost;
    yield* mapSteps(tryRouteLink(ctx, links, l, mc), () => ({
      stage: "\u914D\u7DDA",
      detail: `${routedIndex}/${ordered.length}\u672C`,
      fraction: routedIndex / Math.max(1, ordered.length)
    }));
  }
}
var ROUTE_RETRY_BUDGET_MS = 3e4;
function* negotiatedRoute(ctx, links, f, maxCost, penalty) {
  yield { stage: "\u914D\u7DDA", detail: "\u4EA4\u6E09\u578B\u914D\u7DDA" };
  const pairs = enumeratePairs(ctx, f).filter((p) => portCapacityOk(ctx, p.fromKey, f.flow) && portCapacityOk(ctx, p.toKey, f.flow)).sort((a, b) => a.dist - b.dist).slice(0, 12);
  let bestPath = null;
  for (const pair of pairs) {
    const res = routePorts(ctx.grid, pair.from, pair.to, {
      maxCost: maxCost * 2,
      delivery: f.kind === "delivery",
      softRect: ctx.softRect,
      outsidePenalty: 0.15,
      supplyChannel: f.kind === "supply",
      channelCells: ctx.channelCells,
      trunkCols: ctx.trunkCols,
      cellPenalty: penalty,
      relaxed: true
    });
    if (res && (!bestPath || res.cost < bestPath.cost)) bestPath = res;
  }
  if (!bestPath) return false;
  const blockerIds = /* @__PURE__ */ new Set();
  for (const c of bestPath.cells) {
    const k = key2(c.x, c.y);
    const belt = ctx.grid.belts.get(k);
    if (belt && belt.link !== f.id) blockerIds.add(belt.link);
    const bridge = ctx.grid.bridges.get(k);
    if (bridge) {
      if (bridge.vLink !== f.id) blockerIds.add(bridge.vLink);
      if (bridge.hLink !== f.id) blockerIds.add(bridge.hLink);
    }
  }
  const blockers = links.filter((l) => blockerIds.has(l.id) && l.cells);
  if (blockers.length === 0 || blockers.length > 24) return false;
  const before = snapshotRoutes(ctx, links);
  for (const b of blockers) releaseLink(ctx, b);
  if (!(yield* tryRouteLink(ctx, links, f, maxCost * 2))) {
    restoreRoutes(ctx, before);
    return false;
  }
  for (const c of f.cells ?? []) {
    const k = key2(c.x, c.y);
    penalty.set(k, (penalty.get(k) ?? 0) + 4);
  }
  ctx.cellPenalty = penalty;
  const ordered = [...blockers].sort((a, b) => (a.cells?.length ?? 0) - (b.cells?.length ?? 0));
  let allOk = true;
  for (const b of ordered) {
    if (!(yield* tryRouteLink(ctx, links, b, maxCost * 2))) {
      allOk = false;
      break;
    }
  }
  ctx.cellPenalty = null;
  if (!allOk) {
    restoreRoutes(ctx, before);
    return false;
  }
  return true;
}
function* routeAll(ctx, links, maxCost = 220, retryBudgetMs = ROUTE_RETRY_BUDGET_MS) {
  let startedAt = activeNow();
  yield* mapSteps(routePass(ctx, links, /* @__PURE__ */ new Set(), maxCost), (p) => ({
    stage: "\u914D\u7DDA",
    detail: p.detail,
    fraction: 0.1 + 0.12 * (p.fraction ?? 0)
  }));
  startedAt = activeNow();
  const earlyPenalty = /* @__PURE__ */ new Map();
  for (let round = 0; round < 24 && !overCtxDeadline(ctx); round++) {
    if (activeNow() - startedAt > retryBudgetMs) break;
    const failedLinks = links.filter((l) => !l.cells);
    if (failedLinks.length === 0) break;
    let progressed = false;
    for (const f of failedLinks) {
      yield {
        stage: "\u914D\u7DDA",
        detail: `\u4EA4\u6E09\u578B\u914D\u7DDA${round + 1}/\u6700\u592724\u56DE\u30FB\u672A\u914D\u7DDA ${failedLinks.length}\u672C`,
        fraction: 0.23
      };
      if (yield* negotiatedRoute(ctx, links, f, maxCost, earlyPenalty)) progressed = true;
    }
    if (!progressed) break;
  }
  let best = snapshotRoutes(ctx, links);
  const maxRounds = 60;
  for (let round = 0; round < maxRounds && best.failures > 0 && !overCtxDeadline(ctx); round++) {
    if (activeNow() - startedAt > retryBudgetMs) break;
    const failed = new Set(links.filter((l) => !l.cells));
    clearAllRoutes(ctx, links);
    yield* mapSteps(routePass(ctx, links, failed, maxCost, round + 1), (p) => ({
      stage: "\u914D\u7DDA",
      detail: `\u914D\u7DDA\u518D\u8A66\u884C${round + 1}/\u6700\u5927${maxRounds}\u56DE\u30FB${p.detail ?? ""}\u30FB\u672A\u914D\u7DDA ${best.failures}\u672C`,
      fraction: 0.22 + 0.06 * ((round + (p.fraction ?? 0)) / 5)
    }));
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
  for (let round = 0; round < 8 && !overCtxDeadline(ctx); round++) {
    if (activeNow() - startedAt > retryBudgetMs) break;
    let progressed = false;
    const failedLinks = links.filter((l) => !l.cells);
    let ripIndex = 0;
    for (const f of failedLinks) {
      ripIndex++;
      yield {
        stage: "\u914D\u7DDA",
        detail: `\u5C40\u6240\u5F15\u304D\u76F4\u3057${round + 1}/\u6700\u59278\u56DE\u30FB${ripIndex}/${failedLinks.length}\u672C`,
        fraction: 0.28 + 0.02 * ((round + ripIndex / Math.max(1, failedLinks.length)) / 3)
      };
      const ripTick = () => ({
        stage: "\u914D\u7DDA",
        detail: `\u5C40\u6240\u5F15\u304D\u76F4\u3057${round + 1}/\u6700\u59278\u56DE\u30FB${ripIndex}/${failedLinks.length}\u672C`,
        fraction: 0.28 + 0.02 * ((round + ripIndex / Math.max(1, failedLinks.length)) / 3)
      });
      if (yield* mapSteps(ripUpForLink(ctx, links, f, maxCost), ripTick)) progressed = true;
    }
    if (!progressed) break;
  }
  const penalty = /* @__PURE__ */ new Map();
  for (let round = 0; round < 24 && !overCtxDeadline(ctx); round++) {
    if (activeNow() - startedAt > retryBudgetMs) break;
    const failedLinks = links.filter((l) => !l.cells);
    if (failedLinks.length === 0) break;
    let progressed = false;
    for (const f of failedLinks) {
      yield {
        stage: "\u914D\u7DDA",
        detail: `\u4EA4\u6E09\u578B\u914D\u7DDA${round + 1}/\u6700\u592724\u56DE\u30FB\u672A\u914D\u7DDA ${failedLinks.length}\u672C`,
        fraction: 0.29
      };
      if (yield* negotiatedRoute(ctx, links, f, maxCost, penalty)) progressed = true;
    }
    if (!progressed) break;
  }
}
var REASSIGN_MAX_PROBES = 128;
function* reassignProducers(ctx, links, maxCost) {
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
  const startedAt = activeNow();
  const tick = () => ({
    stage: "\u751F\u7523\u8005\u518D\u5272\u5F53\u3066",
    detail: `\u30D7\u30ED\u30FC\u30D6 ${probes}/\u6700\u5927${REASSIGN_MAX_PROBES}\u56DE`,
    fraction: 0.3 + 0.08 * Math.min(1, probes / REASSIGN_MAX_PROBES)
  });
  const probeCost = function* (producer, link) {
    probes++;
    const old = link.from;
    link.from = producer;
    const found = yield* mapSteps(findRouteForLink(ctx, links, link, maxCost), tick);
    link.from = old;
    return found ? found.res.cost : Infinity;
  };
  let improved = true;
  let guard = 0;
  while (improved && guard++ < 8) {
    improved = false;
    for (const link of stageLinks) {
      yield tick();
      if (link.cells) continue;
      if (probes > REASSIGN_MAX_PROBES || activeNow() - startedAt > 2e4 || overCtxDeadline(ctx)) return;
      const cur = link.from;
      const cands = stageLinks.filter(
        (other) => other !== link && other.from !== cur && other.from.recipe === cur.recipe && other.from.recipe.producedItemId === link.item && frontGap(other.from, link.to) < frontGap(cur, link.to)
      );
      for (const other of cands) {
        yield tick();
        if (probes > REASSIGN_MAX_PROBES || activeNow() - startedAt > 2e4 || overCtxDeadline(ctx)) return;
        const otherProducer = other.from;
        const before = snapshotRoutes(ctx, links);
        releaseLink(ctx, link);
        releaseLink(ctx, other);
        const curTotal = (yield* probeCost(cur, link)) + (yield* probeCost(otherProducer, other));
        const swappedTotal = (yield* probeCost(otherProducer, link)) + (yield* probeCost(cur, other));
        if (swappedTotal < curTotal - 1e-9) {
          link.from = otherProducer;
          other.from = cur;
          const okA = yield* mapSteps(tryRouteLink(ctx, links, link, maxCost), tick);
          const okB = yield* mapSteps(tryRouteLink(ctx, links, other, maxCost), tick);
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
function* ripUpForLink(ctx, links, f, maxCost) {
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
  if (blockers.length === 0 || blockers.length > 120) return false;
  const before = snapshotRoutes(ctx, links);
  for (const b of blockers) releaseLink(ctx, b);
  if (!(yield* tryRouteLink(ctx, links, f, maxCost * 2))) {
    restoreRoutes(ctx, before);
    return false;
  }
  for (const b of blockers) {
    if (!(yield* tryRouteLink(ctx, links, b, maxCost * 2))) {
      restoreRoutes(ctx, before);
      return false;
    }
  }
  return true;
}
function* improveLayout(ctx, instances, links, budgetMs, seed = 0) {
  const grid = ctx.grid;
  const startedAt = activeNow();
  let evaluated = 0;
  const withinBudget = () => activeNow() - startedAt < budgetMs;
  const tick = () => {
    const elapsedMs = activeNow() - startedAt;
    return {
      stage: "\u5C40\u6240\u6539\u826F",
      detail: `\u8A08\u7B97\u6642\u9593 ${(elapsedMs / 1e3).toFixed(1)}/${(budgetMs / 1e3).toFixed(0)}\u79D2\u30FB\u79FB\u52D5\u8A55\u4FA1${evaluated}\u56DE`,
      fraction: 0.38 + 0.47 * Math.min(1, elapsedMs / Math.max(1, budgetMs))
    };
  };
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
  const powerRisk = () => {
    const W = grid.w;
    const H = grid.h;
    const prefix = new Int32Array((W + 1) * (H + 1));
    for (let y = 0; y < H - 1; y++) {
      let rowSum = 0;
      for (let x = 0; x < W - 1; x++) {
        const free2 = grid.at(x, y) === CELL_FREE && grid.at(x + 1, y) === CELL_FREE && grid.at(x, y + 1) === CELL_FREE && grid.at(x + 1, y + 1) === CELL_FREE ? 1 : 0;
        rowSum += free2;
        prefix[(y + 1) * (W + 1) + x + 1] = prefix[y * (W + 1) + x + 1] + rowSum;
      }
    }
    const rectSum = (x0, y0, x1, y1) => {
      x0 = Math.max(0, x0);
      y0 = Math.max(0, y0);
      x1 = Math.min(W - 2, x1);
      y1 = Math.min(H - 2, y1);
      if (x1 < x0 || y1 < y0) return 0;
      return prefix[(y1 + 1) * (W + 1) + x1 + 1] - prefix[y0 * (W + 1) + x1 + 1] - prefix[(y1 + 1) * (W + 1) + x0] + prefix[y0 * (W + 1) + x0];
    };
    let risk = 0;
    for (const inst of instances) {
      if (!inst.placed) continue;
      if (rectSum(inst.x - 6, inst.y - 6, inst.x + inst.w + 4, inst.y + inst.h + 4) === 0) risk++;
    }
    return risk;
  };
  const floodStamp = new Int32Array(PLOT_WIDTH * PLOT_HEIGHT);
  let floodGen = 0;
  const enclosedEmpty = () => {
    let minX = grid.w;
    let minY = grid.h;
    let maxX = -1;
    let maxY = -1;
    let occupied = 0;
    for (let y = 0; y < grid.h; y++) {
      for (let x = 0; x < grid.w; x++) {
        if (grid.state[y * PLOT_WIDTH + x] === CELL_FREE) continue;
        occupied++;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
    if (occupied === 0) return 0;
    floodGen++;
    const stack = [];
    const pushFree = (x, y) => {
      if (x < minX - 1 || y < minY - 1 || x > maxX + 1 || y > maxY + 1) return;
      if (x < 0 || y < 0 || x >= grid.w || y >= grid.h) {
        return;
      }
      const idx = y * PLOT_WIDTH + x;
      if (floodStamp[idx] === floodGen || grid.state[idx] !== CELL_FREE) return;
      floodStamp[idx] = floodGen;
      stack.push(idx);
    };
    for (let x = minX - 1; x <= maxX + 1; x++) {
      pushFree(x, minY - 1);
      pushFree(x, maxY + 1);
    }
    for (let y = minY; y <= maxY; y++) {
      pushFree(minX - 1, y);
      pushFree(maxX + 1, y);
    }
    let exterior = 0;
    while (stack.length > 0) {
      const idx = stack.pop();
      exterior++;
      const x = idx % PLOT_WIDTH;
      const y = idx / PLOT_WIDTH | 0;
      pushFree(x + 1, y);
      pushFree(x - 1, y);
      pushFree(x, y + 1);
      pushFree(x, y - 1);
    }
    const bboxArea = (maxX - minX + 1) * (maxY - minY + 1);
    let ringFree = 0;
    for (let x = minX - 1; x <= maxX + 1; x++) {
      for (const y of [minY - 1, maxY + 1]) {
        if (x >= 0 && y >= 0 && x < grid.w && y < grid.h && grid.state[y * PLOT_WIDTH + x] === CELL_FREE) ringFree++;
      }
    }
    for (let y = minY; y <= maxY; y++) {
      for (const x of [minX - 1, maxX + 1]) {
        if (x >= 0 && y >= 0 && x < grid.w && y < grid.h && grid.state[y * PLOT_WIDTH + x] === CELL_FREE) ringFree++;
      }
    }
    return Math.max(0, bboxArea - occupied - (exterior - ringFree));
  };
  const totalCost = () => {
    const unrouted = unroutedTotal();
    return unrouted * 1e5 + (unrouted === 0 ? powerRisk() * 5e3 : 0) + beltCellsTotal() + grid.bridges.size * 4 + machineBBoxArea() * 0.5 + (unrouted === 0 ? enclosedEmpty() * 0.3 : 0);
  };
  const frontCache = /* @__PURE__ */ new Map();
  const refreshFront = (inst) => {
    const m = getMachine(inst.recipe.machineId);
    frontCache.set(
      inst,
      globalPorts(m.w, m.h, m.inputs, inst.x, inst.y, inst.rotation).map((p) => ({
        x: p.x + DIR_DELTA[p.dir].dx,
        y: p.y + DIR_DELTA[p.dir].dy
      }))
    );
  };
  for (const inst of instances) if (inst.placed) refreshFront(inst);
  const coversOthersFront = (self, x, y, w, h) => {
    for (const [other, cells] of frontCache) {
      if (other === self || !other.placed) continue;
      for (const c of cells) {
        if (c.x >= x && c.x < x + w && c.y >= y && c.y < y + h) return true;
      }
    }
    return false;
  };
  let moveCounter = 0;
  let bestCost = totalCost();
  let bestSnap = snapshotRoutes(ctx, links);
  let bestPos = instances.map((i) => ({ x: i.x, y: i.y, rotation: i.rotation, w: i.w, h: i.h }));
  const recordBest = () => {
    const c = totalCost();
    if (c < bestCost - 1e-9) {
      bestCost = c;
      bestSnap = snapshotRoutes(ctx, links);
      bestPos = instances.map((i) => ({ x: i.x, y: i.y, rotation: i.rotation, w: i.w, h: i.h }));
    }
  };
  let improved = true;
  while (improved && withinBudget()) {
    improved = false;
    const unrouted = links.filter((l) => !l.cells);
    let order;
    if (unrouted.length > 0) {
      const focus = /* @__PURE__ */ new Set();
      const focusRecipes = /* @__PURE__ */ new Set();
      const focusItems = /* @__PURE__ */ new Set();
      for (const l of unrouted) {
        if (l.from) focus.add(l.from);
        if (l.to) focus.add(l.to);
        if (l.from) focusRecipes.add(l.from.recipe);
        if (l.to) focusRecipes.add(l.to.recipe);
        focusItems.add(l.item);
      }
      for (const inst of instances) {
        if (!inst.placed) continue;
        if (focusRecipes.has(inst.recipe)) focus.add(inst);
        if (focusItems.has(inst.recipe.producedItemId)) focus.add(inst);
        if (inst.recipe.ingredients.some((ing) => focusItems.has(ing.itemId))) focus.add(inst);
      }
      order = [...focus].filter((i) => i.placed);
    } else {
      order = instances.filter((i) => i.placed);
    }
    for (const inst of order) {
      if (!withinBudget()) break;
      const m = getMachine(inst.recipe.machineId);
      const moves = [];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [4, 0], [-4, 0], [0, 4], [0, -4], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        moves.push({ dx, dy, rotation: inst.rotation });
      }
      for (const rotation of [90, 180, 270]) {
        if (rotation !== inst.rotation) moves.push({ dx: 0, dy: 0, rotation });
      }
      if (unrouted.length > 0 && unrouted.length <= 3) {
        for (const [dx, dy] of [[6, 0], [-6, 0], [0, 6], [0, -6], [9, 0], [-9, 0], [0, 9], [0, -9], [6, 6], [-6, 6], [6, -6], [-6, -6], [12, 0], [-12, 0], [0, 12], [0, -12]]) {
          moves.push({ dx, dy, rotation: inst.rotation });
        }
      }
      let instImproved = false;
      for (const move of moves) {
        evaluated++;
        yield tick();
        if (!withinBudget()) break;
        const nx = inst.x + move.dx;
        const ny = inst.y + move.dy;
        const { w: nw, h: nh } = getRotatedDimensions(m.w, m.h, move.rotation);
        if (nx === inst.x && ny === inst.y && move.rotation === inst.rotation) continue;
        const affected = links.filter(
          (l) => l.from === inst || l.to === inst || l.cells !== null && l.cells.some((c) => c.x >= nx && c.x < nx + nw && c.y >= ny && c.y < ny + nh)
        );
        let placeable = nx >= 0 && ny >= 0 && nx + nw <= grid.w && ny + nh <= grid.h;
        if (placeable) {
          outer: for (let dy = 0; dy < nh; dy++) {
            for (let dx = 0; dx < nw; dx++) {
              const cx = nx + dx;
              const cy = ny + dy;
              const inOwn = cx >= inst.x && cx < inst.x + inst.w && cy >= inst.y && cy < inst.y + inst.h;
              if (grid.machineBlock[grid.idx(cx, cy)] === 1 || !inOwn && grid.at(cx, cy) === CELL_SOLID) {
                placeable = false;
                break outer;
              }
            }
          }
        }
        if (!placeable || coversOthersFront(inst, nx, ny, nw, nh)) continue;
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
        for (const l of reroute) yield* mapSteps(tryRouteLink(ctx, links, l, 700), tick);
        const afterCost = totalCost();
        moveCounter++;
        const sideways = unrouted.length > 0 && afterCost <= beforeCost + 3e3 * (1 + seed) && (moveCounter + seed * 2) % 5 === 0;
        if (afterCost < beforeCost - 1e-9 || sideways) {
          improved = true;
          instImproved = true;
          refreshFront(inst);
          recordBest();
          break;
        }
        restoreRoutes(ctx, before);
        inst.x = old.x;
        inst.y = old.y;
        inst.rotation = old.rotation;
        inst.w = old.w;
        inst.h = old.h;
      }
      if (!instImproved && unrouted.length > 0 && unrouted.length <= 3 && withinBudget()) {
        const partners = instances.filter(
          (o) => o !== inst && o.placed && o.w === inst.w && o.h === inst.h && o.recipe !== inst.recipe && Math.abs(o.x - inst.x) + Math.abs(o.y - inst.y) <= 36
        ).sort((a, b) => Math.abs(a.x - inst.x) + Math.abs(a.y - inst.y) - (Math.abs(b.x - inst.x) + Math.abs(b.y - inst.y))).slice(0, 3);
        for (const other of partners) {
          evaluated++;
          yield tick();
          if (!withinBudget()) break;
          const affected = links.filter(
            (l) => l.from === inst || l.to === inst || l.from === other || l.to === other
          );
          const before = snapshotRoutes(ctx, links);
          const beforeCost = totalCost();
          const aOld = { x: inst.x, y: inst.y };
          const bOld = { x: other.x, y: other.y };
          for (const l of affected) releaseLink(ctx, l);
          grid.clearRect(inst.x, inst.y, inst.w, inst.h);
          grid.clearRect(other.x, other.y, other.w, other.h);
          inst.x = bOld.x;
          inst.y = bOld.y;
          other.x = aOld.x;
          other.y = aOld.y;
          refreshFront(inst);
          refreshFront(other);
          const ok = grid.canPlaceMachine(inst.x, inst.y, inst.w, inst.h) && !coversOthersFront(inst, inst.x, inst.y, inst.w, inst.h);
          if (ok) {
            grid.setSolidRect(inst.x, inst.y, inst.w, inst.h);
          }
          const ok2 = ok && grid.canPlaceMachine(other.x, other.y, other.w, other.h) && !coversOthersFront(other, other.x, other.y, other.w, other.h);
          if (!ok2) {
            restoreRoutes(ctx, before);
            inst.x = aOld.x;
            inst.y = aOld.y;
            other.x = bOld.x;
            other.y = bOld.y;
            refreshFront(inst);
            refreshFront(other);
            continue;
          }
          grid.setSolidRect(other.x, other.y, other.w, other.h);
          const reroute = [...affected].sort((a, b) => {
            const da = a.from && a.to ? Math.abs(a.from.x - a.to.x) + Math.abs(a.from.y - a.to.y) : 0;
            const db = b.from && b.to ? Math.abs(b.from.x - b.to.x) + Math.abs(b.from.y - b.to.y) : 0;
            return da - db;
          });
          for (const l of reroute) yield* mapSteps(tryRouteLink(ctx, links, l, 700), tick);
          if (totalCost() < beforeCost - 1e-9) {
            improved = true;
            recordBest();
            break;
          }
          restoreRoutes(ctx, before);
          inst.x = aOld.x;
          inst.y = aOld.y;
          other.x = bOld.x;
          other.y = bOld.y;
          refreshFront(inst);
          refreshFront(other);
        }
      }
    }
  }
  if (totalCost() > bestCost + 1e-9) {
    restoreRoutes(ctx, bestSnap);
    instances.forEach((inst, i) => {
      const p = bestPos[i];
      inst.x = p.x;
      inst.y = p.y;
      inst.rotation = p.rotation;
      inst.w = p.w;
      inst.h = p.h;
    });
  }
}
function* relocateForFailed(ctx, instances, links) {
  const grid = ctx.grid;
  const failures = () => links.filter((l) => !l.cells).length;
  for (let round = 0; round < 3 && !overCtxDeadline(ctx); round++) {
    const failed = links.filter((l) => !l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true));
    if (failed.length === 0) return;
    let progressed = false;
    for (const f of failed) {
      if (f.cells) continue;
      const movers = [];
      if (f.to && f.source) movers.push({ inst: f.to, anchorX: f.source.port.x, anchorY: f.source.port.y });
      if (f.to && f.from) movers.push({ inst: f.to, anchorX: f.from.x, anchorY: f.from.y });
      if (f.from && f.to) movers.push({ inst: f.from, anchorX: f.to.x, anchorY: f.to.y });
      if (f.from && f.kind === "delivery") movers.push({ inst: f.from, anchorX: grid.coreX, anchorY: CORE_Y });
      for (const { inst, anchorX, anchorY } of movers) {
        yield { stage: "\u672A\u914D\u7DDA\u30EA\u30F3\u30AF\u518D\u8A66\u884C", detail: `\u6A5F\u68B0\u3092\u79FB\u3057\u3066\u518D\u8A66\u884C\u30FB\u6B8B\u308A${failed.length}\u672C`, fraction: 0.91 };
        const beforeFailures = failures();
        const candidates = [];
        for (let y = 0; y + inst.h <= grid.h; y++) {
          for (let x = 0; x + inst.w <= grid.w; x++) {
            if (x === inst.x && y === inst.y) continue;
            candidates.push({ x, y, dist: Math.abs(x - anchorX) + Math.abs(y - anchorY) });
          }
        }
        candidates.sort((a, b) => a.dist - b.dist);
        let done = false;
        for (const cand of candidates.slice(0, 240)) {
          let placeable = true;
          for (let dy = 0; dy < inst.h && placeable; dy++) {
            for (let dx = 0; dx < inst.w; dx++) {
              const cx = cand.x + dx;
              const cy = cand.y + dy;
              const inOwn = cx >= inst.x && cx < inst.x + inst.w && cy >= inst.y && cy < inst.y + inst.h;
              if (grid.machineBlock[grid.idx(cx, cy)] === 1 || !inOwn && grid.at(cx, cy) === CELL_SOLID) {
                placeable = false;
                break;
              }
            }
          }
          if (!placeable) continue;
          const affected = links.filter(
            (l) => l.from === inst || l.to === inst || l.cells !== null && l.cells.some((c) => c.x >= cand.x && c.x < cand.x + inst.w && c.y >= cand.y && c.y < cand.y + inst.h)
          );
          const before = snapshotRoutes(ctx, links);
          const old = { x: inst.x, y: inst.y };
          for (const l of affected) releaseLink(ctx, l);
          grid.clearRect(inst.x, inst.y, inst.w, inst.h);
          inst.x = cand.x;
          inst.y = cand.y;
          if (!grid.canPlaceMachine(cand.x, cand.y, inst.w, inst.h)) {
            restoreRoutes(ctx, before);
            inst.x = old.x;
            inst.y = old.y;
            continue;
          }
          grid.setSolidRect(cand.x, cand.y, inst.w, inst.h);
          const ordered = [...affected].sort((a, b) => a === f ? -1 : b === f ? 1 : (a.cells?.length ?? 0) - (b.cells?.length ?? 0));
          for (const l of ordered) yield* tryRouteLink(ctx, links, l, 1400);
          if (failures() < beforeFailures) {
            progressed = true;
            done = true;
            break;
          }
          restoreRoutes(ctx, before);
          inst.x = old.x;
          inst.y = old.y;
        }
        if (done) break;
      }
    }
    if (!progressed) return;
  }
}
function* placePower(grid, instances, stash, existing = [], channelOnly = false) {
  const machineRows = /* @__PURE__ */ new Set();
  if (channelOnly) {
    for (const i of instances) {
      if (!i.placed) continue;
      for (let y = i.y; y < i.y + i.h; y++) machineRows.add(y);
    }
  }
  const targets = instances.filter((i) => i.placed).map((i) => ({ x: i.x, y: i.y, w: i.w, h: i.h, label: getMachine(i.recipe.machineId).name }));
  if (stash) targets.push({ x: stash.x, y: stash.y, w: PROTOCOL_STASH.w, h: PROTOCOL_STASH.h, label: PROTOCOL_STASH.name });
  const covers = (px, py, pw, ph, r, t) => {
    const rx0 = px - r;
    const ry0 = py - r;
    const rx1 = px + pw - 1 + r;
    const ry1 = py + ph - 1 + r;
    return t.x <= rx1 && t.x + t.w - 1 >= rx0 && t.y <= ry1 && t.y + t.h - 1 >= ry0;
  };
  const pylons = [...existing];
  const uncovered = new Set(
    targets.filter((t) => !existing.some((p) => covers(p.x, p.y, p.facility.w, p.facility.h, p.facility.inradius, t)))
  );
  for (const kind of [ELECTRIC_PYLON, RELAY_TOWER]) {
    while (uncovered.size > 0) {
      yield { stage: "\u9001\u96FB\u8A2D\u5099", detail: `${pylons.length}\u57FA\u914D\u7F6E\u6E08\u307F\u30FB\u6B8B\u308A\u5BFE\u8C61 ${uncovered.size}\u4EF6`, fraction: 0.9 };
      let bestPos = null;
      for (let y = 0; y + kind.h <= grid.h; y++) {
        for (let x = 0; x + kind.w <= grid.w; x++) {
          let free = true;
          for (let dy = 0; dy < kind.h && free; dy++) {
            for (let dx = 0; dx < kind.w && free; dx++) {
              if (grid.at(x + dx, y + dy) !== CELL_FREE) free = false;
            }
          }
          if (!free) continue;
          if (channelOnly) {
            let inChannel = true;
            for (let dy = 0; dy < kind.h; dy++) if (machineRows.has(y + dy)) inChannel = false;
            if (!inChannel) continue;
          }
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
  return { pylons, uncovered: [...uncovered].map((t) => `${t.label} (${t.x},${t.y})`), uncoveredTargets: [...uncovered] };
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
function* placePowerWithRescue(ctx, instances, links, stash, existing = []) {
  const grid = ctx.grid;
  let pylons = [...existing];
  for (let guard = 0; guard < 12 && !overCtxDeadline(ctx); guard++) {
    const res2 = yield* placePower(grid, instances, stash, pylons);
    pylons = res2.pylons;
    if (res2.uncoveredTargets.length === 0) return { pylons, uncovered: [] };
    const target = res2.uncoveredTargets[0];
    const cands = [];
    for (const kind of [ELECTRIC_PYLON, RELAY_TOWER]) {
      for (let y = Math.max(0, target.y - kind.inradius - kind.h); y <= target.y + target.h + kind.inradius; y++) {
        for (let x = Math.max(0, target.x - kind.inradius - kind.w); x <= target.x + target.w + kind.inradius; x++) {
          if (x + kind.w > grid.w || y + kind.h > grid.h) continue;
          const rx0 = x - kind.inradius;
          const ry0 = y - kind.inradius;
          const rx1 = x + kind.w - 1 + kind.inradius;
          const ry1 = y + kind.h - 1 + kind.inradius;
          if (!(target.x <= rx1 && target.x + target.w - 1 >= rx0 && target.y <= ry1 && target.y + target.h - 1 >= ry0)) continue;
          let ok = true;
          for (let dy = 0; dy < kind.h && ok; dy++) {
            for (let dx = 0; dx < kind.w && ok; dx++) {
              const st = grid.at(x + dx, y + dy);
              if (st !== CELL_FREE && st !== CELL_BELT) ok = false;
            }
          }
          if (!ok) continue;
          const ripped = links.filter(
            (l) => l.cells && l.cells.some((c) => c.x >= x && c.x < x + kind.w && c.y >= y && c.y < y + kind.h)
          );
          cands.push({ kind, x, y, ripped });
        }
      }
    }
    cands.sort((a, b) => a.ripped.length - b.ripped.length);
    let rescued = false;
    for (const cand of cands.slice(0, 200)) {
      yield { stage: "\u9001\u96FB\u8A2D\u5099", detail: `\u6551\u6E08\u914D\u7F6E\u3092\u8A66\u884C\u4E2D\u30FB\u6B8B\u308A\u5BFE\u8C61 ${res2.uncoveredTargets.length}\u4EF6`, fraction: 0.92 };
      const before = snapshotRoutes(ctx, links);
      for (const l of cand.ripped) releaseLink(ctx, l);
      grid.setSolidRect(cand.x, cand.y, cand.kind.w, cand.kind.h);
      let allOk = true;
      for (const l of cand.ripped) {
        if (!(yield* tryRouteLink(ctx, links, l, 700))) {
          allOk = false;
          break;
        }
      }
      if (allOk) {
        pylons.push({ facility: cand.kind, x: cand.x, y: cand.y });
        rescued = true;
        break;
      }
      restoreRoutes(ctx, before);
    }
    if (!rescued) return { pylons, uncovered: res2.uncovered };
  }
  const res = yield* placePower(grid, instances, stash, pylons);
  return { pylons: res.pylons, uncovered: res.uncovered };
}
function assemble(plan, instances, links, ctx, infra, stash, pylons, violations, hubPatternId) {
  const usedUnloaders = /* @__PURE__ */ new Set();
  for (const l of links) {
    if (l.kind === "supply" && l.cells && l.source?.unloader) usedUnloaders.add(l.source.unloader);
  }
  let maxTopSectionX = -1;
  let maxLeftSectionY = -1;
  for (const pf of usedUnloaders) {
    if (pf.rotation === 0) maxTopSectionX = Math.max(maxTopSectionX, pf.x - (pf.x % DEPOT_BUS_SECTION.w === 4 ? 0 : 3));
    else maxLeftSectionY = Math.max(maxLeftSectionY, Math.floor((pf.y - 4) / DEPOT_BUS_SECTION.w) * DEPOT_BUS_SECTION.w + 4);
  }
  const facilities = infra.facilities.filter((pf) => {
    if (pf.facility.id !== DEPOT_BUS_SECTION.id) return true;
    if (pf.rotation === 0) return pf.x <= maxTopSectionX;
    if (pf.x > 4) return true;
    return pf.y <= maxLeftSectionY;
  });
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
  let outFacilities = facilities;
  let outWidth = maxX;
  let outHeight = maxY;
  if (hubPattern(hubPatternId).placement === "fixed-perimeter") {
    const completed = completeFixedHub(facilities, maxX, maxY, hubPatternId);
    if (completed) {
      outFacilities = completed.facilities;
      outWidth = completed.width;
      outHeight = completed.height;
    } else {
      violations.push("\u56FA\u5B9A\u30CF\u30D6\u3092\u7AEF\u304B\u3089\u7AEF\u307E\u3067\u8A2D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F (\u65E2\u5B58\u65BD\u8A2D\u3068\u91CD\u306A\u308A\u307E\u3059)");
    }
  }
  return {
    plan,
    facilities: outFacilities,
    machines,
    connections,
    core: { x: infra.coreX, y: CORE_Y },
    pylons,
    width: outWidth,
    height: outHeight,
    maxBeltRun,
    horizontalRunCount: 0,
    violations,
    hubPattern: hubPatternId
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
function* buildGoalLayoutSteps(plan, options = {}) {
  const buildStartedAt = activeNow();
  const overDeadline = () => options.deadlineMs !== void 0 && activeNow() - buildStartedAt > options.deadlineMs;
  yield { stage: "\u6A5F\u68B0\u914D\u7F6E", detail: `0/${plan.totalMachines}\u53F0`, fraction: 0 };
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
        utilization: rp.utilizations?.[i] ?? rp.utilization,
        surplusRate: rp.count > 0 ? rp.surplusRate / rp.count : 0,
        placed: false
      };
      instancesIndex.set(inst, instances.length);
      instances.push(inst);
    }
  }
  const links = buildLinks(plan, instances);
  const plotSide = options.plotSide ?? hubPattern(options.hubPattern).areaSide ?? PLOT_WIDTH;
  const grid = new Grid(plotSide);
  const spineXs = options.supplySpines ? options.bandOrder === 2 ? [Math.floor(plotSide / 2) - 1] : [Math.floor(plotSide / 3) - 1, Math.floor(plotSide * 2 / 3) - 1] : [];
  const infra = placeInfra(grid, options.placement !== "lattice" && options.placement !== "bands" && options.placement !== "columns" && options.placement !== "rows" && options.placement !== "modules", links.filter((l) => l.kind === "supply").length, Math.min(options.coreX ?? Math.min(CORE_X, plotSide - 9), plotSide - 9), spineXs, options.hubPattern);
  if (options.placement === "lattice") yield* placeMachinesLattice(grid, plan, instances, options.bandMaxX, options.bandGapX, options.bandGapY, options.bandOriginX, options.bandStartY);
  else if (options.placement === "bands") yield* placeMachinesBands(grid, plan, instances, options.bandGapX, options.bandGapY, options.bandOriginX, options.bandMaxX, options.bandStartY, options.bandOrder);
  else if (options.placement === "columns") yield* placeMachinesColumns(grid, plan, instances, options.columnHeight, options.columnGapX, options.columnGapY, options.columnOriginX, options.columnStartY);
  else if (options.placement === "rows") yield* placeMachinesRows(grid, plan, instances, options.bandGapX, options.bandGapY, options.bandOriginX, options.bandMaxX, options.bandStartY, options.bandOrder);
  else if (options.placement === "modules") yield* placeMachinesModules(grid, plan, instances, options.bandOrder, options.bandGapX, options.bandGapY, options.bandOriginX, options.bandMaxX, options.bandStartY, options.supplySpines);
  else yield* placeMachines(grid, plan, instances, links);
  let stash = null;
  if (links.some((l) => l.kind === "surplus")) {
    outer: for (let y = CORE_FRONT_ROW_Y + 2; y + PROTOCOL_STASH.h <= grid.h; y++) {
      for (let x = Math.max(0, grid.coreX - 14); x + PROTOCOL_STASH.w <= grid.coreX; x++) {
        if (grid.canPlaceMachine(x, y, PROTOCOL_STASH.w, PROTOCOL_STASH.h)) {
          stash = { x, y };
          break outer;
        }
      }
    }
    if (stash) grid.setSolidRect(stash.x, stash.y, PROTOCOL_STASH.w, PROTOCOL_STASH.h);
  }
  let earlyPylons = [];
  if (options.placement === "modules" && !options.supplySpines) {
    for (const px of [Math.floor(grid.w / 3), Math.floor(grid.w * 2 / 3)]) {
      for (let py = 10; py + 2 <= grid.h; py += 12) {
        let free = true;
        for (let dy = 0; dy < 2 && free; dy++) {
          for (let dx = 0; dx < 2 && free; dx++) {
            if (grid.at(px + dx, py + dy) !== CELL_FREE) free = false;
          }
        }
        if (!free) continue;
        grid.setSolidRect(px, py, ELECTRIC_PYLON.w, ELECTRIC_PYLON.h);
        earlyPylons.push({ facility: ELECTRIC_PYLON, x: px, y: py });
      }
    }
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
  const trunkCols = options.placement === "modules" ? new Set([5, Math.floor(grid.w / 3), Math.floor(grid.w * 2 / 3), grid.w - 2].filter((tx) => tx > 0 && tx < grid.w)) : grid.trunkCols;
  const channelCells = /* @__PURE__ */ new Set();
  for (const tx of options.placement === "modules" ? [] : trunkCols) {
    for (let y = 0; y < grid.h; y++) channelCells.add(key2(tx, y));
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
    softRect: sx1 >= sx0 ? { x0: Math.max(0, sx0 - 3), y0: Math.max(0, sy0 - 3), x1: Math.min(grid.w - 1, sx1 + 3), y1: Math.min(grid.h - 1, sy1 + 3) } : null,
    channelCells,
    trunkCols,
    routeOrder: options.routeOrder,
    deadlineAt: options.deadlineMs !== void 0 ? buildStartedAt + options.deadlineMs : void 0
  };
  if (options.placement === "bands" || options.placement === "lattice" || options.placement === "columns" || options.placement === "rows" || options.placement === "modules") {
    const loopLinkItems = /* @__PURE__ */ new Set();
    for (const rp of plan.recipes) {
      const loop = getPlantLoop(rp.recipe.producedItemId);
      if (loop) {
        loopLinkItems.add(loop.plantItem);
        loopLinkItems.add(loop.seedItem);
      }
    }
    const groups = /* @__PURE__ */ new Map();
    for (const link of links) {
      if (link.kind !== "stage" || !link.from || !link.to) continue;
      if (loopLinkItems.has(link.item)) continue;
      const k = `${link.item}:${link.flow}`;
      const list = groups.get(k) ?? [];
      list.push(link);
      groups.set(k, list);
    }
    for (const list of groups.values()) {
      if (list.length < 2) continue;
      const producers = list.map((l) => l.from);
      const pairs = [];
      for (const link of list) {
        for (const producer of producers) {
          const dx = producer.x + producer.w / 2 - (link.to.x + link.to.w / 2);
          const dy = producer.y + producer.h / 2 - (link.to.y + link.to.h / 2);
          pairs.push({ link, producer, dist: dx * dx + dy * dy });
        }
      }
      pairs.sort((a, b) => a.dist - b.dist);
      const usedLinks = /* @__PURE__ */ new Set();
      const usedProducers = /* @__PURE__ */ new Map();
      const producerBudget = /* @__PURE__ */ new Map();
      for (const p of producers) producerBudget.set(p, (producerBudget.get(p) ?? 0) + 1);
      for (const pair of pairs) {
        if (usedLinks.has(pair.link)) continue;
        if ((usedProducers.get(pair.producer) ?? 0) >= (producerBudget.get(pair.producer) ?? 0)) continue;
        pair.link.from = pair.producer;
        usedLinks.add(pair.link);
        usedProducers.set(pair.producer, (usedProducers.get(pair.producer) ?? 0) + 1);
      }
    }
  }
  assignSources(ctx, links);
  yield* routeAll(ctx, links, options.routeMaxCost ?? 220, options.routeRetryMs);
  if (!overDeadline()) yield* reassignProducers(ctx, links, 700);
  const improveMs = options.improveMs ?? Math.min(12e3, Math.max(0, plan.totalMachines * 130));
  if (improveMs > 0) yield* improveLayout(ctx, instances, links, improveMs);
  for (let seed = 1; seed <= 2 && improveMs > 0 && !overDeadline(); seed++) {
    const unrouted = links.filter((l) => !l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true)).length;
    if (unrouted === 0 || unrouted > 3) break;
    yield* improveLayout(ctx, instances, links, Math.round(improveMs * 0.6), seed);
  }
  let retryIndex = 0;
  for (const l of links) {
    if (overDeadline()) break;
    retryIndex++;
    yield {
      stage: "\u672A\u914D\u7DDA\u30EA\u30F3\u30AF\u518D\u8A66\u884C",
      detail: `${retryIndex}/${links.length}\u672C`,
      fraction: 0.85 + 0.05 * retryIndex / Math.max(1, links.length)
    };
    if (!l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true)) {
      yield* mapSteps(tryRouteLink(ctx, links, l, 2e3), () => ({
        stage: "\u672A\u914D\u7DDA\u30EA\u30F3\u30AF\u518D\u8A66\u884C",
        detail: `${retryIndex}/${links.length}\u672C`,
        fraction: 0.85 + 0.05 * retryIndex / Math.max(1, links.length)
      }));
    }
  }
  for (let round = 0; round < 4 && !overDeadline(); round++) {
    const failed = links.filter((l) => !l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true));
    if (failed.length === 0) break;
    let progressed = false;
    for (const f of failed) {
      if (f.kind !== "supply" || !f.to) continue;
      const unused = ctx.infra.sources.filter(
        (src) => src !== f.source && !links.some((l) => l !== f && l.source === src) && (src.item === null || src.item === f.item)
      ).sort(
        (a, b) => Math.abs(a.port.x - f.to.x) + Math.abs(a.port.y - f.to.y) - (Math.abs(b.port.x - f.to.x) + Math.abs(b.port.y - f.to.y))
      );
      for (const src of unused) {
        yield { stage: "\u672A\u914D\u7DDA\u30EA\u30F3\u30AF\u518D\u8A66\u884C", detail: `\u4F9B\u7D66\u70B9\u3092\u5909\u66F4\u3057\u3066\u518D\u8A66\u884C\u30FB\u6B8B\u308A${failed.length}\u672C`, fraction: 0.9 };
        const old = f.source;
        f.source = src;
        if (yield* tryRouteLink(ctx, links, f, 2e3)) {
          src.item = f.item;
          src.remaining = Math.max(0, src.remaining - f.flow);
          progressed = true;
          break;
        }
        f.source = old;
      }
    }
    for (const f of failed) {
      yield { stage: "\u672A\u914D\u7DDA\u30EA\u30F3\u30AF\u518D\u8A66\u884C", detail: `\u5C40\u6240\u5F15\u304D\u76F4\u3057${round + 1}/\u6700\u59274\u56DE\u30FB\u6B8B\u308A${failed.length}\u672C`, fraction: 0.9 };
      if (yield* ripUpForLink(ctx, links, f, 2e3)) progressed = true;
    }
    yield* reassignProducers(ctx, links, 2e3);
    for (const l of links) {
      if (!l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true)) {
        if (yield* tryRouteLink(ctx, links, l, 2e3)) progressed = true;
      }
    }
    const penalty = /* @__PURE__ */ new Map();
    for (const f of links.filter((l) => !l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true))) {
      yield { stage: "\u672A\u914D\u7DDA\u30EA\u30F3\u30AF\u518D\u8A66\u884C", detail: `\u4EA4\u6E09\u578B\u914D\u7DDA\u30FB\u6B8B\u308A${failed.length}\u672C`, fraction: 0.9 };
      if (yield* negotiatedRoute(ctx, links, f, 700, penalty)) progressed = true;
    }
    if (!progressed) break;
  }
  if (!overDeadline()) yield* relocateForFailed(ctx, instances, links);
  for (const l of links) {
    if (overDeadline()) break;
    if (!l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true)) {
      yield* tryRouteLink(ctx, links, l, 2e3);
    }
  }
  const { pylons, uncovered } = yield* placePowerWithRescue(ctx, instances, links, stash, earlyPylons);
  yield { stage: "\u4ED5\u4E0A\u3052", fraction: 0.97 };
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
  yield { stage: "\u4ED5\u4E0A\u3052", detail: "\u7D44\u307F\u7ACB\u3066\u4E2D", fraction: 0.98 };
  return assemble(plan, instances, links, ctx, infra, stash, pylons, violations, options.hubPattern);
}
function hullArea(result) {
  const cells = /* @__PURE__ */ new Set();
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const pf of result.facilities) {
    const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const x = pf.x + dx;
        const y = pf.y + dy;
        cells.add((y + 2) * 128 + (x + 2));
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }
  if (cells.size === 0) return 0;
  const seen = /* @__PURE__ */ new Set();
  const queue = [[minX - 1, minY - 1]];
  seen.add((minY + 1) * 128 + (minX + 1));
  while (queue.length > 0) {
    const [x, y] = queue.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < minX - 1 || ny < minY - 1 || nx > maxX + 1 || ny > maxY + 1) continue;
      const k = (ny + 2) * 128 + (nx + 2);
      if (seen.has(k) || cells.has(k)) continue;
      seen.add(k);
      queue.push([nx, ny]);
    }
  }
  return (maxX - minX + 3) * (maxY - minY + 3) - seen.size;
}
function isComplete(result) {
  return result.violations.length === 0 && result.width <= PLOT_WIDTH && result.height <= PLOT_HEIGHT && auditLayout(result).length === 0;
}
var GOAL_BUILD_TOTAL_BUDGET_MS = 9e4;
function planSignature(plan) {
  const recipes = plan.recipes.map((rp) => `${rp.recipe.machineId}:${rp.recipe.producedItemId}x${rp.count}@${rp.utilization.toFixed(6)}`).join("|");
  const raw = plan.rawInputs.map((r) => `${r.item}@${r.rate.toFixed(6)}`).join("|");
  return `${plan.targetItem}#${plan.totalMachines}#${recipes}#${raw}`;
}
function* buildGoalLayoutWithFallbackSteps(plan, hubPatternId) {
  const startedAt = activeNow();
  const requestedPerMin = plan.requestedRate * 60;
  const unitPerMin = plan.unitRate * 60;
  const fmtRate = (r) => `${Math.round(r * 10) / 10}\u500B/\u5206`;
  const candidates = [];
  const areaSide = hubPattern(hubPatternId).areaSide;
  const capBandX = (v) => areaSide === null || v <= areaSide ? v : areaSide - 10;
  const side = areaSide ?? PLOT_WIDTH;
  const estWidth = (p) => {
    const footprint = p.recipes.reduce((sum, rp) => {
      const m = getMachine(rp.recipe.machineId);
      return sum + m.w * m.h * rp.count;
    }, 0);
    return Math.max(20, Math.min(side - 10, Math.floor(Math.sqrt(footprint) * 1.55)));
  };
  const rowsGroup = (p, label, group, note) => {
    const est = estWidth(p);
    const widths = [...new Set([est, Math.ceil(est * 1.1), Math.ceil(est * 1.3), Math.ceil(est * 1.4)].map((w) => Math.min(side - 10, w)))];
    const gaps = [
      [2, 5, 9],
      [3, 4, 7]
    ];
    const baseWidth = Math.min(side - 10, Math.max(40, Math.ceil(est * 1.3)));
    const baseGap = side > 50 ? gaps[1] : gaps[0];
    const estRowsHeight = (w, gap) => {
      let x = 6;
      let y = gap[2];
      let rowH = 0;
      for (const rp of p.recipes) {
        const m = getMachine(rp.recipe.machineId);
        for (let i = 0; i < rp.count; i++) {
          if (x + m.w > w && x > 6) {
            x = 6;
            y += rowH + gap[1];
            rowH = 0;
          }
          x += m.w + gap[0];
          rowH = Math.max(rowH, m.h);
        }
      }
      return y + rowH;
    };
    const make = (w, gap, improveMs, deadlineMs) => {
      const estHeight = estRowsHeight(w, gap);
      const fits = estHeight <= side;
      return {
        label: `${label}\u30FB\u884C\u914D\u7F6E (\u5E45${w})`,
        plan: p,
        options: {
          hubPattern: hubPatternId,
          placement: "rows",
          bandGapX: gap[0],
          bandGapY: gap[1],
          bandOriginX: 6,
          bandMaxX: w,
          bandStartY: gap[2],
          routeOrder: "stage-first",
          routeRetryMs: 8e3,
          routeMaxCost: 700,
          coreX: Math.min(side - 9, w + 2),
          improveMs: fits ? improveMs : 0,
          deadlineMs: fits ? deadlineMs : 1500
        },
        weight: 6,
        compareGroup: group,
        note,
        estHeight
      };
    };
    const out = [make(baseWidth, baseGap, 5e3, 2e4)];
    const estArea = (w, gap) => Math.min(side, w + 11) * Math.min(side * 1.5, estRowsHeight(w, gap));
    const baseEstArea = estArea(baseWidth, baseGap);
    widths.forEach((w, i) => {
      for (const gap of i < 3 ? gaps : [gaps[0]]) {
        if (w === baseWidth && gap === baseGap) continue;
        if (estArea(w, gap) >= baseEstArea) continue;
        out.push(make(w, gap, 0, 1e3));
      }
    });
    if (widths.length === 1) out.push({
      label: `${label}\u30FB\u5E2F\u914D\u7F6E`,
      plan: p,
      options: {
        hubPattern: hubPatternId,
        placement: "bands",
        bandGapX: 4,
        bandGapY: 6,
        bandOriginX: 6,
        bandMaxX: widths[widths.length - 1],
        bandStartY: 7,
        routeMaxCost: 700,
        coreX: Math.min(side - 9, widths[widths.length - 1] + 2),
        improveMs: 0,
        deadlineMs: 1e3
      },
      weight: 3,
      compareGroup: group,
      note
    });
    return out;
  };
  const exactPlan = planProductionExact(plan.targetItem, requestedPerMin);
  if (planSignature(exactPlan) !== planSignature(plan)) {
    const note = `\u6307\u5B9A\u30EC\u30FC\u30C8 ${fmtRate(requestedPerMin)}\u3061\u3087\u3046\u3069\u306E\u69CB\u6210\u3067\u3059\u3002\u91E3\u308A\u5408\u3044\u69CB\u6210\u306E\u57FA\u672C\u5358\u4F4D\u306F ${fmtRate(unitPerMin)}\u30FB${plan.totalMachines}\u53F0\u306E\u305F\u3081\u3001\u53F0\u6570\u3092\u5207\u308A\u4E0A\u3052\u3066\u4E00\u90E8\u6A5F\u68B0\u306E\u7A3C\u50CD\u7387\u3092\u4E0B\u3052\u3001\u6307\u5B9A\u30EC\u30FC\u30C8\u306B\u5408\u308F\u305B\u3066\u3044\u307E\u3059\u3002`;
    candidates.push(...rowsGroup(exactPlan, "\u6B63\u78BA\u30EC\u30FC\u30C8", "exact", note));
  }
  if (plan.totalMachines >= 60) {
    const moduleCount = Math.max(2, Math.round(plan.totalMachines / 32));
    candidates.push(
      {
        label: `\u91E3\u308A\u5408\u3044\u69CB\u6210\u30FB${moduleCount}\u30E2\u30B8\u30E5\u30FC\u30EB\u914D\u7F6E (\u4F9B\u7D66\u512A\u5148)`,
        plan,
        options: {
          hubPattern: hubPatternId,
          placement: "modules",
          bandOrder: moduleCount,
          bandGapX: 3,
          bandGapY: 4,
          bandOriginX: 6,
          bandMaxX: capBandX(77),
          bandStartY: 7,
          routeOrder: "supply-first",
          routeRetryMs: 8e3,
          improveMs: 2e4,
          deadlineMs: 75e3,
          routeMaxCost: 700
        },
        weight: 45
      },
      {
        label: `\u91E3\u308A\u5408\u3044\u69CB\u6210\u30FB${moduleCount}\u30E2\u30B8\u30E5\u30FC\u30EB\u914D\u7F6E (\u5E83\u9593\u9694)`,
        plan,
        options: {
          hubPattern: hubPatternId,
          placement: "modules",
          bandOrder: moduleCount,
          bandGapX: 2,
          bandGapY: 5,
          bandOriginX: 6,
          bandMaxX: capBandX(77),
          bandStartY: 7,
          routeOrder: "supply-first",
          routeRetryMs: 8e3,
          improveMs: 5e3,
          deadlineMs: 3e4,
          routeMaxCost: 700
        },
        weight: 35
      },
      {
        label: `\u91E3\u308A\u5408\u3044\u69CB\u6210\u30FB${moduleCount}\u30E2\u30B8\u30E5\u30FC\u30EB\u914D\u7F6E`,
        plan,
        options: {
          hubPattern: hubPatternId,
          placement: "modules",
          bandOrder: moduleCount,
          bandGapX: 2,
          bandGapY: 4,
          bandOriginX: 6,
          bandMaxX: capBandX(77),
          bandStartY: 7,
          routeOrder: "modules",
          routeRetryMs: 8e3,
          improveMs: 5e3,
          deadlineMs: 3e4,
          routeMaxCost: 700
        },
        weight: 35
      }
    );
  } else if (plan.totalMachines >= 32) {
    candidates.push(...rowsGroup(plan, "\u91E3\u308A\u5408\u3044\u69CB\u6210", "balanced"));
    if (areaSide !== null && areaSide < 63) {
      candidates.push({
        label: `\u91E3\u308A\u5408\u3044\u69CB\u6210\u30FB\u884C\u914D\u7F6E (\u5E83\u5E45)`,
        plan,
        options: {
          hubPattern: hubPatternId,
          placement: "rows",
          bandGapX: 3,
          bandGapY: 4,
          bandOriginX: 6,
          bandMaxX: 52,
          bandStartY: 7,
          routeOrder: "stage-first",
          routeRetryMs: 8e3,
          improveMs: 5e3,
          deadlineMs: 3e4,
          routeMaxCost: 700,
          coreX: 54,
          plotSide: PLOT_WIDTH
        },
        weight: 20,
        note: `\u3053\u306E\u898F\u6A21\u306F\u30DE\u30C3\u30D7\u56FA\u5B9A\u30B5\u30A4\u30BA (${areaSide}x${areaSide}) \u5185\u3067\u5B8C\u6210\u3059\u308B\u914D\u7F6E\u304C\u5F97\u3089\u308C\u306A\u304B\u3063\u305F\u305F\u3081\u3001\u30B5\u30A4\u30BA\u3092\u8D85\u3048\u308B\u5B8C\u6210\u914D\u7F6E\u3092\u8868\u793A\u3057\u3066\u3044\u307E\u3059\u3002\u3088\u308A\u5927\u304D\u3044\u30A8\u30EA\u30A2\u3067\u4F7F\u3046\u304B\u3001\u30EC\u30FC\u30C8\u3092\u4E0B\u3052\u3066\u304F\u3060\u3055\u3044\u3002`
      });
    }
  } else {
    candidates.push(
      {
        label: `\u91E3\u308A\u5408\u3044\u69CB\u6210\u30FB\u30B4\u30FC\u30EB\u8D77\u70B9`,
        plan,
        options: { hubPattern: hubPatternId, coreX: Math.min(side - 9, estWidth(plan) + 1) },
        weight: 15,
        compareGroup: "small"
      },
      ...rowsGroup(plan, "\u91E3\u308A\u5408\u3044\u69CB\u6210", "small")
    );
  }
  const ladderRates = [];
  if (plan.balanced && plan.balancedScale > 1) {
    for (let k = plan.balancedScale - 1; k >= 1; k--) ladderRates.push(unitPerMin * k);
  }
  for (const divisor of [2, 3, 4, 6]) {
    const r = unitPerMin / divisor;
    if (r > 0 && r < requestedPerMin - 1e-9 && !ladderRates.some((x) => Math.abs(x - r) < 1e-9)) ladderRates.push(r);
  }
  const seen = /* @__PURE__ */ new Set([planSignature(plan), planSignature(exactPlan)]);
  for (const rate of ladderRates) {
    const sub = planProduction(plan.targetItem, rate);
    const sig = planSignature(sub);
    if (seen.has(sig)) continue;
    seen.add(sig);
    candidates.push({
      label: `\u7D04\u6570\u30E9\u30A4\u30F3 ${fmtRate(rate)}`,
      plan: sub,
      options: { hubPattern: hubPatternId, coreX: Math.min(side - 9, estWidth(sub) + 1), improveMs: Math.min(12e3, sub.totalMachines * 130) },
      weight: 15,
      note: `\u6307\u5B9A\u30EC\u30FC\u30C8 ${fmtRate(requestedPerMin)}\u306F1\u533A\u753B (${PLOT_WIDTH}x${PLOT_HEIGHT}) \u306B\u53CE\u307E\u308B\u5B8C\u6210\u5F62\u304C\u5F97\u3089\u308C\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u533A\u753B\u5185\u306B\u53CE\u307E\u308B ${fmtRate(rate)}\u306E\u5358\u4F4D\u30E9\u30A4\u30F3\u3092\u8868\u793A\u3057\u3066\u3044\u307E\u3059\u3002\u6307\u5B9A\u30EC\u30FC\u30C8\u306B\u306F\u533A\u753B\u3092\u5206\u3051\u308B\u304B\u3001\u4F9B\u7D66\u70B9\u3092\u5206\u3051\u305F\u8907\u6570\u30E9\u30A4\u30F3\u3067\u69CB\u6210\u3057\u3066\u304F\u3060\u3055\u3044\u3002`
    });
  }
  const totalWeight = candidates.reduce((s, c) => s + c.weight, 0);
  let weightDone = 0;
  let maxFraction = 0;
  let bestIncomplete = null;
  let bestIncompleteNote;
  let bestCompleteInGroup = null;
  let bestIncompleteInGroup = null;
  const bridgesOf = (r) => r.facilities.filter((f) => f.facility.id === BRIDGE.id).length;
  const betterThan = (a, b) => {
    const areaA = a.width * a.height;
    const areaB = b.width * b.height;
    if (areaA !== areaB) return areaA < areaB;
    if (hullArea(a) !== hullArea(b)) return hullArea(a) < hullArea(b);
    return bridgesOf(a) < bridgesOf(b);
  };
  const finishGroup = function* () {
    const best = bestCompleteInGroup;
    let result = best.result;
    if ((best.cand.options.placement === "rows" || best.cand.options.placement === "bands") && (best.cand.options.improveMs ?? 0) < 5e3 && activeNow() - startedAt <= GOAL_BUILD_TOTAL_BUDGET_MS) {
      yield { stage: "\u5C40\u6240\u6539\u826F", detail: `${best.cand.label}\u30FB\u52DD\u8005\u5019\u88DC\u3092\u6539\u826F\u4E2D`, fraction: 0.99 };
      const refined = yield* buildGoalLayoutSteps(best.cand.plan, {
        ...best.cand.options,
        improveMs: 5e3,
        deadlineMs: 2e4
      });
      if (isComplete(refined) && (betterThan(refined, result) || refined.width * refined.height === result.width * result.height && bridgesOf(refined) < bridgesOf(result))) {
        result = refined;
      }
    }
    if (best.note) result.fallbackNote = best.note;
    return result;
  };
  for (let i = 0; i < candidates.length; i++) {
    const cand = candidates[i];
    if (bestCompleteInGroup && cand.compareGroup !== bestCompleteInGroup.group) {
      return yield* finishGroup();
    }
    if (!bestCompleteInGroup && bestIncompleteInGroup && cand.compareGroup !== bestIncompleteInGroup.group) {
      const rescue = bestIncompleteInGroup;
      bestIncompleteInGroup = null;
      if (activeNow() - startedAt <= GOAL_BUILD_TOTAL_BUDGET_MS && (rescue.cand.estHeight ?? 0) <= side * 1.2) {
        yield { stage: "\u5C40\u6240\u6539\u826F", detail: `${rescue.cand.label}\u30FB\u672A\u5B8C\u6210\u5019\u88DC\u3092\u6551\u6E08\u4E2D`, fraction: 0.99 };
        const refined = yield* buildGoalLayoutSteps(rescue.cand.plan, {
          ...rescue.cand.options,
          improveMs: 3e3,
          deadlineMs: 12e3
        });
        if (isComplete(refined)) {
          if (rescue.note) refined.fallbackNote = rescue.note;
          return refined;
        }
        if (refined.violations.length < rescue.result.violations.length) {
          bestIncomplete = refined;
          bestIncompleteNote = rescue.note;
        }
      }
    }
    if (i > 0 && activeNow() - startedAt > GOAL_BUILD_TOTAL_BUDGET_MS) break;
    const slice = (inner) => {
      const f = Math.min(0.99, (weightDone + cand.weight * Math.min(1, Math.max(0, inner ?? 0))) / totalWeight);
      maxFraction = Math.max(maxFraction, f);
      return maxFraction;
    };
    const candLabel = `\u5019\u88DC ${i + 1}/\u6700\u5927${candidates.length}\u4EF6\u30FB${cand.label}`;
    yield { stage: cand.label, detail: candLabel, fraction: slice(0) };
    const result = yield* mapSteps(buildGoalLayoutSteps(cand.plan, cand.options), (p) => ({
      stage: p.stage,
      detail: `${candLabel}${p.detail ? `\u30FB${p.detail}` : ""}`,
      fraction: slice(p.fraction)
    }));
    yield { stage: "\u76E3\u67FB", detail: `${candLabel}\u30FB\u5B8C\u6210\u5224\u5B9A\u4E2D`, fraction: slice(0.99) };
    weightDone += cand.weight;
    if (isComplete(result)) {
      if (cand.compareGroup) {
        const prev = bestCompleteInGroup?.result;
        if (!prev || betterThan(result, prev)) {
          bestCompleteInGroup = { group: cand.compareGroup, result, note: cand.note, cand };
        }
        continue;
      }
      if (cand.note) result.fallbackNote = cand.note;
      return result;
    }
    if (cand.compareGroup) {
      const prevG = bestIncompleteInGroup?.result;
      if (!prevG || bestIncompleteInGroup.group !== cand.compareGroup || result.violations.length < prevG.violations.length || result.violations.length === prevG.violations.length && result.width * result.height < prevG.width * prevG.height) {
        bestIncompleteInGroup = { group: cand.compareGroup, result, note: cand.note, cand };
      }
    }
    if (!bestIncomplete || result.violations.length < bestIncomplete.violations.length || result.violations.length === bestIncomplete.violations.length && result.width * result.height < bestIncomplete.width * bestIncomplete.height) {
      bestIncomplete = result;
      bestIncompleteNote = cand.note;
    }
  }
  if (bestCompleteInGroup) {
    return yield* finishGroup();
  }
  if (bestIncompleteInGroup && activeNow() - startedAt <= GOAL_BUILD_TOTAL_BUDGET_MS && (bestIncompleteInGroup.cand.estHeight ?? 0) <= side * 1.2) {
    const rescue = bestIncompleteInGroup;
    yield { stage: "\u5C40\u6240\u6539\u826F", detail: `${rescue.cand.label}\u30FB\u672A\u5B8C\u6210\u5019\u88DC\u3092\u6551\u6E08\u4E2D`, fraction: 0.99 };
    const refined = yield* buildGoalLayoutSteps(rescue.cand.plan, {
      ...rescue.cand.options,
      improveMs: 5e3,
      deadlineMs: 2e4
    });
    if (isComplete(refined)) {
      if (rescue.note) refined.fallbackNote = rescue.note;
      return refined;
    }
    if (!bestIncomplete || refined.violations.length < bestIncomplete.violations.length) {
      bestIncomplete = refined;
      bestIncompleteNote = rescue.note;
    }
  }
  if (bestIncomplete && bestIncompleteNote && !bestIncomplete.fallbackNote) {
    bestIncomplete.fallbackNote = bestIncompleteNote;
  }
  return bestIncomplete ?? (yield* buildGoalLayoutSteps(plan, { hubPattern: hubPatternId }));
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
var BeltStroke = class _BeltStroke {
  placements;
  armed;
  armedRotation;
  armedPattern;
  ensureHistory;
  path = [];
  blocked = null;
  constructor(placements, armed, armedRotation, armedPattern, ensureHistory) {
    this.placements = placements;
    this.armed = armed;
    this.armedRotation = armedRotation;
    this.armedPattern = armedPattern;
    this.ensureHistory = ensureHistory;
  }
  /** 現在の経路末端 (指がいるマス)。無ければ null */
  get last() {
    const tail = this.path[this.path.length - 1];
    return tail ? { x: tail.x, y: tail.y } : null;
  }
  /** 経路末端の自作ベルト (選択表示用)。無ければ null */
  get lastCreated() {
    for (let i = this.path.length - 1; i >= 0; i--) {
      if (this.path[i].kind === "created") return this.path[i].placement;
    }
    return null;
  }
  hitAt(x, y) {
    for (const pf of this.placements) {
      const r = facilityRect(pf);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return pf;
    }
    return null;
  }
  static opposite(d) {
    return d === "top" ? "bottom" : d === "bottom" ? "top" : d === "left" ? "right" : "left";
  }
  static connsOf(pf) {
    if (!("patterns" in pf.facility)) return [];
    const pattern = pf.facility.patterns[pf.conveyorPatternIndex ?? 0] ?? pf.facility.patterns[0];
    return pattern.map((c) => ({ from: rotateDirection(c.from, pf.rotation), to: rotateDirection(c.to, pf.rotation) }));
  }
  /** 単一フローの施設で from->to になる回転とパターン */
  static orientationFor(f, from, to) {
    if (!("patterns" in f)) return null;
    for (const rotation of [0, 90, 180, 270]) {
      for (let pi = 0; pi < f.patterns.length; pi++) {
        if (f.patterns[pi].length !== 1) continue;
        const c = f.patterns[pi][0];
        if (rotateDirection(c.from, rotation) === from && rotateDirection(c.to, rotation) === to) {
          return { rotation, pattern: pi };
        }
      }
    }
    return null;
  }
  /** 自作ベルトの向きを entry 側から travel 方向へ向ける */
  orientCreated(cell, travel) {
    if (cell.kind !== "created" || !cell.placement) return;
    if (cell.placement.facility.id !== "Belt Conveyor") return;
    const entry = cell.travel ? _BeltStroke.opposite(cell.travel) : _BeltStroke.opposite(travel);
    const o = _BeltStroke.orientationFor(cell.placement.facility, entry, travel);
    if (o) {
      cell.placement.rotation = o.rotation;
      cell.placement.conveyorPatternIndex = o.pattern;
    }
  }
  /** 既存コンベアを travel 方向に通れるか。直交する直進ベルトはブリッジ化 */
  passKind(pf, travel) {
    const conns = _BeltStroke.connsOf(pf);
    if (conns.some((c) => c.from === _BeltStroke.opposite(travel) && c.to === travel)) return "pass";
    if (pf.facility.id === "Belt Conveyor" && conns.length === 1) {
      const c = conns[0];
      const straight = _BeltStroke.opposite(c.from) === c.to;
      const perpendicular = (c.to === "top" || c.to === "bottom") !== (travel === "top" || travel === "bottom");
      if (straight && perpendicular) return "bridge";
    }
    return null;
  }
  /** 既存直進ベルトを、新しい流れと交差するブリッジに変える */
  convertToBridge(pf, travel) {
    const bridge = CONVEYORS.find((c) => c.id === "Belt Bridge");
    const existing = _BeltStroke.connsOf(pf)[0];
    const vTo = existing.to === "top" || existing.to === "bottom" ? existing.to : travel;
    const hTo = existing.to === "left" || existing.to === "right" ? existing.to : travel;
    this.ensureHistory();
    pf.facility = bridge;
    pf.rotation = vTo === "top" && hTo === "right" ? 0 : vTo === "bottom" && hTo === "right" ? 90 : vTo === "bottom" && hTo === "left" ? 180 : 270;
    pf.conveyorPatternIndex = 0;
  }
  /** 指を置いたマスから開始する */
  start(x, y) {
    const hit = this.hitAt(x, y);
    if (hit && isConveyorFacility(hit.facility)) {
      this.path = [{ x, y, kind: "existing", placement: hit, travel: null, snapshot: null }];
      return;
    }
    if (!hit && canPlace(this.placements, this.armed, x, y, this.armedRotation)) {
      this.ensureHistory();
      const pf = { facility: this.armed, x, y, rotation: this.armedRotation };
      if (isConveyorFacility(this.armed)) pf.conveyorPatternIndex = this.armedPattern;
      this.placements.push(pf);
      this.path = [{ x, y, kind: "created", placement: pf, travel: null, snapshot: null }];
      return;
    }
    this.path = [{ x, y, kind: "anchor", placement: null, travel: null, snapshot: null }];
  }
  /** 指のマスまで経路を伸ばす/引き返す */
  moveTo(x, y) {
    let guard = 0;
    while (this.path.length > 0 && guard++ < 1e3) {
      const tail = this.path[this.path.length - 1];
      if (tail.x === x && tail.y === y) {
        this.blocked = null;
        return;
      }
      const stepX = Math.sign(x - tail.x);
      const nx = tail.x !== x ? tail.x + stepX : tail.x;
      const ny = tail.x !== x ? tail.y : tail.y + Math.sign(y - tail.y);
      if (!this.step(nx, ny)) return;
    }
  }
  /** 隣のマスへ1歩。進めなければ false (そこで止まる) */
  step(nx, ny) {
    const tail = this.path[this.path.length - 1];
    const travel = nx > tail.x ? "right" : nx < tail.x ? "left" : ny > tail.y ? "bottom" : "top";
    const prev = this.path[this.path.length - 2];
    if (prev && prev.x === nx && prev.y === ny) {
      this.popTail();
      this.blocked = null;
      return true;
    }
    if (this.path.some((c) => c.x === nx && c.y === ny)) {
      this.orientCreated(tail, travel);
      this.blocked = { x: nx, y: ny };
      return false;
    }
    if ((tail.kind === "existing" || tail.kind === "bridge") && tail.travel && travel !== tail.travel && this.path.length > 1) {
      this.blocked = { x: nx, y: ny };
      return false;
    }
    if ((tail.kind === "existing" || tail.kind === "bridge") && this.path.length === 1 && tail.placement) {
      if (tail.kind === "bridge") {
        const conns = _BeltStroke.connsOf(tail.placement);
        if (!conns.some((c) => c.to === travel)) {
          this.blocked = { x: nx, y: ny };
          return false;
        }
        tail.travel = travel;
      } else {
        const conns = _BeltStroke.connsOf(tail.placement);
        if (!conns.some((c) => c.to === travel)) {
          if (this.passKind(tail.placement, travel) === "bridge") {
            const snapshot = {
              facility: tail.placement.facility,
              rotation: tail.placement.rotation,
              conveyorPatternIndex: tail.placement.conveyorPatternIndex ?? 0
            };
            this.convertToBridge(tail.placement, travel);
            tail.kind = "bridge";
            tail.snapshot = snapshot;
          } else {
            this.blocked = { x: nx, y: ny };
            return false;
          }
        }
        tail.travel = travel;
      }
    }
    const hit = this.hitAt(nx, ny);
    if (!hit && canPlace(this.placements, this.armed, nx, ny, this.armedRotation)) {
      this.ensureHistory();
      this.orientCreated(tail, travel);
      const pf = { facility: this.armed, x: nx, y: ny, rotation: this.armedRotation };
      if (isConveyorFacility(this.armed)) pf.conveyorPatternIndex = this.armedPattern;
      if (this.armed.id === "Belt Conveyor") {
        const o = _BeltStroke.orientationFor(this.armed, _BeltStroke.opposite(travel), travel);
        if (o) {
          pf.rotation = o.rotation;
          pf.conveyorPatternIndex = o.pattern;
        }
      }
      this.placements.push(pf);
      this.path.push({ x: nx, y: ny, kind: "created", placement: pf, travel, snapshot: null });
      this.blocked = null;
      return true;
    }
    if (hit && isConveyorFacility(hit.facility)) {
      const kind = this.passKind(hit, travel);
      if (kind === "pass") {
        this.orientCreated(tail, travel);
        this.path.push({ x: nx, y: ny, kind: "existing", placement: hit, travel, snapshot: null });
        this.blocked = null;
        return true;
      }
      if (kind === "bridge") {
        const snapshot = {
          facility: hit.facility,
          rotation: hit.rotation,
          conveyorPatternIndex: hit.conveyorPatternIndex ?? 0
        };
        this.orientCreated(tail, travel);
        this.convertToBridge(hit, travel);
        this.path.push({ x: nx, y: ny, kind: "bridge", placement: hit, travel, snapshot });
        this.blocked = null;
        return true;
      }
    }
    this.orientCreated(tail, travel);
    this.blocked = { x: nx, y: ny };
    return false;
  }
  /** 経路末端を回収する (自作は消し、ブリッジ化は元に戻す) */
  popTail() {
    const tail = this.path.pop();
    if (tail.kind === "created" && tail.placement) {
      const idx = this.placements.indexOf(tail.placement);
      if (idx >= 0) this.placements.splice(idx, 1);
    } else if (tail.kind === "bridge" && tail.placement && tail.snapshot) {
      tail.placement.facility = tail.snapshot.facility;
      tail.placement.rotation = tail.snapshot.rotation;
      tail.placement.conveyorPatternIndex = tail.snapshot.conveyorPatternIndex;
    }
    const next = this.path[this.path.length - 1];
    if (next && next.travel) this.orientCreated(next, next.travel);
  }
};
function summarizePlacements(placements) {
  const counts = {};
  let maxX = 0;
  let maxY = 0;
  let nonBeltFacilities = 0;
  const occupied = /* @__PURE__ */ new Set();
  for (const pf of placements) {
    counts[pf.facility.id] = (counts[pf.facility.id] ?? 0) + 1;
    if (pf.facility.id !== "Belt Conveyor") nonBeltFacilities++;
    const r = facilityRect(pf);
    maxX = Math.max(maxX, r.x + r.w);
    maxY = Math.max(maxY, r.y + r.h);
    for (let y = Math.max(0, r.y); y < r.y + r.h; y++) {
      for (let x = Math.max(0, r.x); x < r.x + r.w; x++) occupied.add(y * 4096 + x);
    }
  }
  const outside = /* @__PURE__ */ new Set();
  const queue = [];
  for (let x = 0; x < maxX; x++) for (const y of [0, maxY - 1]) queue.push([x, y]);
  for (let y = 0; y < maxY; y++) for (const x of [0, maxX - 1]) queue.push([x, y]);
  while (queue.length > 0) {
    const [x, y] = queue.pop();
    if (x < 0 || y < 0 || x >= maxX || y >= maxY) continue;
    const k = y * 4096 + x;
    if (outside.has(k) || occupied.has(k)) continue;
    outside.add(k);
    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  const hullArea2 = maxX * maxY - outside.size;
  return {
    width: maxX,
    height: maxY,
    area: maxX * maxY,
    hullArea: hullArea2,
    emptyInHull: hullArea2 - occupied.size,
    totalFacilities: placements.length,
    nonBeltFacilities,
    counts
  };
}
function inferHubPattern(placements) {
  if (placements.some((pf) => pf.facility.id === "Depot Bus Port")) return "wuling-city-free";
  return "valley-core-fixed";
}
function exportLayout(placements, target, checkProblems, hubPatternId) {
  const summary = summarizePlacements(placements);
  return {
    version: 1,
    target,
    hubPattern: hubPatternId ?? inferHubPattern(placements),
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
      if (pf.recipeKey) entry.recipeKey = pf.recipeKey;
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
    const allowNeg = facility.id === "Depot Bus Section" ? -6 : 0;
    if (typeof e.x !== "number" || typeof e.y !== "number" || !Number.isInteger(e.x) || !Number.isInteger(e.y) || e.x < allowNeg || e.y < allowNeg) {
      errors.push(`${label} (${facility.name}): \u5EA7\u6A19\u304C\u4E0D\u6B63\u3067\u3059\u3002`);
      return;
    }
    if (typeof e.rotation !== "number" || !VALID_ROTATIONS.includes(e.rotation)) {
      errors.push(`${label} (${facility.name}): \u56DE\u8EE2\u304C\u4E0D\u6B63\u3067\u3059\u3002`);
      return;
    }
    const pf = { facility, x: e.x, y: e.y, rotation: e.rotation };
    if (typeof e.recipeKey === "string") pf.recipeKey = e.recipeKey;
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
  const hubPattern2 = HUB_PATTERNS.some((pat) => pat.id === root.hubPattern) ? root.hubPattern : inferHubPattern(placements);
  return { placements, target, hubPattern: hubPattern2 };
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
function recipeKeyOf(recipe) {
  return `${recipe.machineId}|${recipe.producedItemId}|${recipe.ingredients.map((g) => `${g.itemId}x${g.count}`).join(",")}`;
}
function checkIntegrity(placements, targetItemId, hubPatternId) {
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
  const { activeHubs } = hubNetworkState(placements, hubPatternId ?? inferHubPattern(placements));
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
  {
    const pat = hubPattern(hubPatternId ?? inferHubPattern(placements));
    const cores = placements.filter((pf) => pf.facility.id === "Agreement Core").length;
    if (cores > 1) push("error", "occupancy", `\u5354\u7D04\u6838\u5FC3\u306F1\u30A8\u30EA\u30A2\u306B1\u3064\u3060\u3051\u8A2D\u7F6E\u3055\u308C\u307E\u3059\uFF08\u73FE\u5728${cores}\u500B\uFF09\u3002`, []);
    const sections = placements.filter((pf) => pf.facility.id === "Depot Bus Section");
    const bases = placements.filter((pf) => pf.facility.id === "Depot Bus Port");
    if (pat.placement === "fixed-perimeter") {
      if (bases.length > 0) push("error", "occupancy", `${pat.name}\u3067\u306F\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u57FA\u790E\u306F\u5B58\u5728\u3057\u307E\u305B\u3093\uFF08\u56FA\u5B9A\u90E8\u54C1\u304C\u65E2\u8A2D\u3067\u3059\uFF09\u3002`, []);
      const usesHub = sections.length > 0 || placements.some((pf) => pf.facility.id === "Depot Unloader" || pf.facility.id === "Depot Loader");
      if (usesHub && placements.length > 0) {
        let maxX = 0;
        let maxY = 0;
        for (const pf of placements) {
          const r = facilityRect(pf);
          maxX = Math.max(maxX, r.x + r.w);
          maxY = Math.max(maxY, r.y + r.h);
        }
        const out = 4 - pat.insideDepth;
        const topCover = new Array(maxX).fill(false);
        const leftCover = new Array(maxY).fill(false);
        for (let y = 0; y < Math.min(pat.insideDepth, maxY); y++) leftCover[y] = true;
        for (const pf of sections) {
          if (pf.rotation === 0 && pf.y === -out && pat.edges.includes("top")) {
            for (let x = Math.max(pf.x, 0); x < Math.min(pf.x + 8, maxX); x++) topCover[x] = true;
          } else if (pf.rotation === 90 && pf.x === -out && pat.edges.includes("left")) {
            for (let y = Math.max(pf.y, 0); y < Math.min(pf.y + 8, maxY); y++) leftCover[y] = true;
          } else {
            push("error", "occupancy", `${label(placements.indexOf(pf))}: \u56FA\u5B9A\u30CF\u30D6\u90E8\u54C1\u306F${pat.shape}\u306B\u534A\u5206\u304C\u7BC4\u56F2\u5916\u306E\u5F62\u3067\u65E2\u8A2D\u3067\u3059\uFF08\u79FB\u52D5\u30FB\u8FFD\u52A0\u306F\u3067\u304D\u307E\u305B\u3093\uFF09\u3002`, [placements.indexOf(pf)]);
          }
        }
        if (pat.edges.includes("top") && topCover.some((c) => !c)) push("error", "occupancy", "\u56FA\u5B9A\u30CF\u30D6\u306E\u4E0A\u8FBA\u306B\u6B20\u3051\u304C\u3042\u308A\u307E\u3059\uFF08\u5E38\u8A2D\u3067\u7AEF\u304B\u3089\u7AEF\u307E\u3067\u8A2D\u7F6E\u3055\u308C\u3066\u3044\u307E\u3059\uFF09\u3002", []);
        if (pat.edges.includes("left") && leftCover.some((c) => !c)) push("error", "occupancy", "\u56FA\u5B9A\u30CF\u30D6\u306E\u5DE6\u8FBA\u306B\u6B20\u3051\u304C\u3042\u308A\u307E\u3059\uFF08\u5E38\u8A2D\u3067\u7AEF\u304B\u3089\u7AEF\u307E\u3067\u8A2D\u7F6E\u3055\u308C\u3066\u3044\u307E\u3059\uFF09\u3002", []);
      }
    } else {
      if (sections.length > 0 && bases.length === 0) push("error", "connection", `${pat.name}\u3067\u306F\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u57FA\u790E\u304C\u8D77\u70B9\u3068\u3057\u3066\u5FC5\u8981\u3067\u3059\u3002`, []);
      if (pat.sectionLimit !== null && sections.length > pat.sectionLimit) push("error", "occupancy", `\u5009\u5EAB\u9023\u7D50\u30CF\u30D6\u90E8\u54C1\u304C${pat.name}\u306E\u4E0A\u9650${pat.sectionLimit}\u500B\u3092\u8D85\u3048\u3066\u3044\u307E\u3059\uFF08${sections.length}\u500B\uFF09\u3002`, []);
    }
  }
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
      if (f.id !== "Protocol Stash" && hasOutputs && outLinksOf(i).length === 0) {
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
    const knownKey = placements[m].recipeKey;
    if (knownKey) {
      const known = candidates.filter((r) => recipeKeyOf(r) === knownKey);
      if (known.length > 0) candidates = known;
    }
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
    const sinks = /* @__PURE__ */ new Set([...coreIdxs, ...stashIdxs, ...loaderIdxs.filter((i) => attachInfo[i]?.status === "attached")]);
    const anyDelivered = machineIdxs.some((m) => {
      const reached2 = reachableFrom([m]);
      return [...sinks].some((s) => s !== m && reached2.has(s));
    });
    if (sinks.size > 0 && !anyDelivered) {
      push("error", "completion", "\u751F\u7523\u7269\u304C\u5354\u7D04\u6838\u5FC3\u306E\u5165\u529B\uFF08\u307E\u305F\u306F\u5009\u5EAB\u642C\u5165\u53E3\u30FB\u5354\u7D04\u8CAF\u8535\u7BB1\uFF09\u307E\u3067\u5C4A\u3044\u3066\u3044\u307E\u305B\u3093\u3002", machineIdxs.slice(0, 1));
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
function traceItemRoutes(placements, targetItemId, hubPatternId) {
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
  const { activeHubs } = hubNetworkState(placements, hubPatternId ?? inferHubPattern(placements));
  const attachInfo = placements.map((_, i) => depotAttachState(map, placements, i, activeHubs));
  const isSource = (i) => placements[i].facility.id === "Agreement Core" || placements[i].facility.id === "Depot Unloader" && attachInfo[i]?.status === "attached";
  const isSink = (i) => placements[i].facility.id === "Agreement Core" || placements[i].facility.id === "Depot Loader" && attachInfo[i]?.status === "attached";
  const links = [];
  const inLinks = /* @__PURE__ */ new Map();
  const outLinks = /* @__PURE__ */ new Map();
  placements.forEach((pf, i) => {
    for (const out of map.getOutputs(pf)) {
      const { nx, ny } = neighborOf(out);
      const j = cellIndex.get(`${nx},${ny}`);
      if (j === void 0 || j === i) continue;
      const inp = map.getInputs(placements[j]).find((p) => p.x === nx && p.y === ny && p.dir === opposite(out.dir));
      if (!inp) continue;
      if (!isConveyorFacility(pf.facility) && !isConveyorFacility(placements[j].facility)) continue;
      const li = links.length;
      links.push({ from: i, fromPort: out, to: j, toPort: inp });
      if (!outLinks.has(i)) outLinks.set(i, []);
      outLinks.get(i).push(li);
      if (!inLinks.has(j)) inLinks.set(j, []);
      inLinks.get(j).push(li);
    }
  });
  const inOf = (i) => inLinks.get(i) ?? [];
  const outOf = (i) => outLinks.get(i) ?? [];
  const parent = links.map((_, i) => i);
  const find = (a) => {
    let root = a;
    while (parent[root] !== root) root = parent[root];
    while (parent[a] !== root) {
      const next = parent[a];
      parent[a] = root;
      a = next;
    }
    return root;
  };
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };
  placements.forEach((pf, i) => {
    const f = pf.facility;
    if (isConveyorFacility(f) && "patterns" in f) {
      const pattern = f.patterns[pf.conveyorPatternIndex ?? 0] ?? f.patterns[0];
      for (const c of pattern) {
        const from = rotateDirection(c.from, pf.rotation);
        const to = rotateDirection(c.to, pf.rotation);
        const ins = inOf(i).filter((li) => links[li].toPort.dir === from);
        const outs = outOf(i).filter((li) => links[li].fromPort.dir === to);
        for (const a of ins) for (const b of outs) union(a, b);
      }
    } else if (f.id === "Protocol Stash") {
      const all = [...inOf(i), ...outOf(i)];
      for (let k = 1; k < all.length; k++) union(all[0], all[k]);
    }
  });
  const lineLinks = /* @__PURE__ */ new Map();
  links.forEach((_, li) => {
    const root = find(li);
    if (!lineLinks.has(root)) lineLinks.set(root, []);
    lineLinks.get(root).push(li);
  });
  const linePossible = /* @__PURE__ */ new Map();
  for (const root of lineLinks.keys()) linePossible.set(root, new Set(ALL_ITEM_IDS));
  const lineOf = (li) => linePossible.get(find(li));
  const intersectLine = (li, allowed) => {
    const set = lineOf(li);
    let changed = false;
    for (const item of [...set]) {
      if (!allowed.has(item)) {
        set.delete(item);
        changed = true;
      }
    }
    return changed;
  };
  const machineIdxs = placements.map((pf, i) => isMachineFacility(pf.facility) ? i : -1).filter((i) => i >= 0);
  const viable = /* @__PURE__ */ new Map();
  for (const m of machineIdxs) {
    let candidates = recipesByMachine.get(placements[m].facility.id) ?? [];
    const knownKey = placements[m].recipeKey;
    if (knownKey) {
      const known = candidates.filter((r) => recipeKeyOf(r) === knownKey);
      if (known.length > 0) candidates = known;
    }
    viable.set(m, [...candidates]);
  }
  if (targetItemId) {
    const reachesSink = (start) => {
      const visited = /* @__PURE__ */ new Set();
      const queue = [...outOf(start)];
      while (queue.length > 0) {
        const li = queue.shift();
        if (visited.has(li)) continue;
        visited.add(li);
        const nxt = links[li].to;
        if (placements[nxt].facility.id === "Protocol Stash" || isSink(nxt)) return true;
        if (isConveyorFacility(placements[nxt].facility)) queue.push(...outOf(nxt));
      }
      return false;
    };
    for (const m of machineIdxs) {
      const forTarget = (viable.get(m) ?? []).filter((r) => r.producedItemId === targetItemId);
      if (forTarget.length > 0 && reachesSink(m)) viable.set(m, forTarget);
    }
  }
  for (let round = 0; round < 40; round++) {
    let changed = false;
    for (const m of machineIdxs) {
      const recipes = viable.get(m) ?? [];
      if (recipes.length === 0) continue;
      const products = new Set(recipes.map((r) => r.producedItemId));
      const ingredients = /* @__PURE__ */ new Set();
      for (const r of recipes) for (const g of r.ingredients) ingredients.add(g.itemId);
      for (const li of outOf(m)) if (intersectLine(li, products)) changed = true;
      for (const li of inOf(m)) if (intersectLine(li, ingredients)) changed = true;
    }
    for (const m of machineIdxs) {
      const recipes = viable.get(m) ?? [];
      if (recipes.length <= 1) continue;
      const inLines = [...new Set(inOf(m).map((li) => lineOf(li)))].filter((s) => s.size > 0);
      const outLines = [...new Set(outOf(m).map((li) => lineOf(li)))].filter((s) => s.size > 0);
      const next = recipes.filter((r) => {
        if (outLines.length > 0 && !outLines.some((s) => s.has(r.producedItemId))) return false;
        for (const g of r.ingredients) {
          if (inLines.length > 0 && !inLines.some((s) => s.has(g.itemId))) return false;
        }
        return true;
      });
      if (next.length > 0 && next.length !== recipes.length) {
        viable.set(m, next);
        changed = true;
      }
    }
    if (!changed) break;
  }
  const machineProducts = /* @__PURE__ */ new Map();
  const machineIngredients = /* @__PURE__ */ new Map();
  for (const m of machineIdxs) {
    const recipes = viable.get(m) ?? [];
    machineProducts.set(m, new Set(recipes.map((r) => r.producedItemId)));
    const ings = /* @__PURE__ */ new Set();
    for (const r of recipes) for (const g of r.ingredients) ings.add(g.itemId);
    machineIngredients.set(m, ings);
  }
  const routes = /* @__PURE__ */ new Map();
  const ensureRoute = (item) => {
    let entry = routes.get(item);
    if (!entry) {
      entry = { facilities: /* @__PURE__ */ new Set(), links: [], determined: true };
      routes.set(item, entry);
    }
    return entry;
  };
  for (const [root, lis] of lineLinks) {
    const possible = linePossible.get(root);
    if (possible.size === 0) continue;
    const endpoints = /* @__PURE__ */ new Set();
    for (const li of lis) {
      endpoints.add(links[li].from);
      endpoints.add(links[li].to);
    }
    for (const item of possible) {
      const endpointRelevant = [...endpoints].some(
        (i) => machineProducts.get(i)?.has(item) || machineIngredients.get(i)?.has(item) || placements[i].facility.id === "Protocol Stash"
      );
      if (possible.size > 1 && !endpointRelevant) continue;
      const entry = ensureRoute(item);
      if (possible.size > 1) entry.determined = false;
      for (const li of lis) {
        entry.facilities.add(links[li].from);
        entry.facilities.add(links[li].to);
        entry.links.push({
          from: links[li].from,
          to: links[li].to,
          fromX: links[li].fromPort.x,
          fromY: links[li].fromPort.y,
          toX: links[li].toPort.x,
          toY: links[li].toPort.y
        });
      }
    }
  }
  for (const m of machineIdxs) {
    for (const item of machineProducts.get(m) ?? []) ensureRoute(item).facilities.add(m);
    for (const item of machineIngredients.get(m) ?? []) ensureRoute(item).facilities.add(m);
  }
  for (const [item, route] of routes) {
    routes.set(item, {
      itemId: item,
      facilities: [...route.facilities].sort((a, b) => a - b),
      links: route.links,
      determined: route.determined
    });
  }
  const facilityItems = /* @__PURE__ */ new Map();
  const addFacilityItem = (i, item) => {
    const list = facilityItems.get(i) ?? [];
    if (!list.includes(item)) list.push(item);
    facilityItems.set(i, list);
  };
  for (const m of machineIdxs) {
    for (const item of machineProducts.get(m) ?? []) addFacilityItem(m, item);
    for (const item of machineIngredients.get(m) ?? []) addFacilityItem(m, item);
  }
  placements.forEach((pf, i) => {
    if (isMachineFacility(pf.facility) || isPowerFacility(pf.facility)) return;
    const lineSets = [...new Set([...inOf(i), ...outOf(i)].map((li) => lineOf(li)))].filter((s) => s.size > 0).sort((a, b) => a.size - b.size);
    for (const set of lineSets) {
      if (set.size > 4) continue;
      for (const item of set) addFacilityItem(i, item);
    }
  });
  return { routes, facilityItems };
}

// src/busbuild.ts
var DELTA = {
  top: { dx: 0, dy: -1 },
  bottom: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 }
};
var OPP = { top: "bottom", bottom: "top", left: "right", right: "left" };
var DIRS = ["top", "bottom", "left", "right"];
var DIR_INDEX = { top: 0, bottom: 1, left: 2, right: 3 };
var DIR_DX = [0, 0, -1, 1];
var DIR_DY = [-1, 1, 0, 0];
var key3 = (x, y) => (x + 512) * 2048 + (y + 512);
function hungarian(cost) {
  const n = cost.length;
  const m = n > 0 ? cost[0].length : 0;
  const size = Math.max(n, m);
  if (size === 0) return [];
  const a = Array.from(
    { length: size + 1 },
    (_, i) => Array.from({ length: size + 1 }, (_2, j) => i > 0 && j > 0 && i <= n && j <= m ? cost[i - 1][j - 1] : 0)
  );
  const u = new Array(size + 1).fill(0);
  const v = new Array(size + 1).fill(0);
  const p = new Array(size + 1).fill(0);
  const way = new Array(size + 1).fill(0);
  for (let i = 1; i <= size; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = new Array(size + 1).fill(Infinity);
    const used = new Array(size + 1).fill(false);
    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = Infinity;
      let j1 = 0;
      for (let j = 1; j <= size; j++) {
        if (used[j]) continue;
        const cur = a[i0][j] - u[i0] - v[j];
        if (cur < minv[j]) {
          minv[j] = cur;
          way[j] = j0;
        }
        if (minv[j] < delta) {
          delta = minv[j];
          j1 = j;
        }
      }
      for (let j = 0; j <= size; j++) {
        if (used[j]) {
          u[p[j]] += delta;
          v[j] -= delta;
        } else {
          minv[j] -= delta;
        }
      }
      j0 = j1;
    } while (p[j0] !== 0);
    do {
      const j1 = way[j0];
      p[j0] = p[j1];
      j0 = j1;
    } while (j0 !== 0);
  }
  const ans = new Array(n).fill(-1);
  for (let j = 1; j <= size; j++) {
    if (p[j] > 0 && p[j] <= n && j <= m) ans[p[j] - 1] = j - 1;
  }
  return ans;
}
function deriveBusRoles(plan) {
  const recipeOf = /* @__PURE__ */ new Map();
  for (const rp of plan.recipes) {
    if (recipeOf.has(rp.recipe.producedItemId)) return null;
    recipeOf.set(rp.recipe.producedItemId, rp.recipe);
  }
  const raw = new Set(plan.rawInputs.map((r) => r.item));
  if (raw.size !== 2) return null;
  const target = recipeOf.get(plan.targetItem);
  if (!target || target.ingredients.length !== 2) return null;
  const denseAIng = target.ingredients.find((i) => recipeOf.get(i.itemId)?.ingredients.length === 2);
  const partIng = target.ingredients.find((i) => i !== denseAIng);
  if (!denseAIng || !partIng) return null;
  const denseA = recipeOf.get(denseAIng.itemId);
  const part = recipeOf.get(partIng.itemId);
  if (!part || part.ingredients.length !== 1) return null;
  const steel = recipeOf.get(part.ingredients[0].itemId);
  if (!steel || steel.ingredients.length !== 1) return null;
  const denseB = recipeOf.get(steel.ingredients[0].itemId);
  if (!denseB || denseB.ingredients.length !== 2) return null;
  const plantPowderIng = denseA.ingredients.find((i) => denseB.ingredients.some((j) => j.itemId === i.itemId));
  if (!plantPowderIng) return null;
  const powderAIng = denseA.ingredients.find((i) => i !== plantPowderIng);
  const powderBIng = denseB.ingredients.find((i) => i.itemId !== plantPowderIng.itemId);
  if (!powderAIng || !powderBIng) return null;
  const powderA = recipeOf.get(powderAIng.itemId);
  const powderB = recipeOf.get(powderBIng.itemId);
  const plantPowder = recipeOf.get(plantPowderIng.itemId);
  if (!powderA || !powderB || !plantPowder) return null;
  if (powderA.ingredients.length !== 1 || powderB.ingredients.length !== 1 || plantPowder.ingredients.length !== 1) return null;
  const rawA = powderA.ingredients[0].itemId;
  const midB = recipeOf.get(powderB.ingredients[0].itemId);
  if (!midB || midB.ingredients.length !== 1) return null;
  const rawB = midB.ingredients[0].itemId;
  if (!raw.has(rawA) || !raw.has(rawB) || rawA === rawB) return null;
  const plant = recipeOf.get(plantPowder.ingredients[0].itemId);
  if (!plant || plant.ingredients.length !== 1) return null;
  const seed = recipeOf.get(plant.ingredients[0].itemId);
  if (!seed || seed.ingredients.length !== 1 || seed.ingredients[0].itemId !== plant.producedItemId) return null;
  const roles = {
    target: plan.targetItem,
    denseA: denseA.producedItemId,
    part: part.producedItemId,
    steel: steel.producedItemId,
    denseB: denseB.producedItemId,
    powderA: powderA.producedItemId,
    rawA,
    powderB: powderB.producedItemId,
    midB: midB.producedItemId,
    rawB,
    plantPowder: plantPowder.producedItemId,
    plant: plant.producedItemId,
    seed: seed.producedItemId
  };
  const items = new Set(Object.values(roles));
  if (items.size !== Object.keys(roles).length) return null;
  for (const item of recipeOf.keys()) if (!items.has(item)) return null;
  return roles;
}
function isBusPlan(plan) {
  return plan.totalMachines >= 30 && deriveBusRoles(plan) !== null;
}
var BusBuilder = class {
  constructor(plan, patternId = "wuling-city-free", variant = { flex: false, widthBonus: 0, gapBonus: 0, distAsc: false, ppShift: 0, densePitchBonus: 0, seed: 0, assignQuad: 2, splitShift: 0, topGap: 0, crossShare: false }) {
    this.plan = plan;
    this.patternId = patternId;
    this.variant = variant;
    this.roles = deriveBusRoles(plan);
    if (variant.turnCost !== void 0) this.turnCost = variant.turnCost;
    if (variant.shareCost !== void 0) this.shareCost = variant.shareCost;
    for (const rp of plan.recipes) {
      const m = getMachine(rp.recipe.machineId);
      for (let i = 0; i < rp.count; i++) {
        const inst = {
          recipe: rp.recipe,
          index: i,
          x: 0,
          y: 0,
          w: m.w,
          h: m.h,
          ow: m.w,
          oh: m.h,
          rotation: 0,
          utilization: rp.utilizations?.[i] ?? rp.utilization
        };
        this.instances.push(inst);
        const list = this.byItem.get(rp.recipe.producedItemId) ?? [];
        list.push(inst);
        this.byItem.set(rp.recipe.producedItemId, list);
      }
    }
  }
  roles;
  facilities = [];
  solid = /* @__PURE__ */ new Set();
  instances = [];
  byItem = /* @__PURE__ */ new Map();
  lanes = [];
  violations = [];
  corePos = { x: 0, y: 0 };
  stashPos = [];
  pendingBottomHub = null;
  /** 送電柱修復で予約した送電柱位置 (ベルトを引き直して空けた場所) */
  reservedPylons = [];
  /** placePylonsがsolidへ足した送電柱セル (再計算時に外すため) */
  pylonCells = /* @__PURE__ */ new Set();
  /** 固定ハブ (左辺の内側深さ2+搬出口1) を避けるための機械帯のxオフセット */
  offsetX = 0;
  /** 折り返し配置の下半分のずれ (fold候補でのみ有効) */
  foldDx = 0;
  foldDy = 0;
  foldLower = false;
  /* 配線グリッド (setupGridで初期化) */
  solidBBox = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  gridMinX = 0;
  gridMinY = 0;
  gridW = 0;
  gridH = 0;
  solidGrid = new Uint8Array(0);
  distGrid = new Int16Array(0);
  baseCostH = new Float32Array(0);
  baseCostV = new Float32Array(0);
  outsideCost = new Float32Array(0);
  historyArr = new Float32Array(0);
  cellAxes = [];
  presentPenalty = 1;
  crossPenaltyOverride = void 0;
  turnCost = 0.3;
  shareCost = 0.4;
  aStarGen = 0;
  gScore = new Float64Array(0);
  gGen = new Int32Array(0);
  parentNode = new Int32Array(0);
  /** A*のヒープ (レーンごとに確保し直さず再利用する) */
  heapN = new Int32Array(8192);
  heapF = new Float64Array(8192);
  /** グリッド座標の事前計算 (A*の内側で剰余・除算をしないため) */
  cellGX = new Int16Array(0);
  cellGY = new Int16Array(0);
  /** 軸集合の集約用スクラッチ (cellCostの内側で確保しないため) */
  pairFrom = new Int8Array(64);
  pairTo = new Int8Array(64);
  pairItem = new Array(64).fill(null);
  pairFlow = new Float64Array(64);
  group(item) {
    return this.byItem.get(item) ?? [];
  }
  placeFacility(facility, x, y, rotation = 0) {
    const pf = { facility, x, y, rotation };
    const { w, h } = getRotatedDimensions(facility.w, facility.h, rotation);
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const k = key3(x + dx, y + dy);
        if (this.solid.has(k)) this.violations.push(`\u914D\u7F6E\u91CD\u8907: ${facility.name} (${x + dx},${y + dy})`);
        this.solid.add(k);
      }
    }
    this.facilities.push(pf);
    return pf;
  }
  placeInstance(inst, x, y, rotation = 0) {
    inst.x = x;
    inst.y = y;
    inst.rotation = rotation;
    const d = getRotatedDimensions(inst.w, inst.h, rotation);
    inst.w = d.w;
    inst.h = d.h;
    this.placeFacility(getMachine(inst.recipe.machineId), x, y, rotation);
  }
  /** 帯配置: count台を pitch間隔で横に並べる */
  band(item, start, count, x0, pitch, y, rotation = 0) {
    const list = this.group(item);
    const dx = this.foldLower ? this.foldDx : 0;
    const dy = this.foldLower ? this.foldDy : 0;
    for (let i = 0; i < count; i++) {
      const inst = list[start + i];
      if (inst) this.placeInstance(inst, this.offsetX + dx + x0 + i * pitch, y + dy, rotation);
    }
  }
  /** 外周固定パターンか (四号谷地)。固定では基礎は無く部品列が既設 */
  get fixedHub() {
    return hubPattern(this.patternId).placement === "fixed-perimeter";
  }
  /**
   * 自由配置 (武陵) のハブ帯: 基礎1個+部品。sections は部品数。
   * 固定 (四号谷地) では使わない (fixedHubL を使う)。
   */
  hubStrip(y, sections) {
    const pieces = [];
    pieces.push({ facility: DEPOT_BUS_SECTION, x: 0, y, rotation: 0 });
    pieces.push({ facility: DEPOT_BUS_PORT, x: 8, y, rotation: 0 });
    for (let i = 0; i < sections - 1; i++) pieces.push({ facility: DEPOT_BUS_SECTION, x: 12 + i * 8, y, rotation: 0 });
    return pieces;
  }
  /**
   * 四号谷地の固定ハブ。設置するかしないかは選べない常設の障害物で、
   * 隣り合う上辺と左辺に沿ったL字型。部品 (8x4) は設置範囲の境界を
   * 跨ぎ半分が範囲外に出るため、上辺部品は y=-2 (範囲内は y=0..1 の
   * 深さ2)、左辺部品は x=-2 (範囲内は x=0..1 の深さ2) に置く。
   * 上下の二辺には置かない。使わない区間も含め、レイアウトの上辺と
   * 左辺いっぱいに部品列を置いて障害物として計算に入れる。
   * 搬出口は範囲内側の面に付ける (上辺は下向き、左辺は右向き)。
   */
  fixedHubL(right, bottom, topUnloaders, leftUnloaders, topStart = 2) {
    const depth = hubPattern(this.patternId).insideDepth;
    const out = DEPOT_BUS_SECTION.h - depth;
    for (let x = -6; x < right; x += DEPOT_BUS_SECTION.w) {
      this.placeFacility(DEPOT_BUS_SECTION, x, -out, 0);
    }
    if (hubPattern(this.patternId).edges.includes("left")) {
      for (let y = depth; y < bottom; y += DEPOT_BUS_SECTION.w) {
        this.placeFacility(DEPOT_BUS_SECTION, -out, y, 90);
      }
    }
    const sources = [];
    const spreadPos = (count, lo, hi) => {
      if (count <= 1) return [lo];
      const pos = [];
      for (let i = 0; i < count; i++) {
        const ideal = lo + Math.round(i * (hi - lo) / (count - 1));
        pos.push(Math.max(ideal, (pos[i - 1] ?? lo - DEPOT_UNLOADER.w) + DEPOT_UNLOADER.w));
      }
      return pos;
    };
    const topXs = this.variant.supplySpread ? spreadPos(topUnloaders.length, topStart, Math.max(topStart, right - DEPOT_UNLOADER.w)) : topUnloaders.map((_, i) => topStart + i * DEPOT_UNLOADER.w);
    topUnloaders.forEach((u, i) => {
      const x = topXs[i];
      this.placeFacility(DEPOT_UNLOADER, x, depth, 0);
      sources.push({ x: x + 1, y: depth, dir: "bottom", item: u.item });
    });
    const leftYs = this.variant.supplySpread ? spreadPos(leftUnloaders.length, depth + 1, Math.max(depth + 1, bottom - DEPOT_UNLOADER.w)) : leftUnloaders.map((u) => u.y);
    leftUnloaders.forEach((u, i) => {
      const y = leftYs[i];
      this.placeFacility(DEPOT_UNLOADER, depth, y, 270);
      sources.push({ x: depth, y: y + 1, dir: "right", item: u.item });
    });
    return sources;
  }
  /**
   * ハブノードを置き、周囲の搬出口ポートを返す。
   * pieces: 基礎/部品の配置。搬出口は背面全面がハブに接する位置だけ使う。
   */
  hubNode(pieces, maxUnloaders, prefer = "bottom", item, allowAllSides = false, maxPortX = Infinity) {
    for (const p of pieces) this.placeFacility(p.facility, p.x, p.y, p.rotation);
    const cands = [];
    const hubCells = /* @__PURE__ */ new Set();
    for (const p of pieces) {
      const { w, h } = getRotatedDimensions(p.facility.w, p.facility.h, p.rotation);
      for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) hubCells.add(key3(p.x + dx, p.y + dy));
    }
    const tryAdd = (x, y, rotation) => {
      const { w, h } = getRotatedDimensions(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, rotation);
      const portDir = rotateDirection("bottom", rotation);
      const portLocal = rotation === 0 ? { x: x + 1, y } : rotation === 90 ? { x, y: y + 1 } : rotation === 180 ? { x: x + 1, y } : { x, y: y + 1 };
      const back = DELTA[portDir];
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          const cx = x + dx;
          const cy = y + dy;
          if (this.solid.has(key3(cx, cy))) return;
          if (!hubCells.has(key3(cx - back.dx, cy - back.dy))) return;
        }
      }
      if (cands.some((c) => Math.abs(c.x - x) < 3 && Math.abs(c.y - y) < 3 && c.rotation === rotation)) return;
      for (const c of cands) {
        const cd = getRotatedDimensions(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, c.rotation);
        if (x < c.x + cd.w && c.x < x + w && y < c.y + cd.h && c.y < y + h) return;
      }
      cands.push({ x, y, rotation, port: { x: portLocal.x, y: portLocal.y, dir: portDir } });
    };
    const cells = [];
    for (const p of pieces) {
      const { w, h } = getRotatedDimensions(p.facility.w, p.facility.h, p.rotation);
      for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) cells.push([p.x + dx, p.y + dy]);
    }
    cells.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    const order = allowAllSides ? [prefer, "bottom", "top", "left", "right"].filter((d, i, a) => a.indexOf(d) === i) : [prefer];
    for (const dir of order) {
      for (const [cx, cy] of cells) {
        if (dir === "bottom") for (let x = cx - 2; x <= cx; x++) tryAdd(x, cy + 1, 0);
        if (dir === "top") for (let x = cx - 2; x <= cx; x++) tryAdd(x, cy - 1, 180);
        if (dir === "left") for (let y = cy - 2; y <= cy; y++) tryAdd(cx - 1, y, 90);
        if (dir === "right") for (let y = cy - 2; y <= cy; y++) tryAdd(cx + 1, y, 270);
      }
    }
    const preferred = cands.filter((c) => c.port.dir === prefer && c.port.x <= maxPortX);
    let chosen;
    if (preferred.length >= maxUnloaders) {
      chosen = [];
      for (let i = 0; i < maxUnloaders; i++) {
        const idx = maxUnloaders === 1 ? 0 : Math.round(i * (preferred.length - 1) / (maxUnloaders - 1));
        const cand = preferred[idx];
        if (!chosen.includes(cand)) chosen.push(cand);
      }
      for (const cand of preferred) {
        if (chosen.length >= maxUnloaders) break;
        if (!chosen.includes(cand)) chosen.push(cand);
      }
    } else {
      chosen = cands.slice(0, maxUnloaders);
    }
    for (const c of chosen) this.placeFacility(DEPOT_UNLOADER, c.x, c.y, c.rotation);
    return chosen.map((c) => ({ ...c.port, item }));
  }
  /** 機械のポート座標 (回転対応) */
  portPoint(inst, side, position) {
    return {
      x: side === "left" ? inst.x : side === "right" ? inst.x + inst.w - 1 : inst.x + position,
      y: side === "top" ? inst.y : side === "bottom" ? inst.y + inst.h - 1 : inst.y + position,
      dir: side
    };
  }
  /**
   * レーンスロットに対応するポート。スロット番号はポート座標の昇順
   * (上下面ならx昇順、左右面ならy昇順) で数える。回転でポートの
   * 並びが反転しても、スロットと座標の対応が単調になるため、
   * 割当てコストをポート座標で計算すればレーン同士の交差を抑えられる。
   * スロットはポート数以内である前提 (全レシピで成立)。
   */
  slotPort(inst, kind, slot) {
    const m = getMachine(inst.recipe.machineId);
    const ports = (kind === "in" ? m.inputs : m.outputs).map((port) => rotatePort(port, inst.ow, inst.oh, inst.rotation)).map((port) => this.portPoint(inst, port.side, port.position)).sort((a, b) => a.x - b.x || a.y - b.y);
    return ports[Math.min(slot, ports.length - 1)];
  }
  /**
   * 材料ごとの入力スロット開始位置。レーン数の少ない材料を先のスロットに
   * 置く (高密度粉末では植物粉末1レーンが先、粉末2レーンが後になる)。
   */
  ingredientOffsets(inst) {
    const lanesOf = (ing) => Math.max(1, Math.ceil(ing.count / inst.recipe.processingTime * inst.utilization / BELT_RATE - 1e-9));
    const ings = [...inst.recipe.ingredients].sort((a, b) => lanesOf(a) - lanesOf(b));
    const offsets = /* @__PURE__ */ new Map();
    let offset = 0;
    for (const ing of ings) {
      offsets.set(ing.itemId, offset);
      offset += lanesOf(ing);
    }
    return offsets;
  }
  outputRate(inst) {
    return inst.recipe.producedCount / inst.recipe.processingTime * inst.utilization;
  }
  /** 生産者・消費者間のレーンを生成する (アイテムごとに全ペア距離順で割当て) */
  makeLanes() {
    const items = /* @__PURE__ */ new Set();
    for (const inst of this.instances) {
      items.add(inst.recipe.producedItemId);
      for (const ing of inst.recipe.ingredients) items.add(ing.itemId);
    }
    for (const item of items) {
      if (item === this.plan.targetItem) continue;
      const supplies = [];
      for (const inst of this.group(item)) {
        let rem = this.outputRate(inst);
        let ordinal = 0;
        while (rem > 1e-9) {
          const flow = Math.min(rem, BELT_RATE);
          supplies.push({ inst, flow, pref: ordinal, port: this.slotPort(inst, "out", ordinal) });
          ordinal++;
          rem -= flow;
        }
      }
      const demands = [];
      for (const inst of this.instances) {
        const offsets = this.ingredientOffsets(inst);
        for (const ing of inst.recipe.ingredients) {
          if (ing.itemId !== item) continue;
          const rate = ing.count / inst.recipe.processingTime * inst.utilization;
          let rem = rate;
          let ordinal = 0;
          while (rem > 1e-9) {
            const flow = Math.min(rem, BELT_RATE);
            const pref = offsets.get(item) + ordinal;
            demands.push({ inst, flow, pref, port: this.slotPort(inst, "in", pref) });
            ordinal++;
            rem -= flow;
          }
        }
      }
      if (supplies.length === 0 || demands.length === 0) continue;
      const assign = (sup, dem, flow) => {
        this.lanes.push({ item, flow, kind: "stage", from: sup.port, to: dem.port });
      };
      const portDist = (sup, dem) => Math.abs(sup.port.x - dem.port.x) + Math.abs(sup.port.y - dem.port.y);
      if (supplies.length === demands.length && supplies.every((x, i) => Math.abs(x.flow - demands[i].flow) < 1e-9)) {
        const cost = supplies.map((sup) => demands.map((dem) => portDist(sup, dem)));
        const match = hungarian(cost);
        supplies.forEach((sup, i) => {
          const dem = demands[match[i]];
          assign(sup, dem, sup.flow);
        });
        continue;
      }
      const pairs = [];
      for (const sup of supplies) {
        for (const dem of demands) {
          if (Math.abs(sup.flow - dem.flow) > 1e-9) continue;
          pairs.push({ sup, dem, dist: portDist(sup, dem) });
        }
      }
      pairs.sort((a, b) => a.dist - b.dist);
      const usedSup = /* @__PURE__ */ new Set();
      const usedDem = /* @__PURE__ */ new Set();
      for (const { sup, dem } of pairs) {
        if (usedSup.has(sup) || usedDem.has(dem)) continue;
        usedSup.add(sup);
        usedDem.add(dem);
        assign(sup, dem, sup.flow);
      }
      const remSup = supplies.filter((x) => !usedSup.has(x));
      const remDem = demands.filter((x) => !usedDem.has(x));
      for (const dem of remDem) {
        let need = dem.flow;
        while (need > 1e-9) {
          remSup.sort((a, b) => portDist(a, dem) - portDist(b, dem));
          const sup = remSup.find((x) => x.flow > 1e-9);
          if (!sup) break;
          const flow = Math.min(need, sup.flow);
          sup.flow -= flow;
          need -= flow;
          assign(sup, dem, flow);
        }
      }
    }
  }
  /** 原料供給レーン: 供給ポートから原料消費者へ (最小コスト割当て) */
  supplyLanes(sources) {
    const rawItems = new Set(this.plan.rawInputs.map((r) => r.item));
    const demands = [];
    for (const inst of this.instances) {
      const offsets = this.ingredientOffsets(inst);
      for (const ing of inst.recipe.ingredients) {
        if (!rawItems.has(ing.itemId)) continue;
        let rem = ing.count / inst.recipe.processingTime * inst.utilization;
        let ordinal = 0;
        while (rem > 1e-9) {
          const flow = Math.min(rem, BELT_RATE);
          demands.push({
            item: ing.itemId,
            inst,
            flow,
            port: this.slotPort(inst, "in", offsets.get(ing.itemId) + ordinal)
          });
          ordinal++;
          rem -= flow;
        }
      }
    }
    const cost = demands.map(
      (d) => sources.map(
        (src) => src.item && src.item !== d.item ? 1e5 : Math.abs(src.x - d.port.x) + Math.abs(src.y - d.port.y)
      )
    );
    const match = hungarian(cost);
    demands.forEach((d, i) => {
      const src = sources[match[i]];
      if (!src || src.item && src.item !== d.item) {
        this.violations.push(`\u539F\u6599\u4F9B\u7D66\u30B9\u30ED\u30C3\u30C8\u4E0D\u8DB3: ${d.item}`);
        return;
      }
      this.lanes.push({
        item: d.item,
        flow: d.flow,
        kind: "supply",
        from: src,
        to: d.port
      });
    });
  }
  /** 製品レーン: 包装機から協約貯蔵箱へ (倉庫へ転送) */
  deliveryLanes(stashes) {
    const producers = this.group(this.plan.targetItem);
    producers.forEach((inst, i) => {
      const stash = stashes[Math.min(i, stashes.length - 1)];
      const from = this.slotPort(inst, "out", 0);
      let slot = 0;
      for (let sIdx = 1; sIdx < 3; sIdx++) {
        if (Math.abs(stash.x + sIdx - from.x) < Math.abs(stash.x + slot - from.x)) slot = sIdx;
      }
      this.lanes.push({
        item: this.plan.targetItem,
        flow: this.outputRate(inst),
        kind: "delivery",
        from,
        to: { x: stash.x + slot, y: stash.y, dir: "top" }
      });
    });
  }
  /* ---------------- 自由ポート割当てによるレーン生成 ---------------- */
  /** 機械の全ポート (回転対応、座標昇順) */
  allPorts(inst, kind) {
    const m = getMachine(inst.recipe.machineId);
    return (kind === "in" ? m.inputs : m.outputs).map((port) => rotatePort(port, inst.ow, inst.oh, inst.rotation)).map((port) => this.portPoint(inst, port.side, port.position)).sort((a, b) => a.x - b.x || a.y - b.y);
  }
  /**
   * ポートを固定スロットに縛らず、生産者・消費者ペアと使用ポートを
   * 距離最小で割り当てる。ポートは汎用 (どの入力ポートでも材料を
   * 受け取れる) 前提で、隣接セルが固体に塞がれたポートは使わない。
   * 第1段: 単位間の最小費用流。第2段: 機械ごとにポートを割当て。
   */
  makeLanesFlex(sources) {
    const freeCell = (p) => !this.solid.has(key3(p.x + DELTA[p.dir].dx, p.y + DELTA[p.dir].dy));
    const producers = [];
    const demands = [];
    for (const inst of this.instances) {
      const rate = this.outputRate(inst);
      producers.push({
        item: inst.recipe.producedItemId,
        count: Math.max(1, Math.ceil(rate / BELT_RATE - 1e-9)),
        flow: Math.min(rate, BELT_RATE),
        ports: this.allPorts(inst, "out"),
        kind: "stage",
        label: `${inst.recipe.producedItemId}@${inst.x},${inst.y}`,
        group: `p${inst.x},${inst.y}`
      });
      for (const ing of inst.recipe.ingredients) {
        const r = ing.count / inst.recipe.processingTime * inst.utilization;
        demands.push({
          item: ing.itemId,
          count: Math.max(1, Math.ceil(r / BELT_RATE - 1e-9)),
          flow: Math.min(r, BELT_RATE),
          ports: this.allPorts(inst, "in"),
          kind: "stage",
          label: `${inst.recipe.producedItemId}@${inst.x},${inst.y}<-${ing.itemId}`,
          group: `d${inst.x},${inst.y}`
        });
      }
    }
    for (const src of sources) {
      producers.push({ item: src.item ?? null, count: 1, flow: BELT_RATE, ports: [src], kind: "supply", label: `src@${src.x},${src.y}`, group: `s${src.x},${src.y},${src.dir}` });
    }
    const stashPorts = [];
    for (const st of this.stashPos) for (let i = 0; i < 3; i++) stashPorts.push({ x: st.x + i, y: st.y, dir: "top" });
    demands.push({
      item: this.plan.targetItem,
      count: this.group(this.plan.targetItem).length,
      flow: BELT_RATE,
      ports: stashPorts,
      kind: "delivery",
      label: "stash",
      group: "stash"
    });
    {
      const items = /* @__PURE__ */ new Set();
      for (const u of [...producers, ...demands]) if (u.item) items.add(u.item);
      for (const item of items) {
        const sup = producers.filter((u) => u.item === item);
        const dem = demands.filter((u) => u.item === item);
        let supply = sup.reduce((sum, u) => sum + u.count, 0);
        const demand = dem.reduce((sum, u) => sum + u.count, 0);
        while (supply < demand) {
          const cand = sup.filter((u) => u.count < u.ports.length).sort((a, b) => b.flow - a.flow)[0];
          if (!cand) break;
          cand.count++;
          supply++;
        }
        while (supply > demand) {
          const cand = [...sup].reverse().find((u) => u.count > 1);
          if (!cand) break;
          cand.count--;
          supply--;
        }
      }
    }
    const cellOf = (p) => ({ x: p.x + DELTA[p.dir].dx, y: p.y + DELTA[p.dir].dy });
    const portDist = (a, b) => {
      const ca = cellOf(a);
      const cb = cellOf(b);
      let d = Math.abs(ca.x - cb.x) + Math.abs(ca.y - cb.y);
      const da = DELTA[a.dir];
      const db = DELTA[b.dir];
      if ((cb.x - ca.x) * da.dx + (cb.y - ca.y) * da.dy < 0) d += 6;
      if ((ca.x - cb.x) * db.dx + (ca.y - cb.y) * db.dy < 0) d += 6;
      return d;
    };
    const unitDist = (prod, dem) => {
      let best = Infinity;
      for (const a of prod.ports) {
        if (!freeCell(a)) continue;
        for (const b of dem.ports) {
          if (!freeCell(b)) continue;
          best = Math.min(best, portDist(a, b));
        }
      }
      return best === Infinity ? 1e4 : best;
    };
    const P = producers.length;
    const D = demands.length;
    const N = 2 + P + D;
    const SS = 0;
    const TT = 1;
    const graph = Array.from({ length: N }, () => []);
    const addEdge = (from, to, cap, cost, prod = -1, dem = -1) => {
      graph[from].push({ to, rev: graph[to].length, cap, cost, prod, dem });
      graph[to].push({ to: from, rev: graph[from].length - 1, cap: 0, cost: -cost, prod: -1, dem: -1 });
    };
    producers.forEach((u, i) => addEdge(SS, 2 + i, u.count, 0));
    demands.forEach((u, j) => addEdge(2 + P + j, TT, u.count, 0));
    const rawItems = new Set(this.plan.rawInputs.map((r) => r.item));
    producers.forEach((prod, i) => {
      demands.forEach((dem, j) => {
        const match = prod.item !== null ? prod.item === dem.item : dem.item !== null && rawItems.has(dem.item);
        if (!match) return;
        const d = unitDist(prod, dem);
        addEdge(2 + i, 2 + P + j, Math.min(prod.count, dem.count), d * 10 + d * d * this.variant.assignQuad, i, j);
      });
    });
    const totalDemand = demands.reduce((s, u) => s + u.count, 0);
    let sent = 0;
    while (sent < totalDemand) {
      const dist = new Array(N).fill(Infinity);
      const prevNode = new Array(N).fill(-1);
      const prevEdge = new Array(N).fill(-1);
      dist[SS] = 0;
      for (let iter = 0; iter < N; iter++) {
        let updated = false;
        for (let v = 0; v < N; v++) {
          if (dist[v] === Infinity) continue;
          graph[v].forEach((e, ei) => {
            if (e.cap > 0 && dist[v] + e.cost < dist[e.to]) {
              dist[e.to] = dist[v] + e.cost;
              prevNode[e.to] = v;
              prevEdge[e.to] = ei;
              updated = true;
            }
          });
        }
        if (!updated) break;
      }
      if (dist[TT] === Infinity) break;
      let add = totalDemand - sent;
      for (let v = TT; v !== SS; v = prevNode[v]) add = Math.min(add, graph[prevNode[v]][prevEdge[v]].cap);
      for (let v = TT; v !== SS; v = prevNode[v]) {
        const e = graph[prevNode[v]][prevEdge[v]];
        e.cap -= add;
        graph[v][e.rev].cap += add;
      }
      sent += add;
    }
    if (sent < totalDemand) this.violations.push(`\u81EA\u7531\u5272\u5F53\u3066\u4E0D\u8DB3: ${sent}/${totalDemand}`);
    const flexLanes = [];
    producers.forEach((prod, i) => {
      for (const e of graph[2 + i]) {
        if (e.prod !== i || e.dem < 0) continue;
        const used = graph[e.to][e.rev].cap;
        for (let k = 0; k < used; k++) flexLanes.push({ prod, dem: demands[e.dem] });
      }
    });
    const assignPorts = (lanes, side) => {
      const byUnit = /* @__PURE__ */ new Map();
      for (const l of lanes) {
        const u = side === "prod" ? l.prod : l.dem;
        const entry = byUnit.get(u.group) ?? { unit: u, list: [] };
        entry.list.push(l);
        byUnit.set(u.group, entry);
      }
      for (const { unit, list } of byUnit.values()) {
        const cost = list.map(
          (l) => unit.ports.map((p) => {
            if (!freeCell(p)) return 1e5;
            if (side === "prod") {
              const other = l.to ? [l.to] : l.dem.ports.filter(freeCell);
              return other.length ? Math.min(...other.map((b) => portDist(p, b))) : 1e4;
            }
            return l.from ? portDist(l.from, p) : 1e4;
          })
        );
        const match = hungarian(cost);
        list.forEach((l, i) => {
          const port = unit.ports[match[i]] ?? unit.ports[0];
          if (side === "prod") l.from = port;
          else l.to = port;
        });
      }
    };
    assignPorts(flexLanes, "prod");
    assignPorts(flexLanes, "dem");
    for (const l of flexLanes) {
      if (!l.from || !l.to || !l.dem.item) continue;
      const kind = l.prod.kind === "supply" ? "supply" : l.dem.kind === "delivery" ? "delivery" : "stage";
      this.lanes.push({ item: l.dem.item, flow: kind === "delivery" ? l.prod.flow : BELT_RATE, kind, from: l.from, to: l.to });
    }
  }
  /* ---------------- 交渉型輻輳制御による配線 ---------------- */
  cellIndex(x, y) {
    return (y - this.gridMinY) * this.gridW + (x - this.gridMinX);
  }
  /** 配線グリッド・セル基本コストを初期化する */
  setupGrid() {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const pf of this.facilities) {
      const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
      minX = Math.min(minX, pf.x);
      minY = Math.min(minY, pf.y);
      maxX = Math.max(maxX, pf.x + w - 1);
      maxY = Math.max(maxY, pf.y + h - 1);
    }
    if (this.fixedHub) {
      let cMinX = Infinity, cMinY = Infinity, cMaxX = -Infinity, cMaxY = -Infinity;
      for (const pf of this.facilities) {
        if (pf.facility.id === "Depot Bus Section") continue;
        const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
        cMinX = Math.min(cMinX, pf.x);
        cMinY = Math.min(cMinY, pf.y);
        cMaxX = Math.max(cMaxX, pf.x + w - 1);
        cMaxY = Math.max(cMaxY, pf.y + h - 1);
      }
      this.solidBBox = { minX: Math.max(cMinX, 0), minY: Math.max(cMinY, 0), maxX: cMaxX, maxY: cMaxY };
    } else {
      this.solidBBox = { minX, minY, maxX, maxY };
    }
    const margin = 3;
    this.gridMinX = minX - margin;
    this.gridMinY = minY - margin;
    this.gridW = maxX - minX + 1 + margin * 2;
    this.gridH = maxY - minY + 1 + margin * 2;
    const n = this.gridW * this.gridH;
    this.solidGrid = new Uint8Array(n);
    {
      const side = hubPattern(this.patternId).areaSide ?? Infinity;
      for (let gy = 0; gy < this.gridH; gy++) {
        for (let gx = 0; gx < this.gridW; gx++) {
          const x = this.gridMinX + gx;
          const y = this.gridMinY + gy;
          if (this.fixedHub && (x < 0 || y < 0) || x >= side || y >= side) {
            this.solidGrid[gy * this.gridW + gx] = 1;
          }
        }
      }
    }
    for (const pf of this.facilities) {
      const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) this.solidGrid[this.cellIndex(pf.x + dx, pf.y + dy)] = 1;
      }
    }
    this.distGrid = new Int16Array(n).fill(-1);
    const queue = [];
    for (let i = 0; i < n; i++) {
      if (this.solidGrid[i]) {
        this.distGrid[i] = 0;
        queue.push(i);
      }
    }
    for (let head = 0; head < queue.length; head++) {
      const idx = queue[head];
      const x = idx % this.gridW;
      const y = idx / this.gridW | 0;
      for (const d of DIRS) {
        const nx = x + DELTA[d].dx;
        const ny = y + DELTA[d].dy;
        if (nx < 0 || ny < 0 || nx >= this.gridW || ny >= this.gridH) continue;
        const nIdx = ny * this.gridW + nx;
        if (this.distGrid[nIdx] !== -1) continue;
        this.distGrid[nIdx] = this.distGrid[idx] + 1;
        queue.push(nIdx);
      }
    }
    const rowFree = new Float32Array(this.gridH).fill(0.5);
    const colFree = new Float32Array(this.gridW).fill(0.5);
    const bb = this.solidBBox;
    for (let y = bb.minY; y <= bb.maxY; y++) {
      let free = 0;
      for (let x = bb.minX; x <= bb.maxX; x++) if (!this.solidGrid[this.cellIndex(x, y)]) free++;
      rowFree[y - this.gridMinY] = free / (bb.maxX - bb.minX + 1);
    }
    for (let x = bb.minX; x <= bb.maxX; x++) {
      let free = 0;
      for (let y = bb.minY; y <= bb.maxY; y++) if (!this.solidGrid[this.cellIndex(x, y)]) free++;
      colFree[x - this.gridMinX] = free / (bb.maxY - bb.minY + 1);
    }
    this.baseCostH = new Float32Array(n);
    this.baseCostV = new Float32Array(n);
    this.outsideCost = new Float32Array(n);
    for (let gy = 0; gy < this.gridH; gy++) {
      for (let gx = 0; gx < this.gridW; gx++) {
        const x = this.gridMinX + gx;
        const y = this.gridMinY + gy;
        const idx = gy * this.gridW + gx;
        const outSteps = Math.max(bb.minX - x, x - bb.maxX, bb.minY - y, y - bb.maxY, 0);
        const outside = outSteps > 0 ? this.fixedHub ? 1.2 + outSteps * 0.4 : 2.5 + outSteps * 0.8 : 0;
        const dist = this.distGrid[idx];
        const distPenalty = dist > 3 ? Math.min((dist - 3) * 0.6, this.fixedHub ? 1.2 : Infinity) : 0;
        this.outsideCost[idx] = outside + distPenalty;
        const channelBias = 0.9;
        this.baseCostH[idx] = 1.6 - channelBias * rowFree[gy] + outside + distPenalty;
        this.baseCostV[idx] = 1.6 - channelBias * colFree[gx] + outside + distPenalty;
      }
    }
    this.historyArr = new Float32Array(n);
    this.cellGX = new Int16Array(n);
    this.cellGY = new Int16Array(n);
    for (let gy = 0; gy < this.gridH; gy++) {
      for (let gx = 0; gx < this.gridW; gx++) {
        const idx = gy * this.gridW + gx;
        this.cellGX[idx] = gx;
        this.cellGY[idx] = gy;
      }
    }
    this.cellAxes = new Array(n).fill(null);
    this.gScore = new Float64Array(n * 16);
    this.gGen = new Int32Array(n * 16);
    this.parentNode = new Int32Array(n * 16);
    this.aStarGen = 0;
    if (this.fixedHub && hubPattern(this.patternId).areaSide === null) {
      for (let gy = 0; gy < this.gridH; gy++) {
        for (let gx = 0; gx < this.gridW; gx++) {
          const x = this.gridMinX + gx;
          const y = this.gridMinY + gy;
          if (x > this.solidBBox.maxX || y > this.solidBBox.maxY) {
            this.solidGrid[gy * this.gridW + gx] = 1;
          }
        }
      }
    }
  }
  /** 軸集合を (from,to) ごとに集約する。同一軸でアイテムが混ざれば null */
  collapseAxes(axes) {
    const pairs = [];
    for (const ax of axes) {
      const found = pairs.find((p) => p.from === ax.from && p.to === ax.to);
      if (found) {
        if (found.item !== ax.item) return null;
        found.flow += ax.flow;
      } else {
        pairs.push({ from: ax.from, to: ax.to, item: ax.item, flow: ax.flow });
      }
    }
    return pairs;
  }
  /**
   * 軸集合 (axes に追加軸を1本足したもの) が1施設 (ベルト/ブリッジ/
   * 分流器/合流器) で表せるか。ブリッジは直交する直進2軸 (各0.5まで)。
   * 分流・合流は同一アイテムで合計0.5まで、入力1方向または出力1方向。
   *
   * A*の内側でセルごとに呼ばれるため、集約はスクラッチ配列上で行い
   * 確保をしない。集約の順序 (初出順・流量の加算順) は collapseAxes +
   * pairsFeasible と同一で、判定結果は変わらない。軸数がスクラッチを
   * 超える場合は従来経路へ落とす。
   */
  axesFeasibleWith(axes, extraFrom, extraTo, extraItem, extraFlow) {
    const total = axes.length + (extraItem === null ? 0 : 1);
    if (total > this.pairFrom.length) {
      const trial = extraItem === null ? axes : [...axes, { from: extraFrom, to: extraTo, item: extraItem, flow: extraFlow, lane: null }];
      const pairs = this.collapseAxes(trial);
      return pairs !== null && this.pairsFeasible(pairs);
    }
    let pairCount = 0;
    for (let i = 0; i < total; i++) {
      const ax = i < axes.length ? axes[i] : null;
      const from = ax ? ax.from : extraFrom;
      const to = ax ? ax.to : extraTo;
      const item = ax ? ax.item : extraItem;
      const flow = ax ? ax.flow : extraFlow;
      let found = -1;
      for (let j = 0; j < pairCount; j++) {
        if (this.pairFrom[j] === from && this.pairTo[j] === to) {
          found = j;
          break;
        }
      }
      if (found >= 0) {
        if (this.pairItem[found] !== item) return false;
        this.pairFlow[found] = this.pairFlow[found] + flow;
      } else {
        this.pairFrom[pairCount] = from;
        this.pairTo[pairCount] = to;
        this.pairItem[pairCount] = item;
        this.pairFlow[pairCount] = flow;
        pairCount++;
      }
    }
    for (let j = 0; j < pairCount; j++) {
      if (this.pairFlow[j] > BELT_RATE + 1e-9) return false;
    }
    if (pairCount <= 1) return true;
    if (pairCount === 2 && (this.pairFrom[0] ^ 1) === this.pairTo[0] && (this.pairFrom[1] ^ 1) === this.pairTo[1] && this.pairTo[0] < 2 !== this.pairTo[1] < 2) {
      return true;
    }
    let flowSum = 0;
    let sameFrom = true;
    let sameTo = true;
    let toHasFirstFrom = false;
    let fromHasFirstTo = false;
    for (let j = 0; j < pairCount; j++) {
      if (this.pairItem[j] !== this.pairItem[0]) return false;
      flowSum += this.pairFlow[j];
      if (this.pairFrom[j] !== this.pairFrom[0]) sameFrom = false;
      if (this.pairTo[j] !== this.pairTo[0]) sameTo = false;
      if (this.pairTo[j] === this.pairFrom[0]) toHasFirstFrom = true;
      if (this.pairFrom[j] === this.pairTo[0]) fromHasFirstTo = true;
    }
    if (flowSum > BELT_RATE + 1e-9) return false;
    if (sameFrom && !toHasFirstFrom) return true;
    if (sameTo && !fromHasFirstTo) return true;
    return false;
  }
  /** 集約済み軸集合が1施設で表せるか (スクラッチ超過時の従来経路) */
  pairsFeasible(pairs) {
    if (pairs.some((p) => p.flow > BELT_RATE + 1e-9)) return false;
    if (pairs.length <= 1) return true;
    if (pairs.length === 2 && pairs.every((p) => (p.from ^ 1) === p.to) && pairs[0].to < 2 !== pairs[1].to < 2) {
      return true;
    }
    if (!pairs.every((p) => p.item === pairs[0].item)) return false;
    if (pairs.reduce((sum, p) => sum + p.flow, 0) > BELT_RATE + 1e-9) return false;
    const froms = new Set(pairs.map((p) => p.from));
    const tos = new Set(pairs.map((p) => p.to));
    if (froms.size === 1 && !tos.has(pairs[0].from)) return true;
    if (tos.size === 1 && !froms.has(pairs[0].to)) return true;
    return false;
  }
  axesFeasible(axes) {
    return this.axesFeasibleWith(axes, 0, 0, null, 0);
  }
  /**
   * セルへ軸を追加するコスト。共有可能なら安く、競合するなら
   * 現在の競合ペナルティと履歴コストに応じた高コストを返す
   * (交渉型輻輳制御: 競合を禁止せず価格付けし、反復で解消する)。
   * 方向はDIRSの添字。
   */
  cellCost(idx, from, to, item, flow, hard = false, mergesKnown, forbidCrossing = false) {
    if (this.solidGrid[idx]) return null;
    const history = Math.min(this.historyArr[idx], 4);
    const base = to >= 2 ? this.baseCostH[idx] : this.baseCostV[idx];
    const axes = this.cellAxes[idx];
    if (!axes || axes.length === 0) return base + history * 0.5;
    if (this.axesFeasibleWith(axes, from, to, item, flow)) {
      const merges = mergesKnown ?? axes.some((ax) => ax.from === from && ax.to === to);
      if (merges) return 0.01 + this.outsideCost[idx] * 0.3 + history * 0.25;
      const straight = (from ^ 1) === to;
      const crossing = straight && axes.some((ax) => (ax.from ^ 1) === ax.to && ax.to >= 2 !== to >= 2);
      if (crossing) return forbidCrossing ? null : this.variant.crossShare ? this.shareCost + this.outsideCost[idx] * 0.3 + history * 0.25 : base + history * 0.25 + (this.crossPenaltyOverride ?? 0);
      return this.shareCost + this.outsideCost[idx] * 0.3 + history * 0.25;
    }
    if (hard) return null;
    return (base + history) * this.presentPenalty;
  }
  /**
   * A*で1レーンを引く。hard=falseなら競合セルも高コストで通過できる。
   * 方向はDIRSの添字で扱い、ヒープは型付き配列を再利用する。近傍の
   * 生成順・コスト・ヒープの比較は従来と同一で、経路の選択は変わらない。
   */
  routeLane(lane, hard = false, opts) {
    const gridMinX = this.gridMinX;
    const gridMinY = this.gridMinY;
    const gridW = this.gridW;
    const gridH = this.gridH;
    const startX = lane.from.x + DELTA[lane.from.dir].dx;
    const startY = lane.from.y + DELTA[lane.from.dir].dy;
    const goalX = lane.to.x + DELTA[lane.to.dir].dx;
    const goalY = lane.to.y + DELTA[lane.to.dir].dy;
    if (startX < gridMinX || startY < gridMinY || startX >= gridMinX + gridW || startY >= gridMinY + gridH || goalX < gridMinX || goalY < gridMinY || goalX >= gridMinX + gridW || goalY >= gridMinY + gridH) return false;
    const startIdx = (startY - gridMinY) * gridW + (startX - gridMinX);
    const goalIdx = (goalY - gridMinY) * gridW + (goalX - gridMinX);
    const goalGX = goalX - gridMinX;
    const goalGY = goalY - gridMinY;
    const solidGrid = this.solidGrid;
    if (solidGrid[startIdx] || solidGrid[goalIdx]) return false;
    const startFrom = DIR_INDEX[lane.from.dir] ^ 1;
    const goalTo = DIR_INDEX[lane.to.dir] ^ 1;
    const gen = ++this.aStarGen;
    const gScore = this.gScore;
    const gGen = this.gGen;
    const parentNode = this.parentNode;
    const cellAxes = this.cellAxes;
    const historyArr = this.historyArr;
    const baseCostH = this.baseCostH;
    const baseCostV = this.baseCostV;
    const cellGX = this.cellGX;
    const cellGY = this.cellGY;
    const turnCost = this.turnCost;
    let heapN = this.heapN;
    let heapF = this.heapF;
    let heapLen = 0;
    const heapPush = (node, f) => {
      if (heapLen === heapN.length) {
        const grownN = new Int32Array(heapN.length * 2);
        grownN.set(heapN);
        heapN = grownN;
        this.heapN = grownN;
        const grownF = new Float64Array(heapF.length * 2);
        grownF.set(heapF);
        heapF = grownF;
        this.heapF = grownF;
      }
      let i = heapLen++;
      heapN[i] = node;
      heapF[i] = f;
      while (i > 0) {
        const parent = i - 1 >> 1;
        if (heapF[parent] <= heapF[i]) break;
        const tmpN = heapN[parent];
        heapN[parent] = heapN[i];
        heapN[i] = tmpN;
        const tmpF = heapF[parent];
        heapF[parent] = heapF[i];
        heapF[i] = tmpF;
        i = parent;
      }
    };
    const startHeur = (Math.abs(startX - goalX) + Math.abs(startY - goalY)) * 0.8;
    for (let to = 0; to < 4; to++) {
      if (to === startFrom) continue;
      if (startIdx === goalIdx && to !== goalTo) continue;
      const c = this.cellCost(startIdx, startFrom, to, lane.item, lane.flow, hard, void 0, opts?.forbidCrossing);
      if (c === null) continue;
      const node = startIdx * 16 + startFrom * 4 + to;
      gGen[node] = gen;
      gScore[node] = c;
      parentNode[node] = -1;
      heapPush(node, c + startHeur);
    }
    const deltaIdx = [-gridW, gridW, -1, 1];
    let found = -1;
    let guard = 0;
    while (heapLen > 0 && guard++ < 12e4) {
      const node = heapN[0];
      heapLen--;
      if (heapLen > 0) {
        heapN[0] = heapN[heapLen];
        heapF[0] = heapF[heapLen];
        let i = 0;
        for (; ; ) {
          const l = i * 2 + 1;
          const r = l + 1;
          let m = i;
          if (l < heapLen && heapF[l] < heapF[m]) m = l;
          if (r < heapLen && heapF[r] < heapF[m]) m = r;
          if (m === i) break;
          const tmpN = heapN[m];
          heapN[m] = heapN[i];
          heapN[i] = tmpN;
          const tmpF = heapF[m];
          heapF[m] = heapF[i];
          heapF[i] = tmpF;
          i = m;
        }
      }
      const idx = node >> 4;
      const to = node & 3;
      if (idx === goalIdx && to === goalTo) {
        found = node;
        break;
      }
      const ngx = cellGX[idx] + DIR_DX[to];
      const ngy = cellGY[idx] + DIR_DY[to];
      if (ngx < 0 || ngy < 0 || ngx >= gridW || ngy >= gridH) continue;
      if (opts?.bounds) {
        const wx = gridMinX + ngx;
        const wy = gridMinY + ngy;
        if (wx < opts.bounds.minX || wx > opts.bounds.maxX || wy < opts.bounds.minY || wy > opts.bounds.maxY) continue;
      }
      const nIdx = idx + deltaIdx[to];
      if (solidGrid[nIdx]) continue;
      const nFrom = to ^ 1;
      const gNode = gScore[node];
      const heur = (Math.abs(ngx - goalGX) + Math.abs(ngy - goalGY)) * 0.8;
      const axes = cellAxes[nIdx];
      if (!axes || axes.length === 0) {
        const history = Math.min(historyArr[nIdx], 4);
        const costH = baseCostH[nIdx] + history * 0.5;
        const costV = baseCostV[nIdx] + history * 0.5;
        for (let nTo = 0; nTo < 4; nTo++) {
          if (nTo === nFrom) continue;
          if (nIdx === goalIdx && nTo !== goalTo) continue;
          const g = gNode + (nTo >= 2 ? costH : costV) + (nTo !== to ? turnCost : 0);
          const nNode = nIdx * 16 + nFrom * 4 + nTo;
          if (gGen[nNode] === gen && gScore[nNode] <= g) continue;
          gGen[nNode] = gen;
          gScore[nNode] = g;
          parentNode[nNode] = node;
          heapPush(nNode, g + heur);
        }
      } else {
        let axisMask = 0;
        for (const ax of axes) axisMask |= 1 << ax.from * 4 + ax.to;
        for (let nTo = 0; nTo < 4; nTo++) {
          if (nTo === nFrom) continue;
          if (nIdx === goalIdx && nTo !== goalTo) continue;
          const turn = nTo !== to ? turnCost : 0;
          const nNode = nIdx * 16 + nFrom * 4 + nTo;
          const merges = (axisMask & 1 << nFrom * 4 + nTo) !== 0;
          if (gGen[nNode] === gen && gScore[nNode] <= gNode + (merges ? 0.01 : 0.4) + turn) continue;
          const c = this.cellCost(nIdx, nFrom, nTo, lane.item, lane.flow, hard, merges, opts?.forbidCrossing);
          if (c === null) continue;
          const g = gNode + c + turn;
          if (gGen[nNode] === gen && gScore[nNode] <= g) continue;
          gGen[nNode] = gen;
          gScore[nNode] = g;
          parentNode[nNode] = node;
          heapPush(nNode, g + heur);
        }
      }
    }
    if (found < 0) return false;
    const path = [];
    for (let node = found; node >= 0; node = parentNode[node]) path.push(node);
    path.reverse();
    lane.cells = path.map((node) => {
      const idx = node >> 4;
      return { x: gridMinX + cellGX[idx], y: gridMinY + cellGY[idx] };
    });
    lane.pathAxes = path.map((node) => ({
      from: node >> 2 & 3,
      to: node & 3
    }));
    this.addLaneAxes(lane);
    return true;
  }
  addLaneAxes(lane) {
    if (!lane.cells || !lane.pathAxes) return;
    lane.cells.forEach((cell, i) => {
      const idx = this.cellIndex(cell.x, cell.y);
      let axes = this.cellAxes[idx];
      if (!axes) {
        axes = [];
        this.cellAxes[idx] = axes;
      }
      axes.push({ from: lane.pathAxes[i].from, to: lane.pathAxes[i].to, item: lane.item, flow: lane.flow, lane });
    });
  }
  removeLaneAxes(lane) {
    if (!lane.cells) return;
    for (const cell of lane.cells) {
      const idx = this.cellIndex(cell.x, cell.y);
      const axes = this.cellAxes[idx];
      if (!axes) continue;
      this.cellAxes[idx] = axes.filter((ax) => ax.lane !== lane);
      if (this.cellAxes[idx].length === 0) this.cellAxes[idx] = null;
    }
    lane.cells = void 0;
    lane.pathAxes = void 0;
  }
  clearRouting() {
    this.cellAxes.fill(null);
    for (const lane of this.lanes) {
      lane.cells = void 0;
      lane.pathAxes = void 0;
    }
  }
  /**
   * 全レーンを配線する。
   * まず競合禁止の逐次配線を行い、失敗レーンを競合許容で引いて
   * 塞いでいるレーンを特定し、それらを剥がして引き直す
   * (rip-up & reroute) ことで失敗を減らす。
   * 競合を許すだけの交渉型輻輳制御は、帯のカット容量が不足している
   * 配置ではレーンが大回りして全体が崩れるため、主方式には使わない。
   */
  routeAll() {
    this.setupGrid();
    const routable = [];
    const permanentFailed = [];
    for (const lane of this.lanes) {
      const sx = lane.from.x + DELTA[lane.from.dir].dx;
      const sy = lane.from.y + DELTA[lane.from.dir].dy;
      const gx = lane.to.x + DELTA[lane.to.dir].dx;
      const gy = lane.to.y + DELTA[lane.to.dir].dy;
      const blocked = (x, y) => x < this.gridMinX || y < this.gridMinY || x >= this.gridMinX + this.gridW || y >= this.gridMinY + this.gridH || this.solidGrid[this.cellIndex(x, y)] === 1;
      if (blocked(sx, sy) || blocked(gx, gy)) permanentFailed.push(lane);
      else routable.push(lane);
    }
    const dist = (l) => Math.abs(l.from.x - l.to.x) + Math.abs(l.from.y - l.to.y);
    const r = this.roles;
    const rank = (l) => {
      if (l.kind === "supply") return 60;
      if (l.kind === "delivery") return 70;
      if (l.item === r.plant || l.item === r.seed) return 0;
      if (l.item === r.plantPowder) return 10;
      if (l.item === r.powderA || l.item === r.powderB) return 20;
      if (l.item === r.denseA || l.item === r.denseB || l.item === r.steel || l.item === r.part) return 30;
      return 40;
    };
    const snapshot = (failed2) => {
      let beltCells = 0;
      let outsideCells = 0;
      for (let idx = 0; idx < this.cellAxes.length; idx++) {
        const axes = this.cellAxes[idx];
        if (!axes || axes.length === 0) continue;
        beltCells++;
        const x = this.gridMinX + idx % this.gridW;
        const y = this.gridMinY + (idx / this.gridW | 0);
        if (x < this.solidBBox.minX || x > this.solidBBox.maxX || y < this.solidBBox.minY || y > this.solidBBox.maxY) {
          outsideCells++;
        }
      }
      return {
        score: failed2.length * 1e4 + beltCells + outsideCells * 20,
        failed: [...failed2],
        paths: new Map(
          routable.filter((l) => l.cells && l.pathAxes).map((l) => [l, { cells: [...l.cells], pathAxes: [...l.pathAxes] }])
        )
      };
    };
    const restore = (snap) => {
      this.clearRouting();
      for (const [lane, path] of snap.paths) {
        lane.cells = [...path.cells];
        lane.pathAxes = [...path.pathAxes];
        this.addLaneAxes(lane);
      }
    };
    const restarts = 1;
    let globalBest = null;
    let failed = [];
    const permanentBase = [...permanentFailed];
    for (let restart = 0; restart < restarts; restart++) {
      permanentFailed.length = 0;
      permanentFailed.push(...permanentBase);
      this.historyArr.fill(0);
      let best = null;
      {
        this.clearRouting();
        const jitter = (l) => {
          if (!this.variant.seed) return 0;
          let h = this.variant.seed * 2654435761;
          h = (h ^ l.from.x * 374761393 + l.from.y * 668265263 + l.to.x * 1274126177 + l.to.y * 2246822519) >>> 0;
          h = (h ^ h >> 13) * 1274126177 >>> 0;
          return (h ^ h >> 16) % 1e3 / 1e3;
        };
        const order = [...routable].sort((a, b) => {
          const ra = rank(a) + jitter(a) * 9;
          const rb = rank(b) + jitter(b) * 9;
          if (ra !== rb) return ra - rb;
          return this.variant.distAsc ? dist(a) - dist(b) : dist(b) - dist(a);
        });
        const failed2 = [];
        for (const lane of order) {
          if (!this.routeLane(lane, true)) failed2.push(lane);
        }
        best = snapshot(failed2);
      }
      if (!best) return;
      restore(best);
      failed = [...best.failed];
      this.presentPenalty = this.variant.presentPenalty ?? 8;
      let stagnant = 0;
      const maxAttempts = this.variant.fastEval ? 120 : 300;
      const stagnantLimit = this.variant.fastEval ? 20 : 40;
      for (let attempt = 0; attempt < maxAttempts && failed.length > 0 && stagnant < stagnantLimit; attempt++) {
        const sortedFailed = [...failed].sort((a, b) => rank(a) - rank(b) || dist(a) - dist(b));
        const lane = sortedFailed[attempt % sortedFailed.length];
        if (!this.routeLane(lane, false)) {
          if (!permanentFailed.includes(lane)) permanentFailed.push(lane);
          failed = failed.filter((l) => l !== lane);
          continue;
        }
        const blockers = /* @__PURE__ */ new Set();
        for (const cell of lane.cells) {
          const idx = this.cellIndex(cell.x, cell.y);
          const axes = this.cellAxes[idx];
          if (!axes || this.axesFeasible(axes)) continue;
          this.historyArr[idx] += 0.5;
          for (const ax of axes) if (ax.lane !== lane) blockers.add(ax.lane);
        }
        this.removeLaneAxes(lane);
        if (blockers.size === 0) {
          if (this.routeLane(lane, true)) {
            failed = failed.filter((l) => l !== lane);
            stagnant = 0;
          } else {
            stagnant++;
          }
          continue;
        }
        if (blockers.size > 20) {
          stagnant++;
          continue;
        }
        const blockerList = [...blockers].sort((a, b) => rank(a) - rank(b));
        const savedPaths = /* @__PURE__ */ new Map();
        for (const b of blockerList) {
          if (b.cells && b.pathAxes) savedPaths.set(b, { cells: [...b.cells], pathAxes: [...b.pathAxes] });
          this.removeLaneAxes(b);
        }
        const restoreBlockers = () => {
          for (const b of blockerList) {
            this.removeLaneAxes(b);
            const path = savedPaths.get(b);
            if (path) {
              b.cells = [...path.cells];
              b.pathAxes = [...path.pathAxes];
              this.addLaneAxes(b);
            }
          }
        };
        if (!this.routeLane(lane, true)) {
          restoreBlockers();
          stagnant++;
          continue;
        }
        const newFailed = [];
        for (const b of blockerList) {
          if (!this.routeLane(b, true)) newFailed.push(b);
        }
        const totalAfter = failed.length - 1 + newFailed.length;
        if (totalAfter <= failed.length) {
          failed = [...failed.filter((l) => l !== lane), ...newFailed];
          if (totalAfter < (best?.failed.length ?? Infinity)) {
            best = snapshot(failed);
            stagnant = 0;
          } else {
            stagnant++;
          }
        } else {
          this.removeLaneAxes(lane);
          restoreBlockers();
          stagnant++;
        }
      }
      const currentScore = snapshot(failed).score;
      if (best && best.score <= currentScore) {
        restore(best);
        failed = [...best.failed];
      }
      if (!globalBest || best.score < globalBest.score) globalBest = best;
      if (failed.length === 0) break;
    }
    if (globalBest) {
      restore(globalBest);
      failed = [...globalBest.failed];
    }
    if (failed.length === 0 && permanentFailed.length === 0) {
      const isBridgeCell = (idx) => {
        const axes = this.cellAxes[idx];
        if (!axes || axes.length === 0) return false;
        const pairs = this.collapseAxes(axes);
        return !!pairs && pairs.length === 2 && pairs.every((p) => (p.from ^ 1) === p.to) && pairs[0].to < 2 !== pairs[1].to < 2;
      };
      const metrics = () => {
        let bridges = 0;
        let beltCells = 0;
        for (let idx = 0; idx < this.cellAxes.length; idx++) {
          if (!this.cellAxes[idx]?.length) continue;
          beltCells++;
          if (isBridgeCell(idx)) bridges++;
        }
        return { bridges, beltCells };
      };
      const bounds = { ...this.solidBBox };
      for (let idx = 0; idx < this.cellAxes.length; idx++) {
        if (!this.cellAxes[idx]?.length) continue;
        const x = this.gridMinX + idx % this.gridW;
        const y = this.gridMinY + (idx / this.gridW | 0);
        bounds.minX = Math.min(bounds.minX, x);
        bounds.maxX = Math.max(bounds.maxX, x);
        bounds.minY = Math.min(bounds.minY, y);
        bounds.maxY = Math.max(bounds.maxY, y);
      }
      for (let pass = 0; pass < 4; pass++) {
        const involved = routable.map((lane) => ({
          lane,
          bridges: (lane.cells ?? []).filter((c) => isBridgeCell(this.cellIndex(c.x, c.y))).length
        })).filter((x) => x.bridges > 0).sort((a, b) => b.bridges - a.bridges || dist(a.lane) - dist(b.lane));
        if (involved.length === 0) break;
        let improved = false;
        for (const { lane } of involved) {
          if (!lane.cells || !lane.pathAxes) continue;
          if (!lane.cells.some((c) => isBridgeCell(this.cellIndex(c.x, c.y)))) continue;
          const partners = /* @__PURE__ */ new Set();
          for (const c of lane.cells) {
            const idx = this.cellIndex(c.x, c.y);
            if (!isBridgeCell(idx)) continue;
            for (const ax of this.cellAxes[idx] ?? []) {
              if (ax.lane !== lane) partners.add(ax.lane);
            }
          }
          const group = [lane, ...partners].filter((l) => l.cells && l.pathAxes);
          if (group.length > 6) group.length = 1;
          const before = metrics();
          const saved = new Map(group.map((l) => [l, { cells: [...l.cells], pathAxes: [...l.pathAxes] }]));
          const restoreGroup = () => {
            for (const l of group) {
              this.removeLaneAxes(l);
              const s = saved.get(l);
              l.cells = [...s.cells];
              l.pathAxes = [...s.pathAxes];
              this.addLaneAxes(l);
            }
          };
          let accepted = false;
          const attempts = group.length > 1 ? [[lane], group, [...group].reverse()] : [group];
          for (const order of attempts) {
            restoreGroup();
            for (const l of order) this.removeLaneAxes(l);
            let ok = true;
            for (const l of order) {
              if (!this.routeLane(l, true, { forbidCrossing: true, bounds })) {
                ok = false;
                break;
              }
            }
            if (!ok) continue;
            const after = metrics();
            if (after.bridges < before.bridges || after.bridges === before.bridges && after.beltCells < before.beltCells) {
              accepted = true;
              break;
            }
          }
          if (accepted) improved = true;
          else restoreGroup();
        }
        if (!improved) break;
      }
      const negotiated = this.variant.negotiated ?? 0;
      if (negotiated > 0 && metrics().bridges > 0) {
        const saveAll = () => new Map(routable.filter((l) => l.cells && l.pathAxes).map((l) => [l, { cells: [...l.cells], pathAxes: [...l.pathAxes] }]));
        const restoreAll = (saved) => {
          this.clearRouting();
          for (const [lane, path] of saved) {
            lane.cells = [...path.cells];
            lane.pathAxes = [...path.pathAxes];
            this.addLaneAxes(lane);
          }
        };
        let bestSaved = saveAll();
        let bestBridges = metrics().bridges;
        let stagnant = 0;
        for (let iter = 0; iter < negotiated && bestBridges > 0 && stagnant < 2; iter++) {
          for (let idx = 0; idx < this.cellAxes.length; idx++) {
            if (isBridgeCell(idx)) this.historyArr[idx] += 1.5;
          }
          const involved = routable.map((lane) => ({
            lane,
            bridges: (lane.cells ?? []).filter((c) => isBridgeCell(this.cellIndex(c.x, c.y))).length
          })).filter((x) => x.bridges > 0).sort((a, b) => b.bridges - a.bridges || dist(a.lane) - dist(b.lane));
          const rotate = involved.length ? iter % involved.length : 0;
          const order = [...involved.slice(rotate), ...involved.slice(0, rotate)];
          if (iter % 2 === 1) order.reverse();
          this.crossPenaltyOverride = (this.variant.negotiatedPenalty ?? 12) * (1 + iter * 0.5);
          const mode2 = this.variant.negotiatedMode ?? 0;
          for (const { lane } of order) {
            if (!lane.cells || !lane.pathAxes) continue;
            if (!lane.cells.some((c) => isBridgeCell(this.cellIndex(c.x, c.y)))) continue;
            if (mode2 >= 2) {
              const partners = /* @__PURE__ */ new Set();
              for (const c of lane.cells) {
                const idx = this.cellIndex(c.x, c.y);
                if (!isBridgeCell(idx)) continue;
                for (const ax of this.cellAxes[idx] ?? []) if (ax.lane !== lane) partners.add(ax.lane);
              }
              const group = [lane, ...partners].filter((l) => l.cells && l.pathAxes).slice(0, this.variant.negotiatedGroup ?? 9);
              const before2 = metrics().bridges;
              const savedGroup = new Map(group.map((l) => [l, { cells: [...l.cells], pathAxes: [...l.pathAxes] }]));
              let bestGroup = null;
              let bestGroupBridges = before2;
              const orders = [group, [...group].reverse(), [...group].sort((a, b) => dist(b) - dist(a)), [...group].sort((a, b) => dist(a) - dist(b))];
              const extraOrders = this.variant.negotiatedOrders ?? 0;
              for (let oi = 0; oi < extraOrders && group.length > 2; oi++) {
                const rot = oi % (group.length - 1) + 1;
                orders.push([...group.slice(rot), ...group.slice(0, rot)]);
                orders.push([...group].sort((a, b) => {
                  const ha = (a.from.x * 374761393 + a.from.y * 668265263 + a.to.x * 1274126177 + oi * 2246822519 >>> 0) % 1e3;
                  const hb = (b.from.x * 374761393 + b.from.y * 668265263 + b.to.x * 1274126177 + oi * 2246822519 >>> 0) % 1e3;
                  return ha - hb;
                }));
              }
              for (const ord of orders) {
                for (const l of group) {
                  this.removeLaneAxes(l);
                  const sv = savedGroup.get(l);
                  l.cells = [...sv.cells];
                  l.pathAxes = [...sv.pathAxes];
                  this.addLaneAxes(l);
                }
                for (const l of ord) this.removeLaneAxes(l);
                let ok = true;
                for (const l of ord) if (!this.routeLane(l, true, { bounds })) {
                  ok = false;
                  break;
                }
                if (!ok) continue;
                const nowB = metrics().bridges;
                if (nowB < bestGroupBridges) {
                  bestGroupBridges = nowB;
                  bestGroup = new Map(group.map((l) => [l, { cells: [...l.cells], pathAxes: [...l.pathAxes] }]));
                }
              }
              const chosen = bestGroup ?? savedGroup;
              for (const l of group) {
                this.removeLaneAxes(l);
                const sv = chosen.get(l);
                l.cells = [...sv.cells];
                l.pathAxes = [...sv.pathAxes];
                this.addLaneAxes(l);
              }
              continue;
            }
            const saved = { cells: [...lane.cells], pathAxes: [...lane.pathAxes] };
            const before = metrics().bridges;
            this.removeLaneAxes(lane);
            if (!this.routeLane(lane, true, { bounds })) {
              lane.cells = saved.cells;
              lane.pathAxes = saved.pathAxes;
              this.addLaneAxes(lane);
              continue;
            }
            if (mode2 === 0 && metrics().bridges > before) {
              this.removeLaneAxes(lane);
              lane.cells = saved.cells;
              lane.pathAxes = saved.pathAxes;
              this.addLaneAxes(lane);
            }
          }
          this.crossPenaltyOverride = void 0;
          const now = metrics().bridges;
          if (now < bestBridges) {
            bestBridges = now;
            bestSaved = saveAll();
            stagnant = 0;
          } else {
            restoreAll(bestSaved);
            stagnant++;
          }
        }
      }
    }
    for (const lane of [...permanentFailed, ...failed]) {
      this.violations.push(
        `\u914D\u7DDA\u5931\u6557: ${lane.item} ${lane.flow}/s (${lane.from.x},${lane.from.y})->(${lane.to.x},${lane.to.y})`
      );
    }
  }
  /* ---------------- 送電 ---------------- */
  pylonTargets() {
    const targets = this.instances.map((i) => ({ x: i.x, y: i.y, w: i.w, h: i.h }));
    for (const s of this.stashPos) targets.push({ x: s.x, y: s.y, w: 3, h: 3 });
    return targets;
  }
  pylonCovers(px, py, t) {
    const r = ELECTRIC_PYLON.inradius;
    return t.x <= px + 1 + r && t.x + t.w - 1 >= px - r && t.y <= py + 1 + r && t.y + t.h - 1 >= py - r;
  }
  /**
   * 送電柱を貪欲に置く。予約済み送電柱 (repairPylon) は先に置く。
   * 覆えなかった対象を返す (違反にはしない。修復の余地があるため)。
   */
  placePylons() {
    const targets = this.pylonTargets();
    const covers = (px, py, t) => this.pylonCovers(px, py, t);
    for (const k of this.pylonCells) this.solid.delete(k);
    this.pylonCells.clear();
    const uncoveredFlag = new Array(targets.length).fill(true);
    let uncoveredCount = targets.length;
    const pylons = [];
    for (const rp of this.reservedPylons) {
      pylons.push({ facility: ELECTRIC_PYLON, x: rp.x, y: rp.y });
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const k = key3(rp.x + dx, rp.y + dy);
          this.solid.add(k);
          this.pylonCells.add(k);
        }
      }
      for (let i = 0; i < targets.length; i++) {
        if (uncoveredFlag[i] && covers(rp.x, rp.y, targets[i])) {
          uncoveredFlag[i] = false;
          uncoveredCount--;
        }
      }
    }
    const { minX, minY, maxX, maxY } = this.solidBBox;
    const cellFree = (x, y) => {
      if (this.solid.has(key3(x, y))) return false;
      if (x < this.gridMinX || y < this.gridMinY || x >= this.gridMinX + this.gridW || y >= this.gridMinY + this.gridH) return true;
      const axes = this.cellAxes[this.cellIndex(x, y)];
      return !axes || axes.length === 0;
    };
    const spots = [];
    for (let y = minY - 2; y <= maxY + 1; y++) {
      for (let x = minX - 2; x <= maxX + 1; x++) {
        const sideP = this.fixedHub ? hubPattern(this.patternId).areaSide ?? Infinity : Infinity;
        if (x + 1 >= sideP || y + 1 >= sideP) continue;
        if (this.fixedHub && (x < 0 || y < 0)) continue;
        if (this.fixedHub && (x + 1 > maxX || y + 1 > maxY)) continue;
        let free = true;
        let outsideCells = 0;
        let distSum = 0;
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 0; dx < 2; dx++) {
            if (!cellFree(x + dx, y + dy)) free = false;
            if (x + dx < minX || x + dx > maxX || y + dy < minY || y + dy > maxY) outsideCells++;
            if (x + dx >= this.gridMinX && y + dy >= this.gridMinY && x + dx < this.gridMinX + this.gridW && y + dy < this.gridMinY + this.gridH) {
              distSum += Math.max(0, this.distGrid[this.cellIndex(x + dx, y + dy)]);
            }
          }
        }
        if (!free) continue;
        const covered = [];
        for (let i = 0; i < targets.length; i++) {
          if (covers(x, y, targets[i])) covered.push(i);
        }
        if (covered.length === 0) continue;
        spots.push({ x, y, outsideCells, distSum, covered, valid: true });
      }
    }
    while (uncoveredCount > 0) {
      let bestPos = null;
      let bestScore = 0;
      for (const spot of spots) {
        if (!spot.valid) continue;
        let coveredCount = 0;
        for (const i of spot.covered) if (uncoveredFlag[i]) coveredCount++;
        if (coveredCount === 0) continue;
        const score = coveredCount * 100 - spot.outsideCells * 80 - spot.distSum * 2;
        if (!bestPos || score > bestScore) {
          bestPos = spot;
          bestScore = score;
        }
      }
      if (!bestPos) break;
      pylons.push({ facility: ELECTRIC_PYLON, x: bestPos.x, y: bestPos.y });
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const k = key3(bestPos.x + dx, bestPos.y + dy);
          this.solid.add(k);
          this.pylonCells.add(k);
        }
      }
      for (const i of bestPos.covered) {
        if (uncoveredFlag[i]) {
          uncoveredFlag[i] = false;
          uncoveredCount--;
        }
      }
      for (const spot of spots) {
        if (spot.valid && Math.abs(spot.x - bestPos.x) <= 1 && Math.abs(spot.y - bestPos.y) <= 1) {
          spot.valid = false;
        }
      }
    }
    return { pylons, uncovered: targets.filter((_, i) => uncoveredFlag[i]) };
  }
  /**
   * 送電柱修復: 配線後に送電柱の置き場が無い対象が残った場合、
   * その対象を覆える2x2のうち横切るレーンが最も少ない場所を予約し、
   * 横切るレーンを剥がして予約場所を避けて引き直す。
   * 配線が密な配置では送電柱の置き場がベルトで埋まるのが常態のため、
   * 置き場を後から確保する修復として一般に働く。引き直しに失敗した
   * 候補は巻き戻して次の候補を試す (決定的順序・上限付き)。
   */
  repairPylon(uncovered) {
    const { minX, minY, maxX, maxY } = this.solidBBox;
    const approach = /* @__PURE__ */ new Set();
    for (const lane of this.lanes) {
      approach.add(key3(lane.from.x + DELTA[lane.from.dir].dx, lane.from.y + DELTA[lane.from.dir].dy));
      approach.add(key3(lane.to.x + DELTA[lane.to.dir].dx, lane.to.y + DELTA[lane.to.dir].dy));
    }
    const spots = [];
    for (let y = minY - 2; y <= maxY + 1; y++) {
      for (let x = minX - 2; x <= maxX + 1; x++) {
        const sideP = this.fixedHub ? hubPattern(this.patternId).areaSide ?? Infinity : Infinity;
        if (x + 1 >= sideP || y + 1 >= sideP) continue;
        if (this.fixedHub && (x < 0 || y < 0)) continue;
        if (this.fixedHub && (x + 1 > maxX || y + 1 > maxY)) continue;
        const covered = uncovered.filter((t) => this.pylonCovers(x, y, t)).length;
        if (covered === 0) continue;
        const lanes = /* @__PURE__ */ new Set();
        let beltCells = 0;
        let outside = 0;
        let ok = true;
        for (let dy = 0; dy < 2 && ok; dy++) {
          for (let dx = 0; dx < 2 && ok; dx++) {
            const cx = x + dx;
            const cy = y + dy;
            const k = key3(cx, cy);
            if (approach.has(k)) ok = false;
            else if (this.solid.has(k) && !this.pylonCells.has(k)) ok = false;
            else if (this.reservedPylons.some((rp) => cx >= rp.x && cx < rp.x + 2 && cy >= rp.y && cy < rp.y + 2)) ok = false;
            if (cx < minX || cx > maxX || cy < minY || cy > maxY) outside++;
            if (cx >= this.gridMinX && cy >= this.gridMinY && cx < this.gridMinX + this.gridW && cy < this.gridMinY + this.gridH) {
              const axes = this.cellAxes[this.cellIndex(cx, cy)];
              if (axes && axes.length > 0) {
                beltCells++;
                for (const ax of axes) lanes.add(ax.lane);
              }
            }
          }
        }
        if (ok) spots.push({ x, y, lanes: [...lanes], beltCells, outside, covered });
      }
    }
    spots.sort((a, b) => a.lanes.length - b.lanes.length || a.beltCells - b.beltCells || a.outside - b.outside || b.covered - a.covered || a.y - b.y || a.x - b.x);
    for (const spot of spots.slice(0, 12)) {
      const saved = /* @__PURE__ */ new Map();
      for (const lane of spot.lanes) {
        if (lane.cells && lane.pathAxes) saved.set(lane, { cells: [...lane.cells], pathAxes: [...lane.pathAxes] });
        this.removeLaneAxes(lane);
      }
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          this.solidGrid[this.cellIndex(spot.x + dx, spot.y + dy)] = 1;
        }
      }
      this.reservedPylons.push({ x: spot.x, y: spot.y });
      const order = [...spot.lanes].sort((a, b) => Math.abs(b.from.x - b.to.x) + Math.abs(b.from.y - b.to.y) - (Math.abs(a.from.x - a.to.x) + Math.abs(a.from.y - a.to.y)));
      let allOk = true;
      for (const lane of order) {
        if (!this.routeLane(lane, true)) {
          allOk = false;
          break;
        }
      }
      if (allOk) return true;
      this.reservedPylons.pop();
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          this.solidGrid[this.cellIndex(spot.x + dx, spot.y + dy)] = 0;
        }
      }
      for (const lane of spot.lanes) {
        this.removeLaneAxes(lane);
        const path = saved.get(lane);
        if (path) {
          lane.cells = [...path.cells];
          lane.pathAxes = [...path.pathAxes];
          this.addLaneAxes(lane);
        }
      }
    }
    return false;
  }
  /* ---------------- 配置レイアウト ---------------- */
  /**
   * 帯配置。台数・分割・搬出口数・ハブ長・核心/貯蔵箱位置は全てプランから
   * 導出し、帯の並び (役割の順序) とチャネル幅だけが方式の定数。
   * 18/分 (92台) と 6/分 (32台) では従来の実測配置と一致する。
   */
  layoutFromPlan() {
    const r = this.roles;
    const sources = [];
    const n = (item) => this.group(item).length;
    const machineOf = (item) => getMachine(this.group(item)[0].recipe.machineId);
    const large = this.plan.totalMachines > 40;
    const shareUpper = n(r.denseA) / (n(r.denseA) + n(r.denseB));
    const splitUpper = (count) => count <= 1 ? count : Math.min(count - 1, Math.max(1, Math.round(count * shareUpper) + this.variant.splitShift));
    const seedU = splitUpper(n(r.seed));
    const plantU = splitUpper(n(r.plant));
    const ppU = splitUpper(n(r.plantPowder));
    const width = Math.max(
      n(r.powderA) * machineOf(r.powderA).w,
      n(r.steel) * 9,
      plantU * (this.variant.plantPitch ?? 9),
      // 高密度A帯の隙間に植物粉末機 (幅3) が入るピッチを確保する
      1 + machineOf(r.denseA).w + Math.max(0, n(r.denseA) - 1) * (machineOf(r.denseA).w + 3)
    ) + this.variant.widthBonus + (this.variant.spreadBonus ?? 0);
    const fold = this.variant.fold === true;
    const yPowderA = (fold || this.fixedHub && large ? 4 : 6) + this.variant.topGap;
    const channel = this.variant.channelBonus ?? {};
    const powderRows = this.variant.powderPerRow ? Math.ceil(n(r.powderA) / Math.max(1, Math.min(Math.floor(width / machineOf(r.powderA).w), this.variant.powderPerRow))) : 1;
    const yDenseA = yPowderA + machineOf(r.powderA).h + 1 + (fold ? 0 : this.fixedHub && large ? 1 : 2) + this.variant.gapBonus + (channel.denseA ?? 0) + (powderRows - 1) * (machineOf(r.powderA).h + 1);
    const ySeedU = yDenseA + machineOf(r.denseA).h + 1;
    const yPlantU = ySeedU + machineOf(r.seed).h + 1;
    const ySteel = yPlantU + machineOf(r.plant).h + 1;
    const yPart = ySteel + machineOf(r.steel).h + 1;
    const yPack = yPart + machineOf(r.part).h + (fold ? 1 : this.fixedHub && large ? 3 : 2) + this.variant.gapBonus + (channel.pack ?? 0);
    const ySeedL = yPack - 1;
    const yPlantL = ySeedL + machineOf(r.seed).h + 1;
    const hasLowerLoop = n(r.plant) - plantU > 0;
    const yDenseB = (hasLowerLoop ? yPlantL + machineOf(r.plant).h + (fold ? 1 : 2) + this.variant.gapBonus : yPack + machineOf(r.target).h + (fold ? 1 : 2) + this.variant.gapBonus) + (channel.denseB ?? 0);
    const yPowderB = yDenseB + machineOf(r.denseB).h + (fold ? 1 : 3) + this.variant.gapBonus + (channel.powderB ?? 0);
    const yMidB = yPowderB + machineOf(r.powderB).h + 1;
    const fitPitch = (count, machineW, x0, cap) => count <= 1 ? cap : Math.max(machineW, Math.min(cap, Math.floor((width - x0 - machineW) / (count - 1))));
    const pitchDenseA = fitPitch(n(r.denseA), machineOf(r.denseA).w, 1, 99) + this.variant.densePitchBonus;
    const spread = this.variant.spreadBonus ?? 0;
    const pitchPlant = fitPitch(plantU, machineOf(r.plant).w, 0, (this.variant.plantPitch ?? 9) + spread);
    const pitchSeed = seedU > 0 ? Math.round(pitchPlant * plantU / seedU) : pitchPlant;
    const pitchSteel = fitPitch(n(r.steel), machineOf(r.steel).w, 3, 9 + spread) + (this.variant.steelPitchBonus ?? 0);
    const pitchPack = Math.round(pitchSteel * n(r.steel) / Math.max(1, n(r.target)));
    const pitchDenseB = Math.max(machineOf(r.denseB).w, fitPitch(n(r.denseB), machineOf(r.denseB).w, 0, (this.fixedHub && large ? 8 : 9) + spread) + (this.variant.denseBPitchBonus ?? 0));
    const pitchFerrGroup = pitchDenseB;
    const rawLanes = (item) => {
      const raw = this.plan.rawInputs.find((x) => x.item === item);
      return raw ? Math.ceil(raw.rate / BELT_RATE - 1e-9) : 0;
    };
    const lanesA = rawLanes(r.rawA);
    const lanesB = rawLanes(r.rawB);
    const coreSide = hubPattern(this.patternId).areaSide;
    const coreCorner = spread > 0 && this.fixedHub && coreSide !== null;
    this.foldDx = fold ? width + 2 + (this.variant.foldGap ?? 0) : 0;
    this.foldDy = fold ? yPowderA - (this.variant.foldSplit === 2 ? ySeedL : this.variant.foldSplit === 1 ? ySteel : yPart) : 0;
    this.foldLower = false;
    const coreDx = fold ? (this.variant.foldSplit === 2 ? this.foldDx + Math.max(0, width - 9) : Math.max(0, width - 9)) + (this.variant.coreShiftX ?? 0) : coreCorner ? coreSide - 9 - 6 : large ? width - 6 : width - 3;
    const coreY = fold ? (this.variant.foldSplit === 2 ? yPowderA + (yMidB + machineOf(r.midB).h - ySeedL) + 1 : this.variant.foldSplit === 1 ? ySteel : ySteel + machineOf(r.steel).h + 1) + (this.variant.coreShiftY ?? 0) : coreCorner ? coreSide - 9 : large ? yDenseB : ySeedU;
    if (this.fixedHub) {
      const hasLeft = hubPattern(this.patternId).edges.includes("left");
      this.offsetX = hasLeft ? 6 : 0;
      const side = hubPattern(this.patternId).areaSide;
      const topMin = hasLeft ? 2 : 0;
      const topStart = Math.max(topMin, (hasLeft && large ? this.offsetX : topMin) + (this.variant.topShift ?? 0));
      const topCap = side === null ? Infinity : Math.max(0, Math.floor((side - topStart) / DEPOT_UNLOADER.w));
      const spreadTop = this.variant.supplySpread === true && side !== null;
      const top = hasLeft ? Array.from(
        { length: spreadTop ? topCap : Math.min(topCap, large ? lanesA - 1 : lanesA) },
        () => ({ item: r.rawA })
      ) : spreadTop ? (() => {
        const total = lanesA + lanesB;
        const aCount = Math.min(
          Math.max(lanesA, Math.round(topCap * lanesA / Math.max(1, total))),
          Math.max(lanesA, topCap - lanesB)
        );
        return [
          ...Array.from({ length: Math.min(aCount, topCap) }, () => ({ item: r.rawA })),
          ...Array.from({ length: Math.max(0, topCap - aCount) }, () => ({ item: r.rawB }))
        ];
      })() : [
        ...Array.from({ length: lanesA }, () => ({ item: r.rawA })),
        ...Array.from({ length: lanesB + 2 }, () => ({ item: r.rawB }))
      ].slice(0, topCap);
      const left = [];
      if (hasLeft) {
        if (spreadTop) {
          const leftCap = Math.max(0, Math.floor((side - (hubPattern(this.patternId).insideDepth + 1)) / DEPOT_UNLOADER.w));
          for (let i = 0; i < leftCap; i++) left.push({ y: 3 + i * 3, item: r.rawB });
        } else {
          if (large) left.push({ y: 3, item: r.rawA });
          const leftStartY = (large ? ySteel - 3 : yPlantL + 1) + (this.variant.leftShift ?? 0);
          for (let i = 0; i < lanesB + 2; i++) left.push({ y: leftStartY + i * 3, item: r.rawB });
        }
      }
      const hubRight = side ?? this.offsetX + width + (large ? 14 : 6);
      const hubBottom = side ?? (large ? yMidB + 4 : Math.max(yMidB + 9, 74));
      sources.push(...this.fixedHubL(hubRight, hubBottom, top, left, topStart));
      if (large || !hasLeft) {
        const cx = this.offsetX + coreDx;
        for (const dy of [1, 4, 7]) {
          sources.push({ x: cx, y: coreY + dy, dir: "left" });
          if (side === null || cx + 9 < side) sources.push({ x: cx + 8, y: coreY + dy, dir: "right" });
        }
      }
    } else {
      const sectionsFor = (unloaders) => Math.max(1, Math.ceil((unloaders * 3 - 4) / 8));
      const hubWidth = (sections) => 12 + (sections - 1) * 8;
      const topCount = large ? lanesA - 1 : lanesA;
      const topSections = sectionsFor(topCount);
      sources.push(
        ...this.hubNode(this.hubStrip(0, topSections), topCount, "bottom", r.rawA, false, hubWidth(topSections) - 3)
      );
      if (large) {
        this.placeFacility(DEPOT_UNLOADER, hubWidth(topSections), 0, 270);
        sources.push({ x: hubWidth(topSections), y: 1, dir: "right", item: r.rawA });
      }
      const bottomCount = lanesB + 2;
      const bottomSections = sectionsFor(bottomCount);
      this.pendingBottomHub = () => this.hubNode(this.hubStrip(yMidB + 5, bottomSections), bottomCount, "top", r.rawB, false, hubWidth(bottomSections) - 3);
    }
    this.corePos = { x: this.offsetX + coreDx, y: coreY };
    this.placeFacility(AGREEMENT_CORE, this.corePos.x, this.corePos.y);
    const gapPlace = (x0, pitch, count, machineW, ideals) => {
      const intervals = [];
      for (let i = 0; i < count - 1; i++) {
        const gapStart = x0 + i * pitch + machineW;
        const gapW = pitch - machineW;
        if (gapW >= 3) intervals.push([gapStart, gapStart + gapW - 3]);
      }
      const after = x0 + Math.max(0, count - 1) * pitch + machineW;
      if (after + 3 <= width) intervals.push([after, width - 3]);
      const placed = [];
      for (const ideal of ideals) {
        let best = null;
        for (const [lo, hi] of intervals) {
          const x = Math.min(hi, Math.max(lo, ideal));
          if (placed.some((q) => Math.abs(q - x) < 3)) continue;
          if (best === null || Math.abs(x - ideal) < Math.abs(best - ideal)) best = x;
        }
        placed.push(best ?? ideal);
      }
      return placed;
    };
    {
      const pitch = machineOf(r.powderA).w;
      const perRow = Math.max(1, Math.floor(width / pitch));
      const cap = this.variant.powderPerRow ?? 15;
      const firstRow = Math.min(n(r.powderA), Math.min(perRow, cap));
      this.band(r.powderA, 0, firstRow, 0, pitch, yPowderA);
      let placed = firstRow;
      let row = 1;
      while (placed < n(r.powderA)) {
        const chunk = Math.min(n(r.powderA) - placed, Math.min(perRow, cap));
        const rowY = this.variant.powderPerRow ? yPowderA + row * (machineOf(r.powderA).h + 1) : yPowderA + row;
        this.band(r.powderA, placed, chunk, width - chunk * pitch, pitch, rowY);
        placed += chunk;
        row++;
      }
    }
    this.band(r.denseA, 0, n(r.denseA), 1 + (this.variant.bandShift?.denseA ?? 0), pitchDenseA, yDenseA);
    {
      const ideals = Array.from({ length: ppU }, (_, i) => Math.round(pitchDenseA * 2 / 3) + this.variant.ppShift + i * Math.round(width / Math.max(1, ppU)));
      const xs = gapPlace(1, pitchDenseA, n(r.denseA), machineOf(r.denseA).w, ideals);
      xs.forEach((x, i) => this.band(r.plantPowder, i, 1, x, 6, yDenseA + (large ? 3 : 4) + (this.variant.ppRowShift ?? 0), 180));
    }
    this.band(r.seed, 0, seedU, 0, pitchSeed, ySeedU);
    this.band(r.plant, 0, plantU, this.variant.bandShift?.plant ?? 0, pitchPlant, yPlantU);
    if (fold && this.variant.foldSplit === 1) this.foldLower = true;
    this.band(r.steel, 0, n(r.steel), 3 + (this.variant.bandShift?.steel ?? 0), pitchSteel, ySteel);
    this.foldLower = fold && this.variant.foldSplit !== 2;
    this.band(r.part, 0, n(r.part), 3 + (this.variant.bandShift?.steel ?? 0), pitchSteel, yPart);
    for (let u = 0; u < n(r.target); u++) {
      this.band(r.target, u, 1, u * pitchPack + 6 + (this.variant.bandShift?.pack ?? 0), 6, yPack);
      const stash = {
        x: this.offsetX + (this.foldLower ? this.foldDx : 0) + u * pitchPack + 12 + (this.variant.bandShift?.pack ?? 0),
        y: yPack + (this.foldLower ? this.foldDy : 0)
      };
      this.stashPos.push(stash);
      this.placeFacility(PROTOCOL_STASH, stash.x, stash.y);
    }
    this.foldLower = fold;
    {
      const obstacles = [];
      for (let u = 0; u < n(r.target); u++) {
        obstacles.push([u * pitchPack + 6, u * pitchPack + 6 + machineOf(r.target).w]);
        obstacles.push([u * pitchPack + 12, u * pitchPack + 15]);
      }
      obstacles.sort((a, b) => a[0] - b[0]);
      const intervals = [];
      let cursor = 0;
      for (const [lo, hi] of obstacles) {
        if (lo - cursor >= machineOf(r.seed).w) intervals.push([cursor, lo - machineOf(r.seed).w]);
        cursor = Math.max(cursor, hi);
      }
      if (width - cursor >= machineOf(r.seed).w) intervals.push([cursor, width - machineOf(r.seed).w]);
      const lowerSeed = n(r.seed) - seedU;
      const ideals = Array.from({ length: lowerSeed }, (_, i) => i * pitchSeed);
      const placed = [];
      for (const ideal of ideals) {
        let best = null;
        for (const [lo, hi] of intervals) {
          const x = Math.min(hi, Math.max(lo, ideal));
          if (placed.some((q) => Math.abs(q - x) < machineOf(r.seed).w)) continue;
          if (best === null || Math.abs(x - ideal) < Math.abs(best - ideal)) best = x;
        }
        placed.push(best ?? ideal);
      }
      placed.forEach((x, i) => this.band(r.seed, seedU + i, 1, x, pitchSeed, ySeedL));
    }
    this.band(r.plant, plantU, n(r.plant) - plantU, 0, pitchPlant, yPlantL);
    this.band(r.denseB, 0, n(r.denseB), this.variant.bandShift?.denseB ?? 0, pitchDenseB, yDenseB, 180);
    {
      const lower = n(r.plantPowder) - ppU;
      const ideals = Array.from({ length: lower }, (_, i) => Math.floor(width / 4) + this.variant.ppShift + i * 2 * pitchDenseB);
      const xs = gapPlace(0, pitchDenseB, n(r.denseB), machineOf(r.denseB).w, ideals);
      xs.forEach((x, i) => this.band(r.plantPowder, ppU + i, 1, x, 9, yDenseB + 3 + (this.variant.ppRowShift ?? 0)));
    }
    const groups = Math.ceil(n(r.powderB) / 2);
    for (let i = 0; i < groups; i++) {
      let fx = spread > 0 && groups > 1 ? Math.round(i * (width - 14) / (groups - 1)) : i * pitchFerrGroup;
      if (spread === 0 && i === groups - 1 && groups > 2) {
        fx = Math.min(fx, width - 14 + (this.fixedHub ? 0 : 2));
      }
      this.band(r.powderB, i * 2, Math.min(2, n(r.powderB) - i * 2), fx, 3, yPowderB, 180);
      this.band(r.midB, i * 2, Math.min(2, n(r.midB) - i * 2), fx, 3, yMidB, 180);
    }
    if (this.pendingBottomHub) {
      sources.push(...this.pendingBottomHub());
      this.pendingBottomHub = null;
    }
    return sources;
  }
  /**
   * 配置だけを行ったときの外接面積。候補を面積順に試すための
   * 見積もりで、配線による膨らみは含まない。配置重複がある
   * 候補は完成しないため無限大を返す。
   */
  placementArea() {
    const { w, h } = this.placementSize();
    return w * h;
  }
  /**
   * 配置だけの外接寸法。マップ固定サイズに収まる候補を先に試すため。
   * 固定ハブ部品は辺いっぱいの常設障害物でラインの内容ではないため
   * 数えず、内容 (機械・核心・搬出口) のはみ出しは切り捨てずに
   * そのまま返す (固定サイズ超えを収まったことにはしない)。
   */
  placementSize() {
    this.layoutFromPlan();
    if (this.violations.length > 0) return { w: Infinity, h: Infinity };
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const pf of this.facilities) {
      if (this.fixedHub && pf.facility.id === "Depot Bus Section") continue;
      const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
      minX = Math.min(minX, pf.x);
      minY = Math.min(minY, pf.y);
      maxX = Math.max(maxX, pf.x + w - 1);
      maxY = Math.max(maxY, pf.y + h - 1);
    }
    if (this.fixedHub) {
      minX = 0;
      minY = 0;
    }
    return { w: maxX - minX + 1, h: maxY - minY + 1 };
  }
  build() {
    const sources = this.layoutFromPlan();
    if (this.violations.length > 0) {
      return this.finishLayout([]);
    }
    if (this.variant.flex) {
      this.makeLanesFlex(sources);
    } else {
      this.makeLanes();
      this.supplyLanes(sources);
      this.deliveryLanes(this.stashPos);
    }
    this.routeAll();
    let { pylons, uncovered } = this.placePylons();
    for (let i = 0; i < 4 && uncovered.length > 0; i++) {
      if (!this.repairPylon(uncovered)) break;
      ({ pylons, uncovered } = this.placePylons());
    }
    if (uncovered.length > 0) {
      this.violations.push(`\u9001\u96FB\u3067\u304D\u306A\u3044\u6A5F\u68B0\u304C${uncovered.length}\u53F0\u3042\u308A\u307E\u3059`);
    }
    return this.finishLayout(pylons);
  }
  finishLayout(pylons) {
    for (const p of pylons) {
      this.facilities.push({ facility: p.facility, x: p.x, y: p.y, rotation: 0 });
    }
    for (let idx = 0; idx < this.cellAxes.length; idx++) {
      const axes = this.cellAxes[idx];
      if (!axes || axes.length === 0) continue;
      const x = this.gridMinX + idx % this.gridW;
      const y = this.gridMinY + (idx / this.gridW | 0);
      this.facilities.push(this.beltFacility(x, y, axes));
    }
    {
      const beltInputs = /* @__PURE__ */ new Map();
      for (const pf of this.facilities) {
        if (!("patterns" in pf.facility)) continue;
        const pattern = pf.facility.patterns[pf.conveyorPatternIndex ?? 0] ?? pf.facility.patterns[0];
        if (!pattern) continue;
        const dirs = beltInputs.get(key3(pf.x, pf.y)) ?? /* @__PURE__ */ new Set();
        for (const c of pattern) dirs.add(rotateDirection(c.from, pf.rotation));
        beltInputs.set(key3(pf.x, pf.y), dirs);
      }
      this.facilities = this.facilities.filter((pf) => {
        if (pf.facility.id !== "Depot Unloader") return true;
        const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
        const cx = pf.x + (w - 1 >> 1);
        const cy = pf.y + (h - 1 >> 1);
        const outDir = rotateDirection("bottom", pf.rotation);
        const d = DELTA[outDir];
        return beltInputs.get(key3(cx + d.dx, cy + d.dy))?.has(OPP[outDir]) ?? false;
      });
    }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const pf of this.facilities) {
      const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
      minX = Math.min(minX, pf.x);
      minY = Math.min(minY, pf.y);
      maxX = Math.max(maxX, pf.x + w - 1);
      maxY = Math.max(maxY, pf.y + h - 1);
    }
    if (this.fixedHub) {
      minX = 0;
      minY = 0;
      const side = hubPattern(this.patternId).areaSide ?? Infinity;
      maxX = -Infinity;
      maxY = -Infinity;
      for (const pf of this.facilities) {
        const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
        const cap = pf.facility.id === "Depot Bus Section" ? side - 1 : Infinity;
        maxX = Math.max(maxX, Math.min(pf.x + w - 1, cap));
        maxY = Math.max(maxY, Math.min(pf.y + h - 1, cap));
      }
    }
    for (const pf of this.facilities) {
      pf.x -= minX;
      pf.y -= minY;
    }
    for (const inst of this.instances) {
      inst.x -= minX;
      inst.y -= minY;
    }
    const machines = this.instances.map((inst) => ({
      recipe: inst.recipe,
      index: inst.index,
      stage: 0,
      x: inst.x,
      y: inst.y,
      w: inst.w,
      h: inst.h,
      rotation: inst.rotation,
      utilization: inst.utilization,
      surplusRate: 0
    }));
    const connections = this.lanes.map((l) => ({
      item: l.item,
      flow: l.flow,
      kind: l.kind,
      beltCells: l.cells?.length ?? 0,
      horizontalRun: false
    }));
    return {
      plan: this.plan,
      facilities: this.facilities,
      machines,
      connections,
      core: { x: this.corePos.x - minX, y: this.corePos.y - minY },
      pylons: pylons.map((p) => ({ facility: p.facility, x: p.x - minX, y: p.y - minY })),
      width: maxX - minX + 1,
      height: maxY - minY + 1,
      maxBeltRun: Math.max(0, ...this.lanes.map((l) => l.cells?.length ?? 0)),
      horizontalRunCount: 0,
      violations: this.violations,
      hubPattern: this.patternId
    };
  }
  beltFacility(x, y, cellAxes) {
    const cell = { x, y };
    const axes = this.collapseAxes(cellAxes) ?? cellAxes;
    if (axes.length === 2 && axes.every((ax2) => (ax2.from ^ 1) === ax2.to) && axes.some((ax2) => ax2.to < 2) && axes.some((ax2) => ax2.to >= 2)) {
      const v = axes.find((ax2) => ax2.to < 2);
      const h = axes.find((ax2) => ax2.to >= 2);
      const rotation = v.to === 0 && h.to === 3 ? 0 : v.to === 1 && h.to === 3 ? 90 : v.to === 1 && h.to === 2 ? 180 : 270;
      return { facility: BRIDGE, x: cell.x, y: cell.y, rotation, conveyorPatternIndex: 0 };
    }
    const froms = new Set(axes.map((ax2) => ax2.from));
    const tos = new Set(axes.map((ax2) => ax2.to));
    if (axes.length > 1 && froms.size === 1) {
      for (const rotation of [0, 90, 180, 270]) {
        const pattern = SPLITTER.patterns[0];
        const ok = axes.every((ax2) => pattern.some((c) => DIR_INDEX[rotateDirection(c.from, rotation)] === ax2.from && DIR_INDEX[rotateDirection(c.to, rotation)] === ax2.to));
        if (ok) return { facility: SPLITTER, x: cell.x, y: cell.y, rotation, conveyorPatternIndex: 0 };
      }
    }
    if (axes.length > 1 && tos.size === 1) {
      for (const rotation of [0, 90, 180, 270]) {
        const pattern = CONVERGER.patterns[0];
        const ok = axes.every((ax2) => pattern.some((c) => DIR_INDEX[rotateDirection(c.from, rotation)] === ax2.from && DIR_INDEX[rotateDirection(c.to, rotation)] === ax2.to));
        if (ok) return { facility: CONVERGER, x: cell.x, y: cell.y, rotation, conveyorPatternIndex: 0 };
      }
    }
    const ax = axes[0];
    for (const rotation of [0, 90, 180, 270]) {
      for (let i = 0; i < BELT.patterns.length; i++) {
        const c = BELT.patterns[i][0];
        if (DIR_INDEX[rotateDirection(c.from, rotation)] === ax.from && DIR_INDEX[rotateDirection(c.to, rotation)] === ax.to) {
          return { facility: BELT, x: cell.x, y: cell.y, rotation, conveyorPatternIndex: i };
        }
      }
    }
    return { facility: BELT, x: cell.x, y: cell.y, rotation: 0, conveyorPatternIndex: 0 };
  }
};
function buildBusLayout(plan, patternId = "wuling-city-free") {
  if (!isBusPlan(plan)) return null;
  const fixed = hubPattern(patternId).placement === "fixed-perimeter";
  const large = plan.totalMachines > 40;
  const primaryFlex = fixed && large;
  const base = { widthBonus: 0, gapBonus: 0, distAsc: false, ppShift: 0, densePitchBonus: 0, seed: 0, assignQuad: 2, splitShift: 0, topGap: 0, crossShare: false };
  const perturbations = [
    // 配置寸法を増やさない摂動 (割当て係数) と内容幅を狭める摂動の
    // 組合せ。チャネル拡張 (gapBonus) は高さを増やすため、狭い
    // 配置のまま割当てだけ変えて完成する候補を先に拾う。
    { assignQuad: 0 },
    { widthBonus: -2, assignQuad: 0 },
    { splitShift: -1, gapBonus: 1 },
    { widthBonus: -2, gapBonus: 1 },
    { gapBonus: 1 },
    { splitShift: 1, gapBonus: 1 },
    { assignQuad: 0 },
    { seed: 1 },
    { widthBonus: 3, gapBonus: 1 },
    { seed: 2 },
    { assignQuad: 0, seed: 1 },
    { densePitchBonus: 1, seed: 4 }
  ];
  const candidates = [
    { ...base, flex: primaryFlex },
    ...perturbations.slice(0, 4).map((p) => ({ ...base, flex: primaryFlex, ...p })),
    { ...base, flex: !primaryFlex },
    ...perturbations.slice(4).map((p) => ({ ...base, flex: primaryFlex, ...p })),
    // 第2段: 副配線方式 × 摂動
    { ...base, flex: !primaryFlex, topGap: 1, seed: 1 },
    { ...base, flex: !primaryFlex, topGap: 1, assignQuad: 0 },
    ...perturbations.map((p) => ({ ...base, flex: !primaryFlex, ...p })),
    // 第3段: 軸を跨いだ摂動の組合せ。配線順序のジッタ (seed) が
    // 無い組合せも含める (seed有りだけでは完成寸法が膨らむ規模がある)。
    { ...base, flex: primaryFlex, splitShift: 1, gapBonus: 1, assignQuad: 0, topGap: 1 },
    { ...base, flex: primaryFlex, splitShift: 1, gapBonus: 1, assignQuad: 0 },
    { ...base, flex: !primaryFlex, splitShift: 1, gapBonus: 1, assignQuad: 0, topGap: 1 },
    { ...base, flex: !primaryFlex, splitShift: 1, gapBonus: 1, assignQuad: 0 },
    { ...base, flex: !primaryFlex, splitShift: 1, gapBonus: 1, assignQuad: 0, seed: 1, topGap: 1 },
    { ...base, flex: !primaryFlex, splitShift: 1, gapBonus: 1, assignQuad: 0, seed: 1 },
    { ...base, flex: primaryFlex, splitShift: 1, gapBonus: 1, assignQuad: 0, seed: 1, topGap: 1 }
  ];
  {
    const sideF = hubPattern(patternId).areaSide;
    if (sideF !== null && sideF <= 50) {
      for (const flex of [true, false]) {
        for (const p of [
          // 固定辺の小さいマップ向け: 列間チャネル1・包装/高密度B帯ずらし・
          // 植物粉末位置の組合せ。自由配置では従来候補の順序を変えない。
          ...fixed ? [
            { supplySpread: true, foldGap: 1, foldSplit: 1, channelBonus: { denseA: 1, denseB: 1, powderB: 1 }, coreShiftX: -6, bandShift: { pack: 2, denseB: 2 }, ppShift: 4, assignQuad: 0, distAsc: true, seed: 2 },
            { supplySpread: true, foldGap: 1, foldSplit: 1, channelBonus: { denseA: 1, denseB: 1, powderB: 1 }, coreShiftX: -9, bandShift: { steel: 1 }, ppRowShift: -2 }
          ] : [],
          { supplySpread: true, foldGap: 2, foldSplit: 1, channelBonus: { denseA: 1, denseB: 1, powderB: 1 }, coreShiftX: -9, bandShift: { steel: 1 } },
          { supplySpread: true, foldSplit: 1, channelBonus: { denseA: 1, denseB: 1, powderB: 1 }, coreShiftX: -6, bandShift: { steel: 1 }, seed: 1 },
          { foldSplit: 1, channelBonus: { denseA: 1, denseB: 1, powderB: 1 }, coreShiftX: -9, bandShift: { steel: 1 } },
          { foldSplit: 1, channelBonus: { denseA: 1, denseB: 1, powderB: 1 }, coreShiftX: -6, bandShift: { steel: 1 }, seed: 1 },
          { foldSplit: 1, channelBonus: { pack: 1, powderB: 1 } },
          { channelBonus: { pack: 1, powderB: 1 } },
          {},
          { assignQuad: 0 },
          { plantPitch: 7, assignQuad: 0 },
          { splitShift: -1, assignQuad: 0 },
          { seed: 1, assignQuad: 0 },
          { topGap: 1, assignQuad: 0 }
        ]) {
          candidates.push({ ...base, flex, fold: true, ...p });
        }
      }
    }
  }
  const failures = [];
  const tried = /* @__PURE__ */ new Set();
  const ordered = candidates.map((variant, i) => {
    const size = new BusBuilder(plan, patternId, variant).placementSize();
    return { variant, i, area: size.w * size.h, size };
  }).sort((a, b) => a.area - b.area || a.i - b.i);
  {
    const side0 = hubPattern(patternId).areaSide;
    if (fixed && side0 !== null && ordered.every((e) => e.size.w > side0 || e.size.h > side0)) return null;
  }
  const allSuccesses = [];
  const bridgesOf = (r) => r.facilities.filter((f) => f.facility.id === "Belt Bridge").length;
  const hullOf = (r) => summarizePlacements(r.facilities).hullArea;
  const bestArea = () => Math.min(...allSuccesses.map((e) => e.result.width * e.result.height));
  let builds = 0;
  const triedEntries = [];
  const scoreOf = (result) => result.violations.length * 1e5 + bridgesOf(result);
  const tryVariant = (variant, fast = false, force = false) => {
    const effective = variant.flex ? variant : { ...variant, assignQuad: base.assignQuad };
    const key5 = JSON.stringify({
      ...effective,
      spreadBonus: effective.spreadBonus ?? 0,
      plantPitch: effective.plantPitch ?? 9,
      leftShift: effective.leftShift ?? 0,
      topShift: effective.topShift ?? 0,
      steelPitchBonus: effective.steelPitchBonus ?? 0,
      denseBPitchBonus: effective.denseBPitchBonus ?? 0,
      channelBonus: effective.channelBonus ?? {},
      bandShift: effective.bandShift ?? {},
      fold: effective.fold ?? false,
      foldSplit: effective.foldSplit ?? 0,
      foldGap: effective.foldGap ?? 0,
      supplySpread: effective.supplySpread ?? false,
      coreShiftX: effective.coreShiftX ?? 0,
      coreShiftY: effective.coreShiftY ?? 0,
      ppRowShift: effective.ppRowShift ?? 0,
      turnCost: effective.turnCost ?? 0.3,
      shareCost: effective.shareCost ?? 0.4,
      presentPenalty: effective.presentPenalty ?? 8
    });
    if (!force && tried.has(key5)) return false;
    tried.add(key5);
    builds++;
    const result = new BusBuilder(plan, patternId, fast ? { ...variant, fastEval: true } : variant).build();
    failures.push(result);
    triedEntries.push({ variant, result, score: scoreOf(result) });
    const auditErrs = result.violations.length === 0 ? auditLayout(result) : [];
    if (result.violations.length === 0 && auditErrs.length === 0) {
      allSuccesses.push({ result, variant });
      return true;
    }
    return false;
  };
  const side = hubPattern(patternId).areaSide;
  const fitting = side === null || !fixed ? [] : ordered.filter((e) => e.size.w <= side && e.size.h <= side);
  const stage1 = fitting.length > 0 ? [...fitting].sort((a, b) => a.i - b.i).map((e) => e.variant) : candidates;
  for (const variant of stage1) {
    if (stage1 !== candidates && builds >= (side !== null && side <= 50 ? 8 : 16)) break;
    if (tryVariant({ ...variant, crossShare: false })) {
      tryVariant({ ...variant, crossShare: true });
      break;
    }
  }
  if (allSuccesses.length === 0 && stage1 === candidates) {
    for (const variant of candidates) {
      if (tryVariant({ ...variant, crossShare: true })) break;
    }
  } else if (allSuccesses.length > 0) {
    for (const { variant, area } of ordered) {
      if (area >= bestArea() || builds >= 20) break;
      for (const crossShare of [false, true]) {
        if (builds >= 20) break;
        tryVariant({ ...variant, crossShare });
      }
    }
  }
  if (allSuccesses.length === 0 && triedEntries.length > 0) {
    const smallFixed = fixed && side !== null && side <= 50;
    const axes = [
      ["flex", [primaryFlex, !primaryFlex]],
      ["widthBonus", [-3, -2, -1, 0, 1, 3]],
      ["gapBonus", [-1, 0, 1]],
      ["ppShift", smallFixed ? [-4, -2, -1, 0, 1, 2, 4, 6] : [-2, -1, 0, 1, 2]],
      ["densePitchBonus", [0, 1]],
      ["seed", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]],
      ["assignQuad", [0, 2]],
      ["splitShift", [-1, 0, 1]],
      ["topGap", [0, 1, 2]],
      ["crossShare", [false, true]],
      ["spreadBonus", [0, 2, 3, 4, 6]],
      ["plantPitch", [6, 7, 8, 9]],
      ["leftShift", [-6, -3, 0, 3, 6, 9]],
      ["topShift", [-6, -3, 0, 1, 2, 3, 6, 9]],
      ["steelPitchBonus", [-1, 0, 1]],
      ["denseBPitchBonus", [0, 1]],
      ["channelBonus", [{}, { denseA: 1 }, { pack: 1 }, { denseB: 1 }, { powderB: 1 }, { denseA: 1, denseB: 1 }, { denseA: 1, pack: 1 }, { pack: 1, powderB: 1 }, { denseA: 1, denseB: 1, powderB: 1 }, { denseA: 1, pack: 1, powderB: 1 }]],
      ["distAsc", [false, true]],
      ["powderPerRow", [void 0, 3, 4, 6, 8, 10, 12]],
      ["bandShift", smallFixed ? [{}, { steel: 1 }, { steel: 2 }, { steel: -2 }, { denseB: 2 }, { denseB: 4 }, { denseA: 2 }, { plant: 2 }, { steel: 2, denseB: 2 }, { steel: 1, pack: -2 }, { steel: 1, pack: 2 }, { pack: 2 }, { pack: 2, denseB: 2 }, { steel: 1, pack: 2, denseB: 2 }] : [{}, { steel: 1 }, { steel: 2 }, { steel: -2 }, { denseB: 2 }, { denseB: 4 }, { denseA: 2 }, { plant: 2 }, { steel: 2, denseB: 2 }, { steel: 1, pack: -2 }, { steel: 1, pack: 2 }]],
      ["fold", [false, true]],
      ["foldSplit", [0, 1, 2]],
      ["foldGap", smallFixed ? [0, 1, 2, 3, 4] : [0, 2, 4]],
      ["supplySpread", [false, true]],
      ["coreShiftX", [-9, -6, -3, 0]],
      ["coreShiftY", [-2, 0, 2]],
      ...smallFixed ? [
        ["ppRowShift", [-2, -1, 0, 1]],
        ["turnCost", [0, 0.1, 0.3, 0.6]],
        ["shareCost", [0.05, 0.2, 0.4]],
        ["presentPenalty", [2, 4, 8, 16]]
      ] : []
    ];
    let rngState = plan.totalMachines * 2654435761 + Math.round(plan.requestedRate * 6e4) >>> 0;
    const rnd = () => {
      rngState = rngState * 1103515245 + 12345 & 2147483647;
      return rngState / 2147483647;
    };
    const fits = (variant) => {
      if (side === null) return true;
      const size = new BusBuilder(plan, patternId, variant).placementSize();
      return size.w <= side && size.h <= side;
    };
    const maxBuilds = builds + (side !== null && side <= 50 ? 140 : 220);
    const trySearch = (variant) => {
      const before = triedEntries.length;
      if (tryVariant(variant, true)) return true;
      if (triedEntries.length === before) return false;
      const entry = triedEntries[triedEntries.length - 1];
      if (entry.result.violations.length <= 6 && builds < maxBuilds) {
        return tryVariant(variant, false, true);
      }
      return false;
    };
    const pick = (values) => values[Math.floor(rnd() * values.length)];
    const randomVariant = () => ({
      ...base,
      flex: pick([primaryFlex, primaryFlex, primaryFlex, primaryFlex, !primaryFlex]),
      widthBonus: pick([-2, -1, 0, 0, 1, 3]),
      gapBonus: pick([-1, 0, 0]),
      ppShift: pick(smallFixed ? [-4, -2, -1, 0, 1, 2, 4, 6] : [-2, -1, 0, 1, 2]),
      densePitchBonus: pick([0, 1]),
      seed: Math.floor(rnd() * 32),
      assignQuad: pick([0, 0, 2]),
      splitShift: pick([-1, 0, 1]),
      topGap: pick([0, 1]),
      crossShare: pick([false, true]),
      spreadBonus: pick([0, 0, 2, 4]),
      plantPitch: pick([6, 7, 8, 9, 9]),
      leftShift: pick([-3, 0, 0, 3, 6]),
      topShift: pick([-3, 0, 0, 1, 2, 3, 6]),
      steelPitchBonus: pick([-1, 0, 0, 1]),
      denseBPitchBonus: pick([0, 0, 1]),
      channelBonus: pick(smallFixed ? [{}, {}, { denseA: 1 }, { pack: 1 }, { denseB: 1 }, { powderB: 1 }, { pack: 1, powderB: 1 }, { denseA: 1, pack: 1, powderB: 1 }, { denseA: 1, denseB: 1, powderB: 1 }] : [{}, {}, { denseA: 1 }, { pack: 1 }, { denseB: 1 }, { powderB: 1 }, { pack: 1, powderB: 1 }, { denseA: 1, pack: 1, powderB: 1 }]),
      distAsc: pick([false, true]),
      powderPerRow: pick([void 0, void 0, 3, 4, 6, 10, 12]),
      bandShift: pick(smallFixed ? [{}, {}, {}, { steel: 1 }, { steel: 2 }, { steel: -2 }, { denseB: 2 }, { denseA: 2 }, { plant: 2 }, { pack: 2 }, { pack: 2, denseB: 2 }] : [{}, {}, {}, { steel: 1 }, { steel: 2 }, { steel: -2 }, { denseB: 2 }, { denseA: 2 }, { plant: 2 }]),
      // 小さいマップでは折り返し候補しか一辺に収まらない
      fold: side !== null && side <= 50 ? true : void 0,
      foldSplit: pick([0, 1, 2]),
      foldGap: pick(smallFixed ? [0, 1, 1, 2, 3, 4] : [0, 0, 2, 4]),
      supplySpread: pick([false, true]),
      coreShiftX: pick([-9, -6, -3, 0]),
      ...smallFixed ? {
        coreShiftY: pick([-2, 0, 0, 2]),
        ppRowShift: pick([-2, -1, 0, 0, 1]),
        turnCost: pick([0, 0.1, 0.3, 0.3, 0.6]),
        shareCost: pick([0.05, 0.2, 0.4, 0.4]),
        presentPenalty: pick([2, 4, 8, 8, 16])
      } : {}
    });
    if (smallFixed) {
      for (const flex of [true, false]) {
        for (const foldGap of [0, 1, 2]) {
          for (const channelBonus of [{}, { denseA: 1, denseB: 1, powderB: 1 }]) {
            for (const bandShift of [{ steel: 1 }, { pack: 2, denseB: 2 }]) {
              for (const ppShift of [0, 4]) {
                if (allSuccesses.length > 0 || builds >= maxBuilds - 40) break;
                const variant = {
                  ...base,
                  flex,
                  fold: true,
                  foldSplit: 1,
                  foldGap,
                  channelBonus,
                  bandShift,
                  ppShift,
                  supplySpread: true,
                  coreShiftX: bandShift.pack ? -6 : -9,
                  assignQuad: 0
                };
                if (!fits(variant)) continue;
                if (trySearch(variant)) break;
              }
            }
          }
        }
      }
    }
    for (const splitShift of [-1, 0, 1]) {
      for (const ppShift of [-2, 0]) {
        for (const assignQuad of [0, 2]) {
          for (const densePitchBonus of [0, 1]) {
            for (const widthBonus of [-2, 0, 3]) {
              if (allSuccesses.length > 0 || builds >= maxBuilds) break;
              const variant = {
                ...base,
                flex: primaryFlex,
                splitShift,
                ppShift,
                assignQuad,
                densePitchBonus,
                widthBonus,
                seed: 0,
                topGap: 0
              };
              if (!fits(variant)) continue;
              if (trySearch(variant)) break;
            }
          }
        }
      }
    }
    const randomBudget = builds + 60;
    let randomAttempts = 0;
    while (allSuccesses.length === 0 && builds < randomBudget && randomAttempts++ < 500) {
      const variant = randomVariant();
      if (!fits(variant)) continue;
      if (trySearch(variant)) break;
    }
    let current = [...triedEntries].sort((a, b) => a.score - b.score)[0];
    while (allSuccesses.length === 0 && builds < maxBuilds) {
      const neighbors = [];
      for (const [key5, values] of axes) {
        for (const value of values) {
          if (JSON.stringify(current.variant[key5]) === JSON.stringify(value)) continue;
          neighbors.push({ ...current.variant, [key5]: value });
        }
      }
      for (let i = neighbors.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [neighbors[i], neighbors[j]] = [neighbors[j], neighbors[i]];
      }
      let improved = false;
      for (const neighbor of neighbors) {
        if (builds >= maxBuilds || allSuccesses.length > 0) break;
        if (!fits(neighbor)) continue;
        const before = triedEntries.length;
        if (trySearch(neighbor)) break;
        if (triedEntries.length === before) continue;
        const entry = triedEntries[triedEntries.length - 1];
        if (entry.score < current.score || entry.score === current.score && rnd() < 0.3) {
          current = entry;
          improved = true;
          break;
        }
      }
      if (allSuccesses.length > 0 || builds >= maxBuilds) break;
      if (!improved) {
        const pool = [...triedEntries].sort((a, b) => a.score - b.score).slice(0, 8);
        const best2 = pool[Math.floor(rnd() * pool.length)];
        let mutated = { ...best2.variant };
        const mutations = 2 + Math.floor(rnd() * 3);
        for (let m = 0; m < mutations; m++) {
          const [key5, values] = axes[Math.floor(rnd() * axes.length)];
          mutated = { ...mutated, [key5]: values[Math.floor(rnd() * values.length)] };
        }
        if (!fits(mutated)) continue;
        const before = triedEntries.length;
        if (trySearch(mutated)) break;
        if (triedEntries.length > before) current = triedEntries[triedEntries.length - 1];
      }
    }
  }
  if (allSuccesses.length > 0) {
    allSuccesses.sort((a, b) => a.result.width * a.result.height - b.result.width * b.result.height || hullOf(a.result) - hullOf(b.result) || bridgesOf(a.result) - bridgesOf(b.result));
    const best2 = allSuccesses[0];
    if (bridgesOf(best2.result) > 0) {
      const configs = [
        { negotiated: 12, negotiatedPenalty: 12, negotiatedMode: 2 }
      ];
      let chosen = best2.result;
      for (const cfg of configs) {
        const refined = new BusBuilder(plan, patternId, { ...best2.variant, ...cfg }).build();
        if (refined.violations.length === 0 && auditLayout(refined).length === 0 && refined.width * refined.height <= best2.result.width * best2.result.height && bridgesOf(refined) < bridgesOf(chosen)) {
          chosen = refined;
        }
      }
      return chosen;
    }
    return best2.result;
  }
  let best = null;
  let bestScore = Infinity;
  for (const result of failures) {
    const score = (auditLayout(result).length + result.violations.length) * 1e7 + result.width * result.height * 1e3 + bridgesOf(result);
    if (score < bestScore) {
      best = result;
      bestScore = score;
    }
  }
  return best;
}

// src/layout.ts
var key4 = (x, y) => (x + 4096) * 8192 + (y + 4096);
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
        if (this.cells.has(key4(x + dx, y + dy))) return false;
      }
    }
    return true;
  }
  isFreeCell(x, y) {
    return !this.cells.has(key4(x, y));
  }
  occupy(x, y, w, h, label) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        this.cells.set(key4(x + dx, y + dy), label);
      }
    }
  }
  occupyCell(x, y, label) {
    this.cells.set(key4(x, y), label);
  }
  /** 指定ラベルのセルを全て解放する (トランク列・ポケットの予約解除用) */
  releaseLabel(label) {
    for (const [k, v] of this.cells) {
      if (v === label) this.cells.delete(k);
    }
  }
  label(x, y) {
    return this.cells.get(key4(x, y));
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
      return cost;
    }
    if (opts.freeOnly) return -1;
    if (label.startsWith("belt-v") && (travelDir === "left" || travelDir === "right")) return BRIDGE_COST + BRIDGE_FLAG;
    if (label.startsWith("belt-h") && (travelDir === "top" || travelDir === "bottom")) return BRIDGE_COST + BRIDGE_FLAG;
    return -1;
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
function matchPin(pins, inst) {
  return (pins ?? []).find(
    (p) => p.machineId === inst.recipe.machineId && p.index === inst.index && (p.itemId === void 0 || p.itemId === inst.recipe.producedItemId)
  );
}
function* buildLayoutSteps(plan, options = {}) {
  let progressStage = "\u6A5F\u68B0\u914D\u7F6E";
  let progressDetail = "";
  let progressFraction = 0;
  const tick = () => ({ stage: progressStage, detail: progressDetail || void 0, fraction: progressFraction });
  yield tick();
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
        utilization: rp.utilizations?.[i] ?? rp.utilization,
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
    const pf = beltAt.get(key4(x, y));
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
    const convSet = new Set(planPath.conversions.map((c) => key4(c.x, c.y)));
    for (let i = 0; i < planPath.cells.length; i++) {
      const cell = planPath.cells[i];
      if (convSet.has(key4(cell.x, cell.y))) {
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
        beltAt.set(key4(cell.x, cell.y), pf);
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
    const matchSlots = (dsIn, ssIn, item) => {
      const ds = [...dsIn];
      const ss = [...ssIn];
      for (let di2 = 0; di2 < ds.length; di2++) {
        const si2 = ss.findIndex((s) => Math.abs(s.flow - ds[di2].flow) < 1e-9);
        if (si2 < 0) continue;
        flowLinks.push({ producer: ss[si2].inst, consumer: ds[di2].inst, item, flow: ds[di2].flow });
        ds.splice(di2, 1);
        ss.splice(si2, 1);
        di2--;
      }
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
      const x = Math.floor(k / 8192) - 4096;
      const y = k % 8192 - 4096;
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
  const routeMachineLink = function* (target, link, extra) {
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
    const best = yield* mapSteps(
      selectBestRouteSteps(
        pairs.map(({ fp, tp, manhattan, penalty }) => ({ value: { fp, tp }, lowerBound: manhattan + penalty, penalty })),
        (c) => routePorts2(target, c.value.fp, c.value.tp, { bounds, interiorRect: extra?.interiorRect ?? null, interiorPenalty: extra?.interiorPenalty ?? 0 }),
        { maxTries: PORT_PAIR_TRIES }
      ),
      () => tick()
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
      const pin0 = matchPin(options.pinMachines, inst);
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
  const evaluateCandidate = function* (inst, x, y, rotation, costCeiling = Infinity) {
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
      yield tick();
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
        yield tick();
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
        const cx = Math.floor(k / 8192) - 4096;
        const cy = k % 8192 - 4096;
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
          const k = key4(cx, cy);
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
            if (visited.has(key4(fx, fy))) reachable++;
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
  const pickEvaluated = (list, rank) => {
    if (list.length === 0) return null;
    const sorted = [...list].sort((a, b) => a.cost - b.cost);
    if (rank !== void 0) return sorted[Math.min(rank, sorted.length - 1)];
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
  let orderIndex = 0;
  for (const inst of order) {
    progressStage = "\u6A5F\u68B0\u914D\u7F6E";
    progressDetail = `${placed.size}/${instances.length}\u53F0`;
    progressFraction = order.length > 0 ? 0.45 * orderIndex / order.length : 0.45;
    yield tick();
    orderIndex++;
    const pin = matchPin(options.pinMachines, inst);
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
          const routed = yield* routeMachineLink(occ, link);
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
    progressDetail = `${placed.size}/${instances.length}\u53F0\u30FB\u5019\u88DC ${candidates.length}\u4EF6\u3092\u8A55\u4FA1\u4E2D`;
    yield tick();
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
    let candidateIndex = 0;
    for (const c of shortlist) {
      candidateIndex++;
      progressDetail = `${placed.size}/${instances.length}\u53F0\u30FB\u5019\u88DC\u8A55\u4FA1 ${candidateIndex}/${shortlist.length}\u4EF6`;
      progressFraction = order.length > 0 ? 0.45 * (orderIndex - 1 + candidateIndex / Math.max(1, shortlist.length)) / order.length : 0.45;
      yield tick();
      const ev = yield* evaluateCandidate(inst, c.x, c.y, c.rotation, ceiling);
      if (ev) {
        evaluated.push({ cost: ev.cost, x: c.x, y: c.y, rotation: c.rotation });
        if (ev.cost < ceiling) ceiling = ev.cost;
      }
    }
    const rankOverride = options.candidateRanks?.get(instanceKey(inst.recipe.machineId, inst.index, inst.recipe.producedItemId));
    let best = pickEvaluated(evaluated, rankOverride);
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
        const scanShortlist = scan.slice(0, 120);
        let scanIndex = 0;
        for (const c of scanShortlist) {
          scanIndex++;
          progressDetail = `${placed.size}/${instances.length}\u53F0\u30FB\u5019\u88DC\u8A55\u4FA1 ${scanIndex}/${scanShortlist.length}\u4EF6`;
          yield tick();
          const ev = yield* evaluateCandidate(inst, c.x, c.y, c.rotation, ceiling);
          if (ev) {
            evaluated2.push({ cost: ev.cost, x: c.x, y: c.y, rotation: c.rotation });
            if (ev.cost < ceiling) ceiling = ev.cost;
          }
        }
        best = pickEvaluated(evaluated2, rankOverride);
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
        const routed = yield* routeMachineLink(occ, link);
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
        const routed = yield* routeMachineLink(occ, link);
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
      const routed = yield* routeMachineLink(occ, link);
      if (routed) commitMachineLink(link, routed);
    }
    for (const link of linksTo(inst).filter((l) => placed.has(l.producer))) {
      const routed = yield* routeMachineLink(occ, link);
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
    const probeCost = function* (producer, link) {
      const tmp = { producer, consumer: link.consumer, item: link.item, flow: link.flow };
      const r = yield* routeMachineLink(occ, tmp);
      return r ? r.plan.cost : Infinity;
    };
    let probes = 0;
    let improved = true;
    let guard = 0;
    progressStage = "\u751F\u7523\u8005\u518D\u5272\u5F53\u3066";
    progressFraction = 0.47;
    while (improved && guard++ < 24) {
      improved = false;
      for (const link of flowLinks) {
        progressDetail = `\u30D7\u30ED\u30FC\u30D6 ${probes}\u56DE`;
        yield tick();
        if (routedLinks.has(link)) continue;
        if (!placed.has(link.producer) || !placed.has(link.consumer)) continue;
        const cur = link.producer;
        const cands = instances.filter(
          (c) => c !== cur && c.recipe === cur.recipe && c.recipe.producedItemId === link.item && placed.has(c) && frontGap(c, link.consumer) < frontGap(cur, link.consumer) && outflowOf(c) + link.flow <= supplyOf(c) + 1e-9
        );
        if (cands.length === 0) continue;
        const curCost = yield* probeCost(cur, link);
        if (!Number.isFinite(curCost)) continue;
        for (const cand of cands) {
          if (probes++ > 400) break;
          const c = yield* probeCost(cand, link);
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
    progressStage = "\u6BB5\u9593\u914D\u7DDA";
    let sweepIndex = 0;
    for (const link of sweep) {
      sweepIndex++;
      progressDetail = `${sweepIndex}/${sweep.length}\u672C`;
      progressFraction = 0.47 + 0.03 * sweepIndex / Math.max(1, sweep.length);
      yield tick();
      const routed = yield* routeMachineLink(occ, link);
      if (routed) {
        commitMachineLink(link, routed);
      } else {
        violations.push(`\u6BB5\u9593\u63A5\u7D9A\u3092\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: ${link.item} (${link.producer.recipe.machineId} -> ${link.consumer.recipe.machineId})`);
      }
    }
  }
  progressStage = "\u5354\u7D04\u6838\u5FC3\u30FB\u9001\u96FB";
  progressDetail = "";
  progressFraction = 0.52;
  yield tick();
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
  const placePower2 = function* (nominalFraction) {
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
        progressStage = "\u9001\u96FB\u8A2D\u5099";
        progressDetail = `${pylons.length}\u57FA\u914D\u7F6E\u6E08\u307F\u30FB\u6B8B\u308A\u5BFE\u8C61 ${uncovered.size}\u4EF6`;
        progressFraction = nominalFraction;
        yield tick();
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
  if (options.powerEarly) yield* placePower2(0.55);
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
    progressStage = "\u4F9B\u7D66\u914D\u7DDA";
    let supplyIndex = 0;
    for (const slot of sorted) {
      supplyIndex++;
      progressDetail = `${supplyIndex}/${sorted.length}\u672C`;
      progressFraction = 0.55 + 0.15 * supplyIndex / Math.max(1, sorted.length);
      yield tick();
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
          yield tick();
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
    progressStage = "\u642C\u5165\u914D\u7DDA";
    let deliveryIndex = 0;
    for (const slot of slots) {
      deliveryIndex++;
      progressDetail = `${deliveryIndex}/${slots.length}\u672C`;
      progressFraction = 0.7 + 0.18 * deliveryIndex / Math.max(1, slots.length);
      yield tick();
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
        const best = yield* mapSteps(
          selectBestRouteSteps(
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
          ),
          () => tick()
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
        progressStage = "\u4F59\u308A\u914D\u7DDA";
        progressDetail = "";
        progressFraction = 0.9;
        yield tick();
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
  yield* placePower2(0.92);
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
      const entryPf = beltAt.get(key4(entryCell.x, entryCell.y));
      const exitPf = beltAt.get(key4(exitCell.x, exitCell.y));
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
      const stayEntryPf = beltAt.get(key4(stayEntryCell.x, stayEntryCell.y));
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
    progressStage = "\u30D6\u30EA\u30C3\u30B8\u6574\u7406";
    progressFraction = 0.95;
    while (progress && guard++ < 500) {
      progressDetail = `${guard}\u56DE\u76EE`;
      yield tick();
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
  progressStage = "\u4ED5\u4E0A\u3052";
  progressDetail = "";
  progressFraction = 0.99;
  yield tick();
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
var instanceKey = (machineId, index, itemId) => `${machineId}#${index}#${itemId}`;
function* localSearchLayoutSteps(plan, start, baseOptions, search = {}) {
  const maxMs = search.maxMs ?? 1500;
  const maxNeighbors = search.maxNeighbors ?? 24;
  const maxCycles = search.maxCycles ?? 8;
  const deterministic = search.deterministic ?? false;
  const maxEvaluations = search.maxEvaluations ?? 160;
  const firstImprovement = search.firstImprovement ?? false;
  const repairOnly = search.repairOnly ?? false;
  const startedAt = activeNow();
  let evaluations = 0;
  const budgetExhausted = () => deterministic ? evaluations >= maxEvaluations : activeNow() - startedAt > maxMs;
  const baseOpts = { ...baseOptions, rng: void 0, pickTopK: 1 };
  let current = start;
  let currentScore = scoreLayout(current);
  const pinsFrom = (machines) => machines.map((m) => ({ machineId: m.recipe.machineId, index: m.index, itemId: m.recipe.producedItemId, x: m.x, y: m.y, rotation: m.rotation }));
  const buildWithPins = function* (pins) {
    evaluations++;
    const evaluation = evaluations;
    return yield* mapSteps(buildLayoutSteps(plan, { ...baseOpts, pinMachines: pins, pinStrict: true }), (p) => ({
      stage: "\u5C40\u6240\u63A2\u7D22",
      detail: `\u8A55\u4FA1 ${evaluation}/${deterministic ? `\u6700\u5927${maxEvaluations}` : maxEvaluations}\u56DE\u30FB${p.stage}${p.detail ? ` ${p.detail}` : ""}`,
      fraction: deterministic ? (evaluation - 1 + (p.fraction ?? 0)) / maxEvaluations : void 0
    }));
  };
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
  const generateNeighbors = function* (machines) {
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
      const k = `${instanceKey(m.recipe.machineId, m.index, m.recipe.producedItemId)}:${x},${y},${rotation}`;
      if (!moves.has(k)) moves.set(k, { machineId: m.recipe.machineId, index: m.index, itemId: m.recipe.producedItemId, x, y, rotation });
    };
    const curBox = bboxOf(machines);
    const repairSet = new Set(
      (search.repairMachines ?? []).flatMap(
        (r) => machines.filter((m) => m.recipe.machineId === r.machineId && m.index === r.index && (r.itemId === void 0 || r.itemId === m.recipe.producedItemId)).map((m) => instanceKey(m.recipe.machineId, m.index, m.recipe.producedItemId))
      )
    );
    for (const m of machines) {
      yield {
        stage: "\u5C40\u6240\u63A2\u7D22",
        detail: `\u8A55\u4FA1 ${evaluations}/${deterministic ? `\u6700\u5927${maxEvaluations}` : maxEvaluations}\u56DE\u30FB\u8FD1\u508D\u5019\u88DC\u3092\u751F\u6210\u4E2D`,
        fraction: deterministic ? evaluations / maxEvaluations : void 0
      };
      if (repairOnly && !repairSet.has(instanceKey(m.recipe.machineId, m.index, m.recipe.producedItemId))) continue;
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
    const scored = [...moves.values()].map((mv) => {
      const moved = machines.map((m) => {
        if (instanceKey(m.recipe.machineId, m.index, m.recipe.producedItemId) === instanceKey(mv.machineId, mv.index, mv.itemId)) {
          const d2 = rotatedDims(getMachine(m.recipe.machineId).w, getMachine(m.recipe.machineId).h, mv.rotation);
          return { x: mv.x, y: mv.y, w: d2.w, h: d2.h };
        }
        return { x: m.x, y: m.y, w: m.w, h: m.h };
      });
      const b = bboxOf(moved);
      const self = machines.find((m) => instanceKey(m.recipe.machineId, m.index, m.recipe.producedItemId) === instanceKey(mv.machineId, mv.index, mv.itemId));
      const d = rotatedDims(getMachine(mv.machineId).w, getMachine(mv.machineId).h, mv.rotation);
      const ld = linkDeltaOf(self, mv.x, mv.y, d.w, d.h);
      const repairBonus = repairSet.has(instanceKey(mv.machineId, mv.index, mv.itemId)) ? -1e6 : 0;
      return { mv, key: repairBonus + (b.area - curBox.area) * 1e4 + (b.h - curBox.h) * 100 + (b.w - curBox.w), ld };
    });
    scored.sort(
      (a, b) => a.key - b.key || a.ld - b.ld || instanceKey(a.mv.machineId, a.mv.index, a.mv.itemId).localeCompare(instanceKey(b.mv.machineId, b.mv.index, b.mv.itemId)) || a.mv.x - b.mv.x || a.mv.y - b.mv.y || a.mv.rotation - b.mv.rotation
    );
    return scored.slice(0, maxNeighbors).map((s) => s.mv);
  };
  const bestSingleMove = function* () {
    const neighbors = yield* generateNeighbors(current.machines);
    let best = null;
    let bestScore = currentScore;
    for (const mv of neighbors) {
      if (budgetExhausted()) break;
      const pins = pinsFrom(current.machines).map(
        (p) => p.machineId === mv.machineId && p.index === mv.index && p.itemId === mv.itemId ? { ...p, x: mv.x, y: mv.y, rotation: mv.rotation } : p
      );
      const cand = yield* buildWithPins(pins);
      const s = scoreLayout(cand);
      const improved = repairOnly ? s[0] < currentScore[0] && scoreLess(s, bestScore) : scoreLess(s, bestScore);
      if (improved) {
        best = cand;
        bestScore = s;
        if (firstImprovement) break;
      }
    }
    return best ? { result: best, score: bestScore } : null;
  };
  const bestPairSwap = function* () {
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
    pairs.sort(
      (p, q) => Math.abs(q[0].stage - q[1].stage) - Math.abs(p[0].stage - p[1].stage) || instanceKey(p[0].recipe.machineId, p[0].index, p[0].recipe.producedItemId).localeCompare(
        instanceKey(q[0].recipe.machineId, q[0].index, q[0].recipe.producedItemId)
      ) || instanceKey(p[1].recipe.machineId, p[1].index, p[1].recipe.producedItemId).localeCompare(
        instanceKey(q[1].recipe.machineId, q[1].index, q[1].recipe.producedItemId)
      )
    );
    const pairCap = deterministic ? maxNeighbors : Infinity;
    let pairEvaluated = 0;
    let best = null;
    let bestScore = currentScore;
    for (const [a, b] of pairs) {
      if (budgetExhausted() || pairEvaluated >= pairCap) break;
      pairEvaluated++;
      const keyA = instanceKey(a.recipe.machineId, a.index, a.recipe.producedItemId);
      const keyB = instanceKey(b.recipe.machineId, b.index, b.recipe.producedItemId);
      const pins = pinsFrom(current.machines).map((p) => {
        const pk = instanceKey(p.machineId, p.index, p.itemId);
        if (pk === keyA) return { ...p, x: b.x, y: b.y };
        if (pk === keyB) return { ...p, x: a.x, y: a.y };
        return p;
      });
      const cand = yield* buildWithPins(pins);
      const s = scoreLayout(cand);
      const improved = repairOnly ? s[0] < currentScore[0] && scoreLess(s, bestScore) : scoreLess(s, bestScore);
      if (improved) {
        best = cand;
        bestScore = s;
        if (firstImprovement) break;
      }
    }
    return best ? { result: best, score: bestScore } : null;
  };
  yield {
    stage: "\u5C40\u6240\u63A2\u7D22",
    detail: `\u8A55\u4FA1 0/${deterministic ? `\u6700\u5927${maxEvaluations}` : maxEvaluations}\u56DE`,
    fraction: deterministic ? 0 : void 0
  };
  for (let cycle = 0; cycle < maxCycles; cycle++) {
    if (budgetExhausted()) break;
    let improvedInCycle = false;
    for (; ; ) {
      if (budgetExhausted()) break;
      const improved = yield* bestSingleMove();
      if (!improved) break;
      current = improved.result;
      currentScore = improved.score;
      improvedInCycle = true;
    }
    if (search.pairSwaps ?? true) {
      if (budgetExhausted()) break;
      const swapped = yield* bestPairSwap();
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
var FLOW_FIRST_PROFILE = {
  pickTopK: 1,
  growthWeight: 0.5,
  heightWeight: 0.35,
  orderMode: 0,
  supplyMode: "trunk",
  trunkPref: 0,
  supplyOrder: "longest",
  supplyDepthWeight: 2,
  rawLast: true,
  shortlistSize: 56,
  serviceGap: false
};
var MAX_BACKTRACK_RANK = 6;
var REFINE_MAX_EVALUATIONS = 128;
function unsuppliedMachines(result) {
  const out = [];
  for (const err of auditLayout(result)) {
    const m = /物理的に未供給の機械: .* \((-?\d+),(-?\d+)\)/.exec(err);
    if (!m) continue;
    const machine = result.machines.find((mc) => mc.x === Number(m[1]) && mc.y === Number(m[2]));
    if (machine) out.push({ machineId: machine.recipe.machineId, index: machine.index, itemId: machine.recipe.producedItemId });
  }
  return out;
}
function* buildLayoutConstructiveSteps(plan) {
  const refineCap = plan.totalMachines <= 12 ? REFINE_MAX_EVALUATIONS : 64;
  const constructionWeight = 5;
  const expectedRefineEvals = Math.min(refineCap, 56);
  const totalUnits = 2 * constructionWeight + expectedRefineEvals;
  const constructions = [];
  const constructionOptions = [{}, FLOW_FIRST_PROFILE];
  for (let i = 0; i < constructionOptions.length; i++) {
    const options = constructionOptions[i];
    const result = yield* mapSteps(buildLayoutSteps(plan, options), (p) => ({
      stage: "\u69CB\u6210\u6848\u4F5C\u6210",
      detail: `${i + 1}/${constructionOptions.length}\u4EF6\u76EE\u30FB${p.stage}${p.detail ? ` ${p.detail}` : ""}`,
      fraction: (i + (p.fraction ?? 0)) * constructionWeight / totalUnits
    }));
    constructions.push({ options, result, score: [0, 0, 0, 0, 0, 0] });
  }
  for (const c of constructions) c.score = scoreLayout(c.result);
  const byScore = (a, b) => scoreLess(a.score, b.score) ? -1 : scoreLess(b.score, a.score) ? 1 : 0;
  const cleanBest = constructions.filter((c) => c.score[0] === 0).sort(byScore)[0];
  const ngBest = constructions.filter((c) => c.score[0] > 0).sort(byScore)[0];
  let backtrackDone = 0;
  let best;
  if (ngBest) {
    const qualityDominates = !cleanBest || scoreLess([0, ngBest.score[1], ngBest.score[2], ngBest.score[3], ngBest.score[4], ngBest.score[5]], [0, cleanBest.score[1], cleanBest.score[2], cleanBest.score[3], cleanBest.score[4], cleanBest.score[5]]);
    let backtracked = null;
    const targets = qualityDominates ? unsuppliedMachines(ngBest.result) : [];
    if (targets.length >= 1 && targets.length <= 3) {
      const u = targets[0];
      const key5 = instanceKey(u.machineId, u.index, u.itemId);
      for (let rank = 1; rank <= MAX_BACKTRACK_RANK; rank++) {
        backtrackDone = rank;
        const r = yield* mapSteps(buildLayoutSteps(plan, { ...ngBest.options, candidateRanks: /* @__PURE__ */ new Map([[key5, rank]]) }), (p) => ({
          stage: "\u30D0\u30C3\u30AF\u30C8\u30E9\u30C3\u30AF",
          detail: `\u5019\u88DC\u9806\u4F4D${rank}/${MAX_BACKTRACK_RANK}\u30FB${p.stage}${p.detail ? ` ${p.detail}` : ""}`,
          fraction: Math.min(0.99, (2 + rank - 1 + (p.fraction ?? 0)) * constructionWeight / totalUnits)
        }));
        const s = scoreLayout(r);
        if (!backtracked || scoreLess(s, backtracked.score)) backtracked = { result: r, options: ngBest.options, score: s };
        if (s[0] === 0) break;
      }
    }
    const pool = [cleanBest, backtracked, ngBest].filter((c) => c !== null && c !== void 0);
    best = pool.sort(byScore)[0];
  } else {
    best = cleanBest;
  }
  if (best.score[0] === 0) {
    const refined = yield* mapSteps(
      localSearchLayoutSteps(plan, best.result, best.options, {
        deterministic: true,
        maxNeighbors: 24,
        maxCycles: 8,
        maxEvaluations: refineCap
      }),
      (p) => {
        const evals = (p.fraction ?? 0) * refineCap;
        const evalUnits = evals <= expectedRefineEvals ? evals : expectedRefineEvals + (evals - expectedRefineEvals) * 0.25;
        return {
          stage: p.stage,
          detail: p.detail,
          fraction: Math.min(0.99, ((2 + backtrackDone) * constructionWeight + evalUnits) / totalUnits)
        };
      }
    );
    const refinedScore = scoreLayout(refined);
    if (scoreLess(refinedScore, best.score)) best = { result: refined, options: best.options, score: refinedScore };
  }
  yield { stage: "\u4ED5\u4E0A\u3052", fraction: 0.99 };
  return best.result;
}
function* buildLayoutOptimizedSteps(plan, search = {}) {
  if (isBusPlan(plan)) {
    yield { stage: "\u5171\u6709\u5E79\u7DDA\u914D\u7F6E", detail: "\u5E2F\u914D\u7F6E\u3068\u5E79\u7DDA\u914D\u7DDA", fraction: 0.1 };
    const exact = planProductionExact(plan.targetItem, plan.requestedRate * 60);
    const bus = buildBusLayout(exact, search.hubPattern);
    const busSide = hubPattern(search.hubPattern).areaSide;
    if (bus && busSide !== null && busSide <= 50 && bus.violations.length > 0 && bus.violations.length <= 10) {
      return bus;
    }
    if (bus && bus.violations.length === 0 && auditLayout(bus).length === 0) {
      if (exact.totalMachines !== plan.totalMachines) {
        bus.fallbackNote = `\u6307\u5B9A\u30EC\u30FC\u30C8 ${Math.round(plan.requestedRate * 600) / 10}\u500B/\u5206\u3061\u3087\u3046\u3069\u306E\u69CB\u6210\u3067\u3059\u3002\u91E3\u308A\u5408\u3044\u69CB\u6210\u306E\u57FA\u672C\u5358\u4F4D\u306F ${Math.round(plan.unitRate * 600) / 10}\u500B/\u5206\u30FB${plan.totalMachines}\u53F0\u306E\u305F\u3081\u3001\u53F0\u6570\u3092\u5207\u308A\u4E0A\u3052\u3066\u4E00\u90E8\u6A5F\u68B0\u306E\u7A3C\u50CD\u7387\u3092\u4E0B\u3052\u3001\u6307\u5B9A\u30EC\u30FC\u30C8\u306B\u5408\u308F\u305B\u3066\u3044\u307E\u3059\u3002`;
      }
      return bus;
    }
  }
  if (isGoalScale(plan)) return yield* buildGoalLayoutWithFallbackSteps(plan, search.hubPattern);
  const constructive = yield* buildLayoutConstructiveSteps(plan);
  constructive.hubPattern = search.hubPattern;
  if (hubPattern(search.hubPattern).placement === "fixed-perimeter") {
    const completed = completeFixedHub(constructive.facilities, constructive.width, constructive.height, search.hubPattern);
    if (completed) {
      constructive.facilities = completed.facilities;
      constructive.width = completed.width;
      constructive.height = completed.height;
    } else {
      constructive.violations.push("\u56FA\u5B9A\u30CF\u30D6\u3092\u7AEF\u304B\u3089\u7AEF\u307E\u3067\u8A2D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F (\u65E2\u5B58\u65BD\u8A2D\u3068\u91CD\u306A\u308A\u307E\u3059)");
    }
  }
  return constructive;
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
var autoInfoLine = "";
var viewBoardW = 15;
var viewBoardH = 23;
function buildSummary(plan, layout) {
  const lines = [];
  if (layout.fallbackNote) {
    lines.push(`<p class="warn">\u26A0\uFE0F ${layout.fallbackNote}</p>`);
  }
  if (layout.hubPattern) {
    lines.push(`<p>\u5009\u5EAB\u9023\u7D50\u30CF\u30D6: ${hubPattern(layout.hubPattern).name}</p>`);
  }
  if (!plan.balanced) {
    lines.push(`<p class="ok">\u2705 \u6307\u5B9A\u30EC\u30FC\u30C8\u3061\u3087\u3046\u3069\u306E\u69CB\u6210\u3067\u3059\uFF08\u53F0\u6570\u5207\u308A\u4E0A\u3052\u30FB\u4E00\u90E8\u6A5F\u68B0\u306F\u7A3C\u50CD\u7387100%\u672A\u6E80\uFF09</p>`);
  } else if (plan.outputRate > plan.requestedRate + 1e-9) {
    lines.push(`<p class="ok">\u2705 \u6307\u5B9A\u30EC\u30FC\u30C8\u306F\u6700\u4F4E\u5024\u3068\u3057\u3066\u6271\u3044\u307E\u3059\u3002\u3053\u306E\u69CB\u6210\u306E\u51FA\u529B\u306F ${perMin(plan.outputRate)}\u500B/\u5206\uFF08\u6307\u5B9A ${perMin(plan.requestedRate)}\u500B/\u5206\u4EE5\u4E0A\u3001\u57FA\u672C\u5358\u4F4D \xD7${plan.balancedScale}\u3001\u5168\u6A5F\u68B0\u7A3C\u50CD\u7387100%\uFF09\u3067\u3059</p>`);
  } else {
    lines.push(`<p class="ok">\u2705 \u91E3\u308A\u5408\u3044\u69CB\u6210\u3067\u3059\uFF08\u57FA\u672C\u5358\u4F4D \xD7${plan.balancedScale}\u3001\u5168\u6A5F\u68B0\u7A3C\u50CD\u7387100%\uFF09</p>`);
  }
  const pylonText = layout.pylons.length === 0 ? "\u306A\u3057" : layout.pylons.map((p) => p.facility.name).join("\u3001");
  const totalFacilities = layout.facilities.length;
  const nonBeltFacilities = layout.facilities.filter((pf) => pf.facility.id !== "Belt Conveyor").length;
  const areaSummary = summarizePlacements(layout.facilities);
  lines.push(`<table class="stats">
		<tr><th>\u6A5F\u68B0\u53F0\u6570</th><td>${plan.totalMachines}\u53F0</td><th>\u7DCF\u96FB\u529B</th><td>${plan.totalPower}</td></tr>
		<tr><th>\u5916\u63A5\u9762\u7A4D</th><td>${layout.width}\xD7${layout.height}\uFF1D${layout.width * layout.height}\u30DE\u30B9</td><th>\u9001\u96FB\u8A2D\u5099</th><td>${layout.pylons.length}\u57FA\uFF08${pylonText}\uFF09</td></tr>
		<tr><th>\u5916\u5468\u5185\u9762\u7A4D</th><td>${areaSummary.hullArea}\u30DE\u30B9\uFF08\u3046\u3061\u7A7A\u304D${areaSummary.emptyInHull}\u30DE\u30B9\uFF09</td><th></th><td></td></tr>
		<tr><th>\u6BB5\u9593\u30D9\u30EB\u30C8\u6700\u9577</th><td>${layout.maxBeltRun}\u30DE\u30B9</td><th>\u6A2A\u5F15\u304D\u4F8B\u5916</th><td>${layout.horizontalRunCount}\u4EF6</td></tr>
		<tr><th>\u65BD\u8A2D\u7DCF\u6570</th><td>${totalFacilities}\u4EF6</td><th>\u30D9\u30EB\u30C8\u30B3\u30F3\u30D9\u30A2\u4EE5\u5916\u306E\u65BD\u8A2D\u6570</th><td>${nonBeltFacilities}\u4EF6</td></tr>
	</table>`);
  lines.push(`<h2>\u6A5F\u68B0\u69CB\u6210</h2><table class="machines">`);
  for (const rp of plan.recipes) {
    const machine = getMachine(rp.recipe.machineId);
    lines.push(`<tr><td>${machine.name}\uFF08<button type="button" class="item-chip" data-item="${rp.recipe.producedItemId}">${itemName(rp.recipe.producedItemId)}</button>\uFF09</td><td>\xD7${rp.count}</td><td>\u7A3C\u50CD\u7387 ${percent(rp.utilization)}</td></tr>`);
  }
  lines.push(`</table>`);
  if (plan.rawInputs.length > 0) {
    lines.push(`<h2>\u5354\u7D04\u6838\u5FC3\u304B\u3089\u306E\u4F9B\u7D66</h2><ul>`);
    for (const raw of plan.rawInputs) {
      lines.push(`<li><button type="button" class="item-chip" data-item="${raw.item}">${itemName(raw.item)}</button>: ${perMin(raw.rate)}\u500B/\u5206</li>`);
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
var designSeq = 0;
var designPromise = null;
var progressStartedAt = 0;
var shownFraction = 0;
function showProgress(p) {
  const box = el("designProgress");
  const label = el("designProgressLabel");
  const fill = el("designProgressFill");
  box.hidden = false;
  let percentText = "";
  if (p.fraction !== void 0) {
    shownFraction = Math.max(shownFraction, Math.min(0.99, p.fraction));
    fill.classList.remove("indeterminate");
    fill.style.width = `${shownFraction * 100}%`;
    box.setAttribute("aria-valuenow", String(Math.floor(shownFraction * 100)));
    percentText = ` ${Math.floor(shownFraction * 100)}%`;
  } else {
    fill.classList.add("indeterminate");
    fill.style.width = "";
    box.removeAttribute("aria-valuenow");
  }
  const elapsed = Math.max(0, (performance.now() - progressStartedAt) / 1e3);
  label.textContent = `\u8A2D\u8A08\u3092\u8A08\u7B97\u4E2D\u2026 ${p.stage}${p.detail ? ` ${p.detail}` : ""}${percentText}\uFF08\u7D4C\u904E ${elapsed.toFixed(1)}\u79D2\uFF09`;
}
function hideProgress() {
  el("designProgress").hidden = true;
}
var yieldChannel = typeof MessageChannel !== "undefined" ? new MessageChannel() : null;
var yieldResolvers = [];
if (yieldChannel) {
  yieldChannel.port1.onmessage = () => {
    yieldResolvers.shift()?.();
  };
}
function yieldToBrowser() {
  if (!yieldChannel) return new Promise((resolve) => setTimeout(resolve, 0));
  return new Promise((resolve) => {
    yieldResolvers.push(resolve);
    yieldChannel.port2.postMessage(null);
  });
}
async function driveSteps(steps, seq) {
  let latest = null;
  let sliceStart = performance.now();
  let r = steps.next();
  while (!r.done) {
    latest = r.value;
    if (performance.now() - sliceStart >= 12) {
      if (latest) showProgress(latest);
      const waitStart = Date.now();
      await yieldToBrowser();
      addSuspended(Date.now() - waitStart);
      if (seq !== designSeq) return null;
      sliceStart = performance.now();
    }
    r = steps.next();
  }
  return r.value;
}
function design() {
  const promise = runDesign();
  designPromise = promise;
  return promise;
}
async function runDesign() {
  const seq = ++designSeq;
  const select = el("targetItem");
  const rateInput = el("rateInput");
  const summary = el("summary");
  const item = select.value;
  const rate = Number(rateInput.value);
  if (!item || !Number.isFinite(rate) || rate <= 0) {
    hideProgress();
    summary.innerHTML = `<p class="warn">\u76EE\u6A19\u30A2\u30A4\u30C6\u30E0\u3068\u6B63\u306E\u30EC\u30FC\u30C8\uFF08\u500B/\u5206\uFF09\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002</p>`;
    return;
  }
  progressStartedAt = performance.now();
  shownFraction = 0;
  showProgress({ stage: "\u751F\u7523\u8A08\u753B", detail: "\u6A5F\u68B0\u53F0\u6570\u3092\u8A08\u7B97\u4E2D", fraction: 0 });
  const waitStart = Date.now();
  await yieldToBrowser();
  addSuspended(Date.now() - waitStart);
  if (seq !== designSeq) return;
  try {
    const plan = planProduction(item, rate);
    const hubSelect = document.getElementById("hubPattern");
    const hubPatternId = hubSelect?.value ?? "valley-core-fixed";
    const layout = await driveSteps(buildLayoutOptimizedSteps(plan, { hubPattern: hubPatternId }), seq);
    if (!layout || seq !== designSeq) return;
    lastPlan = plan;
    lastLayout = layout;
    const problems = auditLayout(layout);
    const incomplete = problems.some(
      (p) => p.includes("\u7269\u7406\u7684\u306B\u672A\u4F9B\u7D66\u306E\u6A5F\u68B0") || p.includes("\u914D\u7F6E\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F") || p.includes("\u5B9F\u30D5\u30ED\u30FC\u304C\u3042\u308A\u307E\u305B\u3093") || p.includes("\u6750\u6599\u304C\u4E0D\u8DB3\u3057\u3066\u3044\u307E\u3059")
    );
    if (incomplete) {
      autoInfoLine = `\u26D4 \u672A\u5B8C\u6210\uFF08\u554F\u984C ${problems.length}\u4EF6\uFF09`;
      if (mode === "auto") {
        const canvas = el("mapCanvas");
        const ctx = canvas.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      const shown = problems.slice(0, 20);
      summary.innerHTML = `<p class="warn">\u26D4 \u672A\u5B8C\u6210\u306E\u305F\u3081\u8A2D\u8A08\u7D50\u679C\u3068\u3057\u3066\u8868\u793A\u3067\u304D\u307E\u305B\u3093\uFF08\u554F\u984C ${problems.length}\u4EF6\uFF09\u3002</p>` + (layout.fallbackNote ? `<p class="warn">\u26A0\uFE0F ${layout.fallbackNote}</p>` : "") + `<h2>\u8A3A\u65AD</h2><ul class="violations">${shown.map((p) => `<li>${p}</li>`).join("")}${problems.length > shown.length ? `<li>\u2026\u4ED6 ${problems.length - shown.length}\u4EF6</li>` : ""}</ul>`;
      if (mode === "auto") updateInfoChip();
      return;
    }
    {
      const area = summarizePlacements(layout.facilities);
      autoInfoLine = infoLineText(layout.width, layout.height, area.hullArea, layout.facilities.length, problems.length);
    }
    if (mode === "auto") refreshAutoView();
    summary.innerHTML = buildSummary(layout.plan, layout);
    for (const chip of summary.querySelectorAll(".rate-chip")) {
      chip.addEventListener("click", () => {
        rateInput.value = chip.dataset.rate ?? rateInput.value;
        void design();
      });
    }
  } catch (e) {
    if (seq !== designSeq) return;
    console.error(e);
    autoInfoLine = "\u26D4 \u8A2D\u8A08\u8A08\u7B97\u3067\u30A8\u30E9\u30FC\u304C\u767A\u751F\u3057\u307E\u3057\u305F";
    if (mode === "auto") updateInfoChip();
    summary.innerHTML = `<p class="warn"></p>`;
    summary.querySelector("p").textContent = `\u26D4 \u8A2D\u8A08\u8A08\u7B97\u3067\u30A8\u30E9\u30FC\u304C\u767A\u751F\u3057\u307E\u3057\u305F: ${e instanceof Error ? e.message : String(e)}`;
  } finally {
    if (seq === designSeq) hideProgress();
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
  issues: [],
  eraseMode: false,
  rangeMode: false,
  selectedSet: [],
  zoom: 1,
  history: [],
  issueCursor: -1,
  paletteOpen: false,
  activeGroup: 0,
  hubPattern: "valley-core-fixed"
};
var mode = "auto";
function currentPlacements() {
  return mode === "manual" ? manual.placements : lastLayout?.facilities ?? [];
}
var highlightItem = null;
var routeCache = null;
function placementsForTrace() {
  if (mode === "manual" || !lastLayout) return currentPlacements();
  return lastLayout.facilities.map((pf) => {
    const machine = lastLayout.machines.find((m) => m.x === pf.x && m.y === pf.y && m.recipe.machineId === pf.facility.id);
    return machine ? { ...pf, recipeKey: recipeKeyOf(machine.recipe) } : pf;
  });
}
function routeSignature(placements) {
  let h = mode === "manual" ? 7 : 13;
  for (const pf of placements) {
    h = h * 31 + pf.x * 3 + pf.y * 5 + pf.rotation + (pf.conveyorPatternIndex ?? 0) * 7 | 0;
    for (let i = 0; i < pf.facility.id.length; i++) h = h * 31 + pf.facility.id.charCodeAt(i) | 0;
    if (pf.recipeKey) for (let i = 0; i < pf.recipeKey.length; i++) h = h * 31 + pf.recipeKey.charCodeAt(i) | 0;
  }
  return `${mode}:${placements.length}:${h}`;
}
function getRouteAnalysis() {
  const placements = placementsForTrace();
  const signature = routeSignature(placements);
  if (routeCache?.signature === signature) return routeCache.analysis;
  const target = mode === "manual" ? manual.target.itemId : lastLayout?.plan.targetItem ?? null;
  const hub = mode === "manual" ? manual.hubPattern : lastLayout?.hubPattern;
  const analysis = traceItemRoutes(placements, target, hub);
  routeCache = { signature, analysis };
  return analysis;
}
function getHighlightRoute() {
  if (!highlightItem) return null;
  return getRouteAnalysis().routes.get(highlightItem) ?? null;
}
function toggleHighlightItem(item) {
  highlightItem = highlightItem === item ? null : item;
  if (mode === "manual") refreshManual();
  else refreshAutoView();
}
function cycleHighlightForFacility(idx) {
  const items = getRouteAnalysis().facilityItems.get(idx) ?? [];
  if (items.length === 0) {
    highlightItem = null;
    return;
  }
  const current = highlightItem ? items.indexOf(highlightItem) : -1;
  highlightItem = current + 1 < items.length ? items[current + 1] : current >= 0 ? null : items[0];
}
function infoLineText(width, height, hullArea2, facilities, problems) {
  return `\u5916\u63A5${width}\xD7${height}\uFF1D${width * height}\u30FB\u5916\u5468\u5185${hullArea2}\u30FB\u65BD\u8A2D${facilities}\u4EF6\u30FB\u554F\u984C${problems}\u4EF6`;
}
function updateBoardPad() {
  const stage = el("editorStage");
  const panel = el("manualPanel");
  const panelH = panel.hidden ? 0 : panel.offsetHeight;
  stage.style.setProperty("--board-pad-bottom", `${panelH + 36}px`);
}
function refreshAutoView() {
  if (!lastLayout) return;
  viewBoardW = lastLayout.width;
  viewBoardH = lastLayout.height;
  renderLayout("mapCanvas", lastLayout);
  applyZoom();
  drawSelectionExtras();
  updateToolbar();
  updateInfoChip();
}
function updateInfoChip() {
  updateArmedInfo();
  updateSelectedInfo();
  updateHighlightInfo();
  updateCheckPanel();
  updateBoardPad();
}
function updateHighlightInfo() {
  const info = el("highlightInfo");
  if (!highlightItem) {
    info.textContent = "";
    for (const chip of document.querySelectorAll(".item-chip.active")) chip.classList.remove("active");
    return;
  }
  const route = getHighlightRoute();
  for (const chip of document.querySelectorAll(".item-chip")) {
    chip.classList.toggle("active", chip.dataset.item === highlightItem);
  }
  info.textContent = route ? `\u7D4C\u8DEF: ${itemName(highlightItem)}\uFF08\u65BD\u8A2D${route.facilities.length}\u4EF6\uFF09\u30BF\u30C3\u30D7\u3067\u89E3\u9664` : `\u7D4C\u8DEF: ${itemName(highlightItem)}\uFF08\u8A72\u5F53\u306A\u3057\uFF09\u30BF\u30C3\u30D7\u3067\u89E3\u9664`;
}
function manualMessage(text) {
  el("manualMessage").textContent = text;
}
function patternText(facility, patternIndex) {
  if (!("patterns" in facility)) return "";
  return `\u3001\u30D1\u30BF\u30FC\u30F3 ${patternIndex + 1}/${facility.patterns.length}`;
}
function updateArmedInfo() {
  const info = el("armedInfo");
  if (mode !== "manual") {
    info.textContent = "";
  } else if (manual.armed) {
    info.textContent = `\u914D\u7F6E: ${manual.armed.name} ${manual.armedRotation}\xB0${patternText(manual.armed, manual.armedPattern)}`;
  } else {
    info.textContent = manual.eraseMode ? "\u53CE\u7D0D\u30E2\u30FC\u30C9" : manual.rangeMode ? "\u7BC4\u56F2\u9078\u629E\u30E2\u30FC\u30C9" : manual.selectedSet.length > 1 ? `${manual.selectedSet.length}\u4EF6\u9078\u629E\u4E2D` : "";
  }
  for (const btn of document.querySelectorAll(".palette-buttons button")) {
    btn.classList.toggle("armed", btn.dataset.facilityId === manual.armed?.id);
  }
}
function updateSelectedInfo() {
  const info = el("selectedInfo");
  const pf = currentPlacements()[manual.selected];
  if (pf) {
    info.textContent = `\u9078\u629E: ${pf.facility.name} (${pf.x},${pf.y}) ${pf.rotation}\xB0${isConveyorFacility(pf.facility) ? patternText(pf.facility, pf.conveyorPatternIndex ?? 0) : ""}`;
  } else {
    info.textContent = "";
  }
}
function updateCheckPanel() {
  const summary = el("checkSummary");
  const list = el("issueList");
  list.innerHTML = "";
  if (mode !== "manual") {
    summary.textContent = autoInfoLine;
    return;
  }
  const area = summarizePlacements(manual.placements);
  const line = infoLineText(area.width || manual.gridW, area.height || manual.gridH, area.hullArea, area.totalFacilities, manual.issues.length);
  if (manual.issues.length === 0) {
    summary.textContent = line;
    return;
  }
  const errors = manual.issues.filter((i) => i.severity === "error").length;
  const warnings = manual.issues.length - errors;
  summary.innerHTML = `<span class="err">\u26D4${errors}</span> <span class="warn-n">\u26A0\uFE0F${warnings}</span> `;
  summary.appendChild(document.createTextNode(`${line} ${manual.issues[0].message}`));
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
  let itemChips = "";
  if (s.totalFacilities > 0 && el("manualMore").open) {
    const routes = [...getRouteAnalysis().routes.values()].sort((a, b) => b.facilities.length - a.facilities.length);
    if (routes.length > 0) {
      itemChips = `<p>\u7D20\u6750\u7D4C\u8DEF: ${routes.map((r) => `<button type="button" class="item-chip${r.itemId === highlightItem ? " active" : ""}" data-item="${r.itemId}">${itemName(r.itemId)}</button>`).join(" ")}</p>`;
    }
  }
  el("layoutSummary").innerHTML = s.totalFacilities === 0 ? "<p>\u914D\u7F6E\u306F\u7A7A\u3067\u3059\u3002</p>" : `<table class="stats">
		<tr><th>\u5916\u63A5\u9762\u7A4D</th><td>${s.width}\xD7${s.height}\uFF1D${s.area}\u30DE\u30B9</td><th>\u5916\u5468\u5185\u9762\u7A4D</th><td>${s.hullArea}\u30DE\u30B9\uFF08\u3046\u3061\u7A7A\u304D${s.emptyInHull}\u30DE\u30B9\uFF09</td></tr>
		<tr><th>\u65BD\u8A2D\u7DCF\u6570</th><td>${s.totalFacilities}\u4EF6</td><th>\u30D9\u30EB\u30C8\u30B3\u30F3\u30D9\u30A2\u4EE5\u5916\u306E\u65BD\u8A2D\u6570</th><td>${s.nonBeltFacilities}\u4EF6</td></tr>
	</table><p>${counts}</p>${itemChips}`;
}
var MANUAL_AUTOSAVE_KEY = "endfield-manual-layout-v1";
var autosaveReady = false;
var preserveUnreadSave = false;
var pendingRestoreNotice = 0;
var lastSavedJson = null;
function saveManualAutosave() {
  if (!autosaveReady) return;
  try {
    if (manual.placements.length === 0) {
      if (preserveUnreadSave) return;
      localStorage.removeItem(MANUAL_AUTOSAVE_KEY);
      lastSavedJson = null;
      return;
    }
    const json = JSON.stringify({
      version: 1,
      target: manual.target,
      hubPattern: manual.hubPattern,
      gridW: manual.gridW,
      gridH: manual.gridH,
      placements: manual.placements.map((pf) => {
        const entry = {
          facilityId: pf.facility.id,
          x: pf.x,
          y: pf.y,
          rotation: pf.rotation
        };
        if (isConveyorFacility(pf.facility)) entry.conveyorPatternIndex = pf.conveyorPatternIndex ?? 0;
        if (pf.recipeKey) entry.recipeKey = pf.recipeKey;
        return entry;
      })
    });
    if (json === lastSavedJson) return;
    localStorage.setItem(MANUAL_AUTOSAVE_KEY, json);
    lastSavedJson = json;
    preserveUnreadSave = false;
  } catch {
  }
}
function restoreManualAutosave() {
  try {
    const raw = localStorage.getItem(MANUAL_AUTOSAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const { placements, target, hubPattern: savedHub } = importLayout(parsed);
      lastSavedJson = raw;
      if (placements.length > 0) {
        manual.placements = placements;
        manual.target = target;
        manual.hubPattern = savedHub;
        const s = summarizePlacements(placements);
        const rec = parsed;
        const savedW = typeof rec.gridW === "number" && Number.isInteger(rec.gridW) ? rec.gridW : manual.gridW;
        const savedH = typeof rec.gridH === "number" && Number.isInteger(rec.gridH) ? rec.gridH : manual.gridH;
        manual.gridW = Math.min(200, Math.max(1, savedW, s.width));
        manual.gridH = Math.min(200, Math.max(1, savedH, s.height));
        el("gridWInput").value = String(manual.gridW);
        el("gridHInput").value = String(manual.gridH);
        pendingRestoreNotice = placements.length;
      }
    }
  } catch {
    preserveUnreadSave = true;
  } finally {
    autosaveReady = true;
  }
}
function refreshManual() {
  saveManualAutosave();
  manual.issues = checkIntegrity(manual.placements, manual.target.itemId, manual.hubPattern);
  const issueFacilities = /* @__PURE__ */ new Set();
  for (const issue of manual.issues) {
    for (const idx of issue.facilities) issueFacilities.add(idx);
  }
  viewBoardW = manual.gridW;
  viewBoardH = manual.gridH;
  renderManual("mapCanvas", manual.placements, manual.gridW, manual.gridH, issueFacilities, manual.selected);
  applyZoom();
  drawGhost();
  drawSelectionExtras();
  updateToolbar();
  updateInfoChip();
  updateLayoutSummary();
}
function pushHistory() {
  manual.history.push(manual.placements.map((pf) => ({ ...pf })));
  if (manual.history.length > 50) manual.history.shift();
}
function applyZoom() {
  const canvas = el("mapCanvas");
  canvas.style.width = `${viewBoardW * CELL_SIZE * manual.zoom}px`;
  canvas.style.height = `${viewBoardH * CELL_SIZE * manual.zoom}px`;
}
var ghost = null;
function drawGhost() {
  if (!ghost || !manual.armed) return;
  const canvas = el("mapCanvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const dims = getRotatedDimensions(manual.armed.w, manual.armed.h, manual.armedRotation);
  ctx.fillStyle = ghost.ok ? "rgba(37,99,235,.35)" : "rgba(220,38,38,.35)";
  ctx.fillRect(ghost.x * CELL_SIZE, ghost.y * CELL_SIZE, dims.w * CELL_SIZE, dims.h * CELL_SIZE);
  ctx.strokeStyle = ghost.ok ? "#2563eb" : "#dc2626";
  ctx.lineWidth = 2;
  ctx.strokeRect(ghost.x * CELL_SIZE + 1, ghost.y * CELL_SIZE + 1, dims.w * CELL_SIZE - 2, dims.h * CELL_SIZE - 2);
}
var rangeRect = null;
function drawSelectionExtras() {
  const canvas = el("mapCanvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const placements = currentPlacements();
  const route = getHighlightRoute();
  if (route && route.facilities.length > 0) {
    ctx.fillStyle = "rgba(255,255,255,.45)";
    ctx.fillRect(0, 0, viewBoardW * CELL_SIZE, viewBoardH * CELL_SIZE);
    for (const idx of route.facilities) {
      const pf = placements[idx];
      if (!pf) continue;
      const r = facilityRect(pf);
      ctx.fillStyle = r.w * r.h > 9 ? "rgba(249,115,22,.14)" : "rgba(249,115,22,.45)";
      ctx.fillRect(r.x * CELL_SIZE, r.y * CELL_SIZE, r.w * CELL_SIZE, r.h * CELL_SIZE);
      ctx.strokeStyle = "rgba(234,88,12,.95)";
      ctx.lineWidth = 2;
      ctx.strokeRect(r.x * CELL_SIZE + 1, r.y * CELL_SIZE + 1, r.w * CELL_SIZE - 2, r.h * CELL_SIZE - 2);
    }
    ctx.strokeStyle = "rgba(234,88,12,.9)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (const link of route.links) {
      ctx.beginPath();
      ctx.moveTo((link.fromX + 0.5) * CELL_SIZE, (link.fromY + 0.5) * CELL_SIZE);
      ctx.lineTo((link.toX + 0.5) * CELL_SIZE, (link.toY + 0.5) * CELL_SIZE);
      ctx.stroke();
    }
  }
  for (const idx of manual.selectedSet) {
    const pf = placements[idx];
    if (!pf) continue;
    const r = facilityRect(pf);
    ctx.strokeStyle = "rgba(37,99,235,.95)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(r.x * CELL_SIZE + 1, r.y * CELL_SIZE + 1, r.w * CELL_SIZE - 2, r.h * CELL_SIZE - 2);
  }
  if (mode !== "manual" && manual.selected >= 0 && placements[manual.selected]) {
    const r = facilityRect(placements[manual.selected]);
    ctx.strokeStyle = "rgba(37,99,235,.95)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(r.x * CELL_SIZE + 1, r.y * CELL_SIZE + 1, r.w * CELL_SIZE - 2, r.h * CELL_SIZE - 2);
  }
  if (rangeRect) {
    const x = Math.min(rangeRect.x0, rangeRect.x1) * CELL_SIZE;
    const y = Math.min(rangeRect.y0, rangeRect.y1) * CELL_SIZE;
    const w = (Math.abs(rangeRect.x1 - rangeRect.x0) + 1) * CELL_SIZE;
    const h = (Math.abs(rangeRect.y1 - rangeRect.y0) + 1) * CELL_SIZE;
    ctx.fillStyle = "rgba(37,99,235,.18)";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }
}
function canPlaceGroup(indices, dx, dy) {
  const inGroup = new Set(indices);
  for (const idx of indices) {
    const pf = manual.placements[idx];
    if (!pf) return false;
    const r = facilityRect(pf);
    if (r.x + dx < 0 || r.y + dy < 0) return false;
    for (let i = 0; i < manual.placements.length; i++) {
      if (inGroup.has(i)) continue;
      const o = facilityRect(manual.placements[i]);
      if (r.x + dx < o.x + o.w && o.x < r.x + dx + r.w && r.y + dy < o.y + o.h && o.y < r.y + dy + r.h) return false;
    }
  }
  return true;
}
function updateToolbar() {
  const hasPattern = (f) => !!f && "patterns" in f && f.patterns.length > 1;
  const sel = manual.placements[manual.selected];
  const isManual = mode === "manual";
  el("paletteButton").hidden = !isManual;
  el("undoButton").hidden = !isManual;
  el("rangeButton").hidden = !isManual;
  el("eraseButton").hidden = !isManual;
  if (!isManual) el("palette").hidden = true;
  el("paletteButton").textContent = manual.paletteOpen ? "\u9589" : "\u65BD\u8A2D";
  el("palette").hidden = !isManual || !manual.paletteOpen;
  el("undoButton").disabled = manual.history.length === 0;
  el("rotateButton").hidden = !isManual || !(manual.armed || sel);
  el("patternButton").hidden = !isManual || !(hasPattern(manual.armed) || !manual.armed && hasPattern(sel?.facility));
  el("eraseButton").classList.toggle("toggled", manual.eraseMode);
  el("rangeButton").classList.toggle("toggled", manual.rangeMode);
  el("duplicateButton").hidden = !isManual || manual.selectedSet.length === 0;
  el("eraseButton").textContent = manual.selectedSet.length > 1 && !manual.eraseMode ? "\u53CE\u7D0D" : "\u53CE\u7D0D";
  el("zoomButton").textContent = "\u62E1\u5927";
  el("disarmButton").hidden = !isManual || !(manual.armed || sel || manual.eraseMode || manual.rangeMode || manual.selectedSet.length > 0 || highlightItem);
  updateBoardPad();
}
function centeredOrigin(facility, rotation, cellX, cellY) {
  const dims = getRotatedDimensions(facility.w, facility.h, rotation);
  return { x: cellX - Math.floor(dims.w / 2), y: cellY - Math.floor(dims.h / 2) };
}
function hitAt(cellX, cellY) {
  const placements = currentPlacements();
  for (let i = placements.length - 1; i >= 0; i--) {
    const r = facilityRect(placements[i]);
    if (cellX >= r.x && cellX < r.x + r.w && cellY >= r.y && cellY < r.y + r.h) return i;
  }
  return -1;
}
function scrollCanvasToFacility(idx) {
  const pf = manual.placements[idx];
  if (!pf) return;
  const box = el("canvasContainer");
  const canvas = el("mapCanvas");
  const r = facilityRect(pf);
  const originX = canvas.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft;
  const originY = canvas.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
  box.scrollTo({
    left: Math.max(0, originX + (r.x + r.w / 2) * CELL_SIZE * manual.zoom - box.clientWidth / 2),
    top: Math.max(0, originY + (r.y + r.h / 2) * CELL_SIZE * manual.zoom - box.clientHeight / 3),
    behavior: "smooth"
  });
}
function scrollCanvasToHighlight() {
  const route = getHighlightRoute();
  if (!route || route.facilities.length === 0) return;
  const placements = currentPlacements();
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const idx of route.facilities) {
    const pf = placements[idx];
    if (!pf) continue;
    const r = facilityRect(pf);
    minX = Math.min(minX, r.x);
    minY = Math.min(minY, r.y);
    maxX = Math.max(maxX, r.x + r.w);
    maxY = Math.max(maxY, r.y + r.h);
  }
  if (!Number.isFinite(minX)) return;
  const box = el("canvasContainer");
  const canvas = el("mapCanvas");
  const originX = canvas.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft;
  const originY = canvas.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
  box.scrollTo({
    left: Math.max(0, originX + (minX + maxX) / 2 * CELL_SIZE * manual.zoom - box.clientWidth / 2),
    top: Math.max(0, originY + (minY + maxY) / 2 * CELL_SIZE * manual.zoom - box.clientHeight / 2),
    behavior: "smooth"
  });
}
function buildPalette() {
  const palette = el("palette");
  const groups = [
    { name: "\u6A5F\u68B0", facilities: MACHINES },
    { name: "\u7269\u6D41", facilities: CONVEYORS },
    { name: "\u5009\u5EAB", facilities: WAREHOUSES },
    { name: "\u96FB\u529B", facilities: POWER_LINES }
  ];
  const tabs = document.createElement("div");
  tabs.className = "palette-tabs";
  palette.appendChild(tabs);
  const wraps = [];
  groups.forEach((group, gi) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.textContent = group.name;
    tab.addEventListener("click", () => {
      manual.activeGroup = gi;
      wraps.forEach((w, i) => w.hidden = i !== gi);
      for (const b of tabs.querySelectorAll("button")) b.classList.toggle("active", b === tab);
    });
    if (gi === manual.activeGroup) tab.classList.add("active");
    tabs.appendChild(tab);
    const wrap = document.createElement("div");
    wrap.className = "palette-group";
    wrap.hidden = gi !== manual.activeGroup;
    const buttons = document.createElement("div");
    buttons.className = "palette-buttons";
    for (const facility of group.facilities) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = `${facility.name}
${facility.w}\xD7${facility.h}`;
      btn.style.whiteSpace = "pre-line";
      btn.dataset.facilityId = facility.id;
      btn.addEventListener("click", () => {
        manual.armed = facility;
        manual.armedRotation = 0;
        manual.armedPattern = 0;
        manual.selected = -1;
        manual.eraseMode = false;
        manual.rangeMode = false;
        manual.selectedSet = [];
        manual.paletteOpen = false;
        manualMessage("");
        refreshManual();
      });
      buttons.appendChild(btn);
    }
    wrap.appendChild(buttons);
    palette.appendChild(wrap);
    wraps.push(wrap);
  });
}
function onCanvasTap(cellX, cellY) {
  if (mode !== "manual") {
    const hit2 = hitAt(cellX, cellY);
    manual.selected = hit2;
    manual.selectedSet = [];
    if (hit2 >= 0) cycleHighlightForFacility(hit2);
    else highlightItem = null;
    refreshAutoView();
    return;
  }
  manualMessage("");
  const hit = hitAt(cellX, cellY);
  if (manual.eraseMode) {
    if (hit >= 0) {
      pushHistory();
      manual.placements.splice(hit, 1);
      manual.selected = -1;
      refreshManual();
    }
    return;
  }
  if (manual.armed) {
    const f = manual.armed;
    const o = centeredOrigin(f, manual.armedRotation, cellX, cellY);
    if (!canPlace(manual.placements, f, o.x, o.y, manual.armedRotation)) {
      manualMessage("\u305D\u3053\u306B\u306F\u7F6E\u3051\u307E\u305B\u3093\uFF08\u91CD\u306A\u308A\u3001\u307E\u305F\u306F\u5354\u7D04\u6838\u5FC3\u304C\u65E2\u306B\u3042\u308A\u307E\u3059\uFF09");
      return;
    }
    pushHistory();
    const pf = { facility: f, x: o.x, y: o.y, rotation: manual.armedRotation };
    if (isConveyorFacility(f)) pf.conveyorPatternIndex = manual.armedPattern;
    manual.placements.push(pf);
    manual.selected = manual.placements.length - 1;
    refreshManual();
    return;
  }
  if (hit >= 0) {
    manual.selected = hit;
    manual.selectedSet = [];
    cycleHighlightForFacility(hit);
    refreshManual();
    return;
  }
  if (manual.selected >= 0) {
    const pf = manual.placements[manual.selected];
    const o = centeredOrigin(pf.facility, pf.rotation, cellX, cellY);
    if (canPlace(manual.placements, pf.facility, o.x, o.y, pf.rotation, manual.selected)) {
      pushHistory();
      pf.x = o.x;
      pf.y = o.y;
      refreshManual();
    } else {
      manualMessage("\u305D\u3053\u3078\u306F\u79FB\u52D5\u3067\u304D\u307E\u305B\u3093\uFF08\u91CD\u306A\u308A\u307E\u3059\uFF09");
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
      pushHistory();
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
  pushHistory();
  pf.conveyorPatternIndex = ((pf.conveyorPatternIndex ?? 0) + 1) % pf.facility.patterns.length;
  manualMessage("");
  refreshManual();
}
function setMode(next) {
  mode = next;
  el("tabAuto").classList.toggle("active", next === "auto");
  el("tabManual").classList.toggle("active", next === "manual");
  el("autoPanel").hidden = next !== "auto";
  el("manualPanel").hidden = false;
  el("manualStatus").hidden = false;
  el("manualMore").hidden = false;
  el("summary").hidden = next !== "auto";
  el("layoutSummary").hidden = next !== "manual";
  el("issueList").hidden = next !== "manual";
  el("manualOnly").hidden = next !== "manual";
  document.body.classList.toggle("manual-mode", next === "manual");
  manual.selected = -1;
  manual.selectedSet = [];
  if (next === "auto") {
    refreshAutoView();
    updateToolbar();
    updateInfoChip();
  } else {
    refreshManual();
    if (pendingRestoreNotice > 0) {
      manualMessage(`\u524D\u56DE\u306E\u624B\u52D5\u8A2D\u8A08\u3092\u5FA9\u5143\u3057\u307E\u3057\u305F\uFF08\u65BD\u8A2D${pendingRestoreNotice}\u4EF6\uFF09`);
      pendingRestoreNotice = 0;
    }
  }
}
async function handoverToManual() {
  if (designPromise) await designPromise;
  if (!lastLayout) await design();
  if (!lastLayout) return;
  manual.hubPattern = lastLayout.hubPattern ?? manual.hubPattern;
  manual.placements = lastLayout.facilities.map((pf) => {
    const copy = { ...pf };
    const machine = lastLayout.machines.find((m) => m.x === pf.x && m.y === pf.y && m.recipe.machineId === pf.facility.id);
    if (machine) copy.recipeKey = recipeKeyOf(machine.recipe);
    return copy;
  });
  manual.gridW = Math.max(10, lastLayout.width);
  manual.gridH = Math.max(10, lastLayout.height);
  el("gridWInput").value = String(manual.gridW);
  el("gridHInput").value = String(manual.gridH);
  const select = el("targetItem");
  const rateInput = el("rateInput");
  manual.target = { itemId: select.value || null, ratePerMin: Number(rateInput.value) || null };
  manual.selected = -1;
  manual.armed = null;
  manual.eraseMode = false;
  manual.history = [];
  manual.paletteOpen = false;
  pendingRestoreNotice = 0;
  manualMessage("");
  setMode("manual");
}
function doExport() {
  const data = exportLayout(manual.placements, manual.target, manual.issues.length, manual.hubPattern);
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
    const { placements, target, hubPattern: importedHub } = importLayout(parsed);
    manual.hubPattern = importedHub;
    preserveUnreadSave = false;
    pendingRestoreNotice = 0;
    pushHistory();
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
  restoreManualAutosave();
  const select = el("targetItem");
  for (const item of ITEMS) {
    if (getRecipesFor(item.id).length === 0) continue;
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name;
    select.appendChild(option);
  }
  select.value = "SC Valley Battery";
  const hubSelect = document.getElementById("hubPattern");
  if (hubSelect) {
    for (const pat of HUB_PATTERNS) {
      const option = document.createElement("option");
      option.value = pat.id;
      option.textContent = pat.name;
      hubSelect.appendChild(option);
    }
    hubSelect.value = manual.hubPattern;
    hubSelect.addEventListener("change", () => {
      manual.hubPattern = hubSelect.value;
      if (mode === "manual") refreshManual();
    });
  }
  el("designButton").addEventListener("click", () => void design());
  el("toManualButton").addEventListener("click", () => void handoverToManual());
  el("tabAuto").addEventListener("click", () => setMode("auto"));
  el("tabManual").addEventListener("click", () => setMode("manual"));
  buildPalette();
  el("paletteButton").addEventListener("click", () => {
    manual.paletteOpen = !manual.paletteOpen;
    refreshManual();
  });
  el("undoButton").addEventListener("click", () => {
    const prev = manual.history.pop();
    if (!prev) return;
    manual.placements = prev;
    manual.selected = -1;
    manualMessage("");
    refreshManual();
  });
  el("rotateButton").addEventListener("click", () => {
    if (manual.armed) {
      manual.armedRotation = (manual.armedRotation + 90) % 360;
      refreshManual();
    } else rotateSelected();
  });
  el("patternButton").addEventListener("click", () => {
    if (manual.armed && "patterns" in manual.armed) {
      manual.armedPattern = (manual.armedPattern + 1) % manual.armed.patterns.length;
      refreshManual();
    } else cyclePatternSelected();
  });
  el("eraseButton").addEventListener("click", () => {
    if (!manual.eraseMode && manual.selectedSet.length > 1) {
      pushHistory();
      const drop = new Set(manual.selectedSet);
      manual.placements = manual.placements.filter((_, i) => !drop.has(i));
      manual.selectedSet = [];
      manual.selected = -1;
      refreshManual();
      return;
    }
    manual.eraseMode = !manual.eraseMode;
    if (manual.eraseMode) {
      manual.armed = null;
      manual.rangeMode = false;
    }
    manual.paletteOpen = false;
    refreshManual();
  });
  el("rangeButton").addEventListener("click", () => {
    manual.rangeMode = !manual.rangeMode;
    if (manual.rangeMode) {
      manual.armed = null;
      manual.eraseMode = false;
    }
    manual.paletteOpen = false;
    refreshManual();
  });
  el("duplicateButton").addEventListener("click", () => {
    if (manual.selectedSet.length === 0) return;
    for (let dist = 2; dist <= 24; dist += 2) {
      for (const [dx, dy] of [[dist, 0], [0, dist], [-dist, 0], [0, -dist], [dist, dist]]) {
        if (!canPlaceGroup(manual.selectedSet, dx, dy)) continue;
        if (manual.selectedSet.some((i) => manual.placements[i].facility.id === "Agreement Core")) {
          manualMessage("\u5354\u7D04\u6838\u5FC3\u306F\u8907\u88FD\u3067\u304D\u307E\u305B\u3093");
          return;
        }
        pushHistory();
        const copies = manual.selectedSet.map((i) => ({ ...manual.placements[i], x: manual.placements[i].x + dx, y: manual.placements[i].y + dy }));
        const base = manual.placements.length;
        manual.placements.push(...copies);
        manual.selectedSet = copies.map((_, k) => base + k);
        manual.selected = manual.selectedSet[0];
        refreshManual();
        return;
      }
    }
    manualMessage("\u8907\u88FD\u5148\u306E\u7A7A\u304D\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093");
  });
  el("zoomButton").addEventListener("click", () => {
    manual.zoom = manual.zoom === 1 ? 1.5 : manual.zoom === 1.5 ? 2 : manual.zoom === 2 ? 0.75 : 1;
    if (mode === "manual") refreshManual();
    else refreshAutoView();
  });
  el("disarmButton").addEventListener("click", () => {
    highlightItem = null;
    manual.armed = null;
    manual.eraseMode = false;
    manual.rangeMode = false;
    manual.selectedSet = [];
    manual.selected = -1;
    ghost = null;
    refreshManual();
  });
  el("checkSummary").addEventListener("click", () => {
    if (mode !== "manual") return;
    const withFac = manual.issues.filter((i) => i.facilities.length > 0);
    if (withFac.length === 0) return;
    manual.issueCursor = (manual.issueCursor + 1) % withFac.length;
    const issue = withFac[manual.issueCursor];
    manual.selected = issue.facilities[0];
    manual.armed = null;
    manual.eraseMode = false;
    refreshManual();
    scrollCanvasToFacility(manual.selected);
    manualMessage(issue.message);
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
    preserveUnreadSave = false;
    pendingRestoreNotice = 0;
    highlightItem = null;
    pushHistory();
    manual.placements = [];
    manual.selected = -1;
    manual.armed = null;
    manual.eraseMode = false;
    manualMessage("");
    refreshManual();
  });
  el("exportButton").addEventListener("click", doExport);
  el("copyButton").addEventListener("click", () => void doCopy());
  el("downloadButton").addEventListener("click", doDownload);
  el("importButton").addEventListener("click", doImport);
  document.addEventListener("keydown", (e) => {
    if (mode !== "manual") return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") el("undoButton").click();
    else if (e.key === "r" || e.key === "R") el("rotateButton").click();
    else if (e.key === "Escape") el("disarmButton").click();
    else if ((e.key === "Delete" || e.key === "Backspace") && manual.selected >= 0 && !manual.armed) {
      pushHistory();
      manual.placements.splice(manual.selected, 1);
      manual.selected = -1;
      refreshManual();
    }
  });
  const canvas = el("mapCanvas");
  const box = el("canvasContainer");
  el("editorStage").addEventListener("touchmove", (e) => {
    if (e.target.closest(".palette-buttons")) return;
    e.preventDefault();
  }, { passive: false });
  const cellFromEvent = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.floor((e.clientX - rect.left) / (CELL_SIZE * manual.zoom)),
      y: Math.floor((e.clientY - rect.top) / (CELL_SIZE * manual.zoom))
    };
  };
  let drag = null;
  const activePointers = /* @__PURE__ */ new Map();
  const eraseAt = (d, cellX, cellY) => {
    const hit = hitAt(cellX, cellY);
    if (hit < 0) return;
    if (!d.historyPushed) {
      pushHistory();
      d.historyPushed = true;
    }
    manual.placements.splice(hit, 1);
    manual.selected = -1;
    manual.selectedSet = [];
    refreshManual();
  };
  canvas.addEventListener("pointerdown", (e) => {
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
    }
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 2) {
      if (drag?.kind === "maybe") window.clearTimeout(drag.longTimer);
      ghost = null;
      rangeRect = null;
      const pts = [...activePointers.values()];
      drag = {
        kind: "pinch",
        startDist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
        startZoom: manual.zoom,
        startMidX: (pts[0].x + pts[1].x) / 2,
        startMidY: (pts[0].y + pts[1].y) / 2,
        scrollL: box.scrollLeft,
        scrollT: box.scrollTop
      };
      if (mode === "manual") refreshManual();
      else refreshAutoView();
      return;
    }
    if (activePointers.size > 2) return;
    const cell = cellFromEvent(e);
    manualMessage("");
    if (mode === "manual" && manual.eraseMode) {
      drag = { kind: "erase", historyPushed: false };
      eraseAt(drag, cell.x, cell.y);
      return;
    }
    if (mode === "manual" && manual.rangeMode) {
      drag = { kind: "range", startX: cell.x, startY: cell.y };
      rangeRect = { x0: cell.x, y0: cell.y, x1: cell.x, y1: cell.y };
      refreshManual();
      return;
    }
    if (mode === "manual" && manual.armed && isConveyorFacility(manual.armed) && manual.armed.w === 1 && manual.armed.h === 1) {
      const state = { historyPushed: false };
      const stroke = new BeltStroke(
        manual.placements,
        manual.armed,
        manual.armedRotation,
        manual.armedPattern,
        () => {
          if (!state.historyPushed) {
            pushHistory();
            state.historyPushed = true;
          }
        }
      );
      drag = { kind: "belt", stroke };
      manual.selectedSet = [];
      stroke.start(cell.x, cell.y);
      manual.selected = stroke.lastCreated ? manual.placements.indexOf(stroke.lastCreated) : -1;
      refreshManual();
      return;
    }
    const hit = mode === "manual" && manual.armed ? -1 : hitAt(cell.x, cell.y);
    if (mode === "manual" && manual.armed) {
      const o = centeredOrigin(manual.armed, manual.armedRotation, cell.x, cell.y);
      ghost = { ...o, ok: canPlace(manual.placements, manual.armed, o.x, o.y, manual.armedRotation) };
      refreshManual();
    }
    const longTimer = window.setTimeout(() => {
      if (mode !== "manual" || drag?.kind !== "maybe" || hit < 0) return;
      const indices = manual.selectedSet.includes(hit) && manual.selectedSet.length > 1 ? [...manual.selectedSet] : [hit];
      manual.selected = hit;
      if (indices.length === 1) manual.selectedSet = [];
      drag = { kind: "move", indices, startCellX: cell.x, startCellY: cell.y, lastDX: 0, lastDY: 0, historyPushed: false };
      if (navigator.vibrate) navigator.vibrate(15);
      manualMessage(indices.length > 1 ? `${indices.length}\u4EF6\u3092\u79FB\u52D5\u4E2D` : "\u79FB\u52D5\u4E2D\uFF08\u96E2\u3059\u3068\u78BA\u5B9A\uFF09");
      refreshManual();
    }, 350);
    drag = { kind: "maybe", startPX: e.clientX, startPY: e.clientY, cellX: cell.x, cellY: cell.y, hit, longTimer };
  });
  canvas.addEventListener("pointermove", (e) => {
    if (activePointers.has(e.pointerId)) activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!drag) return;
    const cell = cellFromEvent(e);
    if (drag.kind === "pinch" && activePointers.size >= 2) {
      const pts = [...activePointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      manual.zoom = Math.min(3, Math.max(0.5, drag.startZoom * dist / drag.startDist));
      applyZoom();
      box.scrollLeft = drag.scrollL - (midX - drag.startMidX);
      box.scrollTop = drag.scrollT - (midY - drag.startMidY);
      updateToolbar();
      return;
    }
    if (drag.kind === "belt") {
      drag.stroke.moveTo(cell.x, cell.y);
      manual.selected = drag.stroke.lastCreated ? manual.placements.indexOf(drag.stroke.lastCreated) : -1;
      refreshManual();
    } else if (drag.kind === "erase") eraseAt(drag, cell.x, cell.y);
    else if (drag.kind === "range") {
      rangeRect = { x0: drag.startX, y0: drag.startY, x1: cell.x, y1: cell.y };
      refreshManual();
    } else if (drag.kind === "move") {
      const dx = cell.x - drag.startCellX - drag.lastDX;
      const dy = cell.y - drag.startCellY - drag.lastDY;
      if ((dx !== 0 || dy !== 0) && canPlaceGroup(drag.indices, dx, dy)) {
        if (!drag.historyPushed) {
          pushHistory();
          drag.historyPushed = true;
        }
        for (const idx of drag.indices) {
          manual.placements[idx].x += dx;
          manual.placements[idx].y += dy;
        }
        drag.lastDX += dx;
        drag.lastDY += dy;
        refreshManual();
      }
    } else if (drag.kind === "maybe") {
      const dx = e.clientX - drag.startPX;
      const dy = e.clientY - drag.startPY;
      if (Math.abs(dx) + Math.abs(dy) > 8) {
        window.clearTimeout(drag.longTimer);
        ghost = null;
        drag = { kind: "pan", startPX: drag.startPX, startPY: drag.startPY, scrollL: box.scrollLeft, scrollT: box.scrollTop };
        if (mode === "manual") refreshManual();
        else refreshAutoView();
      } else if (mode === "manual" && manual.armed) {
        const o = centeredOrigin(manual.armed, manual.armedRotation, cell.x, cell.y);
        ghost = { ...o, ok: canPlace(manual.placements, manual.armed, o.x, o.y, manual.armedRotation) };
        refreshManual();
      }
    } else if (drag.kind === "pan") {
      box.scrollLeft = drag.scrollL - (e.clientX - drag.startPX);
      box.scrollTop = drag.scrollT - (e.clientY - drag.startPY);
    }
  });
  const endPointer = (e, cancelled) => {
    activePointers.delete(e.pointerId);
    if (!drag) {
      drag = null;
      return;
    }
    if (drag.kind === "pinch") {
      if (activePointers.size < 2) drag = null;
      return;
    }
    const cell = cellFromEvent(e);
    if (!cancelled && drag.kind === "maybe") {
      window.clearTimeout(drag.longTimer);
      ghost = null;
      onCanvasTap(cell.x, cell.y);
    } else if (!cancelled && drag.kind === "range" && rangeRect) {
      const x0 = Math.min(rangeRect.x0, rangeRect.x1);
      const x1 = Math.max(rangeRect.x0, rangeRect.x1);
      const y0 = Math.min(rangeRect.y0, rangeRect.y1);
      const y1 = Math.max(rangeRect.y0, rangeRect.y1);
      manual.selectedSet = manual.placements.map((pf, i) => ({ r: facilityRect(pf), i })).filter(({ r }) => r.x <= x1 && x0 < r.x + r.w && r.y <= y1 && y0 < r.y + r.h).map(({ i }) => i);
      manual.selected = manual.selectedSet[0] ?? -1;
      manual.rangeMode = false;
      rangeRect = null;
      manualMessage(manual.selectedSet.length > 0 ? "" : "\u7BC4\u56F2\u5185\u306B\u65BD\u8A2D\u304C\u3042\u308A\u307E\u305B\u3093");
      refreshManual();
    } else {
      if (drag.kind === "maybe") window.clearTimeout(drag.longTimer);
      ghost = null;
      rangeRect = null;
      if (mode === "manual") refreshManual();
      else refreshAutoView();
    }
    drag = null;
  };
  canvas.addEventListener("pointerup", (e) => endPointer(e, false));
  canvas.addEventListener("pointercancel", (e) => endPointer(e, true));
  canvas.addEventListener("wheel", (e) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    manual.zoom = Math.min(3, Math.max(0.5, manual.zoom * (e.deltaY < 0 ? 1.1 : 0.9)));
    if (mode === "manual") refreshManual();
    else refreshAutoView();
  }, { passive: false });
  for (const containerId of ["summary", "layoutSummary"]) {
    el(containerId).addEventListener("click", (e) => {
      const chip = e.target.closest(".item-chip");
      if (!chip?.dataset.item) return;
      toggleHighlightItem(chip.dataset.item);
      el("editorStage").scrollIntoView({ behavior: "smooth", block: "start" });
      scrollCanvasToHighlight();
    });
  }
  el("highlightInfo").addEventListener("click", () => {
    highlightItem = null;
    if (mode === "manual") refreshManual();
    else refreshAutoView();
  });
  el("manualMore").addEventListener("toggle", () => {
    if (mode === "manual" && el("manualMore").open) refreshManual();
  });
  updateToolbar();
  updateInfoChip();
  void design();
};
//# sourceMappingURL=index.js.map
