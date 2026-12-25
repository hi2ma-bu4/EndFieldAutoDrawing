/**
 * 共有幹線方式ビルダー。
 *
 * 設計前提は docs/protocol-stash-spec.md に記録した協約貯蔵箱の仕様:
 * 3x3・電力5・入力3/出力3、通電中は倉庫へ転送、分流・合流・溢れ吸収、
 * 1箱1アイテム種。在庫モードはセットした個数だけ運ぶ有限供給なので
 * 定常生産の供給点には使わない。ベルト・ポートは0.5個/秒、1ベルト1種。
 *
 * 方式:
 * - 満杯レーン (0.5個/秒) 同士は束ねられないため、幹線は「満杯レーンの
 *   並走」として帯状に整列させ、生産者と消費者を列方向に揃える。
 * - 原料供給は協約核心の左右6ポートと、原料消費者の近くに分散した
 *   倉庫連結ハブ (基礎2個以内) の搬出口でちょうど賄う。
 * - 製品は包装機近くの協約貯蔵箱 (製品専用1箱) へ集めて倉庫へ転送し、
 *   核心への長距離搬入ベルトを不要にする。
 * - レーン配線は交渉型輻輳制御 (PathFinder方式) で行う。全レーンを
 *   競合を許して引き直し、競合セルの履歴コストを上げていくことで
 *   競合のない配線へ収束させる。交差はブリッジ、端数流量の分配・
 *   合流は分流器・合流器として同一セルを共有する。
 * - 帯配置では帯を横切るレーン数が隙間列数を超えると構造的に配線
 *   不能になる (カット容量)。配置はこの容量を意識して決める。
 */
import {
	AGREEMENT_CORE,
	BELT,
	BELT_RATE,
	BRIDGE,
	CONVERGER,
	DEPOT_BUS_PORT,
	DEPOT_BUS_SECTION,
	DEPOT_UNLOADER,
	ELECTRIC_PYLON,
	PROTOCOL_STASH,
	SPLITTER,
	getMachine,
	type Direction,
	type Facility,
	type ItemId,
	type PlacedFacility,
	type Recipe,
	type Rotation,
} from "./data";
import type { ProductionPlan } from "./engine";
import type { ConnectionRecord, LayoutResult, MachineInstance } from "./layout";
import { getRotatedDimensions, rotateDirection, rotatePort } from "./utils";
import { hubPattern, type HubPatternId } from "./hub";
import { auditLayout } from "./audit";
import { summarizePlacements } from "./manual";

const DELTA: Record<Direction, { dx: number; dy: number }> = {
	top: { dx: 0, dy: -1 },
	bottom: { dx: 0, dy: 1 },
	left: { dx: -1, dy: 0 },
	right: { dx: 1, dy: 0 },
};
const OPP: Record<Direction, Direction> = { top: "bottom", bottom: "top", left: "right", right: "left" };
const DIRS: Direction[] = ["top", "bottom", "left", "right"];
/**
 * 配線探索の内側では方向を数値 (DIRSの添字) で扱う。文字列キーの引きや
 * DIRS.indexOf がA*の内側ループの支配的コストになっていたため。
 * 逆方向は添字の最下位ビット反転 (top<->bottom, left<->right)。
 */
const DIR_INDEX: Record<Direction, number> = { top: 0, bottom: 1, left: 2, right: 3 };
const DIR_DX = [0, 0, -1, 1];
const DIR_DY = [-1, 1, 0, 0];
const key = (x: number, y: number): number => (x + 512) * 2048 + (y + 512);

/** 最小コスト二部割当て (Hungarian法)。cost[i][j]、戻り値は行iへの列割当て */
function hungarian(cost: number[][]): number[] {
	const n = cost.length;
	const m = n > 0 ? cost[0]!.length : 0;
	const size = Math.max(n, m);
	if (size === 0) return [];
	const a: number[][] = Array.from({ length: size + 1 }, (_, i) =>
		Array.from({ length: size + 1 }, (_, j) => (i > 0 && j > 0 && i <= n && j <= m ? cost[i - 1]![j - 1]! : 0)),
	);
	const u = new Array<number>(size + 1).fill(0);
	const v = new Array<number>(size + 1).fill(0);
	const p = new Array<number>(size + 1).fill(0);
	const way = new Array<number>(size + 1).fill(0);
	for (let i = 1; i <= size; i++) {
		p[0] = i;
		let j0 = 0;
		const minv = new Array<number>(size + 1).fill(Infinity);
		const used = new Array<boolean>(size + 1).fill(false);
		do {
			used[j0] = true;
			const i0 = p[j0]!;
			let delta = Infinity;
			let j1 = 0;
			for (let j = 1; j <= size; j++) {
				if (used[j]) continue;
				const cur = a[i0]![j]! - u[i0]! - v[j]!;
				if (cur < minv[j]!) {
					minv[j] = cur;
					way[j] = j0;
				}
				if (minv[j]! < delta) {
					delta = minv[j]!;
					j1 = j;
				}
			}
			for (let j = 0; j <= size; j++) {
				if (used[j]) {
					u[p[j]!] += delta;
					v[j] -= delta;
				} else {
					minv[j] -= delta;
				}
			}
			j0 = j1;
		} while (p[j0] !== 0);
		do {
			const j1 = way[j0]!;
			p[j0] = p[j1]!;
			j0 = j1;
		} while (j0 !== 0);
	}
	const ans = new Array<number>(n).fill(-1);
	for (let j = 1; j <= size; j++) {
		if (p[j]! > 0 && p[j]! <= n && j <= m) ans[p[j]! - 1] = j - 1;
	}
	return ans;
}

interface Instance {
	recipe: Recipe;
	index: number;
	x: number;
	y: number;
	w: number;
	h: number;
	ow: number;
	oh: number;
	rotation: Rotation;
	utilization: number;
}

interface PortPoint {
	x: number;
	y: number;
	/** ポートの向き (施設から外へ) */
	dir: Direction;
	/** 供給専用ポートの場合のアイテム */
	item?: ItemId;
}

interface Lane {
	item: ItemId;
	flow: number;
	kind: ConnectionRecord["kind"];
	from: PortPoint;
	to: PortPoint;
	/** 配線済みセル列 */
	cells?: { x: number; y: number }[];
	/** 配線済み軸列 (cellsと同順)。方向はDIRSの添字 */
	pathAxes?: { from: number; to: number }[];
}

interface BeltAxis {
	/** 方向はDIRSの添字 */
	from: number;
	to: number;
	item: ItemId;
	flow: number;
	lane: Lane;
}

/**
 * 帯配置テンプレートの役割。アイテム名ではなくレシピグラフの形から導出する:
 *
 *   原料A -> 粉末A -+
 *                    +-> 高密度A -+
 *   植物 <-> 種 -> 植物粉末 -----+          +-> 製品
 *                    +-> 高密度B -> 鋼 -> 部品 -+
 *   原料B -> 中間B -> 粉末B -+
 *
 * この形 (2原料・植物ループ1つ・高密度2種が植物粉末を共有) に一致する
 * プランだけが幹線方式の対象で、台数・分割・搬出口数はプランから導出する。
 * 形が違うプランは対象外として汎用ビルダーへ落ちる (壊れるのではなく
 * 幹線方式を使わない)。レシピのアイテム名や台数が変わっても、形が
 * 同じなら追随する。
 */
interface BusRoles {
	target: ItemId;
	denseA: ItemId;
	part: ItemId;
	steel: ItemId;
	denseB: ItemId;
	powderA: ItemId;
	rawA: ItemId;
	powderB: ItemId;
	midB: ItemId;
	rawB: ItemId;
	plantPowder: ItemId;
	plant: ItemId;
	seed: ItemId;
}

/** プランのレシピグラフから役割を導出する。形が合わなければ null */
function deriveBusRoles(plan: ProductionPlan): BusRoles | null {
	const recipeOf = new Map<ItemId, Recipe>();
	for (const rp of plan.recipes) {
		if (recipeOf.has(rp.recipe.producedItemId)) return null;
		recipeOf.set(rp.recipe.producedItemId, rp.recipe);
	}
	const raw = new Set(plan.rawInputs.map((r) => r.item));
	if (raw.size !== 2) return null;
	const target = recipeOf.get(plan.targetItem);
	if (!target || target.ingredients.length !== 2) return null;
	// 高密度Aは材料2種 (粉末A+植物粉末)、部品は材料1種 (鋼)
	const denseAIng = target.ingredients.find((i) => recipeOf.get(i.itemId)?.ingredients.length === 2);
	const partIng = target.ingredients.find((i) => i !== denseAIng);
	if (!denseAIng || !partIng) return null;
	const denseA = recipeOf.get(denseAIng.itemId)!;
	const part = recipeOf.get(partIng.itemId);
	if (!part || part.ingredients.length !== 1) return null;
	const steel = recipeOf.get(part.ingredients[0]!.itemId);
	if (!steel || steel.ingredients.length !== 1) return null;
	const denseB = recipeOf.get(steel.ingredients[0]!.itemId);
	if (!denseB || denseB.ingredients.length !== 2) return null;
	// 植物粉末は高密度A/Bの共通材料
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
	const rawA = powderA.ingredients[0]!.itemId;
	const midB = recipeOf.get(powderB.ingredients[0]!.itemId);
	if (!midB || midB.ingredients.length !== 1) return null;
	const rawB = midB.ingredients[0]!.itemId;
	if (!raw.has(rawA) || !raw.has(rawB) || rawA === rawB) return null;
	const plant = recipeOf.get(plantPowder.ingredients[0]!.itemId);
	if (!plant || plant.ingredients.length !== 1) return null;
	const seed = recipeOf.get(plant.ingredients[0]!.itemId);
	if (!seed || seed.ingredients.length !== 1 || seed.ingredients[0]!.itemId !== plant.producedItemId) return null;
	const roles: BusRoles = {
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
		seed: seed.producedItemId,
	};
	// 役割のアイテムが全て相異なり、プランの全レシピを覆うこと
	const items = new Set(Object.values(roles));
	if (items.size !== Object.keys(roles).length) return null;
	for (const item of recipeOf.keys()) if (!items.has(item)) return null;
	return roles;
}

/**
 * 共有幹線方式の対象プランか。対象はアイテム名ではなくレシピグラフの形と
 * 規模で決める。規模の下限は、汎用ビルダーで完成する小規模プランまで
 * 幹線方式に寄せないための振り分け閾値。
 */
export function isBusPlan(plan: ProductionPlan): boolean {
	return plan.totalMachines >= 30 && deriveBusRoles(plan) !== null;
}

export interface BusVariant {
	flex: boolean;
	widthBonus: number;
	gapBonus: number;
	distAsc: boolean;
	ppShift: number;
	densePitchBonus: number;
	seed: number;
	assignQuad: number;
	splitShift: number;
	/** 上辺ハブと最上段帯の間のチャネルを広げる行数 */
	topGap: number;
	/**
	 * 交差セルを共有割引で引く方式。交差を空セル同単価にする方式は
	 * ブリッジが減るが、小さい候補が完成しなくなって大きい候補へ
	 * 進み外周面積が増えることがある。候補ごとに両方式を試し、
	 * 小さい候補で完成する方を採るための切替。
	 */
	crossShare: boolean;
	/**
	 * 帯を横へ広げて縦チャネルを分散させる追加幅。固定サイズの
	 * マップで内容が辺より狭いとき、右端の余白を1か所に残すより
	 * 帯間へ配る方が縦レーンの交差容量が増える。核心は帯の右へ寄せる。
	 */
	spreadBonus?: number;
	/** 栽培帯の目標ピッチ。狭くすると内容幅が縮み、固定サイズに収まりやすくなる */
	plantPitch?: number;
	/** 植物粉末機の行ずらし。高密度帯の隙間から上下へ寄せて出入口の詰まりを変える */
	ppRowShift?: number;
	/** 配線コストの摂動 (曲がり・共有・競合価格)。詰まった配置で経路の寄せ方を変える */
	turnCost?: number;
	shareCost?: number;
	presentPenalty?: number;
	/** 左辺搬出口列の開始位置ずらし (原料B供給の縦トランク位置を変える) */
	leftShift?: number;
	/** 帯間チャネルごとの追加高さ。飽和している帯間だけ広げる */
	channelBonus?: { denseA?: number; pack?: number; denseB?: number; powderB?: number };
	/** 粉末A帯の1行最大台数。減らすと2行に折り返して上部の横幅を空ける */
	powderPerRow?: number;
	/** 上辺搬出口列の開始位置ずらし */
	topShift?: number;
	/**
	 * 固定ハブの搬出口を辺いっぱいに分散し、置ける位置を全て候補に
	 * する。左端に詰めると辺の右半分が空き、右側の消費者は左端や
	 * 核心から長距離供給を受けるしかなくなる。使われなかった搬出口
	 * は生成後に除去される。
	 */
	supplySpread?: boolean;
	/** 鋼帯ピッチの追加分 */
	steelPitchBonus?: number;
	/** 高密度B帯ピッチの追加分 */
	denseBPitchBonus?: number;
	/** 帯ごとの横ずらし。縦チャネルの列位置を帯ごとにずらす */
	bandShift?: { steel?: number; denseB?: number; denseA?: number; plant?: number; pack?: number };
	/**
	 * 折り返し配置: 部品帯以降の下半分を右列へ移し、縦に長い帯配置を
	 * 2列に折る。小さい固定サイズマップ (その他40・景玉谷/首礎50)
	 * では帯配置の高さが一辺を超えて完成しないため、幅と引き換えに
	 * 高さを半分にする候補として使う。
	 */
	fold?: boolean;
	/** 折る位置。0=部品帯以降、1=鋼帯以降、2=下部採種帯以降を右列へ移す */
	foldSplit?: number;
	/**
	 * 折り返し2列の間の追加チャネル幅。固定サイズに余白があるのに
	 * 右端へ残すと、列を跨ぐレーンが細い列間チャネルで飽和する。
	 * 余白は列間へ配る方が配線容量になる。
	 */
	foldGap?: number;
	/** 協約核心の位置ずらし (折り返し候補で核心の置き場を振る) */
	coreShiftX?: number;
	coreShiftY?: number;
	/** 候補探索用の高速評価。剥がし再配線の上限を下げて1候補を速く判定する */
	fastEval?: boolean;
	/** 交渉型交差ほどき (Phase D) の反復数。0で無効 */
	negotiated?: number;
	negotiatedPenalty?: number;
	negotiatedMode?: number;
	negotiatedGroup?: number;
	negotiatedOrders?: number;
}

export class BusBuilder {
	private roles: BusRoles;
	private facilities: PlacedFacility[] = [];
	private solid = new Set<number>();
	private instances: Instance[] = [];
	private byItem = new Map<ItemId, Instance[]>();
	private lanes: Lane[] = [];
	private violations: string[] = [];
	private corePos = { x: 0, y: 0 };
	private stashPos: { x: number; y: number }[] = [];
	private pendingBottomHub: (() => PortPoint[]) | null = null;
	/** 送電柱修復で予約した送電柱位置 (ベルトを引き直して空けた場所) */
	private reservedPylons: { x: number; y: number }[] = [];
	/** placePylonsがsolidへ足した送電柱セル (再計算時に外すため) */
	private pylonCells = new Set<number>();
	/** 固定ハブ (左辺の内側深さ2+搬出口1) を避けるための機械帯のxオフセット */
	private offsetX = 0;
	/** 折り返し配置の下半分のずれ (fold候補でのみ有効) */
	private foldDx = 0;
	private foldDy = 0;
	private foldLower = false;
	/* 配線グリッド (setupGridで初期化) */
	private solidBBox = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
	private gridMinX = 0;
	private gridMinY = 0;
	private gridW = 0;
	private gridH = 0;
	private solidGrid = new Uint8Array(0);
	private distGrid = new Int16Array(0);
	private baseCostH = new Float32Array(0);
	private baseCostV = new Float32Array(0);
	private outsideCost = new Float32Array(0);
	private historyArr = new Float32Array(0);
	private cellAxes: (BeltAxis[] | null)[] = [];
	private presentPenalty = 1;
	private crossPenaltyOverride: number | undefined = undefined;
	private turnCost = 0.3;
	private shareCost = 0.4;
	private aStarGen = 0;
	private gScore = new Float64Array(0);
	private gGen = new Int32Array(0);
	private parentNode = new Int32Array(0);
	/** A*のヒープ (レーンごとに確保し直さず再利用する) */
	private heapN = new Int32Array(8192);
	private heapF = new Float64Array(8192);
	/** グリッド座標の事前計算 (A*の内側で剰余・除算をしないため) */
	private cellGX = new Int16Array(0);
	private cellGY = new Int16Array(0);
	/** 軸集合の集約用スクラッチ (cellCostの内側で確保しないため) */
	private pairFrom = new Int8Array(64);
	private pairTo = new Int8Array(64);
	private pairItem: (ItemId | null)[] = new Array<ItemId | null>(64).fill(null);
	private pairFlow = new Float64Array(64);

