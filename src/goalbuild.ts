/**
 * ゴール起点ビルダー (大規模ライン用)。
 *
 * ユーザーの手動設計手順をそのままアルゴリズム化したもの:
 *
 *   1. ゴールから考える: 流量は engine が目標から逆算済み。配置も
 *      最終工程 (段0 = 包装機など) と搬入経路の位置を先に固定し、
 *      その入力ポートへ届ける直上流の機械をポート整列で置いて、
 *      再帰的に上流へ遡る。供給側 (核心・倉庫連結ハブ網) は固定
 *      インフラとして先に置くが、供給ライン自体は消費者の実位置が
 *      決まってから最後に合わせる。
 *   2. まず機械だけを設置する: 第1フェーズではベルトを一切引かず、
 *      機械の配置だけを決める (消費者の入力ポート前面行を覆わない、
 *      という配線可能性の最低条件だけは守る)。
 *   3. その後、ベルトの位置を含めて機械をずらしながら最適化する:
 *      第2フェーズで全リンクを配線し、第3フェーズで「機械1台の
 *      移動・回転 + 影響リンクの再配線」を一体で評価する局所改良を
 *      反復する。機械は置いたら固定ではない。
 *
 * 供給は単一核心の6ポート (3個/s) では大規模ラインに物理的に
 * 足りないため、協約核心のポートに加えて倉庫連結ハブ網 (基礎 +
 * 部品) に付着した倉庫搬出口を供給点として分配する。ハブは
 * 区画の上辺と左辺にスパイン状に敷き、搬出口は上辺スパインの
 * 下側と左辺スパインの右側に付ける。
 *
 * 完成の定義: 厳密監査 (audit.ts) で未接続・未供給が残る配置は
 * 「結果」として返さない。本ビルダーは監査0件になるまで改良し、
 * それでも完成しない場合は基本単位の約数ライン (小さな完結単位)
 * に落として完成品を返し、元の指定が区画内に収まらなかった旨を
 * fallbackNote に残す。約数ラインも完成しない場合に限り、未完成
 * の配置を違反リスト付きで返す (UI 側で「未完成」と明示される)。
 *
 * 区画 (土地) の上限は data.ts の PLOT_WIDTH / PLOT_HEIGHT。
 * 旧来の貪欲ビルダー (layout.ts の buildLayout) は小・中規模専用
 * として残し、本ビルダーは大規模プラン (機械台数または必要供給
 * スロットが核心ポート数を超えるもの) だけを担当する。
 */
import { auditLayout } from "./audit";
import {
	AGREEMENT_CORE,
	BELT,
	BRIDGE,
	DEPOT_BUS_PORT,
	DEPOT_BUS_SECTION,
	DEPOT_LOADER,
	DEPOT_UNLOADER,
	ELECTRIC_PYLON,
	PLOT_HEIGHT,
	PLOT_WIDTH,
	PROTOCOL_STASH,
	RELAY_TOWER,
	getMachine,
	isRawItem,
	itemName,
	type ItemId,
	type Recipe,
} from "./data";
import { getPlantLoop, planProduction, type ProductionPlan } from "./engine";
import type { Direction, PlacedFacility, PowerLine, Rotation } from "./facilities_data";
import type { ConnectionRecord, LayoutResult, MachineInstance } from "./layout";
import {
	BRIDGE_COST,
	BRIDGE_SELECT_EXTRA,
	DIR_DELTA,
	OPPOSITE,
	ORDER_PENALTY,
	frontCell,
	frontDist,
	monotoneMatch,
	searchRoute,
	selectBestRoute,
	type EnterCell,
	type RouteCandidate,
} from "./router";
import { getRotatedDimensions, rotateDirection, rotatePort } from "./utils";

/* ------------------------------------------------------------------ */
/* 定数                                                                */
/* ------------------------------------------------------------------ */

const BELT_RATE = 0.5;
/** 核心の固定位置 (上辺ハブスパインの右端・下側) */
const CORE_X = 70;
const CORE_Y = 5;
/** 搬入 (製品の倉庫への帰路) 専用に予約する右端列 */
const DELIVERY_COL_X = PLOT_WIDTH - 1;
/** 核心の下面入力ポート前面行 (搬入の最終アプローチ) */
const CORE_FRONT_ROW_Y = CORE_Y + AGREEMENT_CORE.h;
/* ブリッジ化・ターン・選択時のコスト定数と方向ヘルパーは共有ルーター (router.ts) のものを使う */

const key = (x: number, y: number): string => `${x},${y}`;

/* ------------------------------------------------------------------ */
/* ポート                                                              */
/* ------------------------------------------------------------------ */

interface GPort {
	x: number;
	y: number;
	dir: Direction;
}

