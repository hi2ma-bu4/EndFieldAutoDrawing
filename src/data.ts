/**
 * データ層: 既存の施設/アイテム/レシピデータを束ね、自動設計で使う定数を定義する。
 */
import { CONVEYORS, MACHINES, POWER_LINES, WAREHOUSES, type Conveyor, type Machine, type PowerLine, type Warehouse } from "./facilities_data";
import { ITEMS, type Item, type ItemId } from "./item_data";
import { RECIPES, type Recipe } from "./recipe_data";

export * from "./facilities_data";
export * from "./item_data";
export * from "./recipe_data";

/** ベルト・ポートの流量上限 (個/s)。1個/2秒。 */
export const BELT_RATE = 0.5;

/**
 * 集成工業エリア1区画の上限寸法 (マス)。
 *
 * ゲーム内の区画寸法は拠点と拡張段階ごとに異なり、単一の公式寸法は
 * 確認できなかった。ここでは工場プランナー EnKAD がエリアサイズとして
 * 採用している 80x80 を「最大拡張した中枢エリア相当」の参照上限として
 * 用い、レイアウトの外接がこれを超える配置を結果として出さないための
 * ハード制約とする。
 */
export const PLOT_WIDTH = 80;
export const PLOT_HEIGHT = 80;

/** 協約核心 (自身のポートで倉庫と直接搬出入する) */
export const AGREEMENT_CORE: Warehouse = WAREHOUSES[0];
/** 倉庫搬出口 (倉庫連結ハブに付着し、倉庫から素材を取り出す可動式ポート) */
export const DEPOT_UNLOADER: Warehouse = WAREHOUSES[1];
/** 倉庫搬入口 (倉庫連結ハブに付着し、倉庫へ生産物を入れる可動式ポート) */
export const DEPOT_LOADER: Warehouse = WAREHOUSES[2];
/** 協約貯蔵箱 */
export const PROTOCOL_STASH: Warehouse = WAREHOUSES[3];
/** 倉庫連結ハブ基礎 (ハブネットワークの起点) */
export const DEPOT_BUS_PORT: Warehouse = WAREHOUSES[4];
/** 倉庫連結ハブ部品 (基礎または稼働中の部品と接続して稼働する) */
export const DEPOT_BUS_SECTION: Warehouse = WAREHOUSES[5];
/** ベルトコンベア */
export const BELT: Conveyor = CONVEYORS[0];
/** ベルトブリッジ */
export const BRIDGE: Conveyor = CONVEYORS[1];
/** 分流器 */
export const SPLITTER: Conveyor = CONVEYORS[2];
/** 合流器 */
export const CONVERGER: Conveyor = CONVEYORS[3];
/** 中継タワー */
export const RELAY_TOWER: PowerLine = POWER_LINES[0];
/** 送電スタンド */
export const ELECTRIC_PYLON: PowerLine = POWER_LINES[1];

const machineById = new Map<string, Machine>(MACHINES.map((m) => [m.id, m]));
const itemById = new Map<string, Item>(ITEMS.map((i) => [i.id, i]));

/** 機械IDから機械データを引く */
export function getMachine(id: string): Machine {
	const m = machineById.get(id);
	if (!m) throw new Error(`unknown machine: ${id}`);
	return m;
}

/** アイテムIDからアイテムデータを引く */
export function getItem(id: ItemId): Item {
	const i = itemById.get(id);
	if (!i) throw new Error(`unknown item: ${id}`);
	return i;
}

/** アイテムの日本語名 */
export function itemName(id: ItemId): string {
	return getItem(id).name;
}

const recipesByProduct = new Map<ItemId, Recipe[]>();
for (const r of RECIPES) {
	const list = recipesByProduct.get(r.producedItemId) ?? [];
	list.push(r);
	recipesByProduct.set(r.producedItemId, list);
}

/** そのアイテムを生産するレシピ候補 (無ければ原料=鉱石) */
export function getRecipesFor(itemId: ItemId): readonly Recipe[] {
	return recipesByProduct.get(itemId) ?? [];
}

/** 生産レシピを持たないアイテム (= 鉱石など、協約核心から供給される原料) か */
export function isRawItem(itemId: ItemId): boolean {
	return getRecipesFor(itemId).length === 0;
}

/** レシピ1台あたりの生産レート (個/s) */
export function recipeOutputRate(recipe: Recipe): number {
	return recipe.producedCount / recipe.processingTime;
}

/** レシピが「速い機械」か (出力レートがベルト上限に達する) */
export function isFastRecipe(recipe: Recipe): boolean {
	return recipeOutputRate(recipe) >= BELT_RATE - 1e-9;
}
