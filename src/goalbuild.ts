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
import { getPlantLoop, planProduction, planProductionExact, type ProductionPlan } from "./engine";
import type { Direction, PlacedFacility, PowerLine, Rotation } from "./facilities_data";
import type { ConnectionRecord, LayoutResult, MachineInstance } from "./layout";
import {
	BRIDGE_COST,
	BRIDGE_FLAG,
	BRIDGE_SELECT_EXTRA,
	DIR_DELTA,
	OPPOSITE,
	ORDER_PENALTY,
	frontCell,
	frontDist,
	monotoneMatch,
	searchRoute,
	selectBestRouteSteps,
	type EnterCell,
	type RouteCandidate,
} from "./router";
import { getRotatedDimensions, rotateDirection, rotatePort } from "./utils";
import { activeNow, mapSteps, runStepsSync, type ProgressSteps } from "./progress";
import { completeFixedHub, hubPattern, type HubPatternId } from "./hub";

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
	/**
	 * 配置・配線を許す範囲の一辺。マップ固定サイズ (areaSide) が
	 * あればそれ、無ければ区画上限。固定80のまま配線すると、小さい
	 * マップでもベルトが範囲外へ逃げて外接が膨らむ (アンカー固定)。
	 * セル配列のストライドは PLOT_WIDTH のままにし、範囲判定だけを
	 * w/h で行う。
	 */
	readonly w: number;
	readonly h: number;
	/** 供給トランク列。核心位置から導出する (placeInfra が設定) */
	trunkCols: ReadonlySet<number> = new Set();
	constructor(side: number = PLOT_WIDTH) {
		this.w = Math.min(PLOT_WIDTH, Math.max(16, side));
		this.h = Math.min(PLOT_HEIGHT, Math.max(16, side));
	}
	/** 協約核心の位置と搬入専用列 (placeInfra が設定する) */
	coreX = CORE_X;
	deliveryColX = DELIVERY_COL_X;
	readonly state = new Uint8Array(PLOT_WIDTH * PLOT_HEIGHT);
	/** 機械を置けないセル (インフラ前面・搬入予約など) */
	readonly machineBlock = new Uint8Array(PLOT_WIDTH * PLOT_HEIGHT);
	readonly belts = new Map<string, BeltCellInfo>();
	readonly bridges = new Map<string, BridgeCellInfo>();

	idx(x: number, y: number): number {
		return y * PLOT_WIDTH + x;
	}

	inBounds(x: number, y: number): boolean {
		return x >= 0 && y >= 0 && x < this.w && y < this.h;
	}

	at(x: number, y: number): number {
		return this.state[this.idx(x, y)]!;
	}

	setSolidRect(x: number, y: number, w: number, h: number): void {
		for (let dy = 0; dy < h; dy++) {
			for (let dx = 0; dx < w; dx++) {
				if (this.inBounds(x + dx, y + dy)) this.state[this.idx(x + dx, y + dy)] = CELL_SOLID;
			}
		}
	}

	clearRect(x: number, y: number, w: number, h: number): void {
		for (let dy = 0; dy < h; dy++) {
			for (let dx = 0; dx < w; dx++) {
				if (this.inBounds(x + dx, y + dy)) this.state[this.idx(x + dx, y + dy)] = CELL_FREE;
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
		if (x < 0 || y < 0 || x + w > this.w || y + h > this.h) return false;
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
	trunkCols?: ReadonlySet<number>;
	/** セルごとの追加コスト (呼び出し側の都合によるペナルティ) */
	cellPenalty?: ReadonlyMap<string, number> | null;
	/** 交渉型配線の緩和探索: 既存ベルト/ブリッジも高コストで通れる */
	relaxed?: boolean;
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
			if (!delivery && x === grid.deliveryColX) return -1; // 搬入専用列
			if (!delivery && y === CORE_FRONT_ROW_Y && x >= grid.coreX) return -1; // 搬入の最終アプローチ行
			let cost = 1;
			if (soft && (x < soft.x0 || x > soft.x1 || y < soft.y0 || y > soft.y1)) cost += outsidePenalty;
			if ((opts.trunkCols ?? grid.trunkCols).has(x)) cost += opts.trunkPenalty ?? 0;
			if (opts.supplyChannel && !(opts.channelCells?.has(key(x, y)) ?? false)) cost += 1.2;
			return cost;
		}
		if (opts.relaxed && (st === CELL_BELT || st === CELL_BRIDGE)) return 6;
		if (st === CELL_BELT) {
			const info = grid.belts.get(key(x, y));
			if (!info) return -1;
			// 直進ベルトだけがブリッジで跨げる (ターンベルトは跨げない)
			if (OPPOSITE[info.from] !== info.to) return -1;
			const axisVertical = info.to === "top" || info.to === "bottom";
			const travelVertical = travelDir === "top" || travelDir === "bottom";
			if (axisVertical === travelVertical) return -1;
			return BRIDGE_COST + BRIDGE_FLAG;
		}
		return -1; // SOLID / BRIDGE は進入不可
	};

	return searchRoute(enter, startX, startY, startDir, goalX, goalY, goalDir, {
		bounds: { minX: 0, maxX: grid.w - 1, minY: 0, maxY: grid.h - 1 },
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
 *   供給だけを正味の消費者へ回す。種の供給は採種機ごとに交互に割り当て、
 *   各採種機が戻り+正味の独立ループ組を持つ並列構成にする (倍化
 *   カスケードにしない)。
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
		if (s) {
			push({ kind: "stage", item, flow: demand.flow, from: s.inst, to: demand.consumer });
			return true;
		}
		// 同量スロットが無い場合は供給スロットを分割して需要を満たす。
		// 非釣合構成 (稼働率100%でない台数切り上げ構成) では端数
		// スロットが残り、同量一致だけでは需要が未割当になる。
		const total = pool.reduce((sum, x) => sum + x.flow, 0);
		if (total < demand.flow - 1e-9) return false;
		let remaining = demand.flow;
		while (remaining > 1e-9 && pool.length > 0) {
			const slot = pool[0]!;
			const flow = Math.min(slot.flow, remaining);
			push({ kind: "stage", item, flow, from: slot.inst, to: demand.consumer });
			slot.flow -= flow;
			remaining -= flow;
			if (slot.flow <= 1e-9) pool.shift();
		}
		return remaining <= 1e-9;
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
		// 種の供給スロットは採種機ごとに交互に並べる。台順のまま逐次に
		// 突き合わせると、先の採種機が「戻り専用の栽培機」だけを養い、
		// 次の採種機が「正味専用の栽培機」だけを養う倍化カスケード
		// (種を育てて種にしてまた育てる直列構造) になる。交互にすると
		// 各採種機が戻り1台+正味1台の独立したループ組を持ち、需要増には
		// ループの並列追加で応える形になる (layout.ts のペアリングと同型)。
		const seedSlotsByPicker = new Map<GInstance, Slot[]>();
		for (const s of [...(suppliesByItem.get(seedItem) ?? [])].sort((a, b) => byStageIndex(a.inst, b.inst))) {
			const list = seedSlotsByPicker.get(s.inst) ?? [];
			list.push(s);
			seedSlotsByPicker.set(s.inst, list);
		}
		const seedPool: Slot[] = [];
		for (let round = 0; ; round++) {
			let added = false;
			for (const list of seedSlotsByPicker.values()) {
				if (round < list.length) {
					seedPool.push(list[round]!);
					added = true;
				}
			}
			if (!added) break;
		}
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
	coreX: number;
}

function placeInfra(grid: Grid, blockTrunks = true, supplySlots = 30, coreX = CORE_X, supplySpines: number[] = [], hubPatternId?: HubPatternId): Infra {
	// 核心は機械群の右端近くに置く。右端固定 (x=70) だと小規模ラインでも
	// 外接幅が79に張り付き、占有面積が実態より大きくなる。
	grid.coreX = coreX;
	grid.deliveryColX = Math.min(grid.w - 1, coreX + AGREEMENT_CORE.w);
	// トランク列は基準区画 (80) の位置をマップ一辺へ比例させる。
	// 固定列のままだと小さいマップでは範囲外の列まで機械禁止・
	// 供給誘導に残り、クラスタ幅と無関係な余白を作る。
	// 小さいマップでは列数・位置が追随し、80では従来位置のまま。
	grid.trunkCols = new Set(
		[5, 24, 48, 68]
			.map((tx) => Math.round((tx * grid.w) / PLOT_WIDTH))
			.filter((tx) => tx > 0 && tx < grid.w && tx !== grid.deliveryColX),
	);
	// 供給スロット数に応じてハブスパインの長さを決める。核心の使える
	// 出力は左面3ポート (右面は搬入専用列に面して使えない) のため、
	// 残りを搬出口で賄う。搬出口は上辺と左辺に分け、左辺は消費者が
	// 下方に広がる大規模ラインでも近い供給点を持てるよう下まで伸ばす。
	// 以前は左辺が y=40 で止まり、下半分の原料消費者は上辺から何十マスも
	// 供給ベルトを引くしかなく、供給配線の失敗が集中していた。
	const pat = hubPattern(hubPatternId);
	const fixed = pat.placement === "fixed-perimeter";
	// 固定ハブは辺が決まっている: 中枢は上+左、サブは上1辺のみ。
	// 内部の供給スパイン (自由配置の形) は固定パターンでは置けない。
	if (fixed) supplySpines = [];
	const unloadersNeeded = Math.max(0, supplySlots - 3);
	// 固定ハブではスロットを選択肢として多めに用意する (部品は常設で
	// 上限も無く、使われなかった搬出口は除去される)。
	// 自由配置 (武陵) ではそうはいかない: 部品には個数上限があり、
	// 組み立て時の除去は「使われた最遠の搬出口より先」だけなので、
	// 遠い候補を選ぶたびに途中の部品が全部残る。候補を固定ハブの
	// L字そのままに16+10個も出すと、搬出口7個のラインで部品7個を
	// 消費する贅沢配置になる。自由配置では必要数+予備2個だけを
	// 上辺:左辺=6:4で分け、部品数はその分だけに抑える。
	const freeOffered = unloadersNeeded > 0 ? unloadersNeeded + 2 : 0;
	const topUnloaders = unloadersNeeded === 0
		? 0
		: fixed
			? (pat.edges.includes("left") ? 16 : Math.max(16, unloadersNeeded))
			: Math.ceil(freeOffered * 0.6);
	const leftUnloaders = unloadersNeeded === 0 || (fixed && !pat.edges.includes("left"))
		? 0
		: fixed
			? (supplySlots > 20 ? 18 : 10)
			: freeOffered - topUnloaders;
	// 固定ハブの部品列は核心位置ではなく辺いっぱいに常設される。
	// 核心のxで頭打ちすると、小さいマップ (その他40) では上辺搬出口
	// スロットが核心手前で止まり、原料供給が構造的に不足して完成しない。
	const topSections = fixed
		? Math.ceil(Math.max(0, grid.w - 4) / DEPOT_BUS_SECTION.w)
		: Math.min(Math.ceil(topUnloaders / 2), Math.max(1, Math.floor((coreX - 4) / DEPOT_BUS_SECTION.w)));
	const leftSections = Math.min(Math.ceil(leftUnloaders / 2), Math.max(0, Math.floor((grid.h - 4) / DEPOT_BUS_SECTION.w)));
	const facilities: PlacedFacility[] = [];
	const sources: SourcePort[] = [];

	// 倉庫連結ハブ基礎 (起点) と上辺スパイン
	facilities.push({ facility: DEPOT_BUS_PORT, x: 0, y: 0, rotation: 0 });
	grid.setSolidRect(0, 0, DEPOT_BUS_PORT.w, DEPOT_BUS_PORT.h);
	for (let i = 0, sx = 4; i < topSections; i++, sx += DEPOT_BUS_SECTION.w) {
		facilities.push({ facility: DEPOT_BUS_SECTION, x: sx, y: 0, rotation: 0 });
		grid.setSolidRect(sx, 0, DEPOT_BUS_SECTION.w, DEPOT_BUS_SECTION.h);
	}
	// 左辺スパイン (部品を 90 度回転して縦に連結)
	for (let i = 0, sy = 4; i < leftSections; i++, sy += DEPOT_BUS_SECTION.w) {
		facilities.push({ facility: DEPOT_BUS_SECTION, x: 0, y: sy, rotation: 90 });
		grid.setSolidRect(0, sy, DEPOT_BUS_SECTION.h, DEPOT_BUS_SECTION.w);
	}


	// 固定ハブの範囲内深さ2マスは端から端まで常設障害物。機械も
	// ベルトも置けないよう、区画いっぱいに予約する (補完時に重ならない)
	if (fixed && pat.edges.includes("top")) grid.setSolidRect(0, 0, grid.w, pat.insideDepth);
	if (fixed && pat.edges.includes("left")) grid.setSolidRect(0, 0, pat.insideDepth, grid.h);

	// 協約核心 (上辺スパインの右端下)
	facilities.push({ facility: AGREEMENT_CORE, x: coreX, y: CORE_Y, rotation: 0 });
	grid.setSolidRect(coreX, CORE_Y, AGREEMENT_CORE.w, AGREEMENT_CORE.h);
	for (const p of globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.outputs, coreX, CORE_Y, 0)) {
		sources.push({ kind: "core", port: p, item: null, remaining: BELT_RATE, unloader: null, used: false });
	}
	const deliveryPorts = globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.inputs, coreX, CORE_Y, 0)
		// 下面 (クラスタ側) を優先し、上面は予備
		.sort((a, b) => (a.dir === "bottom" ? 0 : 1) - (b.dir === "bottom" ? 0 : 1));

	// 倉庫搬出口スロット: 搬出口は幅3なので、部品8マスに2個 (6マス)
	// ではなく3マスピッチで詰めれば辺いっぱいに置ける。候補数は
	// 従来の意図数 (topUnloaders/leftUnloaders) までとし、置ける
	// 位置全体から等間隔に選んで辺の端まで分散させる。詰めずに
	// 左へ寄せると、辺の右半分が空いて供給が届かない。
	const spreadPick = (positions: number[], count: number): number[] => {
		if (positions.length <= count) return positions;
		if (count <= 1) return positions.slice(0, count);
		const picked: number[] = [];
		for (let i = 0; i < count; i++) {
			const p = positions[Math.round((i * (positions.length - 1)) / (count - 1))]!;
			if (!picked.includes(p)) picked.push(p);
		}
		return picked;
	};
	// 上辺スパインの下側 (回転0、ポートは下向き)。左辺スパインが
	// ある場合はその占有列 (x<4) を避ける。
	{
		const hubLen = 4 + topSections * DEPOT_BUS_SECTION.w;
		const positions: number[] = [];
		for (let ox = leftSections > 0 ? 4 : 0; ox + DEPOT_UNLOADER.w <= Math.min(grid.w, hubLen); ox += DEPOT_UNLOADER.w) {
			positions.push(ox);
		}
		for (const ox of spreadPick(positions, topUnloaders)) {
			const pf: PlacedFacility = { facility: DEPOT_UNLOADER, x: ox, y: 4, rotation: 0 };
			const port = globalPorts(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, DEPOT_UNLOADER.outputs, ox, 4, 0)[0]!;
			sources.push({ kind: "unloader", port, item: null, remaining: BELT_RATE, unloader: pf, used: false });
		}
	}
	// 左辺スパインの右側 (回転270、ポートは右向き)
	{
		const hubLen = 4 + leftSections * DEPOT_BUS_SECTION.w;
		const positions: number[] = [];
		for (let oy = 4; oy + DEPOT_UNLOADER.w <= Math.min(grid.h, hubLen); oy += DEPOT_UNLOADER.w) {
			positions.push(oy);
		}
		for (const oy of spreadPick(positions, leftUnloaders)) {
			const pf: PlacedFacility = { facility: DEPOT_UNLOADER, x: 4, y: oy, rotation: 270 };
			const port = globalPorts(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, DEPOT_UNLOADER.outputs, 4, oy, 270)[0]!;
			sources.push({ kind: "unloader", port, item: null, remaining: BELT_RATE, unloader: pf, used: false });
		}
	}
	// モジュール境界の供給スパイン: ハブ部品を縦に連結し、両側に搬出口を
	// 付ける。原料消費者が内側にあっても、供給は境界列から短く届く。
	// 上辺スパインに接する位置から下へ伸ばすため、基礎まで連結する。
	// ただしスパイン1本で部品を区画高さいっぱい (約9個) 消費する。
	// 自由配置の部品上限を超える候補は、監査で必ず落ちるうえ上限の
	// 贅沢使いになるため置かない (他候補で完成させる)。
	const spineSectionsEach = Math.floor((grid.h - 4) / DEPOT_BUS_SECTION.w);
	if (
		pat.sectionLimit !== null &&
		topSections + leftSections + supplySpines.length * spineSectionsEach > pat.sectionLimit
	) {
		supplySpines = [];
	}
	supplySpines = supplySpines.filter((hubX) => hubX - 1 >= 0 && hubX + 5 <= grid.w);
	if (supplySpines.length > 0) {
		for (const hubX of supplySpines) {
			for (let sy = 4; sy + DEPOT_BUS_SECTION.w <= grid.h; sy += DEPOT_BUS_SECTION.w) {
				facilities.push({ facility: DEPOT_BUS_SECTION, x: hubX, y: sy, rotation: 90 });
				grid.setSolidRect(hubX, sy, DEPOT_BUS_SECTION.h, DEPOT_BUS_SECTION.w);
				for (const oy of [sy + 1, sy + 4]) {
					const leftPf: PlacedFacility = { facility: DEPOT_UNLOADER, x: hubX - 1, y: oy, rotation: 90 };
					const leftPort = globalPorts(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, DEPOT_UNLOADER.outputs, hubX - 1, oy, 90)[0]!;
					sources.push({ kind: "unloader", port: leftPort, item: null, remaining: BELT_RATE, unloader: leftPf, used: false });
					const rightPf: PlacedFacility = { facility: DEPOT_UNLOADER, x: hubX + 4, y: oy, rotation: 270 };
					const rightPort = globalPorts(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, DEPOT_UNLOADER.outputs, hubX + 4, oy, 270)[0]!;
					sources.push({ kind: "unloader", port: rightPort, item: null, remaining: BELT_RATE, unloader: rightPf, used: false });
				}
			}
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
	grid.blockRect(grid.deliveryColX, 0, 1, grid.h);
	grid.blockRect(coreX, CORE_FRONT_ROW_Y, AGREEMENT_CORE.w, 1);
	// 供給トランク列: 機械を置かず、縦方向の幹線として空ける。
	// 帯状に詰めた機械群を供給ベルトが縦断するには、機械の無い列が
	// 要る (ユーザーの手組み構成でもトランク列が構造の背骨になっている)。
	if (blockTrunks) for (const tx of grid.trunkCols) grid.blockRect(tx, 0, 1, grid.h);

	return { facilities, sources, deliveryPorts, coreX };
}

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
/**
 * 機械配置 (第1フェーズ)。機械1台・候補1件の区切りで進捗を yield する。
 * fraction は大規模ビルド全体に対する配分 (配置は 0〜0.1) の中で、
 * 配置済み台数の割合で進む。
 */
function* placeMachinesLattice(grid: Grid, plan: ProductionPlan, instances: GInstance[], cols = 9, pitchX = 7, pitchY = 7, originX = 8, originY = 7): ProgressSteps<void> {
	const loopKind = new Map<Recipe, number>();
	for (const rp of plan.recipes) {
		const loop = getPlantLoop(rp.recipe.producedItemId);
		if (loop) {
			loopKind.set(loop.seedRecipe, 0);
			loopKind.set(loop.plantRecipe, 1);
		}
	}
	const ordered = [...instances].sort(
		(a, b) =>
			b.stage - a.stage ||
			(loopKind.get(a.recipe) ?? 2) - (loopKind.get(b.recipe) ?? 2) ||
			instances.indexOf(a) - instances.indexOf(b),
	);
	// cols/pitch/origin は引数で受ける
	let slot = 0;
	for (const inst of ordered) {
		const m = getMachine(inst.recipe.machineId);
		let done = false;
		while (!done && slot < cols * 12) {
			const x = originX + (slot % cols) * pitchX;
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
			stage: "機械配置",
			detail: `${instances.filter((i) => i.placed).length}/${instances.length}台`,
			fraction: (0.1 * instances.filter((i) => i.placed).length) / Math.max(1, instances.length),
		};
	}
}

function* placeMachinesBands(grid: Grid, plan: ProductionPlan, instances: GInstance[], gapX = 3, gapY = 4, originX = 8, maxX = 68, startY = 7, bandOrder = 0): ProgressSteps<void> {
	const loopKind = new Map<Recipe, number>();
	for (const rp of plan.recipes) {
		const loop = getPlantLoop(rp.recipe.producedItemId);
		if (loop) {
			loopKind.set(loop.seedRecipe, 0);
			loopKind.set(loop.plantRecipe, 1);
		}
	}
	interface Group {
		recipe: Recipe;
		stage: number;
		items: GInstance[];
		w: number;
		h: number;
		width: number;
	}
	const groups: Group[] = [];
	for (const rp of plan.recipes) {
		const items = instances.filter((i) => i.recipe === rp.recipe);
		if (items.length === 0) continue;
		const m = getMachine(rp.recipe.machineId);
		groups.push({
			recipe: rp.recipe,
			stage: items[0]!.stage,
			items,
			w: m.w,
			h: m.h,
			width: items.length * (m.w + gapX) - gapX,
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
	let band: Group[] = [];
	let bandWidth = 0;
	let bandHeight = 0;
	const flush = function* (): ProgressSteps<void> {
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
					stage: "機械配置",
					detail: `${instances.filter((i) => i.placed).length}/${instances.length}台`,
					fraction: (0.1 * instances.filter((i) => i.placed).length) / Math.max(1, instances.length),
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
		// 帯に収まらない大きなグループは単独帯として行を折り返す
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
					stage: "機械配置",
					detail: `${instances.filter((i) => i.placed).length}/${instances.length}台`,
					fraction: (0.1 * instances.filter((i) => i.placed).length) / Math.max(1, instances.length),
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

/**
 * 列配置: レシピ群を段の降順 (上流 -> 下流) に左から右へ列として並べ、
 * 群内は縦に積む。機械は90度回転し入力が左・出力が右になるため、
 * 段間リンクは列間のチャネルを通って横へ流れる。帯配置は段ごとに
 * 横帯を作るため、深さの違う分岐 (源石系は浅く鉄系・植物系は深い) で
 * 供給・段間リンクが帯を何段も縦断して長くなり、占有も膨らんだ。
 * 列配置では分岐が横に並ぶため、リンクは隣接列間の短い横移動が中心になる。
 * 群の積み高さが columnHeight を超える場合は副列へ折り返す。
 */
function* placeMachinesColumns(
	grid: Grid,
	plan: ProductionPlan,
	instances: GInstance[],
	columnHeight = 40,
	gapX = 2,
	gapY = 1,
	originX = 8,
	startY = 7,
): ProgressSteps<void> {
	const loopKind = new Map<Recipe, number>();
	for (const rp of plan.recipes) {
		const loop = getPlantLoop(rp.recipe.producedItemId);
		if (loop) {
			loopKind.set(loop.seedRecipe, 0);
			loopKind.set(loop.plantRecipe, 1);
		}
	}
	interface Group {
		recipe: Recipe;
		stage: number;
		items: GInstance[];
		w: number;
		h: number;
	}
	const groups: Group[] = [];
	for (const rp of plan.recipes) {
		const items = instances.filter((i) => i.recipe === rp.recipe);
		if (items.length === 0) continue;
		const m = getMachine(rp.recipe.machineId);
		const { w, h } = getRotatedDimensions(m.w, m.h, 90);
		groups.push({ recipe: rp.recipe, stage: items[0]!.stage, items, w, h });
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
					stage: "機械配置",
					detail: `${instances.filter((i) => i.placed).length}/${instances.length}台`,
					fraction: (0.1 * instances.filter((i) => i.placed).length) / Math.max(1, instances.length),
				};
			}
			x += group.w + gapX;
		}
	}
}

/**
 * 行配置: 段の降順 (上流 -> 下流) に機械を横へ詰め、右端で折り返す。
 * 帯配置はレシピ群を単位に帯を作るため、大きな群が帯を占有して高さが
 * 膨らんだ。行配置は群をまたいで行を埋めるため、同じ台数でも行数が減る。
 * 行間は配線チャネルとして gapY 行空ける。
 */
function* placeMachinesRows(
	grid: Grid,
	plan: ProductionPlan,
	instances: GInstance[],
	gapX = 2,
	gapY = 4,
	originX = 8,
	maxX = 68,
	startY = 7,
	orderMode = 0,
	subset?: GInstance[],
): ProgressSteps<void> {
	const loopKind = new Map<Recipe, number>();
	// 植物ループの独立組番号。buildLinks の結線 (種スロットを採種機ごとに
	// 交互に割り当て) では、採種機iが栽培機 i, i+採種機数, ... を養う。
	// 配置も同じ組で並べないと、結線だけ直しても画面上は採種機の列と
	// 栽培機の列が分かれたままで、独立ループに見えない (実測: 結線修正
	// 前後で配置ハッシュが完全一致した)。
	const loopGroup = new Map<GInstance, number>();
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
	// orderMode 1: 原料を直接消費する機械を最上段に置く。供給点は上辺と
	// 左辺にあるため、原料消費者が下段にあると供給ベルトが全行を縦断して
	// チャネルを塞ぐ。段の深さだけでは浅い分岐 (源石系) が中段に来てしまう。
	const produced = new Set(plan.recipes.map((rp) => rp.recipe.producedItemId));
	const rawConsumer = (inst: GInstance): number =>
		inst.recipe.ingredients.some((ing) => !produced.has(ing.itemId)) ? 0 : 1;
	// orderMode 4: 生産者を最も下流の消費者 (段が小さい側) の直上へ寄せる。
	// サンドリーフ粉末のように深さの違う消費者 (高密度源石=段1と
	// 高密度青鉄=段3) を持つ素材は、最長路の段で置くと下流側への
	// リンクが全行を縦断して失敗が集中した。入力側のリンクは本数が
	// 少ないため、そちらを長くする方が全体では有利。
	const consumerStage = new Map<ItemId, number>();
	for (const rp of plan.recipes) {
		const st = instances.find((i) => i.recipe === rp.recipe)?.stage ?? 0;
		for (const ing of rp.recipe.ingredients) {
			const cur = consumerStage.get(ing.itemId);
			if (cur === undefined || st < cur) consumerStage.set(ing.itemId, st);
		}
	}
	const effStage = (inst: GInstance): number => {
		if (orderMode === 3 && rawConsumer(inst) === 0) return inst.stage + 1;
		if (orderMode === 4) {
			const cs = consumerStage.get(inst.recipe.producedItemId);
			if (cs !== undefined) return Math.min(inst.stage, cs + 1);
		}
		return inst.stage;
	};
	const ordered = [...(subset ?? instances)].sort(
		(a, b) =>
			(orderMode === 1 ? rawConsumer(a) - rawConsumer(b) : 0) ||
			effStage(b) - effStage(a) ||
			(loopKind.has(a.recipe) ? 0 : 1) - (loopKind.has(b.recipe) ? 0 : 1) ||
			(loopGroup.get(a) ?? 0) - (loopGroup.get(b) ?? 0) ||
			(loopKind.get(a.recipe) ?? 2) - (loopKind.get(b.recipe) ?? 2) ||
			instances.indexOf(a) - instances.indexOf(b),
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
		// 置けない場合は右へずらして空きを探し、行末なら次の行へ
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
			stage: "機械配置",
			detail: `${instances.filter((i) => i.placed).length}/${instances.length}台`,
			fraction: (0.1 * instances.filter((i) => i.placed).length) / Math.max(1, instances.length),
		};
	}
}

/**
 * モジュール配置: 機械をレシピごとに moduleCount 個のモジュールへ均等に
 * 分け、各モジュールを縦スライス内に行配置する。大規模ラインを横幅
 * いっぱいに広げると段間・供給リンクがモジュール境界を越えて交差し、
 * チャネルが塞がる。モジュール内では小規模ラインと同じ局所構造になり、
 * 生産者の距離割当ても自然にモジュール内へ閉じる。割り切れない
 * レシピ (植物ループ等) の端数だけがモジュール間リンクになる。
 */
function* placeMachinesModules(
	grid: Grid,
	plan: ProductionPlan,
	instances: GInstance[],
	moduleCount = 3,
	gapX = 2,
	gapY = 4,
	originX = 6,
	maxX = 77,
	startY = 7,
	supplySpines = false,
): ProgressSteps<void> {
	const modules: GInstance[][] = Array.from({ length: moduleCount }, () => []);
	const byRecipe = new Map<Recipe, GInstance[]>();
	for (const inst of instances) {
		const list = byRecipe.get(inst.recipe) ?? [];
		list.push(inst);
		byRecipe.set(inst.recipe, list);
	}
	for (const list of byRecipe.values()) {
		list.forEach((inst, i) => modules[i % moduleCount]!.push(inst));
	}
	if (supplySpines && moduleCount >= 2) {
		// 境界列 (搬出口+ハブ+搬出口+チャネル) を除いたスライス幅。
		// 起点は maxX から導出し、固定座標にしない。
		const sliceW = Math.max(12, Math.floor((maxX - originX) / moduleCount) - 8);
		for (let m = 0; m < moduleCount; m++) {
			const ox = originX - 1 + m * (sliceW + 8);
			yield* placeMachinesRows(grid, plan, instances, gapX, gapY, ox, ox + sliceW, startY, 4, modules[m]);
		}
		return;
	}
	const sliceW = Math.floor((maxX - originX) / moduleCount);
	for (let m = 0; m < moduleCount; m++) {
		const ox = originX + m * (sliceW + 1);
		yield* placeMachinesRows(grid, plan, instances, gapX, gapY, ox, ox + sliceW, startY, 4, modules[m]);
	}
}

function* placeMachines(grid: Grid, plan: ProductionPlan, instances: GInstance[], links: GLink[]): ProgressSteps<void> {
	const placedCount = (): number => instances.filter((i) => i.placed).length;
	const tick = (): { stage: string; detail: string; fraction: number } => ({
		stage: "機械配置",
		detail: `${placedCount()}/${instances.length}台`,
		fraction: (0.1 * placedCount()) / Math.max(1, instances.length),
	});
	yield tick();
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
	// セルは数値インデックスで扱う (文字列キー生成と split が配置検査の
	// 支配的コストだった。判定内容は従来と同一)。
	const frontCellsOf = (inst: GInstance, side: "in" | "out"): number[] => {
		const m = getMachine(inst.recipe.machineId);
		const ports = side === "in" ? m.inputs : m.outputs;
		return globalPorts(m.w, m.h, ports, inst.x, inst.y, inst.rotation).map((p) => {
			const fx = p.x + DIR_DELTA[p.dir].dx;
			const fy = p.y + DIR_DELTA[p.dir].dy;
			return grid.inBounds(fx, fy) ? fy * PLOT_WIDTH + fx : -1;
		});
	};
	// 供給到達の目標: トランク列と上辺の帯 (供給点は上辺・左辺・核心にある)
	const supplyTargets = new Set<number>();
	for (const tx of grid.trunkCols) {
		for (let y = 0; y < grid.h; y++) supplyTargets.add(y * PLOT_WIDTH + tx);
	}
	for (let x = 0; x < grid.w; x++) {
		for (let y = 0; y <= 5; y++) supplyTargets.add(y * PLOT_WIDTH + x);
	}
	// 搬入到達の目標: 搬入専用列と核心の前面行
	const deliveryTargets = new Set<number>();
	for (let y = 0; y < grid.h; y++) deliveryTargets.add(y * PLOT_WIDTH + grid.deliveryColX);
	for (let x = grid.coreX; x < grid.w; x++) deliveryTargets.add(CORE_FRONT_ROW_Y * PLOT_WIDTH + x);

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
		const compOf = (k: number): number => (k >= 0 ? label[k]! : -1);
		const compsOf = (cells: Iterable<number>): Set<number> => {
			const comps = new Set<number>();
			for (const k of cells) {
				const c = compOf(k);
				if (c >= 0) comps.add(c);
			}
			return comps;
		};
		const shares = (a: number[], bComps: ReadonlySet<number>): boolean => {
			for (const k of a) {
				const c = compOf(k);
				if (c >= 0 && bComps.has(c)) return true;
			}
			return false;
		};
		// 目標集合の成分は検査1回につき1度だけ求める (従来は機械ごとに
		// 目標全セルを走査し直していた)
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

	// 段0: クラスタ規模から見積もった下辺寄りに横一列。
	// 区画下辺 (固定80) に置くと小規模でも高さが張り付くため、
	// 機械占有面積の平方根に配線余白を掛けた推定一辺で決める。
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
			// 既定位置に置けない場合は同じ行の空きを探し、それも無ければ
			// 未配置として残す (違反として報告される)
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
			for (let x = cursor; x + pm.w <= grid.w - 2; x++) {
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
					for (let x = 6; x + planter.w <= grid.w - 2 && !done; x++) {
						if (commitChecked(planter, x, 12, 0)) done = true;
					}
				}
			});
			cursor = px + Math.max(10, pm.w + 7);
		}
		// 残った栽培機 (種の対応が取れなかったもの) は行に並べる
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
		// 消費者の位置 (x) が近い順に置くと、帯が左から自然に揃う
		const anchorX = (inst: GInstance): number => {
			const cs = (consumersOf.get(inst) ?? []).filter((c) => c.placed);
			if (cs.length === 0) return 0;
			return Math.min(...cs.map((c) => c.x));
		};
		group.sort((a, b) => anchorX(a) - anchorX(b) || instances.indexOf(a) - instances.indexOf(b));
		for (const inst of group) {
			yield tick();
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
				yield tick();
				if (commitChecked(inst, cand.x, cand.y, cand.rotation)) {
					placedOk = true;
					break;
				}
			}
			if (placedOk) continue;
			// フォールバック1: 空き走査 (接続性チェック付き)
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
	trunkCols: ReadonlySet<number>;
	routeOrder?: "supply-first" | "stage-first" | "short-first" | "modules" | "long-first";
	/** 交渉型配線の混雑コスト (セルキー -> 追加コスト) */
	cellPenalty?: Map<string, number> | null;
	/** 全体デッドライン (activeNow 基準)。超えたら救済系を打ち切る */
	deadlineAt?: number;
}

