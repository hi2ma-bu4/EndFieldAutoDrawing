import { MachineId } from "./facilities_data";
import { ItemId } from "./item_data";

export interface Ingredient {
	count: number;
	itemId: ItemId;
}

export interface Recipe {
	machineId: MachineId; // 使用する機械のID
	ingredients: Ingredient[];
	producedItemId: ItemId; // 製造アイテムID
	producedCount: number; // 製造個数
	processingTime: number; // 製造時間(s)
}

export const RECIPES = [
	{
		machineId: "Refining Unit",
		ingredients: [{ count: 1, itemId: "Originium Ore" }],
		producedItemId: "Origocrust",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Refining Unit",
		ingredients: [{ count: 1, itemId: "Originium Powder" }],
		producedItemId: "Origocrust Powder",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Refining Unit",
		ingredients: [{ count: 1, itemId: "Origocrust Powder" }],
		producedItemId: "Origocrust",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Refining Unit",
		ingredients: [{ count: 1, itemId: "Amethyst Ore" }],
		producedItemId: "Amethyst Fiber",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Refining Unit",
		ingredients: [{ count: 1, itemId: "Amethyst Powder" }],
		producedItemId: "Amethyst Fiber",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Refining Unit",
		ingredients: [{ count: 1, itemId: "Ferrium Ore" }],
		producedItemId: "Ferrium",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Refining Unit",
		ingredients: [{ count: 1, itemId: "Ferrium Powder" }],
		producedItemId: "Ferrium",
		producedCount: 1,
		processingTime: 2,
	},

	{
		machineId: "Shredding Unit",
		ingredients: [{ count: 1, itemId: "Originium Ore" }],
		producedItemId: "Originium Powder",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Shredding Unit",
		ingredients: [{ count: 1, itemId: "Origocrust" }],
		producedItemId: "Origocrust Powder",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Shredding Unit",
		ingredients: [{ count: 1, itemId: "Amethyst Fiber" }],
		producedItemId: "Amethyst Powder",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Shredding Unit",
		ingredients: [{ count: 1, itemId: "Ferrium" }],
		producedItemId: "Ferrium Powder",
		producedCount: 1,
		processingTime: 2,
	},

	{
		machineId: "Moulding Unit",
		ingredients: [{ count: 2, itemId: "Amethyst Fiber" }],
		producedItemId: "Amethyst Bottle",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Moulding Unit",
		ingredients: [{ count: 2, itemId: "Ferrium" }],
		producedItemId: "Ferrium Bottle",
		producedCount: 1,
		processingTime: 2,
	},

	{
		machineId: "Fitting Unit",
		ingredients: [{ count: 1, itemId: "Amethyst Fiber" }],
		producedItemId: "Amethyst Part",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Fitting Unit",
		ingredients: [{ count: 1, itemId: "Ferrium" }],
		producedItemId: "Ferrium Part",
		producedCount: 1,
		processingTime: 2,
	},

	{
		machineId: "Gearing Unit",
		ingredients: [
			{ count: 5, itemId: "Origocrust" },
			{ count: 5, itemId: "Amethyst Fiber" },
		],
		producedItemId: "Amethyst Component",
		producedCount: 1,
		processingTime: 10,
	},
	{
		machineId: "Gearing Unit",
		ingredients: [
			{ count: 10, itemId: "Origocrust" },
			{ count: 10, itemId: "Ferrium" },
		],
		producedItemId: "Ferrium Component",
		producedCount: 1,
		processingTime: 10,
	},

	{
		machineId: "Packaging Unit",
		ingredients: [
			{ count: 5, itemId: "Amethyst Part" },
			{ count: 10, itemId: "Originium Powder" },
		],
		producedItemId: "LC Valley Battery",
		producedCount: 1,
		processingTime: 10,
	},
	{
		machineId: "Packaging Unit",
		ingredients: [
			{ count: 10, itemId: "Ferrium Part" },
			{ count: 15, itemId: "Originium Powder" },
		],
		producedItemId: "SC Valley Battery",
		producedCount: 1,
		processingTime: 10,
	},

	{
		machineId: "Seed-Picking Unit",
		ingredients: [{ count: 1, itemId: "Sandleaf" }],
		producedItemId: "Sandleaf Seed",
		producedCount: 2,
		processingTime: 2,
	},
	{
		machineId: "Planting Unit",
		ingredients: [{ count: 1, itemId: "Sandleaf Seed" }],
		producedItemId: "Sandleaf",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Shredding Unit",
		ingredients: [{ count: 1, itemId: "Sandleaf" }],
		producedItemId: "Sandleaf Powder",
		producedCount: 3,
		processingTime: 2,
	},

	{
		machineId: "Grinding Unit",
		ingredients: [
			{ count: 2, itemId: "Originium Powder" },
			{ count: 1, itemId: "Sandleaf Powder" },
		],
		producedItemId: "Dense Originium Powder",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Grinding Unit",
		ingredients: [
			{ count: 2, itemId: "Ferrium Powder" },
			{ count: 1, itemId: "Sandleaf Powder" },
		],
		producedItemId: "Dense Ferrium Powder",
		producedCount: 1,
		processingTime: 2,
	},

	{
		machineId: "Refining Unit",
		ingredients: [{ count: 1, itemId: "Dense Ferrium Powder" }],
		producedItemId: "Steel",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Fitting Unit",
		ingredients: [{ count: 1, itemId: "Steel" }],
		producedItemId: "Steel Part",
		producedCount: 1,
		processingTime: 2,
	},

	{
		machineId: "Packaging Unit",
		ingredients: [
			{ count: 10, itemId: "Steel Part" },
			{ count: 15, itemId: "Dense Originium Powder" },
		],
		producedItemId: "HC Valley Battery",
		producedCount: 1,
		processingTime: 10,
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
		processingTime: 2,
	},
	{
		machineId: "Planting Unit",
		ingredients: [{ count: 1, itemId: "Buckflower Seed" }],
		producedItemId: "Buckflower",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Shredding Unit",
		ingredients: [{ count: 1, itemId: "Buckflower" }],
		producedItemId: "Buckflower Powder",
		producedCount: 2,
		processingTime: 2,
	},
	{
		machineId: "Grinding Unit",
		ingredients: [
			{ count: 2, itemId: "Buckflower Powder" },
			{ count: 1, itemId: "Sandleaf Powder" },
		],
		producedItemId: "Ground Buckflower Powder",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Seed-Picking Unit",
		ingredients: [{ count: 1, itemId: "Citrome" }],
		producedItemId: "Citrome Seed",
		producedCount: 2,
		processingTime: 2,
	},
	{
		machineId: "Planting Unit",
		ingredients: [{ count: 1, itemId: "Citrome Seed" }],
		producedItemId: "Citrome",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Shredding Unit",
		ingredients: [{ count: 1, itemId: "Citrome" }],
		producedItemId: "Citrome Powder",
		producedCount: 2,
		processingTime: 2,
	},
	{
		machineId: "Grinding Unit",
		ingredients: [
			{ count: 2, itemId: "Citrome Powder" },
			{ count: 1, itemId: "Sandleaf Powder" },
		],
		producedItemId: "Ground Citrome Powder",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Moulding Unit",
		ingredients: [{ count: 2, itemId: "Steel" }],
		producedItemId: "Steel Bottle",
		producedCount: 1,
		processingTime: 2,
	},
	{
		machineId: "Filling Unit",
		ingredients: [
			{ count: 5, itemId: "Buckflower Powder" },
			{ count: 5, itemId: "Amethyst Bottle" },
		],
		producedItemId: "Buck Capsule C",
		producedCount: 1,
		processingTime: 10,
	},
	{
		machineId: "Filling Unit",
		ingredients: [
			{ count: 10, itemId: "Buckflower Powder" },
			{ count: 10, itemId: "Steel Bottle" },
		],
		producedItemId: "Buck Capsule B",
		producedCount: 1,
		processingTime: 10,
	},
	{
		machineId: "Filling Unit",
		ingredients: [
			{ count: 10, itemId: "Ground Buckflower Powder" },
			{ count: 10, itemId: "Steel Bottle" },
		],
		producedItemId: "Buck Capsule A",
		producedCount: 1,
		processingTime: 10,
	},
	{
		machineId: "Filling Unit",
		ingredients: [
			{ count: 5, itemId: "Citrome Powder" },
			{ count: 5, itemId: "Amethyst Bottle" },
		],
		producedItemId: "Canned Citrome C",
		producedCount: 1,
		processingTime: 10,
	},
	{
		machineId: "Filling Unit",
		ingredients: [
			{ count: 10, itemId: "Citrome Powder" },
			{ count: 10, itemId: "Steel Bottle" },
		],
		producedItemId: "Canned Citrome B",
		producedCount: 1,
		processingTime: 10,
	},
	{
		machineId: "Filling Unit",
		ingredients: [
			{ count: 10, itemId: "Ground Citrome Powder" },
			{ count: 10, itemId: "Steel Bottle" },
		],
		producedItemId: "Canned Citrome A",
		producedCount: 1,
		processingTime: 10,
	},
] as const satisfies readonly Recipe[];
