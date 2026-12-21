type ItemBase = {
	id: string;
	name: string;
};

export interface Item {
	id: ItemId; // アイテム名: 英語
	name: string; // アイテム名: 日本語
}

export const ITEMS = [
	{ id: "Originium Ore", name: "源石鉱物" },
	{ id: "Amethyst Ore", name: "紫晶鉱物" },
	{ id: "Ferrium Ore", name: "青鉄鉱物" },

	{ id: "Origocrust", name: "結晶外殻" },
	{ id: "Amethyst Fiber", name: "紫晶繊維" },
	{ id: "Ferrium", name: "青鉄塊" },

	{ id: "Originium Powder", name: "源石粉末" },
	{ id: "Origocrust Powder", name: "結晶外殻粉末" },
	{ id: "Amethyst Powder", name: "紫晶粉末" },
	{ id: "Ferrium Powder", name: "青鉄粉末" },

	{ id: "Amethyst Bottle", name: "紫晶製ボトル" },
	{ id: "Ferrium Bottle", name: "青鉄製ボトル" },

	{ id: "Amethyst Part", name: "紫晶部品" },
	{ id: "Ferrium Part", name: "鉄製部品" },

	{ id: "Amethyst Component", name: "紫晶装備部品" },
	{ id: "Ferrium Component", name: "青鉄装備部品" },

	{ id: "LC Valley Battery", name: "小容量谷地バッテリー" },
	{ id: "SC Valley Battery", name: "中容量谷地バッテリー" },

	{ id: "Sandleaf", name: "サンドリーフ" },
	{ id: "Sandleaf Seed", name: "サンドリーフの種" },
	{ id: "Sandleaf Powder", name: "サンドリーフ粉末" },

	{ id: "Dense Originium Powder", name: "高密度源石粉末" },
	{ id: "Dense Ferrium Powder", name: "高密度青鉄粉末" },
	{ id: "Steel", name: "鋼" },
	{ id: "Steel Part", name: "鋼製部品" },

	{ id: "HC Valley Battery", name: "大容量谷地バッテリー" },

	{ id: "Buckflower", name: "蕎花" },
	{ id: "Buckflower Seed", name: "蕎花の種" },
	{ id: "Buckflower Powder", name: "蕎花粉末" },
	{ id: "Ground Buckflower Powder", name: "蕎花細粉" },
	{ id: "Citrome", name: "シトローム" },
	{ id: "Citrome Seed", name: "シトロームの種" },
	{ id: "Citrome Powder", name: "シトローム粉末" },
	{ id: "Ground Citrome Powder", name: "シトローム細粉" },
	{ id: "Steel Bottle", name: "鋼製ボトル" },
	{ id: "Buck Capsule C", name: "蕎花カプセルⅠ" },
	{ id: "Buck Capsule B", name: "蕎花カプセルⅡ" },
	{ id: "Buck Capsule A", name: "蕎花カプセルⅢ" },
	{ id: "Canned Citrome C", name: "シトロームの缶詰Ⅰ" },
	{ id: "Canned Citrome B", name: "シトロームの缶詰Ⅱ" },
	{ id: "Canned Citrome A", name: "シトロームの缶詰Ⅲ" },
] as const satisfies readonly ItemBase[];

export type ItemId = (typeof ITEMS)[number]["id"];