/** 施設の入力/出力ポートを大域座標で返す (FactoryMap と同じ規約) */
function globalPorts(w: number, h: number, ports: readonly { side: Direction; position: number }[], x: number, y: number, rotation: Rotation): GPort[] {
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

/* ------------------------------------------------------------------ */
/* グリッド                                                            */
/* ------------------------------------------------------------------ */

const CELL_FREE = 0;
const CELL_SOLID = 1;
const CELL_BELT = 2;
const CELL_BRIDGE = 3;

interface BeltCellInfo {
	link: number;
	from: Direction;
	to: Direction;
}

interface BridgeCellInfo {
	vLink: number;
	vFrom: Direction;
	vTo: Direction;
	hLink: number;
	hFrom: Direction;
	hTo: Direction;
}

class Grid {
	readonly state = new Uint8Array(PLOT_WIDTH * PLOT_HEIGHT);
	/** 機械を置けないセル (インフラ前面・搬入予約など) */
	readonly machineBlock = new Uint8Array(PLOT_WIDTH * PLOT_HEIGHT);
	readonly belts = new Map<string, BeltCellInfo>();
	readonly bridges = new Map<string, BridgeCellInfo>();

	idx(x: number, y: number): number {
		return y * PLOT_WIDTH + x;
	}

	inBounds(x: number, y: number): boolean {
		return x >= 0 && y >= 0 && x < PLOT_WIDTH && y < PLOT_HEIGHT;
	}

	at(x: number, y: number): number {
		return this.state[this.idx(x, y)]!;
	}

	setSolidRect(x: number, y: number, w: number, h: number): void {
		for (let dy = 0; dy < h; dy++) {
			for (let dx = 0; dx < w; dx++) {
				this.state[this.idx(x + dx, y + dy)] = CELL_SOLID;
			}
		}
	}

	clearRect(x: number, y: number, w: number, h: number): void {
		for (let dy = 0; dy < h; dy++) {
			for (let dx = 0; dx < w; dx++) {
				this.state[this.idx(x + dx, y + dy)] = CELL_FREE;
			}
		}
	}

	blockRect(x: number, y: number, w: number, h: number): void {
		for (let dy = 0; dy < h; dy++) {
			for (let dx = 0; dx < w; dx++) {
				if (this.inBounds(x + dx, y + dy)) this.machineBlock[this.idx(x + dx, y + dy)] = 1;
			}
		}
	}

	/** 機械矩形が置けるか (空き・ブロックなし・区画内) */
	canPlaceMachine(x: number, y: number, w: number, h: number): boolean {
		if (x < 0 || y < 0 || x + w > PLOT_WIDTH || y + h > PLOT_HEIGHT) return false;
		for (let dy = 0; dy < h; dy++) {
			for (let dx = 0; dx < w; dx++) {
				const i = this.idx(x + dx, y + dy);
				if (this.state[i] !== CELL_FREE || this.machineBlock[i] === 1) return false;
			}
		}
		return true;
	}
}

/* ------------------------------------------------------------------ */
/* ルーター: 探索の機械は共有ルーター (router.ts)、セル判定は Grid 側  */
/* ------------------------------------------------------------------ */

interface RouteResult {
	/** ベルトセル列 (dir はそのセルを出る向き) */
	cells: { x: number; y: number; dir: Direction }[];
	/** ブリッジ化するセル */
	conversions: { x: number; y: number }[];
	cost: number;
}

interface RouteOpts {
	maxCost: number;
	/** 搬入リンクか (予約列・予約行を通れるのは搬入だけ) */
	delivery?: boolean;
	/** この矩形の外側の空きセルへの追加コスト (クラスタの肩に寄せる) */
	softRect?: { x0: number; y0: number; x1: number; y1: number } | null;
	outsidePenalty?: number;
	/** トランク列のセルへの追加コスト (短い局所リンクは幹線を空ける) */
	trunkPenalty?: number;
	/** 供給専用チャネル (トランク列 + 機械の前面行) の外のセルへの追加コスト */
	supplyChannel?: boolean;
	channelCells?: ReadonlySet<string> | null;
	/** セルごとの追加コスト (呼び出し側の都合によるペナルティ) */
	cellPenalty?: ReadonlyMap<string, number> | null;
}

/**
 * 経路探索 (自己交差リトライ付き)。
 * 探索の機械は共有ルーター (router.ts) に寄せ、ここでは Grid の
 * セル判定 (状態配列・ベルトの向きによる進入可否・コスト) だけを与える。
 * 最安経路がセルを再訪する形でしかゴールに届かない場合、その経路の
 * セルにペナルティを累積して再探索する (交渉型ラウティングの簡易版)。
 * 高密度配置では「ゴール手前を一度通過して回り込む」経路が最安になり
 * やすく、素朴に失敗扱いすると到達可能なリンクまで落ちる (実測:
 * 大容量の失敗リンクの大半がこれだった)。
 */
function routeCells(
	grid: Grid,
	startX: number,
	startY: number,
	startDir: Direction,
	goalX: number,
	goalY: number,
	goalDir: Direction,
	opts: RouteOpts,
): RouteResult | null {
	const soft = opts.softRect ?? null;
	const outsidePenalty = opts.outsidePenalty ?? 0;
	const delivery = opts.delivery ?? false;

	/** セルへの進入可否とコスト。ブリッジ化する場合はその印を返す */
	const enter: EnterCell = (x, y, travelDir) => {
		const st = grid.at(x, y);
		if (st === CELL_FREE) {
			if (!delivery && x === DELIVERY_COL_X) return null; // 搬入専用列
			if (!delivery && y === CORE_FRONT_ROW_Y && x >= CORE_X) return null; // 搬入の最終アプローチ行
			let cost = 1;
			if (soft && (x < soft.x0 || x > soft.x1 || y < soft.y0 || y > soft.y1)) cost += outsidePenalty;
			if (TRUNK_COLS.has(x)) cost += opts.trunkPenalty ?? 0;
			if (opts.supplyChannel && !(opts.channelCells?.has(key(x, y)) ?? false)) cost += 1.2;
			return { cost, bridge: false };
		}
		if (st === CELL_BELT) {
			const info = grid.belts.get(key(x, y));
			if (!info) return null;
			// 直進ベルトだけがブリッジで跨げる (ターンベルトは跨げない)
			if (OPPOSITE[info.from] !== info.to) return null;
			const axisVertical = info.to === "top" || info.to === "bottom";
			const travelVertical = travelDir === "top" || travelDir === "bottom";
			if (axisVertical === travelVertical) return null;
			return { cost: BRIDGE_COST, bridge: true };
		}
		return null; // SOLID / BRIDGE は進入不可
	};

	return searchRoute(enter, startX, startY, startDir, goalX, goalY, goalDir, {
		bounds: { minX: 0, maxX: PLOT_WIDTH - 1, minY: 0, maxY: PLOT_HEIGHT - 1 },
		maxCost: opts.maxCost,
		cellPenalty: opts.cellPenalty ?? null,
	});
}

/** ポート前面セル同士を結ぶ */
function routePorts(
	grid: Grid,
	from: GPort,
	to: GPort,
	opts: RouteOpts,
): RouteResult | null {
	const sx = from.x + DIR_DELTA[from.dir].dx;
	const sy = from.y + DIR_DELTA[from.dir].dy;
	const gx = to.x + DIR_DELTA[to.dir].dx;
	const gy = to.y + DIR_DELTA[to.dir].dy;
	return routeCells(grid, sx, sy, from.dir, gx, gy, OPPOSITE[to.dir], opts);
}

/* ------------------------------------------------------------------ */
/* インスタンスとリンク                                                */
/* ------------------------------------------------------------------ */

interface GInstance {
	recipe: Recipe;
	/** 同レシピ内の通し番号 */
	index: number;
	stage: number;
	x: number;
	y: number;
	rotation: Rotation;
	/** 回転後の占有幅・高さ */
	w: number;
	h: number;
	utilization: number;
	/** 定格余剰 (レシピ合計の余りを台数で割ったもの) */
	surplusRate: number;
	placed: boolean;
}

interface GLink {
	id: number;
	kind: "stage" | "supply" | "delivery" | "surplus";
	item: ItemId;
	flow: number;
	/** 生産者 (supply では null = 倉庫供給点) */
	from: GInstance | null;
	/** 消費者 (delivery / surplus では null = 倉庫・貯蔵箱) */
	to: GInstance | null;
	/** supply の供給点 (ルーティング前に割り当てる) */
	source: SourcePort | null;
	/** 配線結果 */
	cells: { x: number; y: number; dir: Direction }[] | null;
	conversions: { x: number; y: number }[];
	/** cells[0] へ流入する流れの向き (復元用) */
	startDir: Direction | null;
	fromPort: GPort | null;
	toPort: GPort | null;
	/** ポート使用量の会計キー (配線時に確定) */
	fromKey: string | null;
	toKey: string | null;
}

/** 倉庫側の供給点 (核心の出力ポート / ハブ付着の倉庫搬出口) */
interface SourcePort {
	kind: "core" | "unloader";
	port: GPort;
	/** この供給点が扱うアイテム (未割当なら null。1ポート1アイテム) */
	item: ItemId | null;
	remaining: number;
	/** unloader の配置 (使用された場合だけ施設として残す) */
	unloader: PlacedFacility | null;
	used: boolean;
}

/** 最終製品からの最長路で段を求める (layout.ts の computeStages と同じ定義) */
function computeStages(plan: ProductionPlan): Map<ItemId, number> {
	const stages = new Map<ItemId, number>();
	stages.set(plan.targetItem, 0);
	const loopInternalEdges = new Set<string>();
	const loopPairs: { plant: ItemId; seed: ItemId }[] = [];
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
			if (s === undefined) continue;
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
		if (s !== undefined) stages.set(seed, s);
	}
	return stages;
}

function recipeRate(recipe: Recipe): number {
	return recipe.producedCount / recipe.processingTime;
}

interface Slot {
	inst: GInstance;
	flow: number;
}

/**
 * 流量スロットの突き合わせでリンクを構築する。
 *
 * - 一般の素材: 消費者の需要スロットと生産者の供給スロットを、消費者・
 *   生産者とも (段, レシピ順, 通し番号) の順で逐次突き合わせる。釣り合い
 *   単位では台数比が割り切れるため、局所的な規則パターン (1対1、2対1、
 *   3対1…) が自然に得られる。
 * - 植物ループ: 種の需要 (栽培機) は採種機の供給から、戻りの需要
 *   (採種機の植物入力) は栽培機の供給から「先に」確保し、残った栽培機の
 *   供給だけを正味の消費者へ回す。二股 (50%分割) の構造を保つため。
 * - 原料: 消費者ごとに supply リンク (供給点は後で割り当てる)。
 * - 最終製品: 段0インスタンスの供給スロットは delivery リンクへ。
 *   余った中間品の供給スロットは surplus リンク (貯蔵箱) へ。
 */