function overCtxDeadline(ctx: RouteContext): boolean {
	return ctx.deadlineAt !== undefined && activeNow() > ctx.deadlineAt;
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
	// 端数フロー (.5未満) の兄弟リンクは、単調対応で別ポートへ散らすと
	// ポート容量が断片化し、他素材の .5 リンクが入るポートが無くなる。
	// 合計がポート容量に収まる分は同じポートへ詰める。
	if (siblings.some((l) => l.flow < BELT_RATE - 1e-9)) {
		const committedSibling = items.find((it) => it.fixed !== null && it.link !== link);
		if (committedSibling) {
			const p = sortedPorts[committedSibling.fixed!]!;
			if (portCapacityOk(ctx, instPortKey(self, side, p), link.flow)) return p;
		}
		let portIdx = 0;
		let packed = 0;
		for (const it of items) {
			while (
				portIdx < sortedPorts.length &&
				(packed + it.link.flow > BELT_RATE + 1e-9 ||
					!portCapacityOk(ctx, instPortKey(self, side, sortedPorts[portIdx]!), it.link.flow))
			) {
				portIdx++;
				packed = 0;
			}
			if (portIdx >= sortedPorts.length) return null;
			if (it.link === link) return sortedPorts[portIdx]!;
			packed += it.link.flow;
		}
		return null;
	}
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
function* findRouteForLink(
	ctx: RouteContext,
	links: GLink[],
	link: GLink,
	maxCost: number,
): ProgressSteps<{ res: RouteResult; pair: Pair } | null> {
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
			x1: Math.min(grid.w - 1, Math.max(...all.map((p) => p.x)) + margin),
			y1: Math.min(grid.h - 1, Math.max(...all.map((p) => p.y)) + margin),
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
	pairs.sort((a, b) => a.dist + penaltyOf(a) - (b.dist + penaltyOf(b)));
	for (const pair of pairs.slice(0, 48)) {
		for (const outside of outsideVariants) {
			candidates.push({ value: { pair, outside }, lowerBound: pair.dist + penaltyOf(pair), penalty: penaltyOf(pair) });
		}
	}
	const best = yield* selectBestRouteSteps<Cand, RouteResult>(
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
				cellPenalty: ctx.cellPenalty ?? null,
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
			},
		},
	);
	if (!best) return null;
	return { res: best.route, pair: best.candidate.value.pair };
}