	constructor(private plan: ProductionPlan, private patternId: HubPatternId = "wuling-city-free", private variant: BusVariant = { flex: false, widthBonus: 0, gapBonus: 0, distAsc: false, ppShift: 0, densePitchBonus: 0, seed: 0, assignQuad: 2, splitShift: 0, topGap: 0, crossShare: false }) {
		this.roles = deriveBusRoles(plan)!;
		if (variant.turnCost !== undefined) this.turnCost = variant.turnCost;
		if (variant.shareCost !== undefined) this.shareCost = variant.shareCost;
		for (const rp of plan.recipes) {
			const m = getMachine(rp.recipe.machineId);
			for (let i = 0; i < rp.count; i++) {
				const inst: Instance = {
					recipe: rp.recipe,
					index: i,
					x: 0,
					y: 0,
					w: m.w,
					h: m.h,
					ow: m.w,
					oh: m.h,
					rotation: 0,
					utilization: rp.utilizations?.[i] ?? rp.utilization,
				};
				this.instances.push(inst);
				const list = this.byItem.get(rp.recipe.producedItemId) ?? [];
				list.push(inst);
				this.byItem.set(rp.recipe.producedItemId, list);
			}
		}
	}

	private group(item: ItemId): Instance[] {
		return this.byItem.get(item) ?? [];
	}

	private placeFacility(facility: Facility, x: number, y: number, rotation: Rotation = 0): PlacedFacility {
		const pf: PlacedFacility = { facility, x, y, rotation };
		const { w, h } = getRotatedDimensions(facility.w, facility.h, rotation);
		for (let dy = 0; dy < h; dy++) {
			for (let dx = 0; dx < w; dx++) {
				const k = key(x + dx, y + dy);
				if (this.solid.has(k)) this.violations.push(`配置重複: ${facility.name} (${x + dx},${y + dy})`);
				this.solid.add(k);
			}
		}
		this.facilities.push(pf);
		return pf;
	}

	private placeInstance(inst: Instance, x: number, y: number, rotation: Rotation = 0): void {
		inst.x = x;
		inst.y = y;
		inst.rotation = rotation;
		const d = getRotatedDimensions(inst.w, inst.h, rotation);
		inst.w = d.w;
		inst.h = d.h;
		this.placeFacility(getMachine(inst.recipe.machineId), x, y, rotation);
	}

	/** 帯配置: count台を pitch間隔で横に並べる */
	private band(item: ItemId, start: number, count: number, x0: number, pitch: number, y: number, rotation: Rotation = 0): void {
		const list = this.group(item);
		const dx = this.foldLower ? this.foldDx : 0;
		const dy = this.foldLower ? this.foldDy : 0;
		for (let i = 0; i < count; i++) {
			const inst = list[start + i];
			if (inst) this.placeInstance(inst, this.offsetX + dx + x0 + i * pitch, y + dy, rotation);
		}
	}

	/** 外周固定パターンか (四号谷地)。固定では基礎は無く部品列が既設 */
	private get fixedHub(): boolean {
		return hubPattern(this.patternId).placement === "fixed-perimeter";
	}