function buildLinks(plan: ProductionPlan, instances: GInstance[]): GLink[] {
	const links: GLink[] = [];
	let nextId = 0;
	const push = (l: Omit<GLink, "id" | "source" | "cells" | "conversions" | "startDir" | "fromPort" | "toPort" | "fromKey" | "toKey">): void => {
		links.push({ ...l, id: nextId++, source: null, cells: null, conversions: [], startDir: null, fromPort: null, toPort: null, fromKey: null, toKey: null });
	};

	// 需要スロット (原料以外) と供給スロットをアイテム別に集める
	const demandsByItem = new Map<ItemId, (Slot & { consumer: GInstance })[]>();
	const suppliesByItem = new Map<ItemId, Slot[]>();
	const addDemand = (item: ItemId, consumer: GInstance, totalRate: number): void => {
		let remaining = totalRate;
		const list = demandsByItem.get(item) ?? [];
		while (remaining > 1e-9) {
			const f = Math.min(BELT_RATE, remaining);
			list.push({ inst: consumer, consumer, flow: f });
			remaining -= f;
		}
		demandsByItem.set(item, list);
	};
	for (const consumer of instances) {
		for (const ing of consumer.recipe.ingredients) {
			const totalRate = (ing.count / consumer.recipe.producedCount) * recipeRate(consumer.recipe) * consumer.utilization;
			if (isRawItem(ing.itemId)) {
				let remaining = totalRate;
				while (remaining > 1e-9) {
					const f = Math.min(BELT_RATE, remaining);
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
			const f = Math.min(BELT_RATE, remaining);
			list.push({ inst: producer, flow: f });
			remaining -= f;
		}
		suppliesByItem.set(producer.recipe.producedItemId, list);
	}

	const byStageIndex = (a: GInstance, b: GInstance): number =>
		a.stage - b.stage || instances.indexOf(a) - instances.indexOf(b);
	const takeSupply = (item: ItemId, flow: number, pool: Slot[]): Slot | null => {
		for (let i = 0; i < pool.length; i++) {
			if (Math.abs(pool[i]!.flow - flow) < 1e-9) return pool.splice(i, 1)[0]!;
		}
		return null;
	};
	const matchDemand = (item: ItemId, demand: Slot & { consumer: GInstance }, pool: Slot[]): boolean => {
		const s = takeSupply(item, demand.flow, pool);
		if (!s) return false;
		push({ kind: "stage", item, flow: demand.flow, from: s.inst, to: demand.consumer });
		return true;
	};

	// 植物ループの内部リンクを先に確保する
	const loopItems = new Set<ItemId>();
	for (const rp of plan.recipes) {
		const loop = getPlantLoop(rp.recipe.producedItemId);
		if (loop) loopItems.add(loop.plantItem);
	}
	for (const plantItem of loopItems) {
		const loop = getPlantLoop(plantItem)!;
		const seedItem = loop.seedItem;
		const seedPool = [...(suppliesByItem.get(seedItem) ?? [])].sort((a, b) => byStageIndex(a.inst, b.inst));
		const plantPool = [...(suppliesByItem.get(plantItem) ?? [])].sort((a, b) => byStageIndex(a.inst, b.inst));
		// 種の需要 (栽培機) ← 採種機の供給
		for (const d of [...(demandsByItem.get(seedItem) ?? [])].sort((a, b) => byStageIndex(a.consumer, b.consumer))) {
			if (matchDemand(seedItem, d, seedPool)) {
				const list = demandsByItem.get(seedItem)!;
				list.splice(list.indexOf(d), 1);
			}
		}
		// 戻りの需要 (採種機の植物入力) ← 栽培機の供給
		for (const d of [...(demandsByItem.get(plantItem) ?? [])].filter((d) => d.consumer.recipe === loop.seedRecipe)) {
			if (matchDemand(plantItem, d, plantPool)) {
				const list = demandsByItem.get(plantItem)!;
				list.splice(list.indexOf(d), 1);
			}
		}
		suppliesByItem.set(seedItem, seedPool);
		suppliesByItem.set(plantItem, plantPool);
	}

	// 一般の突き合わせ
	const items = new Set<ItemId>([...demandsByItem.keys(), ...suppliesByItem.keys()]);
	for (const item of items) {
		const pool = [...(suppliesByItem.get(item) ?? [])].sort((a, b) => byStageIndex(a.inst, b.inst));
		const demands = [...(demandsByItem.get(item) ?? [])].sort((a, b) => byStageIndex(a.consumer, b.consumer));
		for (const d of demands) matchDemand(item, d, pool);
		suppliesByItem.set(item, pool);
	}

	// 残った供給スロット: 最終製品は搬入へ、それ以外は余り (貯蔵箱) へ
	for (const [item, pool] of suppliesByItem) {
		for (const s of pool) {
			if (item === plan.targetItem) {
				push({ kind: "delivery", item, flow: s.flow, from: s.inst, to: null });
			} else {
				push({ kind: "surplus", item, flow: s.flow, from: s.inst, to: null });
			}
		}
	}
	// 定格余剰 (切り上げ構成で発生する、実効生産を超えた分) も貯蔵箱へ。
	// 旧ソルバーと同じ会計: 段間リンクは実効レートで結び、余剰は
	// レシピ合計の surplusRate を台数で割って各台から搬出する。
	for (const inst of instances) {
		let remaining = inst.surplusRate;
		while (remaining > 1e-9) {
			const f = Math.min(BELT_RATE, remaining);
			push({ kind: "surplus", item: inst.recipe.producedItemId, flow: f, from: inst, to: null });
			remaining -= f;
		}
	}
	return links;
}

/* ------------------------------------------------------------------ */
/* インフラ (核心 + 倉庫連結ハブ網 + 搬出口スロット)                     */
/* ------------------------------------------------------------------ */

interface Infra {
	facilities: PlacedFacility[];
	/** 供給点 (核心ポート + 搬出口スロット)。搬出口は使われたものだけ施設に残る */
	sources: SourcePort[];
	/** 搬入口 (製品の搬入先ポート)。核心の下面・上面入力ポート */
	deliveryPorts: GPort[];
}

function placeInfra(grid: Grid): Infra {
	const facilities: PlacedFacility[] = [];
	const sources: SourcePort[] = [];

	// 倉庫連結ハブ基礎 (起点) と上辺スパイン (部品 x8)
	facilities.push({ facility: DEPOT_BUS_PORT, x: 0, y: 0, rotation: 0 });
	grid.setSolidRect(0, 0, DEPOT_BUS_PORT.w, DEPOT_BUS_PORT.h);
	for (let sx = 4; sx + DEPOT_BUS_SECTION.w <= 68; sx += DEPOT_BUS_SECTION.w) {
		facilities.push({ facility: DEPOT_BUS_SECTION, x: sx, y: 0, rotation: 0 });
		grid.setSolidRect(sx, 0, DEPOT_BUS_SECTION.w, DEPOT_BUS_SECTION.h);
	}
	// 左辺スパイン (部品を 90 度回転して縦に連結)
	for (let sy = 4; sy + DEPOT_BUS_SECTION.w <= 40; sy += DEPOT_BUS_SECTION.w) {
		facilities.push({ facility: DEPOT_BUS_SECTION, x: 0, y: sy, rotation: 90 });
		grid.setSolidRect(0, sy, DEPOT_BUS_SECTION.h, DEPOT_BUS_SECTION.w);
	}

	// 協約核心 (上辺スパインの右端下)
	facilities.push({ facility: AGREEMENT_CORE, x: CORE_X, y: CORE_Y, rotation: 0 });
	grid.setSolidRect(CORE_X, CORE_Y, AGREEMENT_CORE.w, AGREEMENT_CORE.h);
	for (const p of globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.outputs, CORE_X, CORE_Y, 0)) {
		sources.push({ kind: "core", port: p, item: null, remaining: BELT_RATE, unloader: null, used: false });
	}
	const deliveryPorts = globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.inputs, CORE_X, CORE_Y, 0)
		// 下面 (クラスタ側) を優先し、上面は予備
		.sort((a, b) => (a.dir === "bottom" ? 0 : 1) - (b.dir === "bottom" ? 0 : 1));

	// 倉庫搬出口スロット: 上辺スパインの下側 (回転0、ポートは下向き)
	for (let sx = 4; sx + DEPOT_BUS_SECTION.w <= 68; sx += DEPOT_BUS_SECTION.w) {
		for (const ox of [sx, sx + 3]) {
			const pf: PlacedFacility = { facility: DEPOT_UNLOADER, x: ox, y: 4, rotation: 0 };
			const port = globalPorts(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, DEPOT_UNLOADER.outputs, ox, 4, 0)[0]!;
			sources.push({ kind: "unloader", port, item: null, remaining: BELT_RATE, unloader: pf, used: false });
		}
	}
	// 倉庫搬出口スロット: 左辺スパインの右側 (回転270、ポートは右向き)
	for (let sy = 4; sy + DEPOT_BUS_SECTION.w <= 40; sy += DEPOT_BUS_SECTION.w) {
		for (const oy of [sy + 1, sy + 4]) {
			const pf: PlacedFacility = { facility: DEPOT_UNLOADER, x: 4, y: oy, rotation: 270 };
			const port = globalPorts(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, DEPOT_UNLOADER.outputs, 4, oy, 270)[0]!;
			sources.push({ kind: "unloader", port, item: null, remaining: BELT_RATE, unloader: pf, used: false });
		}
	}
	// 搬出口の占有と前面セル (機械を置けない) を先に確保する。
	// 実際に使われなかった搬出口は最後に取り除く。
	for (const s of sources) {
		if (!s.unloader) continue;
		const { w, h } = getRotatedDimensions(s.unloader.facility.w, s.unloader.facility.h, s.unloader.rotation);
		grid.setSolidRect(s.unloader.x, s.unloader.y, w, h);
		const fx = s.port.x + DIR_DELTA[s.port.dir].dx;
		const fy = s.port.y + DIR_DELTA[s.port.dir].dy;
		grid.blockRect(fx, fy, 1, 1);
	}
	// 核心のポート前面セルにも機械を置かない
	for (const p of [...sources.filter((s) => s.kind === "core").map((s) => s.port), ...deliveryPorts]) {
		grid.blockRect(p.x + DIR_DELTA[p.dir].dx, p.y + DIR_DELTA[p.dir].dy, 1, 1);
	}
	// 搬入専用列と核心下面の前面行には機械を置かない
	grid.blockRect(DELIVERY_COL_X, 0, 1, PLOT_HEIGHT);
	grid.blockRect(CORE_X, CORE_FRONT_ROW_Y, AGREEMENT_CORE.w, 1);
	// 供給トランク列: 機械を置かず、縦方向の幹線として空ける。
	// 帯状に詰めた機械群を供給ベルトが縦断するには、機械の無い列が
	// 要る (ユーザーの手組み構成でもトランク列が構造の背骨になっている)。
	for (const tx of TRUNK_COLS) grid.blockRect(tx, 0, 1, PLOT_HEIGHT);

	return { facilities, sources, deliveryPorts };
}

/** 供給トランク列 (機械配置禁止・ベルト専用の縦幹線) */
const TRUNK_COLS: ReadonlySet<number> = new Set([5, 24, 48, 68]);

/* ------------------------------------------------------------------ */
/* 第1フェーズ: 機械だけをゴールから逆向きに置く                        */
/* ------------------------------------------------------------------ */

/**
 * 機械だけを配置する (ベルトは引かない)。
 *
 * - 段0 (最終工程) を区画の下辺寄りに横一列で固定する。製品の搬入は
 *   右端の予約列を上って核心の下面ポートへ戻る。
 * - 以後の段は段の昇順 (= ゴールに近い順) に、各生産者を「既に置かれた
 *   消費者の入力ポート列に、自分の出力ポート列を合わせる」位置へ置く。
 *   隙間は 1 行 (共有行) を基本に、ポート整列の都合で 2〜3 行も許す。
 *   間隔は固定行数ではなく、接続ごとのポート位置から決まる結果である。
 * - 既配置機械の入力ポート前面行は覆わない (そこは将来ベルトが通る)。
 * - 候補が無い機械は空き走査で仮置きし、第3フェーズの改良で寄せる。
 */