/** 1リンクの配線を試す。成功したら true */
function* tryRouteLink(ctx: RouteContext, links: GLink[], link: GLink, maxCost: number): ProgressSteps<boolean> {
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

/** リンクの配線を解除し、ポート使用量を戻す (供給点の予約は割り当て時に確定済みで、解除では戻さない) */
function releaseLink(ctx: RouteContext, link: GLink): void {
	if (!link.cells) return;
	removePath(ctx.grid, link);
	if (link.fromKey) addPortUse(ctx, link.fromKey, -link.flow);
	if (link.toKey) addPortUse(ctx, link.toKey, -link.flow);
	link.fromKey = null;
	link.toKey = null;
}

/** 供給点の割り当て: 全リンク×供給点の距離順に貪欲に割り当てる */
function assignSources(ctx: RouteContext, links: GLink[]): void {
	const supplies = links.filter((l) => l.kind === "supply" && l.to);
	// 消費者を順に処理すると、先に処理した消費者が近い供給点を独占し、
	// 後続の消費者が遠い供給点しか残らない。全ペアを距離順に並べて
	// 近い組から確定させることで、全体の供給距離と交差を抑える。
	// 前面セルが区画外・搬入専用列にある供給点 (核心右面など) は
	// 物理的にベルトを出せないため割り当て対象から外す。
	const usable = ctx.infra.sources.filter((s) => {
		const fx = s.port.x + DIR_DELTA[s.port.dir].dx;
		const fy = s.port.y + DIR_DELTA[s.port.dir].dy;
		return fx >= 0 && fx < ctx.grid.w && fy >= 0 && fy < ctx.grid.h && fx !== ctx.grid.deliveryColX;
	});
	const pairs: { link: GLink; source: SourcePort; dist: number }[] = [];
	for (const link of supplies) {
		for (const source of usable) {
			const dist = Math.abs(source.port.x - link.to!.x) + Math.abs(source.port.y - link.to!.y);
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
/** 配線1パス。リンク1本ごとに進捗を yield する (fraction はパス内の割合) */
function* routePass(ctx: RouteContext, links: GLink[], failedFirst: ReadonlySet<GLink>, maxCost: number, round = 0): ProgressSteps<void> {
	// 再試行ラウンドごとに順序を変える。同じ順序で引き直すと同じ衝突を
	// 再生産するだけなので、距離の昇順/降順、種類の優先反転、決定的な
	// 疑似ランダム順を回して、別の配線の組み合わせを探す。
	const hash = (l: GLink): number => {
		let h = (links.indexOf(l) + 1) * 2654435761 + round * 40503;
		h ^= h >> 13;
		h = (h * 1274126177) >>> 0;
		return h;
	};
	const kindRank = (l: GLink): number =>
		ctx.routeOrder === "stage-first"
			? l.kind === "stage"
				? 0
				: l.kind === "supply"
					? 1
					: l.kind === "delivery"
						? 2
						: 3
			: ctx.routeOrder === "short-first"
				? 0
				: l.kind === "supply"
					? 0
					: l.kind === "stage"
						? 1
						: l.kind === "delivery"
							? 2
							: 3;
	const anchorDist = (l: GLink): number => {
		if (l.from && l.to) return Math.abs(l.from.x - l.to.x) + Math.abs(l.from.y - l.to.y);
		if (l.source && l.to) return Math.abs(l.source.port.x - l.to.x) + Math.abs(l.source.port.y - l.to.y);
		if (l.from) return Math.abs(ctx.grid.coreX - l.from.x) + Math.abs(CORE_Y - l.from.y);
		return 0;
	};
	const sliceOf = (l: GLink): number => {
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
		// 供給は近い順、段間は短い順 (回廊が狭く最も制約の強いものを先に)
		return round % 4 === 1 ? anchorDist(b) - anchorDist(a) : anchorDist(a) - anchorDist(b);
	});
	let routedIndex = 0;
	for (const l of ordered) {
		if (overCtxDeadline(ctx)) break;
		routedIndex++;
		yield { stage: "配線", detail: `${routedIndex}/${ordered.length}本`, fraction: routedIndex / Math.max(1, ordered.length) };
		const mc = l.kind === "supply" || l.kind === "surplus" ? maxCost * 2 : l.kind === "delivery" ? maxCost * 3 : maxCost;
		yield* mapSteps(tryRouteLink(ctx, links, l, mc), () => ({
			stage: "配線",
			detail: `${routedIndex}/${ordered.length}本`,
			fraction: routedIndex / Math.max(1, ordered.length),
		}));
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
/**
 * 全リンクの配線 (第2フェーズ)。fraction は大規模ビルド全体に対する
 * 配分 (配線は 0.1〜0.3) の中で、初回パス・再試行ラウンド・リップアップ
 * の順に進む。失敗が無ければ再試行分を飛ばして次段階へ進む。
 */
/** 配線フェーズ (初回パスを除く再試行・局所引き直し) の計算時間上限 (ms) */
const ROUTE_RETRY_BUDGET_MS = 30_000;

/**
 * 交渉型配線: 失敗リンクについて、既存ベルトも高コストで通れる緩和
 * 探索で「通したい経路」を求め、その経路上にある衝突リンクだけを剥がす。
 * 失敗リンクを通した後、剥がした側は失敗リンクのセルに混雑コストを
 * 掛けて引き直す。回廊全体を剥がす局所引き直しより衝突相手が少なく、
 * 混雑コストが同じ衝突の再生産を防ぐ。
 */
function* negotiatedRoute(ctx: RouteContext, links: GLink[], f: GLink, maxCost: number, penalty: Map<string, number>): ProgressSteps<boolean> {
	yield { stage: "配線", detail: "交渉型配線" };
	const pairs = enumeratePairs(ctx, f)
		.filter((p) => portCapacityOk(ctx, p.fromKey, f.flow) && portCapacityOk(ctx, p.toKey, f.flow))
		.sort((a, b) => a.dist - b.dist)
		.slice(0, 12);
	let bestPath: RouteResult | null = null;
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
			relaxed: true,
		});
		if (res && (!bestPath || res.cost < bestPath.cost)) bestPath = res;
	}
	if (!bestPath) return false;
	const blockerIds = new Set<number>();
	for (const c of bestPath.cells) {
		const k = key(c.x, c.y);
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
		const k = key(c.x, c.y);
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

function* routeAll(ctx: RouteContext, links: GLink[], maxCost = 220, retryBudgetMs = ROUTE_RETRY_BUDGET_MS): ProgressSteps<void> {
	let startedAt = activeNow();
	yield* mapSteps(routePass(ctx, links, new Set(), maxCost), (p) => ({
		stage: "配線",
		detail: p.detail,
		fraction: 0.1 + 0.12 * (p.fraction ?? 0),
	}));
	// 再試行予算は初回パス終了後から数える。初回配線が遅い環境
	// (スマホ等) で再試行が丸ごと消え、未完成化するのを防ぐ。
	startedAt = activeNow();
	// まず交渉型配線で衝突相手だけを動かす。全剥がし再試行より速く、
	// 初回配線の良い部分を壊さない。
	const earlyPenalty = new Map<string, number>();
	for (let round = 0; round < 24 && !overCtxDeadline(ctx); round++) {
		if (activeNow() - startedAt > retryBudgetMs) break;
		const failedLinks = links.filter((l) => !l.cells);
		if (failedLinks.length === 0) break;
		let progressed = false;
		for (const f of failedLinks) {
			yield {
				stage: "配線",
				detail: `交渉型配線${round + 1}/最大24回・未配線 ${failedLinks.length}本`,
				fraction: 0.23,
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
			stage: "配線",
			detail: `配線再試行${round + 1}/最大${maxRounds}回・${p.detail ?? ""}・未配線 ${best.failures}本`,
			fraction: 0.22 + 0.06 * ((round + (p.fraction ?? 0)) / 5),
		}));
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
	for (let round = 0; round < 8 && !overCtxDeadline(ctx); round++) {
		if (activeNow() - startedAt > retryBudgetMs) break;
		let progressed = false;
		const failedLinks = links.filter((l) => !l.cells);
		let ripIndex = 0;
		for (const f of failedLinks) {
			ripIndex++;
			yield {
				stage: "配線",
				detail: `局所引き直し${round + 1}/最大8回・${ripIndex}/${failedLinks.length}本`,
				fraction: 0.28 + 0.02 * ((round + ripIndex / Math.max(1, failedLinks.length)) / 3),
			};
			const ripTick = (): { stage: string; detail: string; fraction: number } => ({
				stage: "配線",
				detail: `局所引き直し${round + 1}/最大8回・${ripIndex}/${failedLinks.length}本`,
				fraction: 0.28 + 0.02 * ((round + ripIndex / Math.max(1, failedLinks.length)) / 3),
			});
			if (yield* mapSteps(ripUpForLink(ctx, links, f, maxCost), ripTick)) progressed = true;
		}
		if (!progressed) break;
	}
	// 交渉型配線: 混雑コストを累積しながら、失敗リンクの経路上の
	// 衝突相手だけを動かす。
	const penalty = new Map<string, number>();
	for (let round = 0; round < 24 && !overCtxDeadline(ctx); round++) {
		if (activeNow() - startedAt > retryBudgetMs) break;
		const failedLinks = links.filter((l) => !l.cells);
		if (failedLinks.length === 0) break;
		let progressed = false;
		for (const f of failedLinks) {
			yield {
				stage: "配線",
				detail: `交渉型配線${round + 1}/最大24回・未配線 ${failedLinks.length}本`,
				fraction: 0.29,
			};
			if (yield* negotiatedRoute(ctx, links, f, maxCost, penalty)) progressed = true;
		}
		if (!progressed) break;
	}
}

/** 生産者再割当てのプローブ数上限。組合せの試行回数を bound し、病的な規模での暴走を抑える */
const REASSIGN_MAX_PROBES = 128;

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
/** 生産者再割当て。プローブの区切りで進捗を yield する (配分 0.3〜0.38) */
function* reassignProducers(ctx: RouteContext, links: GLink[], maxCost: number): ProgressSteps<void> {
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
	const startedAt = activeNow();
	const tick = (): { stage: string; detail: string; fraction: number } => ({
		stage: "生産者再割当て",
		detail: `プローブ ${probes}/最大${REASSIGN_MAX_PROBES}回`,
		fraction: 0.3 + 0.08 * Math.min(1, probes / REASSIGN_MAX_PROBES),
	});
	/** 生産者を仮に差し替えたリンクの実ルーティングコスト (引けなければ Infinity)。コミットしない */
	const probeCost = function* (producer: GInstance, link: GLink): ProgressSteps<number> {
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
			if (link.cells) continue; // 未配線のリンクが起点
			if (probes > REASSIGN_MAX_PROBES || activeNow() - startedAt > 20_000 || overCtxDeadline(ctx)) return;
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
				yield tick();
				if (probes > REASSIGN_MAX_PROBES || activeNow() - startedAt > 20_000 || overCtxDeadline(ctx)) return;
				const otherProducer = other.from!;
				// 両リンクを剥がした状態で、現状の組合せと交換後の組合せの
				// 合計コストをプローブする (剥がさずに測ると、配線済みの
				// 側が自分のベルトを障害物として見てしまうため)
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

/** 失敗リンク1本のための局所リップアップ。成功したら true */
function* ripUpForLink(ctx: RouteContext, links: GLink[], f: GLink, maxCost: number): ProgressSteps<boolean> {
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
	if (blockers.length === 0 || blockers.length > 120) return false;
	// 巻き戻しは全体スナップショットで正確に行う (ブリッジの相互交差が
	// あると、経路単位の再コミットは相手軸のベルトが無い状態に当たる)
	const before = snapshotRoutes(ctx, links);
	for (const b of blockers) releaseLink(ctx, b);
	if (!(yield* tryRouteLink(ctx, links, f, maxCost * 2))) {
		restoreRoutes(ctx, before);
		return false;
	}
	// 剥がした側を引き直す。全て戻れば成功、戻らなければ全体を元に戻す
	for (const b of blockers) {
		if (!(yield* tryRouteLink(ctx, links, b, maxCost * 2))) {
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
/**
 * 局所改良 (第3フェーズ)。移動試行1件ごとに進捗を yield する
 * (配分 0.38〜0.85、割合は時間予算に対する計算時間の経過比)。
 * 予算は画面へ譲っていた時間を除いた計算時間で数えるため、分割実行
 * しても試行回数は同期実行とほぼ同じになる。
 */
function* improveLayout(ctx: RouteContext, instances: GInstance[], links: GLink[], budgetMs: number, seed = 0): ProgressSteps<void> {
	const grid = ctx.grid;
	const startedAt = activeNow();
	let evaluated = 0;
	const withinBudget = (): boolean => activeNow() - startedAt < budgetMs;
	const tick = (): { stage: string; detail: string; fraction: number } => {
		const elapsedMs = activeNow() - startedAt;
		return {
			stage: "局所改良",
			detail: `計算時間 ${(elapsedMs / 1000).toFixed(1)}/${(budgetMs / 1000).toFixed(0)}秒・移動評価${evaluated}回`,
			fraction: 0.38 + 0.47 * Math.min(1, elapsedMs / Math.max(1, budgetMs)),
		};
	};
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
	// 送電リスク: 半径内に空き2x2が無い機械は、配線後に電柱を置けず
	// 未完成になる。未配線が解消した段階でコストに含め、空きを残す
	// 移動を優遇する (未配線がある間は配線解消を優先)。
	const powerRisk = (): number => {
		// 空き2x2の左上位置を積分画像にし、機械ごとの探索範囲に1つでも
		// あるかをO(1)で判定する (移動評価ごとに全機械×全位置を走査すると
		// 局所改良の予算の大半がここに消えていた)。
		const W = grid.w;
		const H = grid.h;
		const prefix = new Int32Array((W + 1) * (H + 1));
		for (let y = 0; y < H - 1; y++) {
			let rowSum = 0;
			for (let x = 0; x < W - 1; x++) {
				const free2 =
					grid.at(x, y) === CELL_FREE &&
					grid.at(x + 1, y) === CELL_FREE &&
					grid.at(x, y + 1) === CELL_FREE &&
					grid.at(x + 1, y + 1) === CELL_FREE
						? 1
						: 0;
				rowSum += free2;
				prefix[(y + 1) * (W + 1) + x + 1] = prefix[y * (W + 1) + x + 1]! + rowSum;
			}
		}
		const rectSum = (x0: number, y0: number, x1: number, y1: number): number => {
			x0 = Math.max(0, x0);
			y0 = Math.max(0, y0);
			x1 = Math.min(W - 2, x1);
			y1 = Math.min(H - 2, y1);
			if (x1 < x0 || y1 < y0) return 0;
			return (
				prefix[(y1 + 1) * (W + 1) + x1 + 1]! -
				prefix[y0 * (W + 1) + x1 + 1]! -
				prefix[(y1 + 1) * (W + 1) + x0]! +
				prefix[y0 * (W + 1) + x0]!
			);
		};
		let risk = 0;
		for (const inst of instances) {
			if (!inst.placed) continue;
			// 電柱 (2x2・半径5) が機械矩形に届く左上位置の範囲
			if (rectSum(inst.x - 6, inst.y - 6, inst.x + inst.w + 4, inst.y + inst.h + 4) === 0) risk++;
		}
		return risk;
	};
	// 外周で囲われた空きセル数。実占有だけを減らす移動は、細長い腕で
	// 大きな空洞を囲っても無料になってしまうため、外周面積の目標に
	// 合わせて空洞をコストに入れる。訪問印は世代スタンプで再利用する。
	const floodStamp = new Int32Array(PLOT_WIDTH * PLOT_HEIGHT);
	let floodGen = 0;
	const enclosedEmpty = (): number => {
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
		const stack: number[] = [];
		const pushFree = (x: number, y: number): void => {
			if (x < minX - 1 || y < minY - 1 || x > maxX + 1 || y > maxY + 1) return;
			if (x < 0 || y < 0 || x >= grid.w || y >= grid.h) {
				// 区画外は外側として扱うため、境界セルから外へは抜けられる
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
			const idx = stack.pop()!;
			exterior++;
			const x = idx % PLOT_WIDTH;
			const y = (idx / PLOT_WIDTH) | 0;
			pushFree(x + 1, y);
			pushFree(x - 1, y);
			pushFree(x, y + 1);
			pushFree(x, y - 1);
		}
		const bboxArea = (maxX - minX + 1) * (maxY - minY + 1);
		// 外接矩形内の空きのうち、外側から到達できる分を除いた残りが空洞。
		// 境界の外側リング分は exterior に含まれるため差し引く。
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
	const totalCost = (): number => {
		const unrouted = unroutedTotal();
		return (
			unrouted * 100000 +
			(unrouted === 0 ? powerRisk() * 5000 : 0) +
			beltCellsTotal() +
			grid.bridges.size * 4 +
			machineBBoxArea() * 0.5 +
			(unrouted === 0 ? enclosedEmpty() * 0.3 : 0)
		);
	};

	/** 入力ポート前面セルのキャッシュ (移動評価ごとの再計算を避ける) */
	const frontCache = new Map<GInstance, { x: number; y: number }[]>();
	const refreshFront = (inst: GInstance): void => {
		const m = getMachine(inst.recipe.machineId);
		frontCache.set(
			inst,
			globalPorts(m.w, m.h, m.inputs, inst.x, inst.y, inst.rotation).map((p) => ({
				x: p.x + DIR_DELTA[p.dir].dx,
				y: p.y + DIR_DELTA[p.dir].dy,
			})),
		);
	};
	for (const inst of instances) if (inst.placed) refreshFront(inst);
	/** 他の機械の入力ポート前面セルを覆う矩形か */
	const coversOthersFront = (self: GInstance, x: number, y: number, w: number, h: number): boolean => {
		for (const [other, cells] of frontCache) {
			if (other === self || !other.placed) continue;
			for (const c of cells) {
				if (c.x >= x && c.x < x + w && c.y >= y && c.y < y + h) return true;
			}
		}
		return false;
	};

	// 横移動 (同程度のコストの移動) を時々受け入れて局所最適から抜ける。
	// 最良状態を保持し、最後に悪化していたら戻す。
	let moveCounter = 0;
	let bestCost = totalCost();
	let bestSnap = snapshotRoutes(ctx, links);
	let bestPos = instances.map((i) => ({ x: i.x, y: i.y, rotation: i.rotation, w: i.w, h: i.h }));
	const recordBest = (): void => {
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
		// 未配線リンクがある間は、関係する機械 (当事者・同レシピ・
		// 同アイテムの生産者/消費者) だけを動かす。全台を毎回評価すると
		// 予算の大半が無関係な機械の移動試行に消える。
		const unrouted = links.filter((l) => !l.cells);
		let order: GInstance[];
		if (unrouted.length > 0) {
			const focus = new Set<GInstance>();
			const focusRecipes = new Set<Recipe>();
			const focusItems = new Set<ItemId>();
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
			const moves: { dx: number; dy: number; rotation: Rotation }[] = [];
			for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [4, 0], [-4, 0], [0, 4], [0, -4], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
				moves.push({ dx, dy, rotation: inst.rotation });
			}
			for (const rotation of [90, 180, 270] as Rotation[]) {
				if (rotation !== inst.rotation) moves.push({ dx: 0, dy: 0, rotation });
			}
			// 未配線が僅かな場合は大きな移動も試す (相手機械の近くへ寄せる)
			if (unrouted.length > 0 && unrouted.length <= 3) {
				for (const [dx, dy] of [[6, 0], [-6, 0], [0, 6], [0, -6], [9, 0], [-9, 0], [0, 9], [0, -9], [6, 6], [-6, 6], [6, -6], [-6, -6], [12, 0], [-12, 0], [0, 12], [0, -12]] as const) {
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
				// 影響リンク: 自分に接続するリンク + 移動先矩形に経路が掛かるリンク
				const affected = links.filter(
					(l) =>
						l.from === inst ||
						l.to === inst ||
						(l.cells !== null && l.cells.some((c) => c.x >= nx && c.x < nx + nw && c.y >= ny && c.y < ny + nh)),
				);
				// 置けない移動はスナップショット前に棄却する。移動先の
				// ベルト/ブリッジは影響リンクとして剥がされるため障害に
				// ならない。障害は他機械・インフラの固体と機械禁止セルだけ。
				let placeable = nx >= 0 && ny >= 0 && nx + nw <= grid.w && ny + nh <= grid.h;
				if (placeable) {
					outer: for (let dy = 0; dy < nh; dy++) {
						for (let dx = 0; dx < nw; dx++) {
							const cx = nx + dx;
							const cy = ny + dy;
							const inOwn = cx >= inst.x && cx < inst.x + inst.w && cy >= inst.y && cy < inst.y + inst.h;
							if (grid.machineBlock[grid.idx(cx, cy)] === 1 || (!inOwn && grid.at(cx, cy) === CELL_SOLID)) {
								placeable = false;
								break outer;
							}
						}
					}
				}
				if (!placeable || coversOthersFront(inst, nx, ny, nw, nh)) continue;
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
				for (const l of reroute) yield* mapSteps(tryRouteLink(ctx, links, l, 700), tick);
				const afterCost = totalCost();
				moveCounter++;
				const sideways =
					unrouted.length > 0 && afterCost <= beforeCost + 3000 * (1 + seed) && (moveCounter + seed * 2) % 5 === 0;
				if (afterCost < beforeCost - 1e-9 || sideways) {
					improved = true;
					instImproved = true;
					refreshFront(inst);
					recordBest();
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

			// 位置交換: 空きへの移動では解けない詰まりを、同サイズ機械との
			// 入れ替えで解く。未配線がある間だけ、近い候補に絞って試す。
			if (!instImproved && unrouted.length > 0 && unrouted.length <= 3 && withinBudget()) {
				const partners = instances
					.filter(
						(o) =>
							o !== inst &&
							o.placed &&
							o.w === inst.w &&
							o.h === inst.h &&
							o.recipe !== inst.recipe &&
							Math.abs(o.x - inst.x) + Math.abs(o.y - inst.y) <= 36,
					)
					.sort((a, b) => Math.abs(a.x - inst.x) + Math.abs(a.y - inst.y) - (Math.abs(b.x - inst.x) + Math.abs(b.y - inst.y)))
					.slice(0, 3);
				for (const other of partners) {
					evaluated++;
					yield tick();
					if (!withinBudget()) break;
					const affected = links.filter(
						(l) => l.from === inst || l.to === inst || l.from === other || l.to === other,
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
					const ok =
						grid.canPlaceMachine(inst.x, inst.y, inst.w, inst.h) &&
						!coversOthersFront(inst, inst.x, inst.y, inst.w, inst.h);
					if (ok) {
						grid.setSolidRect(inst.x, inst.y, inst.w, inst.h);
					}
					const ok2 =
						ok &&
						grid.canPlaceMachine(other.x, other.y, other.w, other.h) &&
						!coversOthersFront(other, other.x, other.y, other.w, other.h);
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
			const p = bestPos[i]!;
			inst.x = p.x;
			inst.y = p.y;
			inst.rotation = p.rotation;
			inst.w = p.w;
			inst.h = p.h;
		});
	}
}

/**
 * 失敗リンク救済: 当事者の機械を相手 (供給点・生産者・消費者) の近くへ
 * 移し、影響リンクを引き直す。未配線数が減る場合だけ採用する。
 * 局所改良の小さい移動では届かない、内側に閉じ込められた機械向け。
 */
function* relocateForFailed(ctx: RouteContext, instances: GInstance[], links: GLink[]): ProgressSteps<void> {
	const grid = ctx.grid;
	const failures = (): number => links.filter((l) => !l.cells).length;
	for (let round = 0; round < 3 && !overCtxDeadline(ctx); round++) {
		const failed = links.filter((l) => !l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true));
		if (failed.length === 0) return;
		let progressed = false;
		for (const f of failed) {
			if (f.cells) continue;
			const movers: { inst: GInstance; anchorX: number; anchorY: number }[] = [];
			if (f.to && f.source) movers.push({ inst: f.to, anchorX: f.source.port.x, anchorY: f.source.port.y });
			if (f.to && f.from) movers.push({ inst: f.to, anchorX: f.from.x, anchorY: f.from.y });
			if (f.from && f.to) movers.push({ inst: f.from, anchorX: f.to.x, anchorY: f.to.y });
			if (f.from && f.kind === "delivery") movers.push({ inst: f.from, anchorX: grid.coreX, anchorY: CORE_Y });
			for (const { inst, anchorX, anchorY } of movers) {
				yield { stage: "未配線リンク再試行", detail: `機械を移して再試行・残り${failed.length}本`, fraction: 0.91 };
				const beforeFailures = failures();
				const candidates: { x: number; y: number; dist: number }[] = [];
				for (let y = 0; y + inst.h <= grid.h; y++) {
					for (let x = 0; x + inst.w <= grid.w; x++) {
						if (x === inst.x && y === inst.y) continue;
						candidates.push({ x, y, dist: Math.abs(x - anchorX) + Math.abs(y - anchorY) });
					}
				}
				candidates.sort((a, b) => a.dist - b.dist);
				let done = false;
				for (const cand of candidates.slice(0, 240)) {
					// 置けるか (自分の旧矩形と影響ベルトは剥がされる)
					let placeable = true;
					for (let dy = 0; dy < inst.h && placeable; dy++) {
						for (let dx = 0; dx < inst.w; dx++) {
							const cx = cand.x + dx;
							const cy = cand.y + dy;
							const inOwn = cx >= inst.x && cx < inst.x + inst.w && cy >= inst.y && cy < inst.y + inst.h;
							if (grid.machineBlock[grid.idx(cx, cy)] === 1 || (!inOwn && grid.at(cx, cy) === CELL_SOLID)) {
								placeable = false;
								break;
							}
						}
					}
					if (!placeable) continue;
					const affected = links.filter(
						(l) =>
							l.from === inst ||
							l.to === inst ||
							(l.cells !== null && l.cells.some((c) => c.x >= cand.x && c.x < cand.x + inst.w && c.y >= cand.y && c.y < cand.y + inst.h)),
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
					// 失敗リンクを先に引き、残りを短い順に引き直す
					const ordered = [...affected].sort((a, b) => (a === f ? -1 : b === f ? 1 : (a.cells?.length ?? 0) - (b.cells?.length ?? 0)));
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

/* ------------------------------------------------------------------ */
/* 送電                                                                */
/* ------------------------------------------------------------------ */

/** 送電配置。送電設備1基ごとに進捗を yield する (配分 0.9) */
function* placePower(
	grid: Grid,
	instances: GInstance[],
	stash: { x: number; y: number } | null,
	existing: { facility: PowerLine; x: number; y: number }[] = [],
	channelOnly = false,
): ProgressSteps<{ pylons: { facility: PowerLine; x: number; y: number }[]; uncovered: string[]; uncoveredTargets: { x: number; y: number; w: number; h: number; label: string }[] }> {
	// channelOnly: 機械の無い行 (配線チャネル) にだけ置く。配線前に
	// 送電場所を確保しつつ、ベルトの通り道を塞ぎすぎないため。
	const machineRows = new Set<number>();
	if (channelOnly) {
		for (const i of instances) {
			if (!i.placed) continue;
			for (let y = i.y; y < i.y + i.h; y++) machineRows.add(y);
		}
	}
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
	const pylons: { facility: PowerLine; x: number; y: number }[] = [...existing];
	const uncovered = new Set(
		targets.filter((t) => !existing.some((p) => covers(p.x, p.y, p.facility.w, p.facility.h, p.facility.inradius, t))),
	);
	for (const kind of [ELECTRIC_PYLON, RELAY_TOWER]) {
		while (uncovered.size > 0) {
			yield { stage: "送電設備", detail: `${pylons.length}基配置済み・残り対象 ${uncovered.size}件`, fraction: 0.9 };
			let bestPos: { x: number; y: number; covered: Target[] } | null = null;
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


/**
 * 送電救済: 配線後に空きが無くて電柱を置けない機械がある場合、候補矩形に
 * 掛かるベルトを剥がして電柱を置き、剥がしたリンクを引き直す。
 * 全て引き直せた場合だけ採用し、駄目なら元に戻して次の候補を試す。
 */
function* placePowerWithRescue(
	ctx: RouteContext,
	instances: GInstance[],
	links: GLink[],
	stash: { x: number; y: number } | null,
	existing: { facility: PowerLine; x: number; y: number }[] = [],
): ProgressSteps<{ pylons: { facility: PowerLine; x: number; y: number }[]; uncovered: string[] }> {
	const grid = ctx.grid;
	let pylons: { facility: PowerLine; x: number; y: number }[] = [...existing];
	for (let guard = 0; guard < 12 && !overCtxDeadline(ctx); guard++) {
		const res = yield* placePower(grid, instances, stash, pylons);
		pylons = res.pylons;
		if (res.uncoveredTargets.length === 0) return { pylons, uncovered: [] };
		const target = res.uncoveredTargets[0]!;
		interface Cand { kind: PowerLine; x: number; y: number; ripped: GLink[] }
		const cands: Cand[] = [];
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
						(l) => l.cells && l.cells.some((c) => c.x >= x && c.x < x + kind.w && c.y >= y && c.y < y + kind.h),
					);
					cands.push({ kind, x, y, ripped });
				}
			}
		}
		cands.sort((a, b) => a.ripped.length - b.ripped.length);
		let rescued = false;
		for (const cand of cands.slice(0, 200)) {
			yield { stage: "送電設備", detail: `救済配置を試行中・残り対象 ${res.uncoveredTargets.length}件`, fraction: 0.92 };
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
		if (!rescued) return { pylons, uncovered: res.uncovered };
	}
	const res = yield* placePower(grid, instances, stash, pylons);
	return { pylons: res.pylons, uncovered: res.uncovered };
}

function assemble(
	plan: ProductionPlan,
	instances: GInstance[],
	links: GLink[],
	ctx: RouteContext,
	infra: Infra,
	stash: { x: number; y: number } | null,
	pylons: { facility: PowerLine; x: number; y: number }[],
	violations: string[],
	hubPatternId?: HubPatternId,
): LayoutResult {
	// 使われた搬出口だけを施設として残す。ハブ部品も、使われた搬出口の
	// 付着先と、基礎からそこまでの連結に必要な分だけ残す (未使用の
	// スパイン末端は占有と外接矩形を膨らませるだけのため)。
	const usedUnloaders = new Set<PlacedFacility>();
	for (const l of links) {
		if (l.kind === "supply" && l.cells && l.source?.unloader) usedUnloaders.add(l.source.unloader);
	}
	let maxTopSectionX = -1;
	let maxLeftSectionY = -1;
	for (const pf of usedUnloaders) {
		if (pf.rotation === 0) maxTopSectionX = Math.max(maxTopSectionX, pf.x - (pf.x % DEPOT_BUS_SECTION.w === 4 ? 0 : 3));
		else maxLeftSectionY = Math.max(maxLeftSectionY, Math.floor((pf.y - 4) / DEPOT_BUS_SECTION.w) * DEPOT_BUS_SECTION.w + 4);
	}
	const facilities: PlacedFacility[] = infra.facilities.filter((pf) => {
		if (pf.facility.id !== DEPOT_BUS_SECTION.id) return true;
		if (pf.rotation === 0) return pf.x <= maxTopSectionX;
		if (pf.x > 4) return true; // 境界供給スパインは連結維持のため残す
		return pf.y <= maxLeftSectionY;
	});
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
	// 固定ハブは使った区間だけ残さず、辺の端から端まで補完する。
	// 補完できない配置は違反として明示し、最低限のまま完成扱いにしない。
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
			violations.push("固定ハブを端から端まで設置できませんでした (既存施設と重なります)");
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
		hubPattern: hubPatternId,
	};
}

/* ------------------------------------------------------------------ */
/* 本体                                                                */
/* ------------------------------------------------------------------ */

export interface GoalBuildOptions {
	/** 第3フェーズ (局所改良) の時間予算 (ms)。既定は台数に応じて最大 12 秒 */
	improveMs?: number;
	/** 配置方式。lattice は完成優先の格子配置 */
	placement?: "goal" | "lattice" | "bands" | "columns" | "rows" | "modules";
	routeOrder?: "supply-first" | "stage-first" | "short-first" | "modules" | "long-first";
	bandGapX?: number;
	bandGapY?: number;
	bandOriginX?: number;
	bandMaxX?: number;
	bandStartY?: number;
	bandOrder?: number;
	routeMaxCost?: number;
	/** 列配置の積み高さ上限 */
	columnHeight?: number;
	columnGapX?: number;
	columnGapY?: number;
	columnOriginX?: number;
	columnStartY?: number;
	/** 配線再試行の時間上限 (ms)。候補の当たり付けでは小さくする */
	routeRetryMs?: number;
	/** 協約核心のx位置。既定は右端 (70)。小規模では左へ寄せて外接幅を減らす */
	coreX?: number;
	/** モジュール境界に供給ハブスパインを確保する (3モジュール配置用) */
	supplySpines?: boolean;
	/** 全体の計算時間上限 (ms)。超えたら救済フェーズを打ち切って返す */
	deadlineMs?: number;
	/** 倉庫連結ハブのマップ別パターン (固定辺・自由配置上限のルール) */
	hubPattern?: HubPatternId;
	/**
	 * 配置・配線を許す範囲の一辺。既定はマップ固定サイズ
	 * (areaSide)、無ければ区画上限。固定サイズ超過の完成配置を
	 * 明示して出す広幅フォールバックだけが区画上限を指定する。
	 */
	plotSide?: number;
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
/** 大規模ビルドを最後まで同期実行する (従来API)。実体は buildGoalLayoutSteps */
export function buildGoalLayout(plan: ProductionPlan, options: GoalBuildOptions = {}): LayoutResult {
	return runStepsSync(buildGoalLayoutSteps(plan, options));
}

/**
 * 大規模ビルドの本体。段階ごとの配分 (配置0.1 / 配線0.2 / 再割当て0.08 /
 * 局所改良0.47 / 仕上げ0.15) は処理時間の実測比に基づく目安で、各段階の
 * 内側は実件数・実経過時間で進む。
 */
export function* buildGoalLayoutSteps(plan: ProductionPlan, options: GoalBuildOptions = {}): ProgressSteps<LayoutResult> {
	const buildStartedAt = activeNow();
	const overDeadline = (): boolean => options.deadlineMs !== undefined && activeNow() - buildStartedAt > options.deadlineMs;
	yield { stage: "機械配置", detail: `0/${plan.totalMachines}台`, fraction: 0 };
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
				utilization: rp.utilizations?.[i] ?? rp.utilization,
				surplusRate: rp.count > 0 ? rp.surplusRate / rp.count : 0,
				placed: false,
			};
			instancesIndex.set(inst, instances.length);
			instances.push(inst);
		}
	}
	const links = buildLinks(plan, instances);

	const plotSide = options.plotSide ?? hubPattern(options.hubPattern).areaSide ?? PLOT_WIDTH;
	const grid = new Grid(plotSide);
	const spineXs = options.supplySpines
		? options.bandOrder === 2
			? [Math.floor(plotSide / 2) - 1]
			: [Math.floor(plotSide / 3) - 1, Math.floor((plotSide * 2) / 3) - 1]
		: [];
	const infra = placeInfra(grid, options.placement !== "lattice" && options.placement !== "bands" && options.placement !== "columns" && options.placement !== "rows" && options.placement !== "modules", links.filter((l) => l.kind === "supply").length, Math.min(options.coreX ?? Math.min(CORE_X, plotSide - 9), plotSide - 9), spineXs, options.hubPattern);

	// 第1フェーズ: 機械だけをゴールから逆向きに置く
	if (options.placement === "lattice") yield* placeMachinesLattice(grid, plan, instances, options.bandMaxX, options.bandGapX, options.bandGapY, options.bandOriginX, options.bandStartY);
	else if (options.placement === "bands") yield* placeMachinesBands(grid, plan, instances, options.bandGapX, options.bandGapY, options.bandOriginX, options.bandMaxX, options.bandStartY, options.bandOrder);
	else if (options.placement === "columns") yield* placeMachinesColumns(grid, plan, instances, options.columnHeight, options.columnGapX, options.columnGapY, options.columnOriginX, options.columnStartY);
	else if (options.placement === "rows") yield* placeMachinesRows(grid, plan, instances, options.bandGapX, options.bandGapY, options.bandOriginX, options.bandMaxX, options.bandStartY, options.bandOrder);
	else if (options.placement === "modules") yield* placeMachinesModules(grid, plan, instances, options.bandOrder, options.bandGapX, options.bandGapY, options.bandOriginX, options.bandMaxX, options.bandStartY, options.supplySpines);
	else yield* placeMachines(grid, plan, instances, links);

	// 貯蔵箱 (余りがある場合だけ、核心の下面ポートの左下に置く)
	let stash: { x: number; y: number } | null = null;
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

	// モジュール配置では境界列に送電設備を先置きする。境界は機械が
	// 置かれない列であり、配線後にベルトで埋まると境界付近の機械へ
	// 電柱を置けなくなる (実測: 未送電が境界付近に集中した)。
	let earlyPylons: { facility: PowerLine; x: number; y: number }[] = [];
	if (options.placement === "modules" && !options.supplySpines) {
		for (const px of [Math.floor(grid.w / 3), Math.floor((grid.w * 2) / 3)]) {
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
	// 供給チャネル: トランク列の全セル + 全機械の入力ポート前面セル。
	// モジュール配置ではモジュール境界列が供給の縦幹線になる (機械が
	// 置かれない列のため)。固定トランク列はモジュール内部を貫き機械と
	// 重なるため、供給経路の誘導として機能しない。
	const trunkCols: ReadonlySet<number> =
		options.placement === "modules"
			? new Set([5, Math.floor(grid.w / 3), Math.floor((grid.w * 2) / 3), grid.w - 2].filter((tx) => tx > 0 && tx < grid.w))
			: grid.trunkCols;
	const channelCells = new Set<string>();
	for (const tx of options.placement === "modules" ? [] : trunkCols) {
		for (let y = 0; y < grid.h; y++) channelCells.add(key(tx, y));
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
		softRect: sx1 >= sx0 ? { x0: Math.max(0, sx0 - 3), y0: Math.max(0, sy0 - 3), x1: Math.min(grid.w - 1, sx1 + 3), y1: Math.min(grid.h - 1, sy1 + 3) } : null,
		channelCells,
		trunkCols,
		routeOrder: options.routeOrder,
		deadlineAt: options.deadlineMs !== undefined ? buildStartedAt + options.deadlineMs : undefined,
	};

	// 段間リンクの生産者を実位置の距離で割り当て直す。リンク生成時は
	// 配置が未定のためリスト順で結ばれており、遠い生産者と近い生産者が
	// 交差して配線を塞ぐことがある。流量ごとの生産者スロット集合は
	// 保存するので流量会計は変わらない。
	// ただし植物ループの種・植物リンクは対象外にする。buildLinks が
	// 採種機ごとに独立組 (戻り+正味) として結線しており、距離で
	// 割り当て直すとその組が崩れて倍化カスケードに戻る。
	if (options.placement === "bands" || options.placement === "lattice" || options.placement === "columns" || options.placement === "rows" || options.placement === "modules") {
		const loopLinkItems = new Set<ItemId>();
		for (const rp of plan.recipes) {
			const loop = getPlantLoop(rp.recipe.producedItemId);
			if (loop) {
				loopLinkItems.add(loop.plantItem);
				loopLinkItems.add(loop.seedItem);
			}
		}
		const groups = new Map<string, GLink[]>();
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
			const producers = list.map((l) => l.from!);
			const pairs: { link: GLink; producer: GInstance; dist: number }[] = [];
			for (const link of list) {
				for (const producer of producers) {
					const dx = producer.x + producer.w / 2 - (link.to!.x + link.to!.w / 2);
					const dy = producer.y + producer.h / 2 - (link.to!.y + link.to!.h / 2);
					pairs.push({ link, producer, dist: dx * dx + dy * dy });
				}
			}
			pairs.sort((a, b) => a.dist - b.dist);
			const usedLinks = new Set<GLink>();
			const usedProducers = new Map<GInstance, number>();
			const producerBudget = new Map<GInstance, number>();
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

	// 供給点の割り当ては消費者の実位置が決まった後に行う
	assignSources(ctx, links);

	// 第2フェーズ: 配線
	yield* routeAll(ctx, links, options.routeMaxCost ?? 220, options.routeRetryMs);

	// 配置完了後の生産者再割当て (未配線の段間リンクの生産者を、幾何に
	// 合う同レシピの生産者と交換する。layout.ts と同じ理論)
	if (!overDeadline()) yield* reassignProducers(ctx, links, 700);

	// 第3フェーズ: 機械の移動・回転と配線を一体で評価する局所改良
	const improveMs = options.improveMs ?? Math.min(12000, Math.max(0, plan.totalMachines * 130));
	if (improveMs > 0) yield* improveLayout(ctx, instances, links, improveMs);
	// 未配線が残る場合は、横移動の条件を変えて局所改良を再実行する。
	// 同じ条件の再実行は同じ局所最適に戻るだけのため、seed で
	// 受け入れる横移動をずらす。最良状態は各実行内で保持される。
	for (let seed = 1; seed <= 2 && improveMs > 0 && !overDeadline(); seed++) {
		const unrouted = links.filter((l) => !l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true)).length;
		if (unrouted === 0 || unrouted > 3) break;
		yield* improveLayout(ctx, instances, links, Math.round(improveMs * 0.6), seed);
	}

	// 改良後も未配線のリンクを、コスト上限を広げて最後にもう一度試す
	let retryIndex = 0;
	for (const l of links) {
		if (overDeadline()) break;
		retryIndex++;
		yield {
			stage: "未配線リンク再試行",
			detail: `${retryIndex}/${links.length}本`,
			fraction: 0.85 + (0.05 * retryIndex) / Math.max(1, links.length),
		};
		if (!l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true)) {
			yield* mapSteps(tryRouteLink(ctx, links, l, 2000), () => ({
				stage: "未配線リンク再試行",
				detail: `${retryIndex}/${links.length}本`,
				fraction: 0.85 + (0.05 * retryIndex) / Math.max(1, links.length),
			}));
		}
	}

	// 改良後も残った未配線リンクへ、局所引き直しと生産者再割当てを
	// もう一度掛ける。改良で機械が動いた後の幾何では、改良前に
	// 駄目だった交換・引き直しが通ることがある。
	for (let round = 0; round < 4 && !overDeadline(); round++) {
		const failed = links.filter((l) => !l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true));
		if (failed.length === 0) break;
		let progressed = false;
		// 供給リンクは未使用の供給点へ割り当て直して試す。最寄り割当てが
		// チャネル競合で引けない場合でも、別の供給点からは引けることがある。
		for (const f of failed) {
			if (f.kind !== "supply" || !f.to) continue;
			const unused = ctx.infra.sources
				.filter(
					(src) =>
						src !== f.source &&
						!links.some((l) => l !== f && l.source === src) &&
						(src.item === null || src.item === f.item),
				)
				.sort(
					(a, b) =>
						Math.abs(a.port.x - f.to!.x) + Math.abs(a.port.y - f.to!.y) -
						(Math.abs(b.port.x - f.to!.x) + Math.abs(b.port.y - f.to!.y)),
				);
			for (const src of unused) {
				yield { stage: "未配線リンク再試行", detail: `供給点を変更して再試行・残り${failed.length}本`, fraction: 0.9 };
				const old = f.source;
				f.source = src;
				if (yield* tryRouteLink(ctx, links, f, 2000)) {
					src.item = f.item;
					src.remaining = Math.max(0, src.remaining - f.flow);
					progressed = true;
					break;
				}
				f.source = old;
			}
		}
		for (const f of failed) {
			yield { stage: "未配線リンク再試行", detail: `局所引き直し${round + 1}/最大4回・残り${failed.length}本`, fraction: 0.9 };
			if (yield* ripUpForLink(ctx, links, f, 2000)) progressed = true;
		}
		yield* reassignProducers(ctx, links, 2000);
		for (const l of links) {
			if (!l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true)) {
				if (yield* tryRouteLink(ctx, links, l, 2000)) progressed = true;
			}
		}
		const penalty = new Map<string, number>();
		for (const f of links.filter((l) => !l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true))) {
			yield { stage: "未配線リンク再試行", detail: `交渉型配線・残り${failed.length}本`, fraction: 0.9 };
			if (yield* negotiatedRoute(ctx, links, f, 700, penalty)) progressed = true;
		}
		if (!progressed) break;
	}

	// 失敗リンクの当事者機械を移す救済
	if (!overDeadline()) yield* relocateForFailed(ctx, instances, links);
	for (const l of links) {
		if (overDeadline()) break;
		if (!l.cells && (l.from?.placed ?? true) && (l.to?.placed ?? true)) {
			yield* tryRouteLink(ctx, links, l, 2000);
		}
	}

	// 送電
	const { pylons, uncovered } = yield* placePowerWithRescue(ctx, instances, links, stash, earlyPylons);
	yield { stage: "仕上げ", fraction: 0.97 };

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

	yield { stage: "仕上げ", detail: "組み立て中", fraction: 0.98 };
	return assemble(plan, instances, links, ctx, infra, stash, pylons, violations, options.hubPattern);
}

/**
 * 外周で囲んだ面積。施設セルの外側から到達できない空きセル (囲われた
 * 空洞) も占有に数える。実占有だけだと、細長い腕で囲った大きな空洞が
 * 無料になってしまい、外周サイズの目標とずれる。
 */
function hullArea(result: LayoutResult): number {
	const cells = new Set<number>();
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
	const seen = new Set<number>();
	const queue: [number, number][] = [[minX - 1, minY - 1]];
	seen.add((minY + 1) * 128 + (minX + 1));
	while (queue.length > 0) {
		const [x, y] = queue.pop()!;
		for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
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

/** 完成 (厳密監査0件かつ区画内) か */
function isComplete(result: LayoutResult): boolean {
	return result.violations.length === 0 && result.width <= PLOT_WIDTH && result.height <= PLOT_HEIGHT && auditLayout(result).length === 0;
}

/**
 * 大規模プランの入口: まず指定レートそのものの完成を目指し、完成しない
 * 場合は基本単位の約数ライン (区画内に収まる完結単位) に落として返す。
 * 約数ラインも完成しない場合に限り、未完成の配置をそのまま返す
 * (呼び出し側で「未完成」と明示する前提)。
 */
/** 大規模ビルド (約数ラインへのフォールバック込み) を同期実行する (従来API) */
export function buildGoalLayoutWithFallback(plan: ProductionPlan, hubPatternId?: HubPatternId): LayoutResult {
	return runStepsSync(buildGoalLayoutWithFallbackSteps(plan, hubPatternId));
}

/**
 * 大規模ビルドの入口 (進捗つき)。
 *
 * 進捗は候補全体を通した単調な割合で出す。再試行のたびに割合を
 * 数え直す (リセットする) とバーが最初からやり直しに見えて終わりが
 * 見えなくなるため、候補を先に確定し、各候補を想定時間の重みで
 * 全体へ写す。表示は「候補 x/最大y件」とし、完成した候補で打ち切る
 * 場合は残りを実行しないことが分かる形にする。候補内の配線再試行・
 * 局所引き直しにも上限回数を併記する。
 *
 * 約数ライン候補はプランの署名で重複排除する。基本単位より小さい
 * レートを指定しても planProduction は同じ基本単位プランを返すため、
 * 署名が同じ候補を再計算しても決定的に同一結果しか得られず、
 * 同じ計算を何度も繰り返す循環になっていた (大容量で顕著)。
 *
 * 全体にも計算時間の上限を置き、上限を超えたら残りの候補を試さず
 * 指定レートの結果 (未完成なら未完成の診断つき) を返して必ず終わる。
 */
/** 大規模ビルド全体 (指定レート + 約数ライン候補) の計算時間上限 (ms) */
const GOAL_BUILD_TOTAL_BUDGET_MS = 90_000;

/** プランの同一性署名。機械構成・台数・稼働率・供給が同じなら同一プラン */
function planSignature(plan: ProductionPlan): string {
	const recipes = plan.recipes
		.map((rp) => `${rp.recipe.machineId}:${rp.recipe.producedItemId}x${rp.count}@${rp.utilization.toFixed(6)}`)
		.join("|");
	const raw = plan.rawInputs.map((r) => `${r.item}@${r.rate.toFixed(6)}`).join("|");
	return `${plan.targetItem}#${plan.totalMachines}#${recipes}#${raw}`;
}

export function* buildGoalLayoutWithFallbackSteps(plan: ProductionPlan, hubPatternId?: HubPatternId): ProgressSteps<LayoutResult> {
	const startedAt = activeNow();
	const requestedPerMin = plan.requestedRate * 60;
	const unitPerMin = plan.unitRate * 60;
	const fmtRate = (r: number): string => `${Math.round(r * 10) / 10}個/分`;

	interface Candidate {
		label: string;
		plan: ProductionPlan;
		options: GoalBuildOptions;
		/** 進捗スライスの重み (想定秒数) */
		weight: number;
		/** 完成候補同士を比較して小さい方を選ぶグループ (正確レート) */
		compareGroup?: string;
		note?: string;
		/** 行配置の推定高さ。マップ一辺を大きく超える候補は救済しない */
		estHeight?: number;
	}
	const candidates: Candidate[] = [];
	// マップ固定サイズに収めるため、帯の右端と核心位置を一辺で頭打ちする
	const areaSide = hubPattern(hubPatternId).areaSide;
	const capBandX = (v: number): number => (areaSide === null || v <= areaSide ? v : areaSide - 10);
	const side = areaSide ?? PLOT_WIDTH;
	/**
	 * アンカー規模追随: 候補の帯幅と核心位置を固定値 (40/52/54等) で
	 * なく、プランの機械占有面積から導出する。占有面積の平方根に
	 * 配線チャネル分の係数を掛けた推定一辺を基準に、狭い・中間・
	 * マップいっぱいの幅を候補にし、完成候補同士を外周面積
	 * (同点はブリッジ数) で比較して選ぶ。最初に完成した候補で
	 * 打ち切ると、固定アンカーの余白がそのまま残る。
	 */
	const estWidth = (p: ProductionPlan): number => {
		const footprint = p.recipes.reduce((sum, rp) => {
			const m = getMachine(rp.recipe.machineId);
			return sum + m.w * m.h * rp.count;
		}, 0);
		return Math.max(20, Math.min(side - 10, Math.floor(Math.sqrt(footprint) * 1.55)));
	};
	const rowsGroup = (p: ProductionPlan, label: string, group: string, note?: string): Candidate[] => {
		const est = estWidth(p);
		const widths = [...new Set([est, Math.ceil(est * 1.1), Math.ceil(est * 1.3), Math.ceil(est * 1.4)].map((w) => Math.min(side - 10, w)))];
		const gaps: [number, number, number][] = [
			[2, 5, 9],
			[3, 4, 7],
		];
		// 基準候補: 推定幅の1.3倍 (上限はマップいっぱい) を改良予算つきで
		// 先に置く。完成候補の比較に基準が入るため、当たり付け候補が
		// 完成しても面積が基準より悪化することはない。
		const baseWidth = Math.min(side - 10, Math.max(40, Math.ceil(est * 1.3)));
		const baseGap = side > 50 ? gaps[1]! : gaps[0]!;
		// 行詰めだけの推定高さ。推定がマップ一辺を超える候補は
		// 改良予算を使っても収まらないため、当たり付け予算に落とす。
		const estRowsHeight = (w: number, gap: [number, number, number]): number => {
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
		const make = (w: number, gap: [number, number, number], improveMs: number, deadlineMs: number): Candidate => {
			const estHeight = estRowsHeight(w, gap);
			const fits = estHeight <= side;
			return {
			label: `${label}・行配置 (幅${w})`,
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
				routeRetryMs: 8000,
				routeMaxCost: 700,
				coreX: Math.min(side - 9, w + 2),
				improveMs: fits ? improveMs : 0,
				deadlineMs: fits ? deadlineMs : 1500,
			},
			weight: 6,
			compareGroup: group,
			note,
			estHeight,
			};
		};
		const out: Candidate[] = [make(baseWidth, baseGap, 5000, 20000)];
		// 当たり付け: 推定幅まわりの幅×間隔原則を短い期限で回し、
		// 勝者だけ finishGroup で改良する。間隔の向きで完成可否が
		// 入れ替わるため、狭い側の幅は両原則を試す。
		const estArea = (w: number, gap: [number, number, number]): number =>
			Math.min(side, w + 11) * Math.min(side * 1.5, estRowsHeight(w, gap));
		const baseEstArea = estArea(baseWidth, baseGap);
		widths.forEach((w, i) => {
			for (const gap of i < 3 ? gaps : [gaps[0]!]) {
				if (w === baseWidth && gap === baseGap) continue;
				// 推定面積で基準候補に勝てない当たり付けは回さない
				if (estArea(w, gap) >= baseEstArea) continue;
				out.push(make(w, gap, 0, 1000));
			}
		});
		if (widths.length === 1) out.push({
			label: `${label}・帯配置`,
			plan: p,
			options: {
				hubPattern: hubPatternId,
				placement: "bands",
				bandGapX: 4,
				bandGapY: 6,
				bandOriginX: 6,
				bandMaxX: widths[widths.length - 1]!,
				bandStartY: 7,
				routeMaxCost: 700,
				coreX: Math.min(side - 9, widths[widths.length - 1]! + 2),
				improveMs: 0,
				deadlineMs: 1000,
			},
			weight: 3,
			compareGroup: group,
			note,
		});
		return out;
	};

	// 指定レートちょうどの構成 (台数切り上げ・稼働率調整)。
	// 基本単位が指定レートより大きい場合、釣り合い構成は指定の数倍の
	// 出力・台数になり1区画で完成しないことがあるが、正確レート構成は
	// 指定どおりの出力で完成しうる。完成候補同士は占有面積と施設数で
	// 比較し、小さい方を返す (最初に完成した候補で打ち切らない)。
	const exactPlan = planProductionExact(plan.targetItem, requestedPerMin);
	if (planSignature(exactPlan) !== planSignature(plan)) {
		const note =
			`指定レート ${fmtRate(requestedPerMin)}ちょうどの構成です。` +
			`釣り合い構成の基本単位は ${fmtRate(unitPerMin)}・${plan.totalMachines}台のため、` +
			`台数を切り上げて一部機械の稼働率を下げ、指定レートに合わせています。`;
		candidates.push(...rowsGroup(exactPlan, "正確レート", "exact", note));
	}

	// 指定プラン本体。大規模ではモジュール分割配置を複数条件で試す。
	if (plan.totalMachines >= 60) {
		const moduleCount = Math.max(2, Math.round(plan.totalMachines / 32));
		candidates.push(
			{
				label: `釣り合い構成・${moduleCount}モジュール配置 (供給優先)`,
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
					routeRetryMs: 8000,
					improveMs: 20000,
					deadlineMs: 75000,
					routeMaxCost: 700,
				},
				weight: 45,
			},
			{
				label: `釣り合い構成・${moduleCount}モジュール配置 (広間隔)`,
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
					routeRetryMs: 8000,
					improveMs: 5000,
					deadlineMs: 30000,
					routeMaxCost: 700,
				},
				weight: 35,
			},
			{
				label: `釣り合い構成・${moduleCount}モジュール配置`,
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
					routeRetryMs: 8000,
					improveMs: 5000,
					deadlineMs: 30000,
					routeMaxCost: 700,
				},
				weight: 35,
			},
		);
	} else if (plan.totalMachines >= 32) {
		candidates.push(...rowsGroup(plan, "釣り合い構成", "balanced"));
		// 固定サイズ内で完成しない規模向けの広幅候補。完成しても
		// マップ超過として監査に残るが、未完成配置よりは使える。
		// 収まる候補が完成すれば比較グループで先に返るため、通常は走らない。
		if (areaSide !== null && areaSide < 63) {
			candidates.push({
				label: `釣り合い構成・行配置 (広幅)`,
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
					routeRetryMs: 8000,
					improveMs: 5000,
					deadlineMs: 30000,
					routeMaxCost: 700,
					coreX: 54,
					plotSide: PLOT_WIDTH,
				},
				weight: 20,
				note: `この規模はマップ固定サイズ (${areaSide}x${areaSide}) 内で完成する配置が得られなかったため、サイズを超える完成配置を表示しています。より大きいエリアで使うか、レートを下げてください。`,
			});
		}
	} else {
		candidates.push(
			{
				label: `釣り合い構成・ゴール起点`,
				plan,
				options: { hubPattern: hubPatternId, coreX: Math.min(side - 9, estWidth(plan) + 1) },
				weight: 15,
				compareGroup: "small",
			},
			...rowsGroup(plan, "釣り合い構成", "small"),
		);
	}

	// 約数ライン候補 (プラン署名で重複排除)
	const ladderRates: number[] = [];
	if (plan.balanced && plan.balancedScale > 1) {
		for (let k = plan.balancedScale - 1; k >= 1; k--) ladderRates.push(unitPerMin * k);
	}
	for (const divisor of [2, 3, 4, 6]) {
		const r = unitPerMin / divisor;
		if (r > 0 && r < requestedPerMin - 1e-9 && !ladderRates.some((x) => Math.abs(x - r) < 1e-9)) ladderRates.push(r);
	}
	const seen = new Set([planSignature(plan), planSignature(exactPlan)]);
	for (const rate of ladderRates) {
		const sub = planProduction(plan.targetItem, rate);
		const sig = planSignature(sub);
		if (seen.has(sig)) continue;
		seen.add(sig);
		candidates.push({
			label: `約数ライン ${fmtRate(rate)}`,
			plan: sub,
			options: { hubPattern: hubPatternId, coreX: Math.min(side - 9, estWidth(sub) + 1), improveMs: Math.min(12000, sub.totalMachines * 130) },
			weight: 15,
			note:
				`指定レート ${fmtRate(requestedPerMin)}は1区画 (${PLOT_WIDTH}x${PLOT_HEIGHT}) に収まる完成形が得られませんでした。` +
				`区画内に収まる ${fmtRate(rate)}の単位ラインを表示しています。指定レートには区画を分けるか、供給点を分けた複数ラインで構成してください。`,
		});
	}

	const totalWeight = candidates.reduce((s, c) => s + c.weight, 0);
	let weightDone = 0;
	// 候補内の段階割合は前後することがあるため、全体割合は単調に保つ
	let maxFraction = 0;
	let bestIncomplete: LayoutResult | null = null;
	let bestIncompleteNote: string | undefined;
	let bestCompleteInGroup: { group: string; result: LayoutResult; note?: string; cand: Candidate } | null = null;
	let bestIncompleteInGroup: { group: string; result: LayoutResult; note?: string; cand: Candidate } | null = null;
	const bridgesOf = (r: LayoutResult): number => r.facilities.filter((f) => f.facility.id === BRIDGE.id).length;
	/** 候補比較の物差し: 外接面積 → 外周 (空洞込み) → ブリッジ数 */
	const betterThan = (a: LayoutResult, b: LayoutResult): boolean => {
		const areaA = a.width * a.height;
		const areaB = b.width * b.height;
		if (areaA !== areaB) return areaA < areaB;
		if (hullArea(a) !== hullArea(b)) return hullArea(a) < hullArea(b);
		return bridgesOf(a) < bridgesOf(b);
	};
	/**
	 * 比較グループの勝者を局所改良つきで再実行する。候補の当たり付けは
	 * 改良なしで安く回し、勝ったアンカーだけに改良予算を使う。
	 * 再実行が外周面積・ブリッジで悪化する場合は元の勝者を返す。
	 */
	const finishGroup = function* (): ProgressSteps<LayoutResult> {
		const best = bestCompleteInGroup!;
		let result = best.result;
		if (
			(best.cand.options.placement === "rows" || best.cand.options.placement === "bands") &&
			(best.cand.options.improveMs ?? 0) < 5000 &&
			activeNow() - startedAt <= GOAL_BUILD_TOTAL_BUDGET_MS
		) {
			yield { stage: "局所改良", detail: `${best.cand.label}・勝者候補を改良中`, fraction: 0.99 };
			const refined = yield* buildGoalLayoutSteps(best.cand.plan, {
				...best.cand.options,
				improveMs: 5000,
				deadlineMs: 20000,
			});
			if (isComplete(refined) && (betterThan(refined, result) || (refined.width * refined.height === result.width * result.height && bridgesOf(refined) < bridgesOf(result)))) {
				result = refined;
			}
		}
		if (best.note) result.fallbackNote = best.note;
		return result;
	};

	for (let i = 0; i < candidates.length; i++) {
		const cand = candidates[i]!;
		// 比較グループが終わったら、その中で最良の完成候補を返す
		if (bestCompleteInGroup && cand.compareGroup !== bestCompleteInGroup.group) {
			return yield* finishGroup();
		}
		// 当たり付けで完成しなかったグループは、最良の未完成候補だけ
		// 改良予算で救済する (救済できなければ次の候補へ進む)。
		if (!bestCompleteInGroup && bestIncompleteInGroup && cand.compareGroup !== bestIncompleteInGroup.group) {
			const rescue = bestIncompleteInGroup;
			bestIncompleteInGroup = null;
			if (activeNow() - startedAt <= GOAL_BUILD_TOTAL_BUDGET_MS && (rescue.cand.estHeight ?? 0) <= side * 1.2) {
				yield { stage: "局所改良", detail: `${rescue.cand.label}・未完成候補を救済中`, fraction: 0.99 };
				const refined = yield* buildGoalLayoutSteps(rescue.cand.plan, {
					...rescue.cand.options,
					improveMs: 3000,
					deadlineMs: 12000,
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
		const slice = (inner: number | undefined): number => {
			const f = Math.min(0.99, (weightDone + cand.weight * Math.min(1, Math.max(0, inner ?? 0))) / totalWeight);
			maxFraction = Math.max(maxFraction, f);
			return maxFraction;
		};
		const candLabel = `候補 ${i + 1}/最大${candidates.length}件・${cand.label}`;
		yield { stage: cand.label, detail: candLabel, fraction: slice(0) };
		const result = yield* mapSteps(buildGoalLayoutSteps(cand.plan, cand.options), (p) => ({
			stage: p.stage,
			detail: `${candLabel}${p.detail ? `・${p.detail}` : ""}`,
			fraction: slice(p.fraction),
		}));
		yield { stage: "監査", detail: `${candLabel}・完成判定中`, fraction: slice(0.99) };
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
			if (
				!prevG ||
				bestIncompleteInGroup!.group !== cand.compareGroup ||
				result.violations.length < prevG.violations.length ||
				(result.violations.length === prevG.violations.length && result.width * result.height < prevG.width * prevG.height)
			) {
				bestIncompleteInGroup = { group: cand.compareGroup, result, note: cand.note, cand };
			}
		}
		if (
			!bestIncomplete ||
			result.violations.length < bestIncomplete.violations.length ||
			(result.violations.length === bestIncomplete.violations.length &&
				result.width * result.height < bestIncomplete.width * bestIncomplete.height)
		) {
			bestIncomplete = result;
			bestIncompleteNote = cand.note;
		}
	}
	if (bestCompleteInGroup) {
		return yield* finishGroup();
	}
	if (bestIncompleteInGroup && activeNow() - startedAt <= GOAL_BUILD_TOTAL_BUDGET_MS && (bestIncompleteInGroup.cand.estHeight ?? 0) <= side * 1.2) {
		const rescue = bestIncompleteInGroup;
		yield { stage: "局所改良", detail: `${rescue.cand.label}・未完成候補を救済中`, fraction: 0.99 };
		const refined = yield* buildGoalLayoutSteps(rescue.cand.plan, {
			...rescue.cand.options,
			improveMs: 5000,
			deadlineMs: 20000,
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