	/**
	 * 自由配置 (武陵) のハブ帯: 基礎1個+部品。sections は部品数。
	 * 固定 (四号谷地) では使わない (fixedHubL を使う)。
	 */
	private hubStrip(y: number, sections: number): { facility: Facility; x: number; y: number; rotation: Rotation }[] {
		const pieces: { facility: Facility; x: number; y: number; rotation: Rotation }[] = [];
		// 従来配置: 部品, 基礎(4x4), 部品... (外周3827/1362の実測配置を維持)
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
	private fixedHubL(
		right: number,
		bottom: number,
		topUnloaders: { item: ItemId }[],
		leftUnloaders: { y: number; item: ItemId }[],
		topStart = 2,
	): PortPoint[] {
		const depth = hubPattern(this.patternId).insideDepth;
		const out = DEPOT_BUS_SECTION.h - depth; // 範囲外へ出る半分 (2マス)
		// 上辺: 角の部品が左辺の外側まで覆うよう x=-6 から並べる
		for (let x = -6; x < right; x += DEPOT_BUS_SECTION.w) {
			this.placeFacility(DEPOT_BUS_SECTION, x, -out, 0);
		}
		// 左辺: 角の下 (y=depth) から下端まで (左辺があるパターンだけ。
		// 四号谷地・その他は上辺のみで、左辺に部品は無い)
		if (hubPattern(this.patternId).edges.includes("left")) {
			for (let y = depth; y < bottom; y += DEPOT_BUS_SECTION.w) {
				this.placeFacility(DEPOT_BUS_SECTION, -out, y, 90);
			}
		}
		const sources: PortPoint[] = [];
		// 分散配置では辺の両端まで等間隔に置く (間隔は搬出口幅以上)
		const spreadPos = (count: number, lo: number, hi: number): number[] => {
			if (count <= 1) return [lo];
			const pos: number[] = [];
			for (let i = 0; i < count; i++) {
				const ideal = lo + Math.round((i * (hi - lo)) / (count - 1));
				pos.push(Math.max(ideal, (pos[i - 1] ?? lo - DEPOT_UNLOADER.w) + DEPOT_UNLOADER.w));
			}
			return pos;
		};
		const topXs = this.variant.supplySpread
			? spreadPos(topUnloaders.length, topStart, Math.max(topStart, right - DEPOT_UNLOADER.w))
			: topUnloaders.map((_, i) => topStart + i * DEPOT_UNLOADER.w);
		topUnloaders.forEach((u, i) => {
			const x = topXs[i]!;
			this.placeFacility(DEPOT_UNLOADER, x, depth, 0);
			sources.push({ x: x + 1, y: depth, dir: "bottom", item: u.item });
		});
		const leftYs = this.variant.supplySpread
			? spreadPos(leftUnloaders.length, depth + 1, Math.max(depth + 1, bottom - DEPOT_UNLOADER.w))
			: leftUnloaders.map((u) => u.y);
		leftUnloaders.forEach((u, i) => {
			const y = leftYs[i]!;
			this.placeFacility(DEPOT_UNLOADER, depth, y, 270);
			sources.push({ x: depth, y: y + 1, dir: "right", item: u.item });
		});
		return sources;
	}

	/**
	 * ハブノードを置き、周囲の搬出口ポートを返す。
	 * pieces: 基礎/部品の配置。搬出口は背面全面がハブに接する位置だけ使う。
	 */
	private hubNode(
		pieces: { facility: Facility; x: number; y: number; rotation: Rotation }[],
		maxUnloaders: number,
		prefer: Direction = "bottom",
		item?: ItemId,
		allowAllSides = false,
		maxPortX = Infinity,
	): PortPoint[] {
		for (const p of pieces) this.placeFacility(p.facility, p.x, p.y, p.rotation);
		// 候補: ハブ矩形の各辺に沿って3マス幅で付着できる位置
		interface Cand { x: number; y: number; rotation: Rotation; port: PortPoint }
		const cands: Cand[] = [];
		const hubCells = new Set<number>();
		for (const p of pieces) {
			const { w, h } = getRotatedDimensions(p.facility.w, p.facility.h, p.rotation);
			for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) hubCells.add(key(p.x + dx, p.y + dy));
		}
		const tryAdd = (x: number, y: number, rotation: Rotation) => {
			const { w, h } = getRotatedDimensions(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, rotation);
			// ポート位置と向き
			const portDir = rotateDirection("bottom", rotation);
			const portLocal = rotation === 0 ? { x: x + 1, y } : rotation === 90 ? { x, y: y + 1 } : rotation === 180 ? { x: x + 1, y } : { x, y: y + 1 };
			// 背面3セルが全てハブに接するか
			const back = DELTA[portDir];
			for (let dy = 0; dy < h; dy++) {
				for (let dx = 0; dx < w; dx++) {
					const cx = x + dx;
					const cy = y + dy;
					if (this.solid.has(key(cx, cy))) return;
					if (!hubCells.has(key(cx - back.dx, cy - back.dy))) return;
				}
			}
			if (cands.some((c) => Math.abs(c.x - x) < 3 && Math.abs(c.y - y) < 3 && c.rotation === rotation)) return;
			// 同じセルを共有する候補は不可
			for (const c of cands) {
				const cd = getRotatedDimensions(DEPOT_UNLOADER.w, DEPOT_UNLOADER.h, c.rotation);
				if (x < c.x + cd.w && c.x < x + w && y < c.y + cd.h && c.y < y + h) return;
			}
			cands.push({ x, y, rotation, port: { x: portLocal.x, y: portLocal.y, dir: portDir } });
		};
		// ハブ全体の外周 (段差部分を含む) に沿って候補を集める。
		// 背面3セルが全てハブに接する位置だけが候補になる。
		const cells: [number, number][] = [];
		for (const p of pieces) {
			const { w, h } = getRotatedDimensions(p.facility.w, p.facility.h, p.rotation);
			for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) cells.push([p.x + dx, p.y + dy]);
		}
		cells.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
		// 既定では優先面だけに搬出口を置く。反対面に置くと外周が広がり、
		// ポート先セルが帯の外になって配線不能になりやすいため。
		const order: Direction[] = allowAllSides
			? ([prefer, "bottom", "top", "left", "right"].filter((d, i, a) => a.indexOf(d) === i) as Direction[])
			: [prefer];
		for (const dir of order) {
			for (const [cx, cy] of cells) {
				if (dir === "bottom") for (let x = cx - 2; x <= cx; x++) tryAdd(x, cy + 1, 0);
				if (dir === "top") for (let x = cx - 2; x <= cx; x++) tryAdd(x, cy - 1, 180);
				if (dir === "left") for (let y = cy - 2; y <= cy; y++) tryAdd(cx - 1, y, 90);
				if (dir === "right") for (let y = cy - 2; y <= cy; y++) tryAdd(cx + 1, y, 270);
			}
		}
		const preferred = cands.filter((c) => c.port.dir === prefer && c.port.x <= maxPortX);
		let chosen: Cand[];
		if (preferred.length >= maxUnloaders) {
			chosen = [];
			for (let i = 0; i < maxUnloaders; i++) {
				const idx = maxUnloaders === 1 ? 0 : Math.round((i * (preferred.length - 1)) / (maxUnloaders - 1));
				const cand = preferred[idx]!;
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
	private portPoint(inst: Instance, side: Direction, position: number): PortPoint {
		return {
			x: side === "left" ? inst.x : side === "right" ? inst.x + inst.w - 1 : inst.x + position,
			y: side === "top" ? inst.y : side === "bottom" ? inst.y + inst.h - 1 : inst.y + position,
			dir: side,
		};
	}

	/**
	 * レーンスロットに対応するポート。スロット番号はポート座標の昇順
	 * (上下面ならx昇順、左右面ならy昇順) で数える。回転でポートの
	 * 並びが反転しても、スロットと座標の対応が単調になるため、
	 * 割当てコストをポート座標で計算すればレーン同士の交差を抑えられる。
	 * スロットはポート数以内である前提 (全レシピで成立)。
	 */
	private slotPort(inst: Instance, kind: "in" | "out", slot: number): PortPoint {
		const m = getMachine(inst.recipe.machineId);
		const ports = (kind === "in" ? m.inputs : m.outputs)
			.map((port) => rotatePort(port, inst.ow, inst.oh, inst.rotation))
			.map((port) => this.portPoint(inst, port.side, port.position))
			.sort((a, b) => a.x - b.x || a.y - b.y);
		return ports[Math.min(slot, ports.length - 1)]!;
	}

	/**
	 * 材料ごとの入力スロット開始位置。レーン数の少ない材料を先のスロットに
	 * 置く (高密度粉末では植物粉末1レーンが先、粉末2レーンが後になる)。
	 */
	private ingredientOffsets(inst: Instance): Map<ItemId, number> {
		const lanesOf = (ing: Recipe["ingredients"][number]) =>
			Math.max(1, Math.ceil(((ing.count / inst.recipe.processingTime) * inst.utilization) / BELT_RATE - 1e-9));
		const ings = [...inst.recipe.ingredients].sort((a, b) => lanesOf(a) - lanesOf(b));
		const offsets = new Map<ItemId, number>();
		let offset = 0;
		for (const ing of ings) {
			offsets.set(ing.itemId, offset);
			offset += lanesOf(ing);
		}
		return offsets;
	}

	private outputRate(inst: Instance): number {
		return (inst.recipe.producedCount / inst.recipe.processingTime) * inst.utilization;
	}

	/** 生産者・消費者間のレーンを生成する (アイテムごとに全ペア距離順で割当て) */
	private makeLanes(): void {
		const items = new Set<ItemId>();
		for (const inst of this.instances) {
			items.add(inst.recipe.producedItemId);
			for (const ing of inst.recipe.ingredients) items.add(ing.itemId);
		}
		interface Slot { inst: Instance; flow: number; pref: number; port: PortPoint }
		for (const item of items) {
			if (item === this.plan.targetItem) continue;
			const supplies: Slot[] = [];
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
			const demands: Slot[] = [];
			for (const inst of this.instances) {
				const offsets = this.ingredientOffsets(inst);
				for (const ing of inst.recipe.ingredients) {
					if (ing.itemId !== item) continue;
					const rate = (ing.count / inst.recipe.processingTime) * inst.utilization;
					let rem = rate;
					let ordinal = 0;
					while (rem > 1e-9) {
						const flow = Math.min(rem, BELT_RATE);
						const pref = offsets.get(item)! + ordinal;
						demands.push({ inst, flow, pref, port: this.slotPort(inst, "in", pref) });
						ordinal++;
						rem -= flow;
					}
				}
			}
			if (supplies.length === 0 || demands.length === 0) continue;
			const assign = (sup: Slot, dem: Slot, flow: number) => {
				this.lanes.push({ item, flow, kind: "stage", from: sup.port, to: dem.port });
			};
			// 割当てコストは機械位置ではなくポート座標で測る。
			// 機械位置で測ると回転で反転したポート同士が交差する割当てになる。
			const portDist = (sup: Slot, dem: Slot) =>
				Math.abs(sup.port.x - dem.port.x) + Math.abs(sup.port.y - dem.port.y);
			if (supplies.length === demands.length && supplies.every((x, i) => Math.abs(x.flow - demands[i]!.flow) < 1e-9)) {
				const cost = supplies.map((sup) => demands.map((dem) => portDist(sup, dem)));
				const match = hungarian(cost);
				supplies.forEach((sup, i) => {
					const dem = demands[match[i]!]!;
					assign(sup, dem, sup.flow);
				});
				continue;
			}
			const pairs: { sup: Slot; dem: Slot; dist: number }[] = [];
			for (const sup of supplies) {
				for (const dem of demands) {
					if (Math.abs(sup.flow - dem.flow) > 1e-9) continue;
					pairs.push({ sup, dem, dist: portDist(sup, dem) });
				}
			}
			pairs.sort((a, b) => a.dist - b.dist);
			const usedSup = new Set<Slot>();
			const usedDem = new Set<Slot>();
			for (const { sup, dem } of pairs) {
				if (usedSup.has(sup) || usedDem.has(dem)) continue;
				usedSup.add(sup);
				usedDem.add(dem);
				assign(sup, dem, sup.flow);
			}
			// 端数スロット同士を近い順に突き合わせる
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
	private supplyLanes(sources: PortPoint[]): void {
		const rawItems = new Set(this.plan.rawInputs.map((r) => r.item));
		interface Demand { item: ItemId; inst: Instance; flow: number; port: PortPoint }
		const demands: Demand[] = [];
		for (const inst of this.instances) {
			const offsets = this.ingredientOffsets(inst);
			for (const ing of inst.recipe.ingredients) {
				if (!rawItems.has(ing.itemId)) continue;
				let rem = (ing.count / inst.recipe.processingTime) * inst.utilization;
				let ordinal = 0;
				while (rem > 1e-9) {
					const flow = Math.min(rem, BELT_RATE);
					demands.push({
						item: ing.itemId,
						inst,
						flow,
						port: this.slotPort(inst, "in", offsets.get(ing.itemId)! + ordinal),
					});
					ordinal++;
					rem -= flow;
				}
			}
		}
		// 協約核心のポートはアイテム指定なし (どちらの原料にも使える)。
		// ハブ搬出口だけがアイテム固定で、割当てはポート座標の距離で決める。
		const cost = demands.map((d) =>
			sources.map((src) =>
				src.item && src.item !== d.item
					? 100000
					: Math.abs(src.x - d.port.x) + Math.abs(src.y - d.port.y),
			),
		);
		const match = hungarian(cost);
		demands.forEach((d, i) => {
			const src = sources[match[i]!];
			if (!src || (src.item && src.item !== d.item)) {
				this.violations.push(`原料供給スロット不足: ${d.item}`);
				return;
			}
			this.lanes.push({
				item: d.item,
				flow: d.flow,
				kind: "supply",
				from: src,
				to: d.port,
			});
		});
	}

	/** 製品レーン: 包装機から協約貯蔵箱へ (倉庫へ転送) */
	private deliveryLanes(stashes: { x: number; y: number }[]): void {
		const producers = this.group(this.plan.targetItem);
		producers.forEach((inst, i) => {
			const stash = stashes[Math.min(i, stashes.length - 1)]!;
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
				to: { x: stash.x + slot, y: stash.y, dir: "top" },
			});
		});
	}

	/* ---------------- 自由ポート割当てによるレーン生成 ---------------- */

	/** 機械の全ポート (回転対応、座標昇順) */
	private allPorts(inst: Instance, kind: "in" | "out"): PortPoint[] {
		const m = getMachine(inst.recipe.machineId);
		return (kind === "in" ? m.inputs : m.outputs)
			.map((port) => rotatePort(port, inst.ow, inst.oh, inst.rotation))
			.map((port) => this.portPoint(inst, port.side, port.position))
			.sort((a, b) => a.x - b.x || a.y - b.y);
	}

	/**
	 * ポートを固定スロットに縛らず、生産者・消費者ペアと使用ポートを
	 * 距離最小で割り当てる。ポートは汎用 (どの入力ポートでも材料を
	 * 受け取れる) 前提で、隣接セルが固体に塞がれたポートは使わない。
	 * 第1段: 単位間の最小費用流。第2段: 機械ごとにポートを割当て。
	 */
	private makeLanesFlex(sources: PortPoint[]): void {
		interface Unit {
			item: ItemId | null; // null = 任意の原料 (核心ポート)
			count: number;
			flow: number;
			ports: PortPoint[];
			kind: ConnectionRecord["kind"];
			label: string;
			group: string;
		}
		const freeCell = (p: PortPoint) => !this.solid.has(key(p.x + DELTA[p.dir].dx, p.y + DELTA[p.dir].dy));
		const producers: Unit[] = [];
		const demands: Unit[] = [];
		for (const inst of this.instances) {
			const rate = this.outputRate(inst);
			producers.push({
				item: inst.recipe.producedItemId,
				count: Math.max(1, Math.ceil(rate / BELT_RATE - 1e-9)),
				flow: Math.min(rate, BELT_RATE),
				ports: this.allPorts(inst, "out"),
				kind: "stage",
				label: `${inst.recipe.producedItemId}@${inst.x},${inst.y}`, group: `p${inst.x},${inst.y}`,
			});
			for (const ing of inst.recipe.ingredients) {
				const r = (ing.count / inst.recipe.processingTime) * inst.utilization;
				demands.push({
					item: ing.itemId,
					count: Math.max(1, Math.ceil(r / BELT_RATE - 1e-9)),
					flow: Math.min(r, BELT_RATE),
					ports: this.allPorts(inst, "in"),
					kind: "stage",
					label: `${inst.recipe.producedItemId}@${inst.x},${inst.y}<-${ing.itemId}`, group: `d${inst.x},${inst.y}`,
				});
			}
		}
		for (const src of sources) {
			producers.push({ item: src.item ?? null, count: 1, flow: BELT_RATE, ports: [src], kind: "supply", label: `src@${src.x},${src.y}`, group: `s${src.x},${src.y},${src.dir}` });
		}
		// 製品需要: 貯蔵箱の入力ポート全体で包装機の台数分
		const stashPorts: PortPoint[] = [];
		for (const st of this.stashPos) for (let i = 0; i < 3; i++) stashPorts.push({ x: st.x + i, y: st.y, dir: "top" });
		demands.push({
			item: this.plan.targetItem,
			count: this.group(this.plan.targetItem).length,
			flow: BELT_RATE,
			ports: stashPorts,
			kind: "delivery",
			label: "stash", group: "stash",
		});
		// 稼働率が端数の機械があると、供給/需要のレーン単位数 (各機械最低1)
		// がアイテムごとにずれる。不足側はポートに余裕のある機械へ単位を
		// 足し、余剰側は単位を削って釣り合わせる (流量はベルト容量以下で
		// 監査されるため、単位の増減自体は流量を偽らない)。
		{
			const items = new Set<ItemId>();
			for (const u of [...producers, ...demands]) if (u.item) items.add(u.item);
			for (const item of items) {
				const sup = producers.filter((u) => u.item === item);
				const dem = demands.filter((u) => u.item === item);
				let supply = sup.reduce((sum, u) => sum + u.count, 0);
				const demand = dem.reduce((sum, u) => sum + u.count, 0);
				while (supply < demand) {
					const cand = sup
						.filter((u) => u.count < u.ports.length)
						.sort((a, b) => b.flow - a.flow)[0];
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
		const cellOf = (p: PortPoint) => ({ x: p.x + DELTA[p.dir].dx, y: p.y + DELTA[p.dir].dy });
		const portDist = (a: PortPoint, b: PortPoint): number => {
			const ca = cellOf(a);
			const cb = cellOf(b);
			let d = Math.abs(ca.x - cb.x) + Math.abs(ca.y - cb.y);
			// ポートの向きに対して背後にある相手は機械を回り込む必要がある
			const da = DELTA[a.dir];
			const db = DELTA[b.dir];
			if ((cb.x - ca.x) * da.dx + (cb.y - ca.y) * da.dy < 0) d += 6;
			if ((ca.x - cb.x) * db.dx + (ca.y - cb.y) * db.dy < 0) d += 6;
			return d;
		};
		const unitDist = (prod: Unit, dem: Unit): number => {
			let best = Infinity;
			for (const a of prod.ports) {
				if (!freeCell(a)) continue;
				for (const b of dem.ports) {
					if (!freeCell(b)) continue;
					best = Math.min(best, portDist(a, b));
				}
			}
			return best === Infinity ? 10000 : best;
		};
		// 最小費用流 (逐次最短路、整数コスト)
		const P = producers.length;
		const D = demands.length;
		const N = 2 + P + D;
		const SS = 0;
		const TT = 1;
		interface Edge { to: number; rev: number; cap: number; cost: number; prod: number; dem: number }
		const graph: Edge[][] = Array.from({ length: N }, () => []);
		const addEdge = (from: number, to: number, cap: number, cost: number, prod = -1, dem = -1) => {
			graph[from]!.push({ to, rev: graph[to]!.length, cap, cost, prod, dem });
			graph[to]!.push({ to: from, rev: graph[from]!.length - 1, cap: 0, cost: -cost, prod: -1, dem: -1 });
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
			const dist = new Array<number>(N).fill(Infinity);
			const prevNode = new Array<number>(N).fill(-1);
			const prevEdge = new Array<number>(N).fill(-1);
			dist[SS] = 0;
			// Bellman-Ford (負辺は逆辺のみ、ノード数小)
			for (let iter = 0; iter < N; iter++) {
				let updated = false;
				for (let v = 0; v < N; v++) {
					if (dist[v] === Infinity) continue;
					graph[v]!.forEach((e, ei) => {
						if (e.cap > 0 && dist[v]! + e.cost < dist[e.to]!) {
							dist[e.to] = dist[v]! + e.cost;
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
			for (let v = TT; v !== SS; v = prevNode[v]!) add = Math.min(add, graph[prevNode[v]!]![prevEdge[v]!]!.cap);
			for (let v = TT; v !== SS; v = prevNode[v]!) {
				const e = graph[prevNode[v]!]![prevEdge[v]!]!;
				e.cap -= add;
				graph[v]![e.rev]!.cap += add;
			}
			sent += add;
		}
		if (sent < totalDemand) this.violations.push(`自由割当て不足: ${sent}/${totalDemand}`);
		interface FlexLane { prod: Unit; dem: Unit; from?: PortPoint; to?: PortPoint }
		const flexLanes: FlexLane[] = [];
		producers.forEach((prod, i) => {
			for (const e of graph[2 + i]!) {
				if (e.prod !== i || e.dem < 0) continue;
				const used = graph[e.to]![e.rev]!.cap;
				for (let k = 0; k < used; k++) flexLanes.push({ prod, dem: demands[e.dem]! });
			}
		});
		// 第2段: 生産者ポート -> 消費者ポートの順に機械単位で割当て
		const assignPorts = (lanes: FlexLane[], side: "prod" | "dem") => {
			const byUnit = new Map<string, { unit: Unit; list: FlexLane[] }>();
			for (const l of lanes) {
				const u = side === "prod" ? l.prod : l.dem;
				const entry = byUnit.get(u.group) ?? { unit: u, list: [] };
				entry.list.push(l);
				byUnit.set(u.group, entry);
			}
			for (const { unit, list } of byUnit.values()) {
				const cost = list.map((l) =>
					unit.ports.map((p) => {
						if (!freeCell(p)) return 100000;
						if (side === "prod") {
							const other = l.to ? [l.to] : l.dem.ports.filter(freeCell);
							return other.length ? Math.min(...other.map((b) => portDist(p, b))) : 10000;
						}
						return l.from ? portDist(l.from, p) : 10000;
					}),
				);
				const match = hungarian(cost);
				list.forEach((l, i) => {
					const port = unit.ports[match[i]!] ?? unit.ports[0]!;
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

	private cellIndex(x: number, y: number): number {
		return (y - this.gridMinY) * this.gridW + (x - this.gridMinX);
	}

	/** 配線グリッド・セル基本コストを初期化する */
	private setupGrid(): void {
		let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
		for (const pf of this.facilities) {
			const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
			minX = Math.min(minX, pf.x); minY = Math.min(minY, pf.y);
			maxX = Math.max(maxX, pf.x + w - 1); maxY = Math.max(maxY, pf.y + h - 1);
		}
		// 内容の外接。固定ハブ部品は辺いっぱいに敷かれた常設障害物で
		// ラインの内容ではないため数えない (placementSize と同じ定義)。
		// 部品まで数えると外接がマップ全域になり、内容の外側の余白へ
		// ベルトを回しても外側コストが一切効かず、分離した大外の
		// ベルトが外周内面積を数百マス膨らませる。評価基準はマップ
		// サイズではなく外周面積なので、余白は無料の配線資源ではない。
		if (this.fixedHub) {
			let cMinX = Infinity, cMinY = Infinity, cMaxX = -Infinity, cMaxY = -Infinity;
			for (const pf of this.facilities) {
				if (pf.facility.id === "Depot Bus Section") continue;
				const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
				cMinX = Math.min(cMinX, pf.x); cMinY = Math.min(cMinY, pf.y);
				cMaxX = Math.max(cMaxX, pf.x + w - 1); cMaxY = Math.max(cMaxY, pf.y + h - 1);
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
			// マップは固定サイズ。設置範囲の外にはベルトを引けない。
			// 固定ハブの範囲外の半分も含め、範囲外は全て障害物として塞ぐ。
			const side = hubPattern(this.patternId).areaSide ?? Infinity;
			for (let gy = 0; gy < this.gridH; gy++) {
				for (let gx = 0; gx < this.gridW; gx++) {
					const x = this.gridMinX + gx;
					const y = this.gridMinY + gy;
					if ((this.fixedHub && (x < 0 || y < 0)) || x >= side || y >= side) {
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
		// 固体からの距離 (BFS)。遠い空き地 (角の空白など) にベルトを引くと
		// 外周が膨らむため、距離に応じてコストを上げる。
		this.distGrid = new Int16Array(n).fill(-1);
		const queue: number[] = [];
		for (let i = 0; i < n; i++) {
			if (this.solidGrid[i]) {
				this.distGrid[i] = 0;
				queue.push(i);
			}
		}
		for (let head = 0; head < queue.length; head++) {
			const idx = queue[head]!;
			const x = idx % this.gridW;
			const y = (idx / this.gridW) | 0;
			for (const d of DIRS) {
				const nx = x + DELTA[d].dx;
				const ny = y + DELTA[d].dy;
				if (nx < 0 || ny < 0 || nx >= this.gridW || ny >= this.gridH) continue;
				const nIdx = ny * this.gridW + nx;
				if (this.distGrid[nIdx] !== -1) continue;
				this.distGrid[nIdx] = this.distGrid[idx]! + 1;
				queue.push(nIdx);
			}
		}
		// 行・列の空き率。帯の間のチャネル行や隙間列は空き率が高く、
		// そこを水平/垂直に進むコストを下げてレーンをチャネルへ誘導する。
		// 誘導がないとレーンが機械の隙間を縫って暴走し、互いを塞ぎ合う。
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
				const outside = outSteps > 0
					? this.fixedHub ? 1.2 + outSteps * 0.4 : 2.5 + outSteps * 0.8
					: 0;
				const dist = this.distGrid[idx]!;
				// 固体から離れたセルほど外周を膨らませる。固定ハブでは
				// 内容外接の外側コストが別に効くため距離ペナルティには
				// 上限を付け、余白の縦幹線自体は封鎖しない。ただし
				// マップサイズではなく外周面積が評価基準なので、上限で
				// 余白を無料にはしない (外側コストと併せて効かせる)。
				const distPenalty = dist > 3
					? Math.min((dist - 3) * 0.6, this.fixedHub ? 1.2 : Infinity)
					: 0;
				this.outsideCost[idx] = outside + distPenalty;
				const channelBias = 0.9;
				this.baseCostH[idx] = 1.6 - channelBias * rowFree[gy]! + outside + distPenalty;
				this.baseCostV[idx] = 1.6 - channelBias * colFree[gx]! + outside + distPenalty;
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
		this.cellAxes = new Array<BeltAxis[] | null>(n).fill(null);
		this.gScore = new Float64Array(n * 16);
		this.gGen = new Int32Array(n * 16);
		this.parentNode = new Int32Array(n * 16);
		this.aStarGen = 0;
		if (this.fixedHub && hubPattern(this.patternId).areaSide === null) {
			// 固定サイズが未確定な固定ハブでは、従来通り配置外接の外へ
			// ベルトを出さない (外周が膨らみ、ハブ辺の被覆にも欠けが出る)。
			// 固定サイズが決まっている場合はマップ内全域が配線可能で、
			// 範囲外は上の初期化で既に塞いである。距離・基本コスト計算の
			// 後に塞ぐ (先に塞ぐと外周セルの距離ペナルティが変わる)。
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
	private collapseAxes(axes: BeltAxis[]): { from: number; to: number; item: ItemId; flow: number }[] | null {
		const pairs: { from: number; to: number; item: ItemId; flow: number }[] = [];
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
	private axesFeasibleWith(
		axes: BeltAxis[], extraFrom: number, extraTo: number,
		extraItem: ItemId | null, extraFlow: number,
	): boolean {
		const total = axes.length + (extraItem === null ? 0 : 1);
		if (total > this.pairFrom.length) {
			const trial = extraItem === null
				? axes
				: [...axes, { from: extraFrom, to: extraTo, item: extraItem, flow: extraFlow, lane: null as unknown as Lane }];
			const pairs = this.collapseAxes(trial);
			return pairs !== null && this.pairsFeasible(pairs);
		}
		let pairCount = 0;
		for (let i = 0; i < total; i++) {
			const ax = i < axes.length ? axes[i]! : null;
			const from = ax ? ax.from : extraFrom;
			const to = ax ? ax.to : extraTo;
			const item = ax ? ax.item : extraItem!;
			const flow = ax ? ax.flow : extraFlow;
			let found = -1;
			for (let j = 0; j < pairCount; j++) {
				if (this.pairFrom[j] === from && this.pairTo[j] === to) { found = j; break; }
			}
			if (found >= 0) {
				if (this.pairItem[found] !== item) return false;
				this.pairFlow[found] = this.pairFlow[found]! + flow;
			} else {
				this.pairFrom[pairCount] = from;
				this.pairTo[pairCount] = to;
				this.pairItem[pairCount] = item;
				this.pairFlow[pairCount] = flow;
				pairCount++;
			}
		}
		for (let j = 0; j < pairCount; j++) {
			if (this.pairFlow[j]! > BELT_RATE + 1e-9) return false;
		}
		if (pairCount <= 1) return true;
		if (
			pairCount === 2 &&
			(this.pairFrom[0]! ^ 1) === this.pairTo[0] &&
			(this.pairFrom[1]! ^ 1) === this.pairTo[1] &&
			(this.pairTo[0]! < 2) !== (this.pairTo[1]! < 2)
		) {
			return true;
		}
		let flowSum = 0;
		let sameFrom = true;
		let sameTo = true;
		let toHasFirstFrom = false;
		let fromHasFirstTo = false;
		for (let j = 0; j < pairCount; j++) {
			if (this.pairItem[j] !== this.pairItem[0]) return false;
			flowSum += this.pairFlow[j]!;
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
	private pairsFeasible(pairs: { from: number; to: number; item: ItemId; flow: number }[]): boolean {
		if (pairs.some((p) => p.flow > BELT_RATE + 1e-9)) return false;
		if (pairs.length <= 1) return true;
		if (
			pairs.length === 2 &&
			pairs.every((p) => (p.from ^ 1) === p.to) &&
			(pairs[0]!.to < 2) !== (pairs[1]!.to < 2)
		) {
			return true;
		}
		if (!pairs.every((p) => p.item === pairs[0]!.item)) return false;
		if (pairs.reduce((sum, p) => sum + p.flow, 0) > BELT_RATE + 1e-9) return false;
		const froms = new Set(pairs.map((p) => p.from));
		const tos = new Set(pairs.map((p) => p.to));
		if (froms.size === 1 && !tos.has(pairs[0]!.from)) return true;
		if (tos.size === 1 && !froms.has(pairs[0]!.to)) return true;
		return false;
	}

	private axesFeasible(axes: BeltAxis[]): boolean {
		return this.axesFeasibleWith(axes, 0, 0, null, 0);
	}

	/**
	 * セルへ軸を追加するコスト。共有可能なら安く、競合するなら
	 * 現在の競合ペナルティと履歴コストに応じた高コストを返す
	 * (交渉型輻輳制御: 競合を禁止せず価格付けし、反復で解消する)。
	 * 方向はDIRSの添字。
	 */
	private cellCost(
		idx: number, from: number, to: number, item: ItemId, flow: number,
		hard = false, mergesKnown?: boolean, forbidCrossing = false,
	): number | null {
		if (this.solidGrid[idx]) return null;
		// 履歴コストは上限を付けて、良いチャネルセルが永久に毒されないようにする
		const history = Math.min(this.historyArr[idx]!, 4);
		const base = to >= 2 ? this.baseCostH[idx]! : this.baseCostV[idx]!;
		const axes = this.cellAxes[idx];
		if (!axes || axes.length === 0) return base + history * 0.5;
		if (this.axesFeasibleWith(axes, from, to, item, flow)) {
			const merges = mergesKnown ?? axes.some((ax) => ax.from === from && ax.to === to);
			if (merges) return 0.01 + this.outsideCost[idx]! * 0.3 + history * 0.25;
			// 直交交差はブリッジ施設を1個消費する。共有割引 (shareCost)
			// のままでは空セルより交差が安くなり、ほどけば不要な交差を
			// 積極的に作って螺旋状に絡む。交差は空セルと同単価にし、
			// 割引は分流・合流の共有だけに残す (上乗せを大きくすると
			// 交渉型配線が完成しなくなるため、同単価が上限)。
			const straight = (from ^ 1) === to;
			const crossing = straight && axes.some((ax) => (ax.from ^ 1) === ax.to && (ax.to >= 2) !== (to >= 2));
			if (crossing) return forbidCrossing ? null : this.variant.crossShare ? this.shareCost + this.outsideCost[idx]! * 0.3 + history * 0.25 : base + history * 0.25 + (this.crossPenaltyOverride ?? 0);
			return this.shareCost + this.outsideCost[idx]! * 0.3 + history * 0.25;
		}
		if (hard) return null;
		// 競合許容で引く場合は高コストで価格付けする (ブロッカー特定用)
		return (base + history) * this.presentPenalty;
	}

	/**
	 * A*で1レーンを引く。hard=falseなら競合セルも高コストで通過できる。
	 * 方向はDIRSの添字で扱い、ヒープは型付き配列を再利用する。近傍の
	 * 生成順・コスト・ヒープの比較は従来と同一で、経路の選択は変わらない。
	 */
	private routeLane(
		lane: Lane, hard = false,
		opts?: { forbidCrossing?: boolean; bounds?: { minX: number; minY: number; maxX: number; maxY: number } },
	): boolean {
		const gridMinX = this.gridMinX;
		const gridMinY = this.gridMinY;
		const gridW = this.gridW;
		const gridH = this.gridH;
		const startX = lane.from.x + DELTA[lane.from.dir].dx;
		const startY = lane.from.y + DELTA[lane.from.dir].dy;
		const goalX = lane.to.x + DELTA[lane.to.dir].dx;
		const goalY = lane.to.y + DELTA[lane.to.dir].dy;
		if (
			startX < gridMinX || startY < gridMinY || startX >= gridMinX + gridW || startY >= gridMinY + gridH ||
			goalX < gridMinX || goalY < gridMinY || goalX >= gridMinX + gridW || goalY >= gridMinY + gridH
		) return false;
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
		const heapPush = (node: number, f: number) => {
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
				const parent = (i - 1) >> 1;
				if (heapF[parent]! <= heapF[i]!) break;
				const tmpN = heapN[parent]!;
				heapN[parent] = heapN[i]!;
				heapN[i] = tmpN;
				const tmpF = heapF[parent]!;
				heapF[parent] = heapF[i]!;
				heapF[i] = tmpF;
				i = parent;
			}
		};
		const startHeur = (Math.abs(startX - goalX) + Math.abs(startY - goalY)) * 0.8;
		for (let to = 0; to < 4; to++) {
			if (to === startFrom) continue;
			if (startIdx === goalIdx && to !== goalTo) continue;
			const c = this.cellCost(startIdx, startFrom, to, lane.item, lane.flow, hard, undefined, opts?.forbidCrossing);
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
		while (heapLen > 0 && guard++ < 120000) {
			// heapPop (インライン展開)
			const node = heapN[0]!;
			heapLen--;
			if (heapLen > 0) {
				heapN[0] = heapN[heapLen]!;
				heapF[0] = heapF[heapLen]!;
				let i = 0;
				for (;;) {
					const l = i * 2 + 1;
					const r = l + 1;
					let m = i;
					if (l < heapLen && heapF[l]! < heapF[m]!) m = l;
					if (r < heapLen && heapF[r]! < heapF[m]!) m = r;
					if (m === i) break;
					const tmpN = heapN[m]!;
					heapN[m] = heapN[i]!;
					heapN[i] = tmpN;
					const tmpF = heapF[m]!;
					heapF[m] = heapF[i]!;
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
			const ngx = cellGX[idx]! + DIR_DX[to]!;
			const ngy = cellGY[idx]! + DIR_DY[to]!;
			if (ngx < 0 || ngy < 0 || ngx >= gridW || ngy >= gridH) continue;
			if (opts?.bounds) {
				const wx = gridMinX + ngx;
				const wy = gridMinY + ngy;
				if (wx < opts.bounds.minX || wx > opts.bounds.maxX || wy < opts.bounds.minY || wy > opts.bounds.maxY) continue;
			}
			const nIdx = idx + deltaIdx[to]!;
			if (solidGrid[nIdx]) continue;
			const nFrom = to ^ 1;
			const gNode = gScore[node]!;
			const heur = (Math.abs(ngx - goalGX) + Math.abs(ngy - goalGY)) * 0.8;
			const axes = cellAxes[nIdx];
			if (!axes || axes.length === 0) {
				// 空セルのコストは進行方向の水平/垂直だけで決まる
				const history = Math.min(historyArr[nIdx]!, 4);
				const costH = baseCostH[nIdx]! + history * 0.5;
				const costV = baseCostV[nIdx]! + history * 0.5;
				for (let nTo = 0; nTo < 4; nTo++) {
					if (nTo === nFrom) continue;
					if (nIdx === goalIdx && nTo !== goalTo) continue;
					const g = gNode + (nTo >= 2 ? costH : costV) + (nTo !== to ? turnCost : 0);
					const nNode = nIdx * 16 + nFrom * 4 + nTo;
					if (gGen[nNode] === gen && gScore[nNode]! <= g) continue;
					gGen[nNode] = gen;
					gScore[nNode] = g;
					parentNode[nNode] = node;
					heapPush(nNode, g + heur);
				}
			} else {
				let axisMask = 0;
				for (const ax of axes) axisMask |= 1 << (ax.from * 4 + ax.to);
				for (let nTo = 0; nTo < 4; nTo++) {
					if (nTo === nFrom) continue;
					if (nIdx === goalIdx && nTo !== goalTo) continue;
					const turn = nTo !== to ? turnCost : 0;
					const nNode = nIdx * 16 + nFrom * 4 + nTo;
					const merges = (axisMask & (1 << (nFrom * 4 + nTo))) !== 0;
					// セルコストの下限: 合流できる軸があれば0.01、なければ
					// 共有0.4以上・競合0.7以上。既知のgが下限で計算したg
					// 以下なら更新されないことが確定するため省略する
					// (判定結果は従来と同一)。
					if (gGen[nNode] === gen && gScore[nNode]! <= gNode + (merges ? 0.01 : 0.4) + turn) continue;
					const c = this.cellCost(nIdx, nFrom, nTo, lane.item, lane.flow, hard, merges, opts?.forbidCrossing);
					if (c === null) continue;
					const g = gNode + c + turn;
					if (gGen[nNode] === gen && gScore[nNode]! <= g) continue;
					gGen[nNode] = gen;
					gScore[nNode] = g;
					parentNode[nNode] = node;
					heapPush(nNode, g + heur);
				}
			}
		}
		if (found < 0) return false;
		const path: number[] = [];
		for (let node = found; node >= 0; node = parentNode[node]!) path.push(node);
		path.reverse();
		lane.cells = path.map((node) => {
			const idx = node >> 4;
			return { x: gridMinX + cellGX[idx]!, y: gridMinY + cellGY[idx]! };
		});
		lane.pathAxes = path.map((node) => ({
			from: (node >> 2) & 3,
			to: node & 3,
		}));
		this.addLaneAxes(lane);
		return true;
	}

	private addLaneAxes(lane: Lane): void {
		if (!lane.cells || !lane.pathAxes) return;
		lane.cells.forEach((cell, i) => {
			const idx = this.cellIndex(cell.x, cell.y);
			let axes = this.cellAxes[idx];
			if (!axes) {
				axes = [];
				this.cellAxes[idx] = axes;
			}
			axes.push({ from: lane.pathAxes![i]!.from, to: lane.pathAxes![i]!.to, item: lane.item, flow: lane.flow, lane });
		});
	}

	private removeLaneAxes(lane: Lane): void {
		if (!lane.cells) return;
		for (const cell of lane.cells) {
			const idx = this.cellIndex(cell.x, cell.y);
			const axes = this.cellAxes[idx];
			if (!axes) continue;
			this.cellAxes[idx] = axes.filter((ax) => ax.lane !== lane);
			if (this.cellAxes[idx]!.length === 0) this.cellAxes[idx] = null;
		}
		lane.cells = undefined;
		lane.pathAxes = undefined;
	}

	private clearRouting(): void {
		this.cellAxes.fill(null);
		for (const lane of this.lanes) {
			lane.cells = undefined;
			lane.pathAxes = undefined;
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
	private routeAll(): void {
		this.setupGrid();
		// ポート先セルが固体に塞がれたレーンは構造的に配線不能
		const routable: Lane[] = [];
		const permanentFailed: Lane[] = [];
		for (const lane of this.lanes) {
			const sx = lane.from.x + DELTA[lane.from.dir].dx;
			const sy = lane.from.y + DELTA[lane.from.dir].dy;
			const gx = lane.to.x + DELTA[lane.to.dir].dx;
			const gy = lane.to.y + DELTA[lane.to.dir].dy;
			const blocked = (x: number, y: number) =>
				x < this.gridMinX || y < this.gridMinY ||
				x >= this.gridMinX + this.gridW || y >= this.gridMinY + this.gridH ||
				this.solidGrid[this.cellIndex(x, y)] === 1;
			if (blocked(sx, sy) || blocked(gx, gy)) permanentFailed.push(lane);
			else routable.push(lane);
		}
		const dist = (l: Lane) => Math.abs(l.from.x - l.to.x) + Math.abs(l.from.y - l.to.y);
		// 局所で拘束の強いレーン (植物ループ等) を先に、迂回余地の大きい
		// 原料供給・製品搬出を後に引く。順序が逆だと長いレーンが
		// チャネルを塞ぎ、短いレーンが大回りして全体が崩れる。
		const r = this.roles;
		const rank = (l: Lane): number => {
			if (l.kind === "supply") return 60;
			if (l.kind === "delivery") return 70;
			if (l.item === r.plant || l.item === r.seed) return 0;
			if (l.item === r.plantPowder) return 10;
			if (l.item === r.powderA || l.item === r.powderB) return 20;
			if (l.item === r.denseA || l.item === r.denseB || l.item === r.steel || l.item === r.part) return 30;
			return 40;
		};
		type Path = { cells: { x: number; y: number }[]; pathAxes: { from: number; to: number }[] };
		interface Snapshot { score: number; failed: Lane[]; paths: Map<Lane, Path> }
		const snapshot = (failed: Lane[]): Snapshot => {
			let beltCells = 0;
			let outsideCells = 0;
			for (let idx = 0; idx < this.cellAxes.length; idx++) {
				const axes = this.cellAxes[idx];
				if (!axes || axes.length === 0) continue;
				beltCells++;
				const x = this.gridMinX + (idx % this.gridW);
				const y = this.gridMinY + ((idx / this.gridW) | 0);
				if (x < this.solidBBox.minX || x > this.solidBBox.maxX || y < this.solidBBox.minY || y > this.solidBBox.maxY) {
					outsideCells++;
				}
			}
			return {
				score: failed.length * 10000 + beltCells + outsideCells * 20,
				failed: [...failed],
				paths: new Map(
					routable
						.filter((l) => l.cells && l.pathAxes)
						.map((l) => [l, { cells: [...l.cells!], pathAxes: [...l.pathAxes!] }]),
				),
			};
		};
		const restore = (snap: Snapshot) => {
			this.clearRouting();
			for (const [lane, path] of snap.paths) {
				lane.cells = [...path.cells];
				lane.pathAxes = [...path.pathAxes];
				this.addLaneAxes(lane);
			}
		};

		/* ---- Phase A+B (決定的な1順序) ---- */
		const restarts = 1;
		let globalBest: Snapshot | null = null;
		let failed: Lane[] = [];
		const permanentBase = [...permanentFailed];
		for (let restart = 0; restart < restarts; restart++) {
			permanentFailed.length = 0;
			permanentFailed.push(...permanentBase);
			this.historyArr.fill(0);
			/* ---- Phase A: 競合禁止の逐次配線 (ランク順・長いレーン優先) ---- */
			// 複数順序を試して最良スナップショットから剥がし再配線するより、
			// この1順序から剥がし再配線する方が確実に失敗0へ届く (実測)。
			let best: Snapshot | null = null;
			{
				this.clearRouting();
				const jitter = (l: Lane) => {
					if (!this.variant.seed) return 0;
					let h = this.variant.seed * 2654435761;
					h = (h ^ (l.from.x * 374761393 + l.from.y * 668265263 + l.to.x * 1274126177 + l.to.y * 2246822519)) >>> 0;
					h = (h ^ (h >> 13)) * 1274126177 >>> 0;
					return ((h ^ (h >> 16)) % 1000) / 1000;
				};
				const order = [...routable].sort((a, b) => {
					const ra = rank(a) + jitter(a) * 9;
					const rb = rank(b) + jitter(b) * 9;
					if (ra !== rb) return ra - rb;
					return this.variant.distAsc ? dist(a) - dist(b) : dist(b) - dist(a);
				});
				const failed: Lane[] = [];
				for (const lane of order) {
					if (!this.routeLane(lane, true)) failed.push(lane);
				}
				best = snapshot(failed);
			}
			if (!best) return;
			restore(best);
			failed = [...best.failed];

			/* ---- Phase B: 失敗レーンの剥がし再配線 ---- */
			this.presentPenalty = this.variant.presentPenalty ?? 8;
			// 停滞上限は候補探索全体の時間との兼ね合い。最良状態が
			// 40回更新されなければ、その候補は諦めて次の候補へ移る方が
			// 同じ時間で完成に届きやすい (実測: 結果不変で失敗候補が
			// 約3分の1の時間で終わる)。
			let stagnant = 0;
			const maxAttempts = this.variant.fastEval ? 120 : 300;
			const stagnantLimit = this.variant.fastEval ? 20 : 40;
			for (let attempt = 0; attempt < maxAttempts && failed.length > 0 && stagnant < stagnantLimit; attempt++) {
				// 失敗レーンを順に1本ずつ対象にする (ランク順に巡回)
				const sortedFailed = [...failed].sort((a, b) => rank(a) - rank(b) || dist(a) - dist(b));
				const lane = sortedFailed[attempt % sortedFailed.length]!;
				// 競合許容で引き、塞いでいるレーンを特定する
				if (!this.routeLane(lane, false)) {
					if (!permanentFailed.includes(lane)) permanentFailed.push(lane);
					failed = failed.filter((l) => l !== lane);
					continue;
				}
				const blockers = new Set<Lane>();
				for (const cell of lane.cells!) {
					const idx = this.cellIndex(cell.x, cell.y);
					const axes = this.cellAxes[idx];
					if (!axes || this.axesFeasible(axes)) continue;
					this.historyArr[idx] += 0.5;
					for (const ax of axes) if (ax.lane !== lane) blockers.add(ax.lane);
				}
				this.removeLaneAxes(lane);
				if (blockers.size === 0) {
					// 競合なしで引けた (Phase Aの順序では塞がれていただけ)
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
				const savedPaths = new Map<Lane, Path>();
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
				const newFailed: Lane[] = [];
				for (const b of blockerList) {
					if (!this.routeLane(b, true)) newFailed.push(b);
				}
				const totalAfter = failed.length - 1 + newFailed.length;
				if (totalAfter <= failed.length) {
					// 同数でも構成が変われば局所最適を抜ける可能性があるため受け入れる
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
			// 最良状態へ戻す (同数受け入れで悪化していた場合に備える)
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
		/* ---- Phase C: 内側の空きで交差をほどく ----
		 * 完成した配線でも、交差 (ブリッジ) の多くは内側の空きセルを
		 * 使えば回避できる。ブリッジに関わるレーンを1本ずつ剥がし、
		 * 交差禁止・現在の外接範囲内だけで引き直し、ブリッジ総数が
		 * 減る場合だけ採用する。外接は広がらず、完成状態も壊れない
		 * (失敗・悪化した引き直しは元へ戻す) ため、面積と引き換えに
		 * ならない範囲でだけブリッジが減る。 */
		if (failed.length === 0 && permanentFailed.length === 0) {
			const isBridgeCell = (idx: number): boolean => {
				const axes = this.cellAxes[idx];
				if (!axes || axes.length === 0) return false;
				const pairs = this.collapseAxes(axes);
				return !!pairs && pairs.length === 2 &&
					pairs.every((p) => (p.from ^ 1) === p.to) &&
					(pairs[0]!.to < 2) !== (pairs[1]!.to < 2);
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
			// 現在の外接 (固体+ベルト)。引き直しはこの内側に限る。
			const bounds = { ...this.solidBBox };
			for (let idx = 0; idx < this.cellAxes.length; idx++) {
				if (!this.cellAxes[idx]?.length) continue;
				const x = this.gridMinX + (idx % this.gridW);
				const y = this.gridMinY + ((idx / this.gridW) | 0);
				bounds.minX = Math.min(bounds.minX, x);
				bounds.maxX = Math.max(bounds.maxX, x);
				bounds.minY = Math.min(bounds.minY, y);
				bounds.maxY = Math.max(bounds.maxY, y);
			}
			for (let pass = 0; pass < 4; pass++) {
				const involved = routable
					.map((lane) => ({
						lane,
						bridges: (lane.cells ?? []).filter((c) => isBridgeCell(this.cellIndex(c.x, c.y))).length,
					}))
					.filter((x) => x.bridges > 0)
					.sort((a, b) => b.bridges - a.bridges || dist(a.lane) - dist(b.lane));
				if (involved.length === 0) break;
				let improved = false;
				for (const { lane } of involved) {
					if (!lane.cells || !lane.pathAxes) continue;
					// このパスで既にほどけたレーンは対象外
					if (!lane.cells.some((c) => isBridgeCell(this.cellIndex(c.x, c.y)))) continue;
					// 交差相手も一緒に剥がす。片方だけでは、相手の幹線が
					// 全幅を横切っていて迂回路が無いことが多い。両方を
					// 交差禁止で引き直せば、空き側へ寄せ合ってほどける。
					const partners = new Set<Lane>();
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
					const saved = new Map(group.map((l) => [l, { cells: [...l.cells!], pathAxes: [...l.pathAxes!] }]));
					const restoreGroup = () => {
						for (const l of group) {
							this.removeLaneAxes(l);
							const s = saved.get(l)!;
							l.cells = [...s.cells];
							l.pathAxes = [...s.pathAxes];
							this.addLaneAxes(l);
						}
					};
					let accepted = false;
					// 単体・対象先行・相手先行を試す。順序で結果が変わる。
					const attempts: Lane[][] = group.length > 1
						? [[lane], group, [...group].reverse()]
						: [group];
					for (const order of attempts) {
						restoreGroup();
						for (const l of order) this.removeLaneAxes(l);
						let ok = true;
						for (const l of order) {
							if (!this.routeLane(l, true, { forbidCrossing: true, bounds })) { ok = false; break; }
						}
						if (!ok) continue;
						const after = metrics();
						if (after.bridges < before.bridges ||
							(after.bridges === before.bridges && after.beltCells < before.beltCells)) {
							accepted = true;
							break;
						}
					}
					if (accepted) improved = true;
					else restoreGroup();
				}
				if (!improved) break;
			}
			/* ---- Phase D: 交渉型の交差ほどき ----
			 * Phase C の交差禁止引き直しは、相手レーンが固定された状態で
			 * 迂回路が無いと失敗する。ここでは交差に価格を付け、ブリッジに
			 * 関わるレーンを順に剥がして引き直す。1本の引き直しで交差が
			 * ゼロにならなくても減れば前進し、履歴コストで同じ交差セルへの
			 * 再集中を避ける。外接範囲内に限定し、パス全体でブリッジが
			 * 減った場合だけ採用する (悪化したら最良状態へ戻す)。 */
			const negotiated = this.variant.negotiated ?? 0;
			if (negotiated > 0 && metrics().bridges > 0) {
				type SavedPath = { cells: { x: number; y: number }[]; pathAxes: { from: number; to: number }[] };
				const saveAll = (): Map<Lane, SavedPath> =>
					new Map(routable.filter((l) => l.cells && l.pathAxes).map((l) => [l, { cells: [...l.cells!], pathAxes: [...l.pathAxes!] }]));
				const restoreAll = (saved: Map<Lane, SavedPath>) => {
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
					// ブリッジセルへ履歴コストを積む
					for (let idx = 0; idx < this.cellAxes.length; idx++) {
						if (isBridgeCell(idx)) this.historyArr[idx] += 1.5;
					}
					const involved = routable
						.map((lane) => ({
							lane,
							bridges: (lane.cells ?? []).filter((c) => isBridgeCell(this.cellIndex(c.x, c.y))).length,
						}))
						.filter((x) => x.bridges > 0)
						.sort((a, b) => b.bridges - a.bridges || dist(a.lane) - dist(b.lane));
					// 反復ごとに処理順を回して局所最適を避ける (決定的)
					const rotate = involved.length ? iter % involved.length : 0;
					const order = [...involved.slice(rotate), ...involved.slice(0, rotate)];
					if (iter % 2 === 1) order.reverse();
					this.crossPenaltyOverride = (this.variant.negotiatedPenalty ?? 12) * (1 + iter * 0.5);
					const mode = this.variant.negotiatedMode ?? 0;
					for (const { lane } of order) {
						if (!lane.cells || !lane.pathAxes) continue;
						if (!lane.cells.some((c) => isBridgeCell(this.cellIndex(c.x, c.y)))) continue;
						if (mode >= 2) {
							// 交差相手ごと剥がして順序を変えて引き直す
							const partners = new Set<Lane>();
							for (const c of lane.cells) {
								const idx = this.cellIndex(c.x, c.y);
								if (!isBridgeCell(idx)) continue;
								for (const ax of this.cellAxes[idx] ?? []) if (ax.lane !== lane) partners.add(ax.lane);
							}
							const group = [lane, ...partners].filter((l) => l.cells && l.pathAxes).slice(0, this.variant.negotiatedGroup ?? 9);
							const before = metrics().bridges;
							const savedGroup = new Map(group.map((l) => [l, { cells: [...l.cells!], pathAxes: [...l.pathAxes!] } as SavedPath]));
							let bestGroup: Map<Lane, SavedPath> | null = null;
							let bestGroupBridges = before;
							const orders: Lane[][] = [group, [...group].reverse(), [...group].sort((a, b) => dist(b) - dist(a)), [...group].sort((a, b) => dist(a) - dist(b))];
							const extraOrders = this.variant.negotiatedOrders ?? 0;
							for (let oi = 0; oi < extraOrders && group.length > 2; oi++) {
								const rot = (oi % (group.length - 1)) + 1;
								orders.push([...group.slice(rot), ...group.slice(0, rot)]);
								orders.push([...group].sort((a, b) => {
									const ha = ((a.from.x * 374761393 + a.from.y * 668265263 + a.to.x * 1274126177 + oi * 2246822519) >>> 0) % 1000;
									const hb = ((b.from.x * 374761393 + b.from.y * 668265263 + b.to.x * 1274126177 + oi * 2246822519) >>> 0) % 1000;
									return ha - hb;
								}));
							}
							for (const ord of orders) {
								for (const l of group) {
									this.removeLaneAxes(l);
									const sv = savedGroup.get(l)!;
									l.cells = [...sv.cells]; l.pathAxes = [...sv.pathAxes]; this.addLaneAxes(l);
								}
								for (const l of ord) this.removeLaneAxes(l);
								let ok = true;
								for (const l of ord) if (!this.routeLane(l, true, { bounds })) { ok = false; break; }
								if (!ok) continue;
								const nowB = metrics().bridges;
								if (nowB < bestGroupBridges) {
									bestGroupBridges = nowB;
									bestGroup = new Map(group.map((l) => [l, { cells: [...l.cells!], pathAxes: [...l.pathAxes!] } as SavedPath]));
								}
							}
							const chosen = bestGroup ?? savedGroup;
							for (const l of group) {
								this.removeLaneAxes(l);
								const sv = chosen.get(l)!;
								l.cells = [...sv.cells]; l.pathAxes = [...sv.pathAxes]; this.addLaneAxes(l);
							}
							continue;
						}
						const saved: SavedPath = { cells: [...lane.cells], pathAxes: [...lane.pathAxes] };
						const before = metrics().bridges;
						this.removeLaneAxes(lane);
						if (!this.routeLane(lane, true, { bounds })) {
							lane.cells = saved.cells;
							lane.pathAxes = saved.pathAxes;
							this.addLaneAxes(lane);
							continue;
						}
						// mode=1 はパス内の一時悪化を許す (パス末尾で最良へ戻す)
						if (mode === 0 && metrics().bridges > before) {
							this.removeLaneAxes(lane);
							lane.cells = saved.cells;
							lane.pathAxes = saved.pathAxes;
							this.addLaneAxes(lane);
						}
					}
					this.crossPenaltyOverride = undefined;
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
				`配線失敗: ${lane.item} ${lane.flow}/s (${lane.from.x},${lane.from.y})->(${lane.to.x},${lane.to.y})`,
			);
		}
	}

	/* ---------------- 送電 ---------------- */

	private pylonTargets(): { x: number; y: number; w: number; h: number }[] {
		const targets = this.instances.map((i) => ({ x: i.x, y: i.y, w: i.w, h: i.h }));
		for (const s of this.stashPos) targets.push({ x: s.x, y: s.y, w: 3, h: 3 });
		return targets;
	}

	private pylonCovers(px: number, py: number, t: { x: number; y: number; w: number; h: number }): boolean {
		const r = ELECTRIC_PYLON.inradius;
		return t.x <= px + 1 + r && t.x + t.w - 1 >= px - r && t.y <= py + 1 + r && t.y + t.h - 1 >= py - r;
	}

	/**
	 * 送電柱を貪欲に置く。予約済み送電柱 (repairPylon) は先に置く。
	 * 覆えなかった対象を返す (違反にはしない。修復の余地があるため)。
	 */
	private placePylons(): {
		pylons: { facility: typeof ELECTRIC_PYLON; x: number; y: number }[];
		uncovered: { x: number; y: number; w: number; h: number }[];
	} {
		const targets = this.pylonTargets();
		const covers = (px: number, py: number, t: { x: number; y: number; w: number; h: number }) =>
			this.pylonCovers(px, py, t);
		// 前回の計算でsolidへ足した送電柱セルを外してから置き直す
		for (const k of this.pylonCells) this.solid.delete(k);
		this.pylonCells.clear();
		const uncoveredFlag = new Array<boolean>(targets.length).fill(true);
		let uncoveredCount = targets.length;
		const pylons: { facility: typeof ELECTRIC_PYLON; x: number; y: number }[] = [];
		for (const rp of this.reservedPylons) {
			pylons.push({ facility: ELECTRIC_PYLON, x: rp.x, y: rp.y });
			for (let dy = 0; dy < 2; dy++) {
				for (let dx = 0; dx < 2; dx++) {
					const k = key(rp.x + dx, rp.y + dy);
					this.solid.add(k);
					this.pylonCells.add(k);
				}
			}
			for (let i = 0; i < targets.length; i++) {
				if (uncoveredFlag[i] && covers(rp.x, rp.y, targets[i]!)) {
					uncoveredFlag[i] = false;
					uncoveredCount--;
				}
			}
		}
		const { minX, minY, maxX, maxY } = this.solidBBox;
		const cellFree = (x: number, y: number): boolean => {
			if (this.solid.has(key(x, y))) return false;
			if (x < this.gridMinX || y < this.gridMinY || x >= this.gridMinX + this.gridW || y >= this.gridMinY + this.gridH) return true;
			const axes = this.cellAxes[this.cellIndex(x, y)];
			return !axes || axes.length === 0;
		};
		// 置ける位置は、置いた送電柱と重なる分を除けば変わらないため、
		// 候補位置・外周ペナルティ・覆える対象を先に列挙しておく。
		// 従来は送電柱1本ごとに全面を走査し直していた。走査順 (y昇順・
		// x昇順) とスコア・同点時の先勝ちは従来と同一で、選ばれる
		// 位置は変わらない。
		interface Spot { x: number; y: number; outsideCells: number; distSum: number; covered: number[]; valid: boolean }
		const spots: Spot[] = [];
		for (let y = minY - 2; y <= maxY + 1; y++) {
			for (let x = minX - 2; x <= maxX + 1; x++) {
				// 固定ハブでは設置範囲の外に送電柱を置けない
				const sideP = this.fixedHub ? (hubPattern(this.patternId).areaSide ?? Infinity) : Infinity;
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
						if (x + dx >= this.gridMinX && y + dy >= this.gridMinY &&
							x + dx < this.gridMinX + this.gridW && y + dy < this.gridMinY + this.gridH) {
							distSum += Math.max(0, this.distGrid[this.cellIndex(x + dx, y + dy)]!);
						}
					}
				}
				if (!free) continue;
				const covered: number[] = [];
				for (let i = 0; i < targets.length; i++) {
					if (covers(x, y, targets[i]!)) covered.push(i);
				}
				if (covered.length === 0) continue;
				spots.push({ x, y, outsideCells, distSum, covered, valid: true });
			}
		}
		while (uncoveredCount > 0) {
			let bestPos: Spot | null = null;
			let bestScore = 0;
			// 固体外接の外に置くと外周が膨らむため強く罰する。
			// 覆える機械が1台増える程度では外に出ない方がよい。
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
					const k = key(bestPos.x + dx, bestPos.y + dy);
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
			// 置いた送電柱と重なる候補は置けなくなる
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
	private repairPylon(uncovered: { x: number; y: number; w: number; h: number }[]): boolean {
		const { minX, minY, maxX, maxY } = this.solidBBox;
		// レーンの出入口セルは塞げない (塞ぐとそのレーンが構造的に配線不能)
		const approach = new Set<number>();
		for (const lane of this.lanes) {
			approach.add(key(lane.from.x + DELTA[lane.from.dir].dx, lane.from.y + DELTA[lane.from.dir].dy));
			approach.add(key(lane.to.x + DELTA[lane.to.dir].dx, lane.to.y + DELTA[lane.to.dir].dy));
		}
		interface Spot { x: number; y: number; lanes: Lane[]; beltCells: number; outside: number; covered: number }
		const spots: Spot[] = [];
		for (let y = minY - 2; y <= maxY + 1; y++) {
			for (let x = minX - 2; x <= maxX + 1; x++) {
				const sideP = this.fixedHub ? (hubPattern(this.patternId).areaSide ?? Infinity) : Infinity;
				if (x + 1 >= sideP || y + 1 >= sideP) continue;
				if (this.fixedHub && (x < 0 || y < 0)) continue;
				if (this.fixedHub && (x + 1 > maxX || y + 1 > maxY)) continue;
				const covered = uncovered.filter((t) => this.pylonCovers(x, y, t)).length;
				if (covered === 0) continue;
				const lanes = new Set<Lane>();
				let beltCells = 0;
				let outside = 0;
				let ok = true;
				for (let dy = 0; dy < 2 && ok; dy++) {
					for (let dx = 0; dx < 2 && ok; dx++) {
						const cx = x + dx;
						const cy = y + dy;
						const k = key(cx, cy);
						// 施設・予約済み送電柱・レーン出入口は塞げない。
						// 貪欲配置の送電柱セルは置き直しで空くため許容する。
						if (approach.has(k)) ok = false;
						else if (this.solid.has(k) && !this.pylonCells.has(k)) ok = false;
						else if (this.reservedPylons.some((rp) => cx >= rp.x && cx < rp.x + 2 && cy >= rp.y && cy < rp.y + 2)) ok = false;
						if (cx < minX || cx > maxX || cy < minY || cy > maxY) outside++;
						if (cx >= this.gridMinX && cy >= this.gridMinY &&
							cx < this.gridMinX + this.gridW && cy < this.gridMinY + this.gridH) {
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
		spots.sort((a, b) =>
			a.lanes.length - b.lanes.length ||
			a.beltCells - b.beltCells ||
			a.outside - b.outside ||
			b.covered - a.covered ||
			a.y - b.y || a.x - b.x);
		type Path = { cells: { x: number; y: number }[]; pathAxes: { from: number; to: number }[] };
		for (const spot of spots.slice(0, 12)) {
			const saved = new Map<Lane, Path>();
			for (const lane of spot.lanes) {
				if (lane.cells && lane.pathAxes) saved.set(lane, { cells: [...lane.cells], pathAxes: [...lane.pathAxes] });
				this.removeLaneAxes(lane);
			}
			// 予約場所を配線グリッドの障害物にする
			for (let dy = 0; dy < 2; dy++) {
				for (let dx = 0; dx < 2; dx++) {
					this.solidGrid[this.cellIndex(spot.x + dx, spot.y + dy)] = 1;
				}
			}
			this.reservedPylons.push({ x: spot.x, y: spot.y });
			const order = [...spot.lanes].sort((a, b) =>
				(Math.abs(b.from.x - b.to.x) + Math.abs(b.from.y - b.to.y)) -
				(Math.abs(a.from.x - a.to.x) + Math.abs(a.from.y - a.to.y)));
			let allOk = true;
			for (const lane of order) {
				if (!this.routeLane(lane, true)) { allOk = false; break; }
			}
			if (allOk) return true;
			// 巻き戻し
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
	private layoutFromPlan(): PortPoint[] {
		const r = this.roles;
		const sources: PortPoint[] = [];
		const n = (item: ItemId) => this.group(item).length;
		const machineOf = (item: ItemId) => getMachine(this.group(item)[0]!.recipe.machineId);
		const large = this.plan.totalMachines > 40;
		// 植物ループの上下分割は高密度A/Bの植物粉末需要比で決める
		const shareUpper = n(r.denseA) / (n(r.denseA) + n(r.denseB));
		const splitUpper = (count: number) =>
			count <= 1 ? count : Math.min(count - 1, Math.max(1, Math.round(count * shareUpper) + this.variant.splitShift));
		const seedU = splitUpper(n(r.seed));
		const plantU = splitUpper(n(r.plant));
		const ppU = splitUpper(n(r.plantPowder));
		// 内容幅: 粉末A帯 (機械幅で密着) と鋼帯・栽培帯 (ピッチ9) の最大
		const width = Math.max(
			n(r.powderA) * machineOf(r.powderA).w,
			n(r.steel) * 9,
			plantU * (this.variant.plantPitch ?? 9),
			// 高密度A帯の隙間に植物粉末機 (幅3) が入るピッチを確保する
			1 + machineOf(r.denseA).w + Math.max(0, n(r.denseA) - 1) * (machineOf(r.denseA).w + 3),
		) + this.variant.widthBonus + (this.variant.spreadBonus ?? 0);
		// 帯のy座標は機械高+配線チャネルで積む。固定ハブの大規模では
		// 上辺ハブの内側深さが浅い分だけ上へ詰める。topGap は上辺
		// ハブの搬出口列と最上段帯の間の横引きチャネル (通常1行) を
		// 広げる候補用で、帯全体をその分だけ下へずらす。
		const fold = this.variant.fold === true;
		// 折り返し候補は帯間チャネルを1行に詰める (2列に折っても
		// 通常のチャネル幅では高さが一辺を超えるため)
		const yPowderA = (fold || (this.fixedHub && large) ? 4 : 6) + this.variant.topGap;
		const channel = this.variant.channelBonus ?? {};
		const powderRows = this.variant.powderPerRow
			? Math.ceil(n(r.powderA) / Math.max(1, Math.min(Math.floor(width / machineOf(r.powderA).w), this.variant.powderPerRow)))
			: 1;
		const yDenseA = yPowderA + machineOf(r.powderA).h + 1 + (fold ? 0 : this.fixedHub && large ? 1 : 2) + this.variant.gapBonus + (channel.denseA ?? 0)
			+ (powderRows - 1) * (machineOf(r.powderA).h + 1);
		const ySeedU = yDenseA + machineOf(r.denseA).h + 1;
		const yPlantU = ySeedU + machineOf(r.seed).h + 1;
		const ySteel = yPlantU + machineOf(r.plant).h + 1;
		const yPart = ySteel + machineOf(r.steel).h + 1;
		const yPack = yPart + machineOf(r.part).h + (fold ? 1 : this.fixedHub && large ? 3 : 2) + this.variant.gapBonus + (channel.pack ?? 0);
		const ySeedL = yPack - 1;
		const yPlantL = ySeedL + machineOf(r.seed).h + 1;
		// 下部植物ループが無い候補では、その帯の高さを詰める
		const hasLowerLoop = n(r.plant) - plantU > 0;
		const yDenseB = (hasLowerLoop
			? yPlantL + machineOf(r.plant).h + (fold ? 1 : 2) + this.variant.gapBonus
			: yPack + machineOf(r.target).h + (fold ? 1 : 2) + this.variant.gapBonus) + (channel.denseB ?? 0);
		const yPowderB = yDenseB + machineOf(r.denseB).h + (fold ? 1 : 3) + this.variant.gapBonus + (channel.powderB ?? 0);
		const yMidB = yPowderB + machineOf(r.powderB).h + 1;
		// ピッチは内容幅へ収まる値とチャネル上限 (9) の小さい方
		const fitPitch = (count: number, machineW: number, x0: number, cap: number) =>
			count <= 1 ? cap : Math.max(machineW, Math.min(cap, Math.floor((width - x0 - machineW) / (count - 1))));
		const pitchDenseA = fitPitch(n(r.denseA), machineOf(r.denseA).w, 1, 99) + this.variant.densePitchBonus;
		const spread = this.variant.spreadBonus ?? 0;
		const pitchPlant = fitPitch(plantU, machineOf(r.plant).w, 0, (this.variant.plantPitch ?? 9) + spread);
		const pitchSeed = seedU > 0 ? Math.round((pitchPlant * plantU) / seedU) : pitchPlant;
		const pitchSteel = fitPitch(n(r.steel), machineOf(r.steel).w, 3, 9 + spread) + (this.variant.steelPitchBonus ?? 0);
		const pitchPack = Math.round((pitchSteel * n(r.steel)) / Math.max(1, n(r.target)));
		const pitchDenseB = Math.max(machineOf(r.denseB).w, fitPitch(n(r.denseB), machineOf(r.denseB).w, 0, (this.fixedHub && large ? 8 : 9) + spread) + (this.variant.denseBPitchBonus ?? 0));
		const pitchFerrGroup = pitchDenseB;
		// 原料レーン数 (搬出口数) は原料供給レートから導出する
		const rawLanes = (item: ItemId) => {
			const raw = this.plan.rawInputs.find((x) => x.item === item);
			return raw ? Math.ceil(raw.rate / BELT_RATE - 1e-9) : 0;
		};
		const lanesA = rawLanes(r.rawA);
		const lanesB = rawLanes(r.rawB);
		// 協約核心の位置: 大規模は高密度B帯の右端、小規模は植物ループの右。
		// 帯を広げる候補では核心をマップ右下隅へ寄せ、帯の右側を空ける
		// (核心ポートは原料B供給に使うため下部が近い)。
		const coreSide = hubPattern(this.patternId).areaSide;
		const coreCorner = spread > 0 && this.fixedHub && coreSide !== null;
		// 折り返し: 部品帯以降を右列へ移す。下半分の最上段 (部品帯) を
		// 上半分の最上段 (粉末A帯) の高さに合わせ、核心は左列の下
		// (鋼帯の下の空き) に置く。
		this.foldDx = fold ? width + 2 + (this.variant.foldGap ?? 0) : 0;
		this.foldDy = fold ? yPowderA - (this.variant.foldSplit === 2 ? ySeedL : this.variant.foldSplit === 1 ? ySteel : yPart) : 0;
		this.foldLower = false;
		const coreDx = fold
			? (this.variant.foldSplit === 2 ? this.foldDx + Math.max(0, width - 9) : Math.max(0, width - 9)) + (this.variant.coreShiftX ?? 0)
			: coreCorner ? coreSide - 9 - 6 : large ? width - 6 : width - 3;
		const coreY = fold
			? (this.variant.foldSplit === 2
				? yPowderA + (yMidB + machineOf(r.midB).h - ySeedL) + 1
				: this.variant.foldSplit === 1 ? ySteel : ySteel + machineOf(r.steel).h + 1) + (this.variant.coreShiftY ?? 0)
			: coreCorner ? coreSide - 9 : large ? yDenseB : ySeedU;
		if (this.fixedHub) {
			// 固定ハブ: 左辺があるパターン (中枢) は上辺で原料A、左辺で
			// 原料B。上辺のみのパターン (四号谷地・その他) は原料A/Bとも
			// 上辺搬出口と核心ポートで賄う。搬出口は原料レーン数分で、
			// 原料B側は予備2個を足す (未接続分は生成後に除去される)。
			const hasLeft = hubPattern(this.patternId).edges.includes("left");
			// 左辺ハブが無いパターンでは左端まで使える。左2列を空けると
			// 上辺搬出口も1個分減り、右端の配線チャネルも狭くなる。
			this.offsetX = hasLeft ? 6 : 0;
			const side = hubPattern(this.patternId).areaSide;
			const topMin = hasLeft ? 2 : 0;
			const topStart = Math.max(topMin, (hasLeft && large ? this.offsetX : topMin) + (this.variant.topShift ?? 0));
			// 上辺に並べられる搬出口数は辺の長さで頭打ちする。収まらない
			// 分は核心ポートで賄い、それでも足りない規模は供給スロット
			// 不足として完成しない (辺の外へ搬出口を置かない)。
			const topCap = side === null ? Infinity : Math.max(0, Math.floor((side - topStart) / DEPOT_UNLOADER.w));
			// 分散配置では置ける位置を全て候補にする。原料の割当は需要
			// レーン比で分け、どちらの原料も需要分は確保する (核心ポート
			// は任意原料なので、不足分はそちらで賄える)。
			const spreadTop = this.variant.supplySpread === true && side !== null;
			const top: { item: ItemId }[] = hasLeft
				? Array.from(
						{ length: spreadTop ? topCap : Math.min(topCap, large ? lanesA - 1 : lanesA) },
						() => ({ item: r.rawA }),
					)
				: spreadTop
					? (() => {
							const total = lanesA + lanesB;
							const aCount = Math.min(
								Math.max(lanesA, Math.round((topCap * lanesA) / Math.max(1, total))),
								Math.max(lanesA, topCap - lanesB),
							);
							return [
								...Array.from({ length: Math.min(aCount, topCap) }, () => ({ item: r.rawA })),
								...Array.from({ length: Math.max(0, topCap - aCount) }, () => ({ item: r.rawB })),
							];
						})()
					: [
							...Array.from({ length: lanesA }, () => ({ item: r.rawA })),
							...Array.from({ length: lanesB + 2 }, () => ({ item: r.rawB })),
						].slice(0, topCap);
			const left: { y: number; item: ItemId }[] = [];
			if (hasLeft) {
				if (spreadTop) {
					const leftCap = Math.max(0, Math.floor((side! - (hubPattern(this.patternId).insideDepth + 1)) / DEPOT_UNLOADER.w));
					for (let i = 0; i < leftCap; i++) left.push({ y: 3 + i * 3, item: r.rawB });
				} else {
					if (large) left.push({ y: 3, item: r.rawA });
					const leftStartY = (large ? ySteel - 3 : yPlantL + 1) + (this.variant.leftShift ?? 0);
					for (let i = 0; i < lanesB + 2; i++) left.push({ y: leftStartY + i * 3, item: r.rawB });
				}
			}
			// 固定ハブはマップ固定サイズの辺いっぱいに常設で、ラインの
			// 内容幅では決まらない。辺の端から端まで置くのが実機の形で、
			// 内容が辺より狭い分はマップ内の余白として配線に使える。
			const hubRight = side ?? this.offsetX + width + (large ? 14 : 6);
			const hubBottom = side ?? (large ? yMidB + 4 : Math.max(yMidB + 9, 74));
			sources.push(...this.fixedHubL(hubRight, hubBottom, top, left, topStart));
			if (large || !hasLeft) {
				const cx = this.offsetX + coreDx;
				for (const dy of [1, 4, 7]) {
					sources.push({ x: cx, y: coreY + dy, dir: "left" });
					// 核心がマップ右端に寄ると右ポートの先が範囲外になる。
					// 使えない供給ポートは割当て対象に入れない。
					if (side === null || cx + 9 < side) sources.push({ x: cx + 8, y: coreY + dy, dir: "right" });
				}
			}
		} else {
			// 自由配置: 上部ハブで原料A、下部ハブで原料B。部品数は搬出口の
			// 付着面長 (搬出口数*3) から導出する。
			const sectionsFor = (unloaders: number) => Math.max(1, Math.ceil((unloaders * 3 - 4) / 8));
			const hubWidth = (sections: number) => 12 + (sections - 1) * 8;
			const topCount = large ? lanesA - 1 : lanesA;
			const topSections = sectionsFor(topCount);
			sources.push(
				...this.hubNode(this.hubStrip(0, topSections), topCount, "bottom", r.rawA, false, hubWidth(topSections) - 3),
			);
			if (large) {
				// 上部ハブ右側面の搬出口 (原料Aの残り1レーン)
				this.placeFacility(DEPOT_UNLOADER, hubWidth(topSections), 0, 270);
				sources.push({ x: hubWidth(topSections), y: 1, dir: "right", item: r.rawA });
			}
			const bottomCount = lanesB + 2;
			const bottomSections = sectionsFor(bottomCount);
			// 下部ハブは帯配置の後に置く (搬出口候補が帯と重ならないため)
			this.pendingBottomHub = () =>
				this.hubNode(this.hubStrip(yMidB + 5, bottomSections), bottomCount, "top", r.rawB, false, hubWidth(bottomSections) - 3);
		}
		this.corePos = { x: this.offsetX + coreDx, y: coreY };
		this.placeFacility(AGREEMENT_CORE, this.corePos.x, this.corePos.y);

		// 植物粉末機は高密度帯の隙間に置く。理想位置に最も近い隙間へ吸着させる
		// (台数が変わってピッチがずれても重ならないため)。
		const gapPlace = (x0: number, pitch: number, count: number, machineW: number, ideals: number[]): number[] => {
			const intervals: [number, number][] = [];
			for (let i = 0; i < count - 1; i++) {
				const gapStart = x0 + i * pitch + machineW;
				const gapW = pitch - machineW;
				if (gapW >= 3) intervals.push([gapStart, gapStart + gapW - 3]);
			}
			const after = x0 + Math.max(0, count - 1) * pitch + machineW;
			if (after + 3 <= width) intervals.push([after, width - 3]);
			const placed: number[] = [];
			for (const ideal of ideals) {
				let best: number | null = null;
				for (const [lo, hi] of intervals) {
					const x = Math.min(hi, Math.max(lo, ideal));
					if (placed.some((q) => Math.abs(q - x) < 3)) continue;
					if (best === null || Math.abs(x - ideal) < Math.abs(best - ideal)) best = x;
				}
				placed.push(best ?? ideal);
			}
			return placed;
		};
		// 粉末A帯: 1行最大15台で折り返し、余りは右寄せで次の行へ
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
				const rowY = this.variant.powderPerRow
					? yPowderA + row * (machineOf(r.powderA).h + 1)
					: yPowderA + row;
				this.band(r.powderA, placed, chunk, width - chunk * pitch, pitch, rowY);
				placed += chunk;
				row++;
			}
		}
		this.band(r.denseA, 0, n(r.denseA), 1 + (this.variant.bandShift?.denseA ?? 0), pitchDenseA, yDenseA);
		{
			const ideals = Array.from({ length: ppU }, (_, i) =>
				Math.round((pitchDenseA * 2) / 3) + this.variant.ppShift + i * Math.round(width / Math.max(1, ppU)));
			const xs = gapPlace(1, pitchDenseA, n(r.denseA), machineOf(r.denseA).w, ideals);
			xs.forEach((x, i) => this.band(r.plantPowder, i, 1, x, 6, yDenseA + (large ? 3 : 4) + (this.variant.ppRowShift ?? 0), 180));
		}
		// 採種 (上) → 栽培 (下)
		this.band(r.seed, 0, seedU, 0, pitchSeed, ySeedU);
		this.band(r.plant, 0, plantU, this.variant.bandShift?.plant ?? 0, pitchPlant, yPlantU);
		// 鋼 → 部品 → 製品 (縦直接)。貯蔵箱は製品機械1台に1箱
		// 折り返し候補では折る位置以降が右列 (下半分) になる
		if (fold && this.variant.foldSplit === 1) this.foldLower = true;
		this.band(r.steel, 0, n(r.steel), 3 + (this.variant.bandShift?.steel ?? 0), pitchSteel, ySteel);
		this.foldLower = fold && this.variant.foldSplit !== 2;
		this.band(r.part, 0, n(r.part), 3 + (this.variant.bandShift?.steel ?? 0), pitchSteel, yPart);
		for (let u = 0; u < n(r.target); u++) {
			this.band(r.target, u, 1, u * pitchPack + 6 + (this.variant.bandShift?.pack ?? 0), 6, yPack);
			const stash = {
				x: this.offsetX + (this.foldLower ? this.foldDx : 0) + u * pitchPack + 12 + (this.variant.bandShift?.pack ?? 0),
				y: yPack + (this.foldLower ? this.foldDy : 0),
			};
			this.stashPos.push(stash);
			this.placeFacility(PROTOCOL_STASH, stash.x, stash.y);
		}
		this.foldLower = fold;
		// 下部: 採種 → 栽培。採種帯は包装帯と高さが重なるため、包装機と
		// 貯蔵箱の隙間へ置く (台数が変わっても重ならないため)。
		{
			const obstacles: [number, number][] = [];
			for (let u = 0; u < n(r.target); u++) {
				obstacles.push([u * pitchPack + 6, u * pitchPack + 6 + machineOf(r.target).w]);
				obstacles.push([u * pitchPack + 12, u * pitchPack + 15]);
			}
			obstacles.sort((a, b) => a[0] - b[0]);
			const intervals: [number, number][] = [];
			let cursor = 0;
			for (const [lo, hi] of obstacles) {
				if (lo - cursor >= machineOf(r.seed).w) intervals.push([cursor, lo - machineOf(r.seed).w]);
				cursor = Math.max(cursor, hi);
			}
			if (width - cursor >= machineOf(r.seed).w) intervals.push([cursor, width - machineOf(r.seed).w]);
			const lowerSeed = n(r.seed) - seedU;
			const ideals = Array.from({ length: lowerSeed }, (_, i) => i * pitchSeed);
			const placed: number[] = [];
			for (const ideal of ideals) {
				let best: number | null = null;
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
		// 粉末B・中間Bは2台1組で並べる。最後の組は核心・右端を避けて寄せる
		const groups = Math.ceil(n(r.powderB) / 2);
		for (let i = 0; i < groups; i++) {
			// 帯を広げる候補では組を内容幅いっぱいに均等配置する
			// (ピッチだけ広げると最後の組の寄せで隣の組と重なる)。
			let fx = spread > 0 && groups > 1
				? Math.round((i * (width - 14)) / (groups - 1))
				: i * pitchFerrGroup;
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
	placementArea(): number {
		const { w, h } = this.placementSize();
		return w * h;
	}

	/**
	 * 配置だけの外接寸法。マップ固定サイズに収まる候補を先に試すため。
	 * 固定ハブ部品は辺いっぱいの常設障害物でラインの内容ではないため
	 * 数えず、内容 (機械・核心・搬出口) のはみ出しは切り捨てずに
	 * そのまま返す (固定サイズ超えを収まったことにはしない)。
	 */
	placementSize(): { w: number; h: number } {
		this.layoutFromPlan();
		if (this.violations.length > 0) return { w: Infinity, h: Infinity };
		let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
		for (const pf of this.facilities) {
			if (this.fixedHub && pf.facility.id === "Depot Bus Section") continue;
			const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
			minX = Math.min(minX, pf.x); minY = Math.min(minY, pf.y);
			maxX = Math.max(maxX, pf.x + w - 1); maxY = Math.max(maxY, pf.y + h - 1);
		}
		if (this.fixedHub) { minX = 0; minY = 0; }
		return { w: maxX - minX + 1, h: maxY - minY + 1 };
	}

	build(): LayoutResult {
		const sources = this.layoutFromPlan();
		if (this.violations.length > 0) {
			// 配置重複がある候補は配線しても完成しない。候補探索を
			// 速く回すため、配線・送電を省いてそのまま返す。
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
			this.violations.push(`送電できない機械が${uncovered.length}台あります`);
		}
		return this.finishLayout(pylons);
	}

	private finishLayout(pylons: { facility: typeof ELECTRIC_PYLON; x: number; y: number }[]): LayoutResult {
		for (const p of pylons) {
			this.facilities.push({ facility: p.facility, x: p.x, y: p.y, rotation: 0 });
		}
		// ベルト施設へ変換
		for (let idx = 0; idx < this.cellAxes.length; idx++) {
			const axes = this.cellAxes[idx];
			if (!axes || axes.length === 0) continue;
			const x = this.gridMinX + (idx % this.gridW);
			const y = this.gridMinY + ((idx / this.gridW) | 0);
			this.facilities.push(this.beltFacility(x, y, axes));
		}
		// 配線されなかった搬出口は置かない。核心ポート供給に置き換わって
		// 余った搬出口を残すと、手動側で「何も接続されていません」と
		// 警告され、自動の問題0と食い違う。
		{
			// 接続判定は手動側と同じ: 前のベルトの入力ポートが搬出口と向かい合うこと。
			// ベルトが前を通っているだけ (向き不一致) の搬出口も未接続として除く
			const beltInputs = new Map<number, Set<Direction>>();
			for (const pf of this.facilities) {
				if (!("patterns" in pf.facility)) continue;
				const pattern = pf.facility.patterns[pf.conveyorPatternIndex ?? 0] ?? pf.facility.patterns[0];
				if (!pattern) continue;
				const dirs = beltInputs.get(key(pf.x, pf.y)) ?? new Set<Direction>();
				for (const c of pattern) dirs.add(rotateDirection(c.from, pf.rotation));
				beltInputs.set(key(pf.x, pf.y), dirs);
			}
			this.facilities = this.facilities.filter((pf) => {
				if (pf.facility.id !== "Depot Unloader") return true;
				const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
				const cx = pf.x + ((w - 1) >> 1);
				const cy = pf.y + ((h - 1) >> 1);
				const outDir = rotateDirection("bottom", pf.rotation);
				const d = DELTA[outDir];
				return beltInputs.get(key(cx + d.dx, cy + d.dy))?.has(OPP[outDir]) ?? false;
			});
		}
		// 原点へ正規化。固定ハブは境界を跨いで半分が範囲外に出るため、
		// 原点は設置範囲の角 (0,0) に固定し、範囲外の半分は外接に
		// 数えない (部品の座標自体は負のまま残し、描画で半分が
		// 範囲外へ出る形を見せる)。
		let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
		for (const pf of this.facilities) {
			const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
			minX = Math.min(minX, pf.x); minY = Math.min(minY, pf.y);
			maxX = Math.max(maxX, pf.x + w - 1); maxY = Math.max(maxY, pf.y + h - 1);
		}
		if (this.fixedHub) {
			minX = 0;
			minY = 0;
			// 固定部品は辺の両端でも範囲外へはみ出すため、その分だけ
			// 範囲内へ切り取る。内容施設のはみ出しは切り取らず、申告
			// 寸法にそのまま出して監査で固定サイズ超過として落とす。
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
		const machines: MachineInstance[] = this.instances.map((inst) => ({
			recipe: inst.recipe,
			index: inst.index,
			stage: 0,
			x: inst.x,
			y: inst.y,
			w: inst.w,
			h: inst.h,
			rotation: inst.rotation,
			utilization: inst.utilization,
			surplusRate: 0,
		}));
		const connections: ConnectionRecord[] = this.lanes.map((l) => ({
			item: l.item,
			flow: l.flow,
			kind: l.kind,
			beltCells: l.cells?.length ?? 0,
			horizontalRun: false,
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
			hubPattern: this.patternId,
		};
	}

	private beltFacility(x: number, y: number, cellAxes: BeltAxis[]): PlacedFacility {
		const cell = { x, y };
		// 同一軸の複数レーン (合流済み) は1軸に集約してから施設を選ぶ
		const axes = this.collapseAxes(cellAxes) ?? cellAxes;
		// ブリッジ: 直交する直進2軸
		if (
			axes.length === 2 &&
			axes.every((ax) => (ax.from ^ 1) === ax.to) &&
			axes.some((ax) => ax.to < 2) &&
			axes.some((ax) => ax.to >= 2)
		) {
			const v = axes.find((ax) => ax.to < 2)!;
			const h = axes.find((ax) => ax.to >= 2)!;
			const rotation: Rotation =
				v.to === 0 && h.to === 3 ? 0 :
				v.to === 1 && h.to === 3 ? 90 :
				v.to === 1 && h.to === 2 ? 180 : 270;
			return { facility: BRIDGE, x: cell.x, y: cell.y, rotation, conveyorPatternIndex: 0 };
		}
		// 分流器: 入力1・出力複数
		const froms = new Set(axes.map((ax) => ax.from));
		const tos = new Set(axes.map((ax) => ax.to));
		if (axes.length > 1 && froms.size === 1) {
			for (const rotation of [0, 90, 180, 270] as Rotation[]) {
				const pattern = SPLITTER.patterns[0]!;
				const ok = axes.every((ax) =>
					pattern.some((c) => DIR_INDEX[rotateDirection(c.from, rotation)] === ax.from && DIR_INDEX[rotateDirection(c.to, rotation)] === ax.to));
				if (ok) return { facility: SPLITTER, x: cell.x, y: cell.y, rotation, conveyorPatternIndex: 0 };
			}
		}
		if (axes.length > 1 && tos.size === 1) {
			for (const rotation of [0, 90, 180, 270] as Rotation[]) {
				const pattern = CONVERGER.patterns[0]!;
				const ok = axes.every((ax) =>
					pattern.some((c) => DIR_INDEX[rotateDirection(c.from, rotation)] === ax.from && DIR_INDEX[rotateDirection(c.to, rotation)] === ax.to));
				if (ok) return { facility: CONVERGER, x: cell.x, y: cell.y, rotation, conveyorPatternIndex: 0 };
			}
		}
		const ax = axes[0]!;
		for (const rotation of [0, 90, 180, 270] as Rotation[]) {
			for (let i = 0; i < BELT.patterns.length; i++) {
				const c = BELT.patterns[i]![0]!;
				if (DIR_INDEX[rotateDirection(c.from, rotation)] === ax.from && DIR_INDEX[rotateDirection(c.to, rotation)] === ax.to) {
					return { facility: BELT, x: cell.x, y: cell.y, rotation, conveyorPatternIndex: i };
				}
			}
		}
		return { facility: BELT, x: cell.x, y: cell.y, rotation: 0, conveyorPatternIndex: 0 };
	}
}

/**
 * 共有幹線方式でレイアウトを作る。対象外プランでは null。
 * 台数・組み合わせが変わっても壊れないよう、配線方式 (自由ポート割当て /
 * 固定スロット) と内容幅・チャネル幅・配線順序の候補を決定的な順序で
 * 試し、監査0の最初の候補を採用する。既知の規模 (6/分・18/分) では
 * 先頭候補で完成するため従来配置と一致する。候補は上限付きで、時間予算
 * には依存しない。
 */
export function buildBusLayout(plan: ProductionPlan, patternId: HubPatternId = "wuling-city-free"): LayoutResult | null {
	if (!isBusPlan(plan)) return null;
	const fixed = hubPattern(patternId).placement === "fixed-perimeter";
	const large = plan.totalMachines > 40;
	const primaryFlex = fixed && large;
	const base = { widthBonus: 0, gapBonus: 0, distAsc: false, ppShift: 0, densePitchBonus: 0, seed: 0, assignQuad: 2, splitShift: 0, topGap: 0, crossShare: false };
	// 候補の順序は外周面積が増えないものを先にする。台数が基本単位の
	// 倍数でない規模では帯ピッチのずれで配線が最後の数本で詰まるため、
	// チャネルを1行広げる (gapBonus) 候補と、植物ループの上下分割・
	// 内容幅をずらしてピッチの位相を変える候補を、面積が増える候補
	// (splitShift+1 / widthBonus+3) より先に試す。配置重複になる
	// 候補は配線前に即座に落ちるため、試すコストは小さい。
	//
	// 摂動は軸ごとに分けて定義し、段階的に広げる:
	//  第1段: 主配線方式 (primaryFlex) × 各摂動 (+ 副方式の素の候補)
	//  第2段: 副配線方式 × 各摂動。第1段では副方式の素しか試して
	//         おらず、摂動との組合せが抜けていた (自由配置の大規模
	//         では主=固定スロット・副=自由割当てで、自由割当て側の
	//         摂動でしか完成しない規模があった)。topGap (上辺
	//         チャネル拡張) は面積増が小さいため第2段の先頭に置く。
	//  第3段: 異なる軸の摂動の組合せ (分割+チャネル × 割当て+順序)。
	// 第2・3段は第1段で完成する規模では一切試されないため、既存の
	// 完成配置・面積は変わらない。到達するのは従来ゴール起点
	// ビルダーへ落ちていた規模だけで、候補追加の時間はその経路より
	// 短い。
	const perturbations: Partial<BusVariant>[] = [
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
		{ densePitchBonus: 1, seed: 4 },
	];
	const candidates: BusVariant[] = [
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
		{ ...base, flex: primaryFlex, splitShift: 1, gapBonus: 1, assignQuad: 0, seed: 1, topGap: 1 },
	];
	// 折り返し候補: 小さいマップ (一辺50以下) では帯配置の高さが
	// 一辺を超えるため、下半分を右列へ折る候補を追加する。通常候補で
	// 完成する規模では定義順で先に完成が確保されるため影響しない。
	{
		const sideF = hubPattern(patternId).areaSide;
		if (sideF !== null && sideF <= 50) {
			for (const flex of [true, false]) {
				for (const p of [
					// 固定辺の小さいマップ向け: 列間チャネル1・包装/高密度B帯ずらし・
					// 植物粉末位置の組合せ。自由配置では従来候補の順序を変えない。
					...(fixed ? [
						{ supplySpread: true, foldGap: 1, foldSplit: 1, channelBonus: { denseA: 1, denseB: 1, powderB: 1 }, coreShiftX: -6, bandShift: { pack: 2, denseB: 2 }, ppShift: 4, assignQuad: 0, distAsc: true, seed: 2 },
						{ supplySpread: true, foldGap: 1, foldSplit: 1, channelBonus: { denseA: 1, denseB: 1, powderB: 1 }, coreShiftX: -9, bandShift: { steel: 1 }, ppRowShift: -2 },
					] as Partial<BusVariant>[] : []),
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
					{ topGap: 1, assignQuad: 0 },
				] as Partial<BusVariant>[]) {
					candidates.push({ ...base, flex, fold: true, ...p });
				}
			}
		}
	}
	// 監査は違反0の候補の完成確認にだけ先に行う。違反のある候補の
	// 監査件数は「全候補が失敗したときの最良選び」にしか使わないため、
	// その場合に限って後からまとめて数える (選ばれる候補は不変)。
	// 候補ごとに監査すると、完成する規模でも失敗候補の分だけ
	// 監査コストが積み上がっていた。
	const failures: LayoutResult[] = [];
	// assignQuad (自由割当ての二次コスト係数) は flex のときにしか
	// 効かないため、flex=false で assignQuad だけが違う候補は配置も
	// 配線も完全に同一になる。試行済みの実効パラメータで重複を除く。
	const tried = new Set<string>();
	// 候補の定義順は摂動の種類で並んでいて面積順ではないため、
	// 配置だけの外接面積で並べ替えてから試す。見るのは外周面積
	// なので、小さい配置から完成を探すのが本筋で、最初に完成した
	// 候補がほぼ最小面積になる。配線の膨らみで逆転する分だけ、
	// 最初の完成から数候補先まで見て面積→ブリッジ数で選ぶ。
	const ordered = candidates
		.map((variant, i) => { const size = new BusBuilder(plan, patternId, variant).placementSize(); return { variant, i, area: size.w * size.h, size }; })
		.sort((a, b) => a.area - b.area || a.i - b.i);
	// 固定サイズのマップで、定義済み候補の配置がどれも一辺に収まら
	// ない場合は幹線方式では完成しない (帯配置の高さが一辺を超える
	// 小さいマップなど)。候補探索を回しても収まらないため、汎用
	// 経路へ即座に落とす。探索を回すと完成しないまま数十秒かかり、
	// フォールバックへ届く前に時間切れに見える。
	{
		const side0 = hubPattern(patternId).areaSide;
		if (fixed && side0 !== null && ordered.every((e) => e.size.w > side0 || e.size.h > side0)) return null;
	}
	const allSuccesses: { result: LayoutResult; variant: BusVariant }[] = [];
	const bridgesOf = (r: LayoutResult) => r.facilities.filter((f) => f.facility.id === "Belt Bridge").length;
	// 候補比較の物差しは外周内面積。固定ハブでは外接がマップ寸法で
	// 一定になるため、外接面積で比べると分離した大外ベルトが囲う
	// 空きが無料になってしまう。
	const hullOf = (r: LayoutResult) => summarizePlacements(r.facilities).hullArea;
	const bestArea = () => Math.min(...allSuccesses.map((e) => e.result.width * e.result.height));
	let builds = 0;
	interface TriedEntry { variant: BusVariant; result: LayoutResult; score: number }
	const triedEntries: TriedEntry[] = [];
	const scoreOf = (result: LayoutResult): number =>
		result.violations.length * 100000 + bridgesOf(result);
	const tryVariant = (variant: BusVariant, fast = false, force = false): boolean => {
		const effective = variant.flex ? variant : { ...variant, assignQuad: base.assignQuad };
		// 省略時の既定値と明示した既定値を同一候補として扱う
		const key = JSON.stringify({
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
			presentPenalty: effective.presentPenalty ?? 8,
		});
		if (!force && tried.has(key)) return false;
		tried.add(key);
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
	// 第1段: 定義順で最初の完成を確保する (従来の高速な経路)。
	// 交差コストは同単価方式を先に試し、完成した候補では共有方式も
	// 確認して面積→ブリッジ数で選ぶ。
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
		// 第2段: 配置面積が現在の最良完成面積より小さい候補だけを
		// 面積順に追加で試す。失敗候補の配線コストが積み上がらない
		// よう追加試行数に上限を付ける (時間予算ではなく件数上限)。
		for (const { variant, area } of ordered) {
			if (area >= bestArea() || builds >= 20) break;
			for (const crossShare of [false, true]) {
				if (builds >= 20) break;
				tryVariant({ ...variant, crossShare });
			}
		}
	}
	/* 第3段: 候補空間の局所探索。
	 * 定義済み候補で完成しない規模では、摂動軸の組合せで完成する
	 * ことが多い (分割・植物粉末位置・割当て係数・配線順序などの
	 * 相互作用で、単軸の摂動では届かない)。最良の失敗候補から
	 * 1軸ずつ変えた近傍を評価して山登りし、改善が止まれば
	 * 決定的な疑似乱数で数軸を変えて再始動する。試行数は件数上限で
	 * 決め、時間予算には依存しない。完成する規模では一切走らない
	 * ため、既存の完成配置は変わらない。 */
	if (allSuccesses.length === 0 && triedEntries.length > 0) {
		// 軸の拡張は固定辺の小さいマップだけに効かせる。他の規模では
		// 探索で見つかる完成候補の順序が変わり、ブリッジ数が悪化しうる。
		const smallFixed = fixed && side !== null && side <= 50;
		const axes: [keyof BusVariant, unknown[]][] = [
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
			["powderPerRow", [undefined, 3, 4, 6, 8, 10, 12]],
			["bandShift", smallFixed ? [{}, { steel: 1 }, { steel: 2 }, { steel: -2 }, { denseB: 2 }, { denseB: 4 }, { denseA: 2 }, { plant: 2 }, { steel: 2, denseB: 2 }, { steel: 1, pack: -2 }, { steel: 1, pack: 2 }, { pack: 2 }, { pack: 2, denseB: 2 }, { steel: 1, pack: 2, denseB: 2 }] : [{}, { steel: 1 }, { steel: 2 }, { steel: -2 }, { denseB: 2 }, { denseB: 4 }, { denseA: 2 }, { plant: 2 }, { steel: 2, denseB: 2 }, { steel: 1, pack: -2 }, { steel: 1, pack: 2 }]],
			["fold", [false, true]],
			["foldSplit", [0, 1, 2]],
			["foldGap", smallFixed ? [0, 1, 2, 3, 4] : [0, 2, 4]],
			["supplySpread", [false, true]],
			["coreShiftX", [-9, -6, -3, 0]],
			["coreShiftY", [-2, 0, 2]],
			...(smallFixed ? [
				["ppRowShift", [-2, -1, 0, 1]],
				["turnCost", [0, 0.1, 0.3, 0.6]],
				["shareCost", [0.05, 0.2, 0.4]],
				["presentPenalty", [2, 4, 8, 16]],
			] as [keyof BusVariant, unknown[]][] : []),
		];
		// 決定的な疑似乱数 (プラン規模で種を決め、再現性を保つ)
		let rngState = (plan.totalMachines * 2654435761 + Math.round(plan.requestedRate * 60000)) >>> 0;
		const rnd = (): number => {
			rngState = (rngState * 1103515245 + 12345) & 0x7fffffff;
			return rngState / 0x7fffffff;
		};
		const fits = (variant: BusVariant): boolean => {
			if (side === null) return true;
			const size = new BusBuilder(plan, patternId, variant).placementSize();
			return size.w <= side && size.h <= side;
		};
		// 小さい固定マップでは1候補の配線が重く、220候補だと
		// フォールバックへ届く前に数分かかる。候補数を絞る。
		const maxBuilds = builds + (side !== null && side <= 50 ? 140 : 220);
		// 高速評価で惜しい候補 (違反1以下) は通常評価で確認する。
		// 高速評価の剥がし上限で完成を取りこぼさないため。
		const trySearch = (variant: BusVariant): boolean => {
			const before = triedEntries.length;
			if (tryVariant(variant, true)) return true;
			if (triedEntries.length === before) return false;
			const entry = triedEntries[triedEntries.length - 1]!;
			if (entry.result.violations.length <= 6 && builds < maxBuilds) {
				return tryVariant(variant, false, true);
			}
			return false;
		};
		// 前半: 摂動軸の決定的ランダムサンプリング。組合せの相互作用が
		// 強い規模では、山登りより広く拾う方が完成に届きやすい。
		const pick = <T,>(values: readonly T[]): T => values[Math.floor(rnd() * values.length)]!;
		const randomVariant = (): BusVariant => ({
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
			powderPerRow: pick([undefined, undefined, 3, 4, 6, 10, 12]),
			bandShift: pick(smallFixed ? [{}, {}, {}, { steel: 1 }, { steel: 2 }, { steel: -2 }, { denseB: 2 }, { denseA: 2 }, { plant: 2 }, { pack: 2 }, { pack: 2, denseB: 2 }] : [{}, {}, {}, { steel: 1 }, { steel: 2 }, { steel: -2 }, { denseB: 2 }, { denseA: 2 }, { plant: 2 }]),
			// 小さいマップでは折り返し候補しか一辺に収まらない
			fold: side !== null && side <= 50 ? true : undefined,
			foldSplit: pick([0, 1, 2]),
			foldGap: pick(smallFixed ? [0, 1, 1, 2, 3, 4] : [0, 0, 2, 4]),
			supplySpread: pick([false, true]),
			coreShiftX: pick([-9, -6, -3, 0]),
			...(smallFixed ? {
				coreShiftY: pick([-2, 0, 0, 2]),
				ppRowShift: pick([-2, -1, 0, 0, 1]),
				turnCost: pick([0, 0.1, 0.3, 0.3, 0.6]),
				shareCost: pick([0.05, 0.2, 0.4, 0.4]),
				presentPenalty: pick([2, 4, 8, 8, 16]),
			} : {}),
		});
		// 最前段: 主要軸の構造化グリッド。完成候補は分割・植物粉末位置・
		// 割当て係数・高密度ピッチ・内容幅の組合せで決まることが多く、
		// ここを系統的に当たるとランダムより確実に届く。小さいマップでは
		// 折り返し候補しか収まらないため、列間チャネル・帯ずらし・植物
		// 粉末位置の組合せを系統的に当てる (通常グリッドは全て収まらず
		// 空回りしていた)。試行数は全体の上限の中で数える。
		if (smallFixed) {
			for (const flex of [true, false]) {
				for (const foldGap of [0, 1, 2]) {
					for (const channelBonus of [{}, { denseA: 1, denseB: 1, powderB: 1 }]) {
						for (const bandShift of [{ steel: 1 }, { pack: 2, denseB: 2 }]) {
							for (const ppShift of [0, 4]) {
								if (allSuccesses.length > 0 || builds >= maxBuilds - 40) break;
								const variant: BusVariant = {
									...base, flex, fold: true, foldSplit: 1, foldGap, channelBonus,
									bandShift, ppShift, supplySpread: true,
									coreShiftX: bandShift.pack ? -6 : -9, assignQuad: 0,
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
							const variant: BusVariant = {
								...base, flex: primaryFlex, splitShift, ppShift,
								assignQuad, densePitchBonus, widthBonus, seed: 0, topGap: 0,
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
		let current = [...triedEntries].sort((a, b) => a.score - b.score)[0]!;
		while (allSuccesses.length === 0 && builds < maxBuilds) {
			// 近傍を決定的にシャッフルして順に評価し、改善したら移る
			const neighbors: BusVariant[] = [];
			for (const [key, values] of axes) {
				for (const value of values) {
					if (JSON.stringify(current.variant[key]) === JSON.stringify(value)) continue;
					neighbors.push({ ...current.variant, [key]: value });
				}
			}
			for (let i = neighbors.length - 1; i > 0; i--) {
				const j = Math.floor(rnd() * (i + 1));
				[neighbors[i], neighbors[j]] = [neighbors[j]!, neighbors[i]!];
			}
			let improved = false;
			for (const neighbor of neighbors) {
				if (builds >= maxBuilds || allSuccesses.length > 0) break;
				if (!fits(neighbor)) continue;
				const before = triedEntries.length;
				if (trySearch(neighbor)) break;
				if (triedEntries.length === before) continue; // 試行済み
				const entry = triedEntries[triedEntries.length - 1]!;
				// 改善で移る。同点の横移動も確率的に許して台地を渡る
				if (entry.score < current.score || (entry.score === current.score && rnd() < 0.3)) {
					current = entry;
					improved = true;
					break;
				}
			}
			if (allSuccesses.length > 0 || builds >= maxBuilds) break;
			if (!improved) {
				// 再始動: 上位候補プールから1つ選び、数軸を変えて移る
				const pool = [...triedEntries].sort((a, b) => a.score - b.score).slice(0, 8);
				const best = pool[Math.floor(rnd() * pool.length)]!;
				let mutated: BusVariant = { ...best.variant };
				const mutations = 2 + Math.floor(rnd() * 3);
				for (let m = 0; m < mutations; m++) {
					const [key, values] = axes[Math.floor(rnd() * axes.length)]!;
					mutated = { ...mutated, [key]: values[Math.floor(rnd() * values.length)] };
				}
				if (!fits(mutated)) continue;
				const before = triedEntries.length;
				if (trySearch(mutated)) break;
				if (triedEntries.length > before) current = triedEntries[triedEntries.length - 1]!;
			}
		}
	}
	if (allSuccesses.length > 0) {
		allSuccesses.sort((a, b) =>
			a.result.width * a.result.height - b.result.width * b.result.height ||
			hullOf(a.result) - hullOf(b.result) ||
			bridgesOf(a.result) - bridgesOf(b.result));
		const best = allSuccesses[0]!;
		// 採用候補だけ、交渉型の交差ほどき (Phase D) を有効にして
		// 再ビルドする。面積が増えず監査0でブリッジが減る場合だけ
		// 差し替える (面積と引き換えにブリッジを減らさない)。
		if (bridgesOf(best.result) > 0) {
			// 交渉型ほどきは設定で局所最適が変わる。面積を増やさない
			// 範囲で複数設定を試し、ブリッジ最少を採る (面積優先は不変)。
			const configs: Partial<BusVariant>[] = [
				{ negotiated: 12, negotiatedPenalty: 12, negotiatedMode: 2 },
			];
			let chosen = best.result;
			for (const cfg of configs) {
				const refined = new BusBuilder(plan, patternId, { ...best.variant, ...cfg }).build();
				if (
					refined.violations.length === 0 &&
					auditLayout(refined).length === 0 &&
					refined.width * refined.height <= best.result.width * best.result.height &&
					bridgesOf(refined) < bridgesOf(chosen)
				) {
					chosen = refined;
				}
			}
			return chosen;
		}
		return best.result;
	}
	let best: LayoutResult | null = null;
	let bestScore = Infinity;
	for (const result of failures) {
		// 完成しない場合の最良選びも評価順序 (違反・監査 -> 外周面積 ->
		// ブリッジ) に揃える。ブリッジを数えないと、同違反・同面積で
		// ブリッジの多い候補が先に見つかったというだけで選ばれる。
		const score = (auditLayout(result).length + result.violations.length) * 10000000 + result.width * result.height * 1000 + bridgesOf(result);
		if (score < bestScore) {
			best = result;
			bestScore = score;
		}
	}
	return best;
}