function placeMachines(grid: Grid, plan: ProductionPlan, instances: GInstance[], links: GLink[]): void {
	// 生産者 -> 消費者 の対応 (配置順と候補生成用)
	const consumersOf = new Map<GInstance, GInstance[]>();
	for (const l of links) {
		if (l.kind !== "stage" || !l.from || !l.to) continue;
		if (!consumersOf.has(l.from)) consumersOf.set(l.from, []);
		consumersOf.get(l.from)!.push(l.to);
	}

	/** 既配置機械の入力・出力ポート前面セル (覆ってはいけない) */
	const protectedCells = new Set<string>();
	const protectFrontRow = (inst: GInstance): void => {
		const m = getMachine(inst.recipe.machineId);
		for (const p of globalPorts(m.w, m.h, m.inputs, inst.x, inst.y, inst.rotation)) {
			protectedCells.add(key(p.x + DIR_DELTA[p.dir].dx, p.y + DIR_DELTA[p.dir].dy));
		}
		// 出力側の前面セルも同様に守る: 後から置かれた機械に塞がれると、
		// その機械からはベルトが一切出せなくなる (実測で頻発した)
		for (const p of globalPorts(m.w, m.h, m.outputs, inst.x, inst.y, inst.rotation)) {
			protectedCells.add(key(p.x + DIR_DELTA[p.dir].dx, p.y + DIR_DELTA[p.dir].dy));
		}
	};
	const coversProtected = (x: number, y: number, w: number, h: number, self?: GInstance): boolean => {
		for (let dy = 0; dy < h; dy++) {
			for (let dx = 0; dx < w; dx++) {
				if (protectedCells.has(key(x + dx, y + dy))) return true;
			}
		}
		return false;
	};

	const commit = (inst: GInstance, x: number, y: number, rotation: Rotation): void => {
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

	/* 接続性の番兵 ------------------------------------------------------
	 * 高さの違う機械が同じ帯に混ざると、短い機械の前面行が両隣の長い
	 * 機械の胴体と次段の帯に囲まれた「封じられたポケット」になり、
	 * ベルトが物理的に出入りできなくなる (実測で形状的に不可能な
	 * リンクが多発した)。配置のたびに「生産者の出力前面セルから消費者の
	 * 入力前面セルまで、空きセルだけでたどれる」ことを不変条件として
	 * 守り、壊す候補は却下する。 */
	const frontCellsOf = (inst: GInstance, side: "in" | "out"): string[] => {
		const m = getMachine(inst.recipe.machineId);
		const ports = side === "in" ? m.inputs : m.outputs;
		return globalPorts(m.w, m.h, ports, inst.x, inst.y, inst.rotation).map((p) =>
			key(p.x + DIR_DELTA[p.dir].dx, p.y + DIR_DELTA[p.dir].dy),
		);
	};
	// 供給到達の目標: トランク列と上辺の帯 (供給点は上辺・左辺・核心にある)
	const supplyTargets = new Set<string>();
	for (const tx of TRUNK_COLS) {
		for (let y = 0; y < PLOT_HEIGHT; y++) supplyTargets.add(key(tx, y));
	}
	for (let x = 0; x < PLOT_WIDTH; x++) {
		for (let y = 0; y <= 5; y++) supplyTargets.add(key(x, y));
	}
	// 搬入到達の目標: 搬入専用列と核心の前面行
	const deliveryTargets = new Set<string>();
	for (let y = 0; y < PLOT_HEIGHT; y++) deliveryTargets.add(key(DELIVERY_COL_X, y));
	for (let x = CORE_X; x < PLOT_WIDTH; x++) deliveryTargets.add(key(x, CORE_FRONT_ROW_Y));

	const stagePairs: { from: GInstance; to: GInstance }[] = [];
	for (const l of links) {
		if (l.kind === "stage" && l.from && l.to) stagePairs.push({ from: l.from, to: l.to });
	}
	/**
	 * 現在の配置全体の接続性を、空きセルの連結成分で一括検査する。
	 * - 全ての段間ペア: 生産者の出力前面と消費者の入力前面が同じ成分
	 * - 原料を消費する機械: 入力前面が供給目標 (トランク列・上辺) と同じ成分
	 * - 段0: 出力前面が搬入目標 (搬入列・核心前面行) と同じ成分
	 * 回廊の局所再検査では「遠くで塞がれた供給路」を見逃すため、
	 * 配置のたびに成分ラベルを振り直して全数検査する (6400セル程度で軽い)。
	 */
	const checkAllConnectivity = (): boolean => {
		const label = new Int32Array(PLOT_WIDTH * PLOT_HEIGHT).fill(-1);
		let nextLabel = 0;
		const stack: number[] = [];
		for (let i = 0; i < label.length; i++) {
			if (label[i] !== -1 || grid.state[i] === CELL_SOLID) continue;
			const cur = nextLabel++;
			label[i] = cur;
			stack.push(i);
			while (stack.length > 0) {
				const c = stack.pop()!;
				const cx = c % PLOT_WIDTH;
				const cy = (c / PLOT_WIDTH) | 0;
				for (const d of ["top", "right", "bottom", "left"] as Direction[]) {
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
		const compOf = (k: string): number => {
			const [cx, cy] = k.split(",").map(Number) as [number, number];
			return label[cy * PLOT_WIDTH + cx]!;
		};
		const shares = (a: string[], b: string[] | ReadonlySet<string>): boolean => {
			const bComps = new Set<number>();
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
	/** 仮置きして配置全体の接続性が保たれる場合だけ確定する */
	const commitChecked = (inst: GInstance, x: number, y: number, rotation: Rotation): boolean => {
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

	// 段0: 下辺寄りに横一列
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
			// 既定位置に置けない場合は同じ行の空きを探し、それも無ければ
			// 未配置として残す (違反として報告される)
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

	// 外接 (機械のみ) の追跡
	const bbox = (): { x0: number; y0: number; x1: number; y1: number } => {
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

	// 植物ループは専用ブロックとして上辺の空き帯に先に置く。
	// 採種機の行 (上) と栽培機の行 (下) を組にし、種は真下へ、
	// 戻りは帯の脇を上へ、正味は下の粉砕機へ、という形を保つ。
	// 段順の競争に巻き込むと帯の隙間に散らばってループが組めない (実測)。
	{
		const loopKind = new Map<Recipe, "seed" | "plant">();
		for (const rp of plan.recipes) {
			const loop = getPlantLoop(rp.recipe.producedItemId);
			if (loop) {
				loopKind.set(loop.plantRecipe, "plant");
				loopKind.set(loop.seedRecipe, "seed");
			}
		}
		const pickers = instances.filter((i) => loopKind.get(i.recipe) === "seed" && !i.placed);
		const planters = instances.filter((i) => loopKind.get(i.recipe) === "plant" && !i.placed);
		// 種リンクの対応: 採種機 -> その種を受け取る栽培機
		const fedPlanters = new Map<GInstance, GInstance[]>();
		for (const l of links) {
			if (l.kind !== "stage" || !l.from || !l.to) continue;
			if (loopKind.get(l.from.recipe) !== "seed") continue;
			if (loopKind.get(l.to.recipe) !== "plant") continue;
			if (!fedPlanters.has(l.from)) fedPlanters.set(l.from, []);
			fedPlanters.get(l.from)!.push(l.to);
		}
		// 採種機を横に並べ、その真下に「その採種機から種を受ける栽培機」を
		// 組で置く。種リンクは組の中の短い落下になり、前面行の取り合い
		// (横一列の共有行で他組のベルトに塞がれる) が起きない。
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
			if (px < 0) continue; // 未配置 (違反として報告される)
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
					// 組の下に置けない場合は栽培機の行を走査する
					for (let x = 6; x + planter.w <= PLOT_WIDTH - 2 && !done; x++) {
						if (commitChecked(planter, x, 12, 0)) done = true;
					}
				}
			});
			cursor = px + 13;
		}
		// 残った栽培機 (種の対応が取れなかったもの) は行に並べる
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
		// 消費者の位置 (x) が近い順に置くと、帯が左から自然に揃う
		const anchorX = (inst: GInstance): number => {
			const cs = (consumersOf.get(inst) ?? []).filter((c) => c.placed);
			if (cs.length === 0) return 0;
			return Math.min(...cs.map((c) => c.x));
		};
		group.sort((a, b) => anchorX(a) - anchorX(b) || instances.indexOf(a) - instances.indexOf(b));
		for (const inst of group) {
			const m = getMachine(inst.recipe.machineId);
			const consumers = [...new Set((consumersOf.get(inst) ?? []).filter((c) => c.placed))];
			interface Cand {
				x: number;
				y: number;
				rotation: Rotation;
				score: number;
			}
			const cands: Cand[] = [];
			const bb = bbox();
			const tryCand = (x: number, y: number, rotation: Rotation, alignBonus: number): void => {
				const { w, h } = getRotatedDimensions(m.w, m.h, rotation);
				if (!grid.canPlaceMachine(x, y, w, h)) return;
				if (coversProtected(x, y, w, h)) return;
				const nx0 = Math.min(bb.x0, x);
				const ny0 = Math.min(bb.y0, y);
				const nx1 = Math.max(bb.x1, x + w - 1);
				const ny1 = Math.max(bb.y1, y + h - 1);
				const growth = (nx1 - nx0 + 1) * (ny1 - ny0 + 1) - (bb.x1 - bb.x0 + 1) * (bb.y1 - bb.y0 + 1);
				// 既配置消費者への推定リンク長 (ポート前面セル同士の最短距離)。
				// 外接拡大は弱く効かせ、リンク長を主軸にする: 外接だけを見ると
				// 消費者の横に張り付く候補が勝ち、帯が崩れる (実測)。
				let linkDist = 0;
				const myOuts = globalPorts(m.w, m.h, m.outputs, x, y, rotation);
				for (const c of consumers) {
					const cm = getMachine(c.recipe.machineId);
					const cIns = globalPorts(cm.w, cm.h, cm.inputs, c.x, c.y, c.rotation);
					let bestD = Infinity;
					for (const po of myOuts) {
						for (const ci of cIns) {
							const d =
								Math.abs(po.x + DIR_DELTA[po.dir].dx - (ci.x + DIR_DELTA[ci.dir].dx)) +
								Math.abs(po.y + DIR_DELTA[po.dir].dy - (ci.y + DIR_DELTA[ci.dir].dy));
							if (d < bestD) bestD = d;
						}
					}
					linkDist += bestD;
				}
				// 原料を消費する機械は供給側 (上) に寄るほど供給が短い
				const rawBias = inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId)) ? y * 0.05 : 0;
				cands.push({ x, y, rotation, score: growth * 0.08 + linkDist + alignBonus * 0.5 + rawBias });
			};
			for (const c of consumers) {
				const cm = getMachine(c.recipe.machineId);
				const cIns = globalPorts(cm.w, cm.h, cm.inputs, c.x, c.y, c.rotation);
				// 回転0: 出力ポート列を消費者の入力ポート列に合わせ、上に置く
				const oPorts = globalPorts(m.w, m.h, m.outputs, 0, 0, 0);
				for (const ci of cIns) {
					for (const po of oPorts) {
						for (const gap of [1, 2, 3, 4, 5, 6, 8]) {
							for (const dx of [0, -1, 1, -2, 2, -3, 3]) {
								// ポート列の整列: 生産者の出力ポートの大域 x が
								// 消費者の入力ポートの大域 x と一致する位置を基準に、
								// 左右へ最大2マスずらした候補も見る
								const ax = ci.x - po.x + dx;
								const ay = c.y - gap - m.h;
								tryCand(ax, ay, 0, gap * 2 + Math.abs(dx));
							}
						}
					}
				}
				// 側面配置 (回転90/270) は強く弱く評価する: 出力ポートが
				// 消費者の側面を向くと前面セルが壁に塞がれて配線できない
				// ことが多い (実測: 包装機の横に置いた粉砕機が接続不能に
				// なった)。上に置く候補が尽きた場合の最終手段に留める。
				for (const rotation of [90, 270] as Rotation[]) {
					const { w, h } = getRotatedDimensions(m.w, m.h, rotation);
					tryCand(c.x + c.w + 1, c.y + c.h - h, rotation, 120);
					tryCand(c.x - w - 1, c.y + c.h - h, rotation, 120);
				}
			}
			cands.sort((a, b) => a.score - b.score);
			// スコア順に、接続性を壊さない最初の候補を採用する
			let placedOk = false;
			for (const cand of cands.slice(0, 24)) {
				if (commitChecked(inst, cand.x, cand.y, cand.rotation)) {
					placedOk = true;
					break;
				}
			}
			if (placedOk) continue;
			// フォールバック1: 空き走査 (接続性チェック付き)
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
			// フォールバック2: 接続性を諦めてでも置く (未配置よりは、
			// ポケット覚悟の仮置きの方が第3フェーズで救える余地がある)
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
				// 区画内に置けない: 座標は仮のまま未配置として残す (違反になる)
				inst.placed = false;
			}
		}
	}
}

/* ------------------------------------------------------------------ */
/* 経路のコミット / 除去                                               */
/* ------------------------------------------------------------------ */

/** ルート結果をグリッドへ反映する */
function commitPath(grid: Grid, link: GLink, res: RouteResult, fromPort: GPort, toPort: GPort): void {
	const convSet = new Set(res.conversions.map((c) => key(c.x, c.y)));
	link.cells = res.cells;
	link.conversions = res.conversions;
	link.startDir = fromPort.dir;
	link.fromPort = fromPort;
	link.toPort = toPort;
	for (let i = 0; i < res.cells.length; i++) {
		const cell = res.cells[i]!;
		const entryDir = i === 0 ? fromPort.dir : res.cells[i - 1]!.dir;
		const from = OPPOSITE[entryDir];
		const to = cell.dir;
		const k = key(cell.x, cell.y);
		if (convSet.has(k)) {
			// 既存の直進ベルトをブリッジ化する: 既存軸はそのまま、新しい軸を直交させる
			const exist = grid.belts.get(k)!;
			const existVertical = exist.to === "top" || exist.to === "bottom";
			const bridge: BridgeCellInfo = existVertical
				? { vLink: exist.link, vFrom: exist.from, vTo: exist.to, hLink: link.id, hFrom: from, hTo: to }
				: { vLink: link.id, vFrom: from, vTo: to, hLink: exist.link, hFrom: exist.from, hTo: exist.to };
			grid.belts.delete(k);
			grid.bridges.set(k, bridge);
			grid.state[grid.idx(cell.x, cell.y)] = CELL_BRIDGE;
		} else {
			grid.belts.set(k, { link: link.id, from, to });
			grid.state[grid.idx(cell.x, cell.y)] = CELL_BELT;
		}
	}
}

/** リンクの経路をグリッドから取り除く (ブリッジは残りの軸のベルトに戻す) */
function removePath(grid: Grid, link: GLink): void {
	if (!link.cells) return;
	for (const cell of link.cells) {
		const k = key(cell.x, cell.y);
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

/* ------------------------------------------------------------------ */
/* 第2フェーズ: 配線                                                   */
/* ------------------------------------------------------------------ */

interface RouteContext {
	grid: Grid;
	infra: Infra;
	/** ポート使用量 (キー: inst 参照 + 面 + 座標 / src:供給点index) */
	portUse: Map<string, number>;
	stash: { x: number; y: number } | null;
	softRect: { x0: number; y0: number; x1: number; y1: number } | null;
	/** 供給チャネル (トランク列 + 全機械の入力ポート前面セル) */
	channelCells: Set<string>;
}

function instPortKey(inst: GInstance, side: "in" | "out", p: GPort): string {
	return `${instancesIndex.get(inst)}:${side}:${p.x},${p.y}`;
}

const instancesIndex = new Map<GInstance, number>();

function portCapacityOk(ctx: RouteContext, k: string, flow: number): boolean {
	return (ctx.portUse.get(k) ?? 0) + flow <= BELT_RATE + 1e-9;
}

function addPortUse(ctx: RouteContext, k: string, flow: number): void {
	ctx.portUse.set(k, (ctx.portUse.get(k) ?? 0) + flow);
}

/** 面の並び軸に沿ったポート座標 (上下の面なら x、左右の面なら y) */
function portAxisCoord(p: GPort): number {
	return p.dir === "top" || p.dir === "bottom" ? p.x : p.y;
}

/** 面の並び軸に沿った機械中心座標 */
function centerAxisCoord(inst: GInstance, vertical: boolean): number {
	return vertical ? inst.x + (inst.w - 1) / 2 : inst.y + (inst.h - 1) / 2;
}

/** 機械の入力/出力ポート一覧 (大域座標) */
function portsOf(inst: GInstance, side: "in" | "out"): GPort[] {
	const m = getMachine(inst.recipe.machineId);
	return globalPorts(m.w, m.h, side === "in" ? m.inputs : m.outputs, inst.x, inst.y, inst.rotation);
}

/**
 * リンク群の中での単調対応から、このリンクに指定されるポートを求める。
 * layout.ts の designatePort と同じ理論: 並行する段間リンク群で出発点の
 * 並び順と到着点の並び順が逆転すると、その逆転自体が交差 (ブリッジ) を
 * 強制する。割当て段階で単調対応を作り、ルーティングでは指定ポートを
 * 含むペアを優先して試す。指定は優先であって強制ではなく、指定ペアで
 * 引けない場合は従来の距離順に落ちる。
 * 段間リンクのみ。搬入は櫛形の経路形状で単調化が逆効果になるため対象外
 * (layout.ts の実測と同じ理由)。
 */
function designatePort(ctx: RouteContext, links: GLink[], link: GLink, side: "out" | "in"): GPort | null {
	const self = side === "out" ? link.from : link.to;
	if (!self) return null;
	const ports = portsOf(self, side);
	if (ports.length < 2) return null;
	const dir = ports[0]!.dir;
	if (!ports.every((p) => p.dir === dir)) return null;
	const vertical = dir === "top" || dir === "bottom";
	const siblings = links.filter(
		(l) =>
			l.kind === "stage" &&
			l.item === link.item &&
			(side === "out" ? l.from === self && (l.to?.placed ?? false) : l.to === self && (l.from?.placed ?? false)),
	);
	if (siblings.length < 2 || !siblings.includes(link)) return null;
	const sortedPorts = [...ports].sort((a, b) => portAxisCoord(a) - portAxisCoord(b) || a.x - b.x || a.y - b.y);
	const portIndex = new Map(sortedPorts.map((p, i) => [`${p.x},${p.y}`, i] as const));
	const items = siblings.map((l) => {
		const committed = side === "out" ? l.fromPort : l.toPort;
		const other = (side === "out" ? l.to : l.from)!;
		return {
			link: l,
			ord: l.id,
			target: centerAxisCoord(other, vertical),
			fixed: committed ? (portIndex.get(`${committed.x},${committed.y}`) ?? null) : null,
		};
	});
	items.sort((a, b) => a.target - b.target || a.ord - b.ord);
	const portCoords = sortedPorts.map(portAxisCoord);
	const blocked = new Set<number>();
	for (const it of items) if (it.fixed !== null) blocked.add(it.fixed);
	sortedPorts.forEach((p, i) => {
		if (!portCapacityOk(ctx, instPortKey(self, side, p), link.flow)) blocked.add(i);
	});
	const run = (useBounds: boolean): number[] | null => {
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
			blocked,
		);
	};
	const assign = run(true) ?? run(false);
	if (!assign) return null;
	const myIdx = items.findIndex((it) => it.link === link);
	const pi = assign[myIdx]!;
	return pi >= 0 ? sortedPorts[pi]! : null;
}

interface Pair {
	from: GPort;
	to: GPort;
	fromKey: string;
	toKey: string;
	/** 前面セル間マンハッタン距離 (リンクの「近さ」の基準。ポート間距離ではない) */
	dist: number;
}

/** 1リンクのポートペア列挙 (前面セル間距離つき) */
function enumeratePairs(ctx: RouteContext, link: GLink): Pair[] {
	const pairs: Pair[] = [];
	const pushPair = (from: GPort, to: GPort, fromKey: string, toKey: string): void => {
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

/**
 * 1リンクの最良経路を探す (コミットしない)。
 * ポートペアは「最初に引けた経路」ではなく、実際に引けた経路同士を
 * 実コストで比較して選ぶ (layout.ts と同じ選択理論)。搬入は外周
 * ペナルティの変種も候補にし、物理コスト (セル数 + ブリッジ換算) で
 * 比較する。外周回りは実際に短い/必要な場合にだけ選ばれる。
 */
function findRouteForLink(
	ctx: RouteContext,
	links: GLink[],
	link: GLink,
	maxCost: number,
): { res: RouteResult; pair: Pair } | null {
	const grid = ctx.grid;
	const pairs = enumeratePairs(ctx, link);
	if (pairs.length === 0) return null;
	// 短い局所リンクはトランク列を避け、幹線を供給と長距離リンクに空ける。
	// 長いリンク (供給・搬入・ループの正味など) はトランクを使ってよい。
	const anchorDist = link.from && link.to ? Math.abs(link.from.x - link.to.x) + Math.abs(link.from.y - link.to.y) : 999;
	const trunkPenalty = link.kind === "stage" && anchorDist < 25 ? 0.7 : 0;
	// 段間リンクは「生産者と消費者の前面セルを囲む回廊」の中に収める。
	// 前面行は全リンクが共有する1マス深さの資源で、回廊を外れて
	// 横走りするリンクが他リンクの落下セルを塞ぐのが競合の主因だった
	// (実測)。回廊外は強めのペナルティにして、必要な迂回だけを許す。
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
			y1: Math.min(PLOT_HEIGHT - 1, Math.max(...all.map((p) => p.y)) + margin),
		};
		outsidePenalty = 1.5;
	}
	// 段間リンクは単調対応で指定されたポートを優先する (誘導として残し、
	// 実コストで大きく負ける指定経路は押し切らない)
	const desFrom = link.kind === "stage" ? designatePort(ctx, links, link, "out") : null;
	const desTo = link.kind === "stage" ? designatePort(ctx, links, link, "in") : null;
	const penaltyOf = (pair: Pair): number =>
		(desFrom && (pair.from.x !== desFrom.x || pair.from.y !== desFrom.y) ? ORDER_PENALTY : 0) +
		(desTo && (pair.to.x !== desTo.x || pair.to.y !== desTo.y) ? ORDER_PENALTY : 0);
	// 搬入は外周ペナルティを変種として候補生成し、物理コストで比較する。
	// 段間・供給・余りは単一のペナルティで、選択コストは経路コスト +
	// ブリッジ換算 + 指定ペナルティ (共有セレクターの既定)。
	const isDelivery = link.kind === "delivery";
	const outsideVariants = isDelivery ? [1.5, 0.15, 0] : [outsidePenalty];
	interface Cand {
		pair: Pair;
		outside: number;
	}
	const candidates: RouteCandidate<Cand>[] = [];
	// ポートペアは全て試す (上限48): 近いペアがポート容量で埋まって
	// いても、遠いペアなら引けることがある。16で打ち切ると高密度時に
	// 「経路はあるのに引けない」が頻発した (実測)。
	for (const pair of pairs.slice(0, 48)) {
		for (const outside of outsideVariants) {
			candidates.push({ value: { pair, outside }, lowerBound: pair.dist + penaltyOf(pair), penalty: penaltyOf(pair) });
		}
	}
	const best = selectBestRoute<Cand, RouteResult>(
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
			},
		},
	);
	if (!best) return null;
	return { res: best.route, pair: best.candidate.value.pair };
}

/** 1リンクの配線を試す。成功したら true */
function tryRouteLink(ctx: RouteContext, links: GLink[], link: GLink, maxCost: number): boolean {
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

/** リンクの配線を解除し、ポート使用量を戻す (供給点の予約は割り当て時に確定済みで、解除では戻さない) */
function releaseLink(ctx: RouteContext, link: GLink): void {
	if (!link.cells) return;
	removePath(ctx.grid, link);
	if (link.fromKey) addPortUse(ctx, link.fromKey, -link.flow);
	if (link.toKey) addPortUse(ctx, link.toKey, -link.flow);
	link.fromKey = null;
	link.toKey = null;
}

/** 供給点の割り当て: 消費者の実位置に最も近い、アイテムが合う供給点を選ぶ */
function assignSources(ctx: RouteContext, links: GLink[]): void {
	const supplies = links.filter((l) => l.kind === "supply" && l.to);
	// 消費者の位置順 (上流=段の深い順ではなく、座標順) に割り当てると、
	// スパイン上の供給点と機械の並びが対応して交差が減る
	supplies.sort((a, b) => a.to!.y - b.to!.y || a.to!.x - b.to!.x);
	for (const link of supplies) {
		let best: SourcePort | null = null;
		let bestDist = Infinity;
		for (const s of ctx.infra.sources) {
			if (s.item !== null && s.item !== link.item) continue;
			if (s.remaining < link.flow - 1e-9) continue;
			const d = Math.abs(s.port.x - link.to!.x) + Math.abs(s.port.y - link.to!.y);
			if (d < bestDist) {
				bestDist = d;
				best = s;
			}
		}
		if (best) {
			best.item = link.item;
			// 割り当てた時点で残量を予約する。予約しないと同じ供給点が
			// 複数リンクに重ねて割り当てられ、2本目以降が必ず失敗する。
			best.remaining -= link.flow;
			link.source = best;
		}
	}
}

/** 全配線を剥がす (機械とインフラの固体は残る) */
function clearAllRoutes(ctx: RouteContext, links: GLink[]): void {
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

interface RouteSnapshot {
	state: Uint8Array;
	belts: Map<string, BeltCellInfo>;
	bridges: Map<string, BridgeCellInfo>;
	portUse: Map<string, number>;
	linkStates: {
		link: GLink;
		cells: GLink["cells"];
		conversions: GLink["conversions"];
		startDir: GLink["startDir"];
		fromPort: GLink["fromPort"];
		toPort: GLink["toPort"];
		fromKey: string | null;
		toKey: string | null;
	}[];
	usedFlags: boolean[];
	failures: number;
	totalCells: number;
}

function snapshotRoutes(ctx: RouteContext, links: GLink[]): RouteSnapshot {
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
			toKey: link.toKey,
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
		totalCells,
	};
}

function restoreRoutes(ctx: RouteContext, snap: RouteSnapshot): void {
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

/** 1パス分の配線 (失敗したリンクを優先し、種類順 -> 距離順) */
function routePass(ctx: RouteContext, links: GLink[], failedFirst: ReadonlySet<GLink>, maxCost: number): void {
	const kindRank = (l: GLink): number => (l.kind === "supply" ? 0 : l.kind === "stage" ? 1 : l.kind === "delivery" ? 2 : 3);
	const anchorDist = (l: GLink): number => {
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
		// 供給は近い順、段間は短い順 (回廊が狭く最も制約の強いものを先に)
		return anchorDist(a) - anchorDist(b);
	});
	for (const l of ordered) {
		const mc = l.kind === "supply" || l.kind === "surplus" ? maxCost * 2 : l.kind === "delivery" ? maxCost * 3 : maxCost;
		tryRouteLink(ctx, links, l, mc);
	}
}

/**
 * 全リンクの配線。初回パスは 供給 -> 段間 -> 搬入 -> 余り の順
 * (トランク列を幹線として先に確保し、段間はブリッジで適応させる)。
 * それでも残る失敗は「剥がして引き直す」反復で救う: ベルトは排他資源で、
 * 貪欲な逐次配線は自分の描いた線で後のリンクを封じてしまう (実測では
 * 失敗リンクの9割近くがこの競合だった)。失敗リンクを次ラウンドで
 * 最優先にし、全ラウンド中の最良 (失敗数最小) を保持する。
 */
function routeAll(ctx: RouteContext, links: GLink[], maxCost = 220): void {
	routePass(ctx, links, new Set(), maxCost);
	let best = snapshotRoutes(ctx, links);
	for (let round = 0; round < 5 && best.failures > 0; round++) {
		const failed = new Set(links.filter((l) => !l.cells));
		clearAllRoutes(ctx, links);
		routePass(ctx, links, failed, maxCost);
		const snap = snapshotRoutes(ctx, links);
		if (snap.failures < best.failures || (snap.failures === best.failures && snap.totalCells < best.totalCells)) {
			best = snap;
		} else {
			restoreRoutes(ctx, best);
		}
	}
	if (links.some((l) => !l.cells)) {
		// 現在のグリッドが最良でない場合は最良に戻す
		const cur = snapshotRoutes(ctx, links);
		if (cur.failures > best.failures) restoreRoutes(ctx, best);
	}
	// 局所リップアップ: 失敗リンクの回廊を塞いでいる配線だけを剥がし、
	// 失敗リンクを先に通してから剥がした側を引き直す。全剥がしの反復が
	// 同じ衝突を再生産する場合でも、衝突相手を直接動かせる。
	for (let round = 0; round < 3; round++) {
		let progressed = false;
		for (const f of links.filter((l) => !l.cells)) {
			if (ripUpForLink(ctx, links, f, maxCost)) progressed = true;
		}
		if (!progressed) break;
	}
}

/**
 * 配置完了後の生産者再割当て (未配線の段間リンクのみ)。
 * リンクの生産者は配置前に段順で決まるため、配置幾何と合わない割当てが
 * 残る (layout.ts と同じ問題。同レシピの生産者は供給量が等しく互換)。
 * goalbuild では全供給スロットが段間・搬入・余りに割り当て済みのため、
 * 片側だけの差し替えはできない。代わりに同アイテムの段間リンク2本の
 * 生産者を交換し、合計の実ルーティングコストが下がる場合だけ採用する。
 * どちらか一方が未配線の組だけを対象にし、交換後に両方引けなければ
 * 全体を元に戻す。
 */
function reassignProducers(ctx: RouteContext, links: GLink[], maxCost: number): void {
	const stageLinks = links.filter((l) => l.kind === "stage" && l.from && l.to && l.from.placed && l.to.placed);
	if (stageLinks.length < 2) return;
	/** 2機械の前面セル間マンハッタン距離の最小値 (プローブの事前絞り込み用) */
	const frontGap = (a: GInstance, b: GInstance): number => {
		let best = Infinity;
		for (const fp of portsOf(a, "out")) {
			for (const tp of portsOf(b, "in")) best = Math.min(best, frontDist(fp, tp));
		}
		return best;
	};
	let probes = 0;
	/** 生産者を仮に差し替えたリンクの実ルーティングコスト (引けなければ Infinity)。コミットしない */
	const probeCost = (producer: GInstance, link: GLink): number => {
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
			if (link.cells) continue; // 未配線のリンクが起点
			if (probes > 400) return;
			const cur = link.from!;
			// 候補は同レシピの別個体が生産者の段間リンクだけ。幾何が
			// 明らかに遠い候補はプローブするまでもなく対象外にする
			const cands = stageLinks.filter(
				(other) =>
					other !== link &&
					other.from !== cur &&
					other.from!.recipe === cur.recipe &&
					other.from!.recipe.producedItemId === link.item &&
					frontGap(other.from!, link.to!) < frontGap(cur, link.to!),
			);
			for (const other of cands) {
				if (probes > 400) return;
				const otherProducer = other.from!;
				// 両リンクを剥がした状態で、現状の組合せと交換後の組合せの
				// 合計コストをプローブする (剥がさずに測ると、配線済みの
				// 側が自分のベルトを障害物として見てしまうため)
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

/** 失敗リンク1本のための局所リップアップ。成功したら true */
function ripUpForLink(ctx: RouteContext, links: GLink[], f: GLink, maxCost: number): boolean {
	// 回廊: 始点・終点の前面セルの外接 (+1)
	const pts: { x: number; y: number }[] = [];
	const pushFronts = (inst: GInstance, side: "in" | "out"): void => {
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
		(l) => l !== f && l.cells && l.cells.some((c) => c.x >= x0 && c.x <= x1 && c.y >= y0 && c.y <= y1),
	);
	if (blockers.length === 0 || blockers.length > 5) return false;
	// 巻き戻しは全体スナップショットで正確に行う (ブリッジの相互交差が
	// あると、経路単位の再コミットは相手軸のベルトが無い状態に当たる)
	const before = snapshotRoutes(ctx, links);
	for (const b of blockers) releaseLink(ctx, b);
	if (!tryRouteLink(ctx, links, f, maxCost * 2)) {
		restoreRoutes(ctx, before);
		return false;
	}
	// 剥がした側を引き直す。全て戻れば成功、戻らなければ全体を元に戻す
	for (const b of blockers) {
		if (!tryRouteLink(ctx, links, b, maxCost * 2)) {
			restoreRoutes(ctx, before);
			return false;
		}
	}
	return true;
}

/* ------------------------------------------------------------------ */
/* 第3フェーズ: 機械の移動・回転と配線を一体で評価する局所改良          */
/* ------------------------------------------------------------------ */

/**
 * 機械1台の移動・回転を試し、影響するリンク (その機械に接続するリンクと、
 * 移動先の矩形に経路が掛かるリンク) を引き直して全体コストで評価する。
 * 改善した場合だけ採用する。コスト = 未配線リンク x 100000 + ベルト
 * セル数 + ブリッジ x 4 + 機械外接面積 x 0.25。
 */
function improveLayout(ctx: RouteContext, instances: GInstance[], links: GLink[], budgetMs: number): void {
	const grid = ctx.grid;
	const startedAt = Date.now();
	const machineBBoxArea = (): number => {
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
	const beltCellsTotal = (): number => links.reduce((s, l) => s + (l.cells ? l.cells.length : 0), 0);
	const unroutedTotal = (): number => links.filter((l) => !l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true)).length;
	const totalCost = (): number => unroutedTotal() * 100000 + beltCellsTotal() + grid.bridges.size * 4 + machineBBoxArea() * 0.25;

	/** 他の機械の入力ポート前面セルを覆う矩形か */
	const coversOthersFront = (self: GInstance, x: number, y: number, w: number, h: number): boolean => {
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
		// 未配線リンクを持つ機械を先に動かす
		const order = [...instances.filter((i) => i.placed)].sort((a, b) => {
			const ua = links.some((l) => !l.cells && (l.from === a || l.to === a)) ? 0 : 1;
			const ub = links.some((l) => !l.cells && (l.from === b || l.to === b)) ? 0 : 1;
			return ua - ub;
		});
		for (const inst of order) {
			if (Date.now() - startedAt >= budgetMs) break;
			const m = getMachine(inst.recipe.machineId);
			const moves: { dx: number; dy: number; rotation: Rotation }[] = [];
			for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [4, 0], [-4, 0], [0, 4], [0, -4], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
				moves.push({ dx, dy, rotation: inst.rotation });
			}
			for (const rotation of [90, 180, 270] as Rotation[]) {
				if (rotation !== inst.rotation) moves.push({ dx: 0, dy: 0, rotation });
			}
			for (const move of moves) {
				if (Date.now() - startedAt >= budgetMs) break;
				const nx = inst.x + move.dx;
				const ny = inst.y + move.dy;
				const { w: nw, h: nh } = getRotatedDimensions(m.w, m.h, move.rotation);
				if (nx === inst.x && ny === inst.y && move.rotation === inst.rotation) continue;
				// 影響リンク: 自分に接続するリンク + 移動先矩形に経路が掛かるリンク
				const affected = links.filter(
					(l) =>
						l.from === inst ||
						l.to === inst ||
						(l.cells !== null && l.cells.some((c) => c.x >= nx && c.x < nx + nw && c.y >= ny && c.y < ny + nh)),
				);
				// 巻き戻しは全体スナップショットで正確に行う。リンク単位の
				// 再コミットは、試行中に他リンクが作ったブリッジと競合して
				// グリッドを壊すことがあった (実測: 宙に浮いたブリッジ軸)。
				const before = snapshotRoutes(ctx, links);
				const beforeCost = totalCost();
				const old = { x: inst.x, y: inst.y, rotation: inst.rotation, w: inst.w, h: inst.h };
				for (const l of affected) releaseLink(ctx, l);
				// 自分の旧矩形を空けてから候補を検証する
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
					break; // この機械はひとまず確定し、次の機械へ
				}
				// 巻き戻し (グリッドと全リンクを試行前の状態へ)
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

/* ------------------------------------------------------------------ */
/* 送電                                                                */
/* ------------------------------------------------------------------ */

function placePower(grid: Grid, instances: GInstance[], stash: { x: number; y: number } | null): { pylons: { facility: PowerLine; x: number; y: number }[]; uncovered: string[] } {
	interface Target {
		x: number;
		y: number;
		w: number;
		h: number;
		label: string;
	}
	const targets: Target[] = instances
		.filter((i) => i.placed)
		.map((i) => ({ x: i.x, y: i.y, w: i.w, h: i.h, label: getMachine(i.recipe.machineId).name }));
	if (stash) targets.push({ x: stash.x, y: stash.y, w: PROTOCOL_STASH.w, h: PROTOCOL_STASH.h, label: PROTOCOL_STASH.name });
	const covers = (px: number, py: number, pw: number, ph: number, r: number, t: Target): boolean => {
		const rx0 = px - r;
		const ry0 = py - r;
		const rx1 = px + pw - 1 + r;
		const ry1 = py + ph - 1 + r;
		return t.x <= rx1 && t.x + t.w - 1 >= rx0 && t.y <= ry1 && t.y + t.h - 1 >= ry0;
	};
	const pylons: { facility: PowerLine; x: number; y: number }[] = [];
	const uncovered = new Set(targets);
	for (const kind of [ELECTRIC_PYLON, RELAY_TOWER]) {
		while (uncovered.size > 0) {
			let bestPos: { x: number; y: number; covered: Target[] } | null = null;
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

/* ------------------------------------------------------------------ */
/* ベルト施設への変換                                                   */
/* ------------------------------------------------------------------ */

function beltConfig(from: Direction, to: Direction): { rotation: Rotation; patternIndex: number } {
	for (const rotation of [0, 90, 180, 270] as Rotation[]) {
		for (let i = 0; i < BELT.patterns.length; i++) {
			const conn = BELT.patterns[i]![0]!;
			if (rotateDirection(conn.from, rotation) === from && rotateDirection(conn.to, rotation) === to) {
				return { rotation, patternIndex: i };
			}
		}
	}
	return { rotation: 0, patternIndex: 0 };
}

function bridgeRotation(vTo: Direction, hTo: Direction): Rotation {
	// rot0: 縦=上・横=右 / rot90: 縦=下・横=右 / rot180: 縦=下・横=左 / rot270: 縦=上・横=左
	if (vTo === "top" && hTo === "right") return 0;
	if (vTo === "bottom" && hTo === "right") return 90;
	if (vTo === "bottom" && hTo === "left") return 180;
	return 270;
}

/* ------------------------------------------------------------------ */
/* 組み立て                                                            */
/* ------------------------------------------------------------------ */

function assemble(
	plan: ProductionPlan,
	instances: GInstance[],
	links: GLink[],
	ctx: RouteContext,
	infra: Infra,
	stash: { x: number; y: number } | null,
	pylons: { facility: PowerLine; x: number; y: number }[],
	violations: string[],
): LayoutResult {
	const facilities: PlacedFacility[] = [...infra.facilities];
	// 使われた搬出口だけを施設として残す
	const usedUnloaders = new Set<PlacedFacility>();
	for (const l of links) {
		if (l.kind === "supply" && l.cells && l.source?.unloader) usedUnloaders.add(l.source.unloader);
	}
	for (const pf of usedUnloaders) facilities.push(pf);
	if (stash) facilities.push({ facility: PROTOCOL_STASH, x: stash.x, y: stash.y, rotation: 0 });
	const machines: MachineInstance[] = [];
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
			surplusRate: inst.surplusRate,
		});
	}
	for (const [k, info] of ctx.grid.belts) {
		const [x, y] = k.split(",").map(Number) as [number, number];
		const cfg = beltConfig(info.from, info.to);
		facilities.push({ facility: BELT, x, y, rotation: cfg.rotation, conveyorPatternIndex: cfg.patternIndex });
	}
	for (const [k, info] of ctx.grid.bridges) {
		const [x, y] = k.split(",").map(Number) as [number, number];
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
	const connections: ConnectionRecord[] = [];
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
		violations,
	};
}

/* ------------------------------------------------------------------ */
/* 本体                                                                */
/* ------------------------------------------------------------------ */

export interface GoalBuildOptions {
	/** 第3フェーズ (局所改良) の時間予算 (ms)。既定は台数に応じて最大 12 秒 */
	improveMs?: number;
}


/** 大規模プラン (ゴール起点ビルダーの担当範囲) か */
export function isGoalScale(plan: ProductionPlan): boolean {
	if (plan.totalMachines > 40) return true;
	// 必要供給スロットが核心の出力ポート数を超える規模も、ハブ網での
	// 供給分配が前提になるため本ビルダーが担当する
	let slots = 0;
	for (const rp of plan.recipes) {
		const perMachine = recipeRate(rp.recipe);
		for (const ing of rp.recipe.ingredients) {
			const raw = plan.rawInputs.find((r) => r.item === ing.itemId);
			if (!raw) continue;
			const perInstance = (ing.count / rp.recipe.producedCount) * perMachine * rp.utilization;
			slots += rp.count * Math.ceil(perInstance / BELT_RATE - 1e-9);
		}
	}
	return slots > AGREEMENT_CORE.outputs.length;
}

/** ゴール起点ビルダーで1プラン分のレイアウトを作る */
export function buildGoalLayout(plan: ProductionPlan, options: GoalBuildOptions = {}): LayoutResult {
	const stages = computeStages(plan);
	const instances: GInstance[] = [];
	instancesIndex.clear();
	for (const rp of plan.recipes) {
		const m = getMachine(rp.recipe.machineId);
		for (let i = 0; i < rp.count; i++) {
			const inst: GInstance = {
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
				placed: false,
			};
			instancesIndex.set(inst, instances.length);
			instances.push(inst);
		}
	}
	const links = buildLinks(plan, instances);

	const grid = new Grid();
	const infra = placeInfra(grid);

	// 第1フェーズ: 機械だけをゴールから逆向きに置く
	placeMachines(grid, plan, instances, links);

	// 貯蔵箱 (余りがある場合だけ、核心の下面ポートの左下に置く)
	let stash: { x: number; y: number } | null = null;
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

	// 機械外接 + 余白を配線のソフト矩形にする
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
	// 供給チャネル: トランク列の全セル + 全機械の入力ポート前面セル
	const channelCells = new Set<string>();
	for (const tx of TRUNK_COLS) {
		for (let y = 0; y < PLOT_HEIGHT; y++) channelCells.add(key(tx, y));
	}
	for (const inst of instances) {
		if (!inst.placed) continue;
		const m = getMachine(inst.recipe.machineId);
		for (const p of globalPorts(m.w, m.h, m.inputs, inst.x, inst.y, inst.rotation)) {
			channelCells.add(key(p.x + DIR_DELTA[p.dir].dx, p.y + DIR_DELTA[p.dir].dy));
		}
	}
	const ctx: RouteContext = {
		grid,
		infra,
		portUse: new Map(),
		stash,
		softRect: sx1 >= sx0 ? { x0: Math.max(0, sx0 - 3), y0: Math.max(0, sy0 - 3), x1: Math.min(PLOT_WIDTH - 1, sx1 + 3), y1: Math.min(PLOT_HEIGHT - 1, sy1 + 3) } : null,
		channelCells,
	};

	// 供給点の割り当ては消費者の実位置が決まった後に行う
	assignSources(ctx, links);

	// 第2フェーズ: 配線
	routeAll(ctx, links);

	// 配置完了後の生産者再割当て (未配線の段間リンクの生産者を、幾何に
	// 合う同レシピの生産者と交換する。layout.ts と同じ理論)
	reassignProducers(ctx, links, 220);

	// 第3フェーズ: 機械の移動・回転と配線を一体で評価する局所改良
	const improveMs = options.improveMs ?? Math.min(12000, Math.max(0, plan.totalMachines * 130));
	if (improveMs > 0) improveLayout(ctx, instances, links, improveMs);

	// 改良後も未配線のリンクを、コスト上限を広げて最後にもう一度試す
	for (const l of links) {
		if (!l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true)) tryRouteLink(ctx, links, l, 700);
	}

	// 送電
	const { pylons, uncovered } = placePower(grid, instances, stash);

	// 違反の集計 (旧ソルバーと同じ文言で、検証側の分類に乗せる)
	const violations: string[] = [];
	for (const inst of instances) {
		if (!inst.placed) violations.push(`機械を配置できませんでした: ${getMachine(inst.recipe.machineId).name}`);
	}
	for (const l of links) {
		if (l.cells) continue;
		if (l.kind === "stage" && l.from && l.to) {
			violations.push(
				`段間接続を配置できませんでした: ${itemName(l.item)} (${getMachine(l.from.recipe.machineId).name} -> ${getMachine(l.to.recipe.machineId).name})`,
			);
		} else if (l.kind === "supply" && l.to) {
			violations.push(`鉱石供給ラインを配置できませんでした: ${itemName(l.item)} -> ${getMachine(l.to.recipe.machineId).name}`);
		} else if (l.kind === "delivery") {
			violations.push(`搬入接続を配置できませんでした: ${itemName(l.item)}`);
		} else if (l.kind === "surplus") {
			violations.push(`余りの搬出ラインを配置できませんでした: ${itemName(l.item)}`);
		}
	}
	// 流量の自己検査: 各機械の各素材について、届いた量が必要量に足りるか
	for (const inst of instances) {
		if (!inst.placed) continue;
		for (const ing of inst.recipe.ingredients) {
			const required = (ing.count / inst.recipe.producedCount) * recipeRate(inst.recipe) * inst.utilization;
			let delivered = 0;
			for (const l of links) {
				if (l.to === inst && l.item === ing.itemId && l.cells) delivered += l.flow;
			}
			if (delivered < required - 1e-6) {
				violations.push(
					`材料が不足しています: ${getMachine(inst.recipe.machineId).name} には ${itemName(ing.itemId)} が ${required.toFixed(3)}/s 必要なのに ${delivered.toFixed(3)}/s しか届いていません`,
				);
			}
		}
	}
	for (const label of uncovered) {
		violations.push(`送電範囲に収められない施設があります: ${label}`);
	}

	return assemble(plan, instances, links, ctx, infra, stash, pylons, violations);
}

/** 完成 (厳密監査0件かつ区画内) か */
function isComplete(result: LayoutResult): boolean {
	return result.width <= PLOT_WIDTH && result.height <= PLOT_HEIGHT && auditLayout(result).length === 0;
}

/**
 * 大規模プランの入口: まず指定レートそのものの完成を目指し、完成しない
 * 場合は基本単位の約数ライン (区画内に収まる完結単位) に落として返す。
 * 約数ラインも完成しない場合に限り、未完成の配置をそのまま返す
 * (呼び出し側で「未完成」と明示する前提)。
 */
export function buildGoalLayoutWithFallback(plan: ProductionPlan): LayoutResult {
	const full = buildGoalLayout(plan);
	if (isComplete(full)) return full;
	const requestedPerMin = plan.requestedRate * 60;
	const unitPerMin = plan.unitRate * 60;
	const ladder: number[] = [];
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
			result.fallbackNote =
				`指定レート ${Math.round(requestedPerMin * 10) / 10}個/分は1区画 (${PLOT_WIDTH}x${PLOT_HEIGHT}) に収まる完成形が得られませんでした (未解決の問題 ${unrouted}件)。` +
				`区画内に収まる ${Math.round(rate * 10) / 10}個/分の単位ラインを表示しています。指定レートには区画を分けるか、供給点を分けた複数ラインで構成してください。`;
			return result;
		}
	}
	return full;
}
