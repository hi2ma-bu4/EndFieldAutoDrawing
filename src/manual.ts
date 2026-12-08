/**
 * 手動編集モードのモデル層。
 *
 * - 配置の占有チェック (1マス1施設)
 * - 配置全体の JSON export / import
 * - 整合性チェック (接続・素材・流量・電力・入出の完結・占有)
 *
 * 整合性チェックの素材推定は、リンクごとに「流れうる素材の集合」を制約伝播で解く。
 * 協約核心からの供給は全素材がありうるものとして扱い、各機械の候補レシピを
 * 「入力ラインが運べる素材」「下流の機械が要求する素材」「目標アイテム」から絞り込む。
 * 集合が1種類に定まったラインについては、素材違い・素材不足を断定して指摘する。
 * 流量は「協約核心/倉庫搬出口の出力 = 0.5個/s」で伝播させる。
 *
 * 接続の成立条件: 機械などの施設同士は直接接続できない。施設間のリンクは
 * 必ずコンベア (ベルト/ブリッジ/分流器/合流器) を1マス以上経由しなければならず、
 * ポート同士が直接向かい合う隣接は「接続」ではなく専用のエラーとして指摘する。
 */
import {
	CONVEYORS,
	MACHINES,
	POWER_LINES,
	WAREHOUSES,
	type Direction,
	type Facility,
	type PlacedFacility,
	type Rotation,
} from "./facilities_data";
import { FactoryMap, type GlobalPort } from "./factory";
import { depotAttachState, hubNetworkState } from "./audit";
import { getRotatedDimensions, rotateDirection } from "./utils";
import { BELT_RATE, itemName } from "./data";
import { RECIPES, type Recipe } from "./recipe_data";
import { ITEMS, type ItemId } from "./item_data";

/* ------------------------------------------------------------------ */
/* 施設カタログ                                                        */
/* ------------------------------------------------------------------ */

/** 全施設 (ID引き用) */
export const ALL_FACILITIES: Facility[] = [...MACHINES, ...CONVEYORS, ...POWER_LINES, ...WAREHOUSES];

const facilityById = new Map<string, Facility>(ALL_FACILITIES.map((f) => [f.id, f]));

/** 施設IDから施設データを引く (無ければ undefined) */
export function getFacilityById(id: string): Facility | undefined {
	return facilityById.get(id);
}

const machineIds = new Set<string>(MACHINES.map((m) => m.id));
const conveyorIds = new Set<string>(CONVEYORS.map((c) => c.id));
const powerIds = new Set<string>(POWER_LINES.map((p) => p.id));

/** 機械か */
export function isMachineFacility(f: Facility): boolean {
	return machineIds.has(f.id);
}

/** コンベア系か */
export function isConveyorFacility(f: Facility): boolean {
	return conveyorIds.has(f.id);
}

/** 送電設備か */
export function isPowerFacility(f: Facility): boolean {
	return powerIds.has(f.id);
}

/* ------------------------------------------------------------------ */
/* 占有チェック                                                        */
/* ------------------------------------------------------------------ */

/** 配置済み施設の占有矩形 */
export function facilityRect(pf: PlacedFacility): { x: number; y: number; w: number; h: number } {
	const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
	return { x: pf.x, y: pf.y, w, h };
}

function rectsOverlap(a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }): boolean {
	return a.x <= b.x + b.w - 1 && b.x <= a.x + a.w - 1 && a.y <= b.y + b.h - 1 && b.y <= a.y + a.h - 1;
}

/**
 * その位置に施設を置けるか (占有と協約核心1つ制限)。
 * ignoreIndex は移動・回転時に自分自身を除外するためのインデックス。
 */
export function canPlace(placements: readonly PlacedFacility[], facility: Facility, x: number, y: number, rotation: Rotation, ignoreIndex = -1): boolean {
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

/** 重なっている施設ペア (インデックス同士) を全て返す */
export function findOverlaps(placements: readonly PlacedFacility[]): { a: number; b: number }[] {
	const pairs: { a: number; b: number }[] = [];
	for (let i = 0; i < placements.length; i++) {
		for (let j = i + 1; j < placements.length; j++) {
			if (rectsOverlap(facilityRect(placements[i]), facilityRect(placements[j]))) {
				pairs.push({ a: i, b: j });
			}
		}
	}
	return pairs;
}

/** 配置全体の外接矩形と施設数の内訳 */
export function summarizePlacements(placements: readonly PlacedFacility[]): {
	width: number;
	height: number;
	area: number;
	totalFacilities: number;
	/**
	 * ベルトコンベア以外の施設数。ゲーム側の設置数上限の対象はこの合計で、
	 * 上限から外れるのはベルトコンベアのみ (ブリッジ・分流器・合流器も対象に含まれる)。
	 */
	nonBeltFacilities: number;
	counts: Record<string, number>;
} {
	const counts: Record<string, number> = {};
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

/* ------------------------------------------------------------------ */
/* Export / Import                                                     */
/* ------------------------------------------------------------------ */

/** export JSON の形式 (version 1) */
export interface LayoutExport {
	version: 1;
	target: { itemId: string | null; ratePerMin: number | null };
	summary: {
		width: number;
		height: number;
		area: number;
		totalFacilities: number;
		/** ベルトコンベア以外の施設数 (設置数上限の対象) */
		nonBeltFacilities: number;
		counts: Record<string, number>;
		/** 書き出し時点の整合性チェックの問題件数 */
		checkProblems: number;
	};
	placements: {
		facilityId: string;
		x: number;
		y: number;
		rotation: Rotation;
		conveyorPatternIndex?: number;
	}[];
}

/** 配置全体を export 用オブジェクトにする */
export function exportLayout(
	placements: readonly PlacedFacility[],
	target: { itemId: string | null; ratePerMin: number | null },
	checkProblems: number,
): LayoutExport {
	const summary = summarizePlacements(placements);
	return {
		version: 1,
		target,
		summary: { ...summary, checkProblems },
		placements: placements.map((pf) => {
			const entry: LayoutExport["placements"][number] = {
				facilityId: pf.facility.id,
				x: pf.x,
				y: pf.y,
				rotation: pf.rotation,
			};
			if (isConveyorFacility(pf.facility)) {
				entry.conveyorPatternIndex = pf.conveyorPatternIndex ?? 0;
			}
			return entry;
		}),
	};
}

const VALID_ROTATIONS: readonly number[] = [0, 90, 180, 270];

/**
 * export JSON を検証して配置に復元する。
 * 検証エラー (形式・不明な施設ID・重なり) があれば Error を投げる (メッセージは日本語、複数件は改行区切り)。
 */
export function importLayout(data: unknown): { placements: PlacedFacility[]; target: { itemId: string | null; ratePerMin: number | null } } {
	if (typeof data !== "object" || data === null) {
		throw new Error("JSONの形式が正しくありません（オブジェクトではありません）。");
	}
	const root = data as Record<string, unknown>;
	if (root.version !== 1) {
		throw new Error(`未対応のバージョンです: ${String(root.version)}`);
	}
	if (!Array.isArray(root.placements)) {
		throw new Error("placements が配列ではありません。");
	}
	const errors: string[] = [];
	const placements: PlacedFacility[] = [];
	root.placements.forEach((raw, idx) => {
		const label = `${idx + 1}件目`;
		if (typeof raw !== "object" || raw === null) {
			errors.push(`${label}: オブジェクトではありません。`);
			return;
		}
		const e = raw as Record<string, unknown>;
		const facility = typeof e.facilityId === "string" ? getFacilityById(e.facilityId) : undefined;
		if (!facility) {
			errors.push(`${label}: 不明な施設IDです: ${String(e.facilityId)}`);
			return;
		}
		if (typeof e.x !== "number" || typeof e.y !== "number" || !Number.isInteger(e.x) || !Number.isInteger(e.y) || e.x < 0 || e.y < 0) {
			errors.push(`${label} (${facility.name}): 座標が不正です。`);
			return;
		}
		if (typeof e.rotation !== "number" || !VALID_ROTATIONS.includes(e.rotation)) {
			errors.push(`${label} (${facility.name}): 回転が不正です。`);
			return;
		}
		const pf: PlacedFacility = { facility, x: e.x, y: e.y, rotation: e.rotation as Rotation };
		if (isConveyorFacility(facility) && "patterns" in facility) {
			const pi = e.conveyorPatternIndex;
			if (pi !== undefined) {
				if (typeof pi !== "number" || !Number.isInteger(pi) || pi < 0 || pi >= facility.patterns.length) {
					errors.push(`${label} (${facility.name}): コンベアパターンが不正です。`);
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
	// 占有チェック (import時も検証する)
	const overlaps = findOverlaps(placements);
	if (overlaps.length > 0) {
		const msgs = overlaps.map(({ a, b }) => {
			const pa = placements[a];
			const pb = placements[b];
			return `${pa.facility.name}（${pa.x},${pa.y}）と${pb.facility.name}（${pb.x},${pb.y}）が重なっています。`;
		});
		throw new Error(msgs.join("\n"));
	}
	const cores = placements.filter((pf) => pf.facility.id === "Agreement Core").length;
	if (cores > 1) {
		throw new Error("協約核心が複数含まれています（1つだけ配置できます）。");
	}
	let target: { itemId: string | null; ratePerMin: number | null } = { itemId: null, ratePerMin: null };
	if (typeof root.target === "object" && root.target !== null) {
		const t = root.target as Record<string, unknown>;
		target = {
			itemId: typeof t.itemId === "string" ? t.itemId : null,
			ratePerMin: typeof t.ratePerMin === "number" ? t.ratePerMin : null,
		};
	}
	return { placements, target };
}

/* ------------------------------------------------------------------ */
/* 整合性チェック                                                      */
/* ------------------------------------------------------------------ */

/** チェックで見つかった問題1件 */
export interface CheckIssue {
	severity: "error" | "warning";
	category: "connection" | "material" | "flow" | "power" | "completion" | "occupancy";
	message: string;
	/** ハイライト対象の施設インデックス (placements への添字) */
	facilities: number[];
}

const EPS = 1e-9;
const SIDE_NAMES: Record<Direction, string> = { top: "上", bottom: "下", left: "左", right: "右" };
const ALL_ITEM_IDS: ItemId[] = ITEMS.map((i) => i.id);

/** ポート同士の接続 (出力ポート -> 入力ポート) */
interface Link {
	from: number;
	fromPort: GlobalPort;
	to: number;
	toPort: GlobalPort;
}

/** ラインを流れる素材と流量 (種類不明分は unknown) */
interface Flow {
	items: Map<ItemId, number>;
	unknown: number;
}

function emptyFlow(): Flow {
	return { items: new Map(), unknown: 0 };
}

function flowTotal(f: Flow): number {
	let t = f.unknown;
	for (const v of f.items.values()) t += v;
	return t;
}

function addFlow(dst: Flow, src: Flow): void {
	dst.unknown += src.unknown;
	for (const [k, v] of src.items) dst.items.set(k, (dst.items.get(k) ?? 0) + v);
}

function scaledFlow(src: Flow, ratio: number): Flow {
	const out = emptyFlow();
	out.unknown = src.unknown * ratio;
	for (const [k, v] of src.items) out.items.set(k, v * ratio);
	return out;
}

function neighborOf(port: GlobalPort): { nx: number; ny: number } {
	if (port.dir === "top") return { nx: port.x, ny: port.y - 1 };
	if (port.dir === "bottom") return { nx: port.x, ny: port.y + 1 };
	if (port.dir === "left") return { nx: port.x - 1, ny: port.y };
	return { nx: port.x + 1, ny: port.y };
}

function opposite(dir: Direction): Direction {
	if (dir === "top") return "bottom";
	if (dir === "bottom") return "top";
	if (dir === "left") return "right";
	return "left";
}

const recipesByMachine = new Map<string, Recipe[]>();
for (const r of RECIPES) {
	const list = recipesByMachine.get(r.machineId) ?? [];
	list.push(r);
	recipesByMachine.set(r.machineId, list);
}

/**
 * 配置全体の整合性チェックを実行する。
 * targetItemId が分かっている場合は、最終製品を作る機械のレシピ推定に使う。
 */
export function checkIntegrity(placements: readonly PlacedFacility[], targetItemId?: string | null): CheckIssue[] {
	const issues: CheckIssue[] = [];
	const push = (severity: CheckIssue["severity"], category: CheckIssue["category"], message: string, facilities: number[]) => {
		issues.push({ severity, category, message, facilities });
	};
	const label = (i: number): string => {
		const pf = placements[i];
		return `${pf.facility.name}（${pf.x},${pf.y}）`;
	};

	/* ---------- 6. 占有チェック ---------- */
	for (const { a, b } of findOverlaps(placements)) {
		push("error", "occupancy", `${label(a)} と ${label(b)} が重なっています。`, [a, b]);
	}

	/* ---------- 接続関係の構築 ---------- */
	const map = new FactoryMap();
	for (const pf of placements) map.addFacility(pf);
	// セル -> 施設インデックス (重なりがある場合は先勝ち)
	const cellIndex = new Map<string, number>();
	placements.forEach((pf, i) => {
		const r = facilityRect(pf);
		for (let dy = 0; dy < r.h; dy++) {
			for (let dx = 0; dx < r.w; dx++) {
				const k = `${r.x + dx},${r.y + dy}`;
				if (!cellIndex.has(k)) cellIndex.set(k, i);
			}
		}
	});
	// ベルトブリッジは「パターンと回転で決まる2本の直進フロー (2軸)」だけを運ぶ施設として
	// 扱う。運ばない側 (出力側への流入・入力側からの流出) は接続として数えず、
	// 2つのフローが交差点で混ざることもない。そのため入出力ポートは他の施設と同様に
	// パターンからそのまま引く (4方向への合成はしない)。
	const getInPorts = (i: number): GlobalPort[] => map.getInputs(placements[i]);
	const getOutPorts = (i: number): GlobalPort[] => map.getOutputs(placements[i]);
	const links: Link[] = [];
	const connectedInputs = new Map<number, Set<number>>();
	const connectedOutputs = new Map<number, Set<number>>();
	// 倉庫搬出口 / 倉庫搬入口の付着状態。付着先は協約核心ではなく倉庫連結
	// ハブ (基礎 / 稼働中の部品) で、核心自身のポートは直接の搬出入先になる。
	const { activeHubs } = hubNetworkState(placements);
	const attachInfo = placements.map((_, i) => depotAttachState(map, placements, i, activeHubs));
	// コンベアを介さない直接隣接 (施設同士のポートの向かい合い)。接続とはみなさない。
	const directAdjacencies: { from: number; to: number; dir: Direction }[] = [];
	const directPairKeys = new Set<string>();
	placements.forEach((pf, i) => {
		for (const out of getOutPorts(i)) {
			const { nx, ny } = neighborOf(out);
			const j = cellIndex.get(`${nx},${ny}`);
			if (j === undefined || j === i) continue;
			const inp = getInPorts(j).find((p) => p.x === nx && p.y === ny && p.dir === opposite(out.dir));
			if (!inp) continue;
			if (!isConveyorFacility(pf.facility) && !isConveyorFacility(placements[j].facility)) {
				// 施設同士の直接接続は不可。リンクを作らず、後で専用エラーとして指摘する。
				const pairKey = `${i}->${j}`;
				if (!directPairKeys.has(pairKey)) {
					directPairKeys.add(pairKey);
					directAdjacencies.push({ from: i, to: j, dir: out.dir });
				}
				continue;
			}
			const linkIdx = links.length;
			links.push({ from: i, fromPort: out, to: j, toPort: inp });
			if (!connectedOutputs.has(i)) connectedOutputs.set(i, new Set());
			connectedOutputs.get(i)!.add(linkIdx);
			if (!connectedInputs.has(j)) connectedInputs.set(j, new Set());
			connectedInputs.get(j)!.add(linkIdx);
		}
	});
	for (const d of directAdjacencies) {
		push(
			"error",
			"connection",
			`${label(d.from)}: ${SIDE_NAMES[d.dir]}側のポートが ${label(d.to)} と直接向かい合っています。施設同士は直接接続できないため、間にベルトコンベアを1マス以上挟んでください（この隣接は接続として扱われません）。`,
			[d.from, d.to],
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
				`${label(i)}: 付着先の倉庫連結ハブが倉庫連結ハブ基礎に接続されていないため機能していません。ハブ部品を基礎または稼働中のハブ部品に接続してください。`,
				[i],
			);
		} else {
			push(
				"error",
				"connection",
				`${label(i)}: 倉庫連結ハブに付着していません。倉庫連結ハブ基礎または稼働中の倉庫連結ハブ部品に、ポートと反対側の背面を接して設置してください（協約核心に付ける設備ではありません）。`,
				[i],
			);
		}
	});
	placements.forEach((pf, i) => {
		if (pf.facility.id !== "Depot Bus Section") return;
		if (activeHubs.has(i)) return;
		push(
			"error",
			"connection",
			`${label(i)}: 倉庫連結ハブ基礎に接続されていないため機能していません。基礎または稼働中のハブ部品に接して設置してください。`,
			[i],
		);
	});
	const inLinksOf = (i: number): number[] => [...(connectedInputs.get(i) ?? [])];
	const outLinksOf = (i: number): number[] => [...(connectedOutputs.get(i) ?? [])];
	const machineIdxs = placements.map((pf, i) => (isMachineFacility(pf.facility) ? i : -1)).filter((i) => i >= 0);
	// 供給元は協約核心自身の出力ポートと、稼働中ハブに付着した倉庫搬出口。
	// 搬入先は協約核心自身の入力ポートと、稼働中ハブに付着した倉庫搬入口。
	const isSourceFacility = (i: number): boolean =>
		placements[i].facility.id === "Agreement Core" || (placements[i].facility.id === "Depot Unloader" && attachInfo[i]?.status === "attached");
	const isSinkFacility = (i: number): boolean =>
		placements[i].facility.id === "Agreement Core" || (placements[i].facility.id === "Depot Loader" && attachInfo[i]?.status === "attached");

	/* ---------- 1. 接続チェック ---------- */
	placements.forEach((pf, i) => {
		const f = pf.facility;
		if (isPowerFacility(f)) return;
		if (isConveyorFacility(f)) {
			if (inLinksOf(i).length === 0 && outLinksOf(i).length === 0) {
				push("warning", "connection", `${label(i)}: どこにも接続されていません。`, [i]);
			}
			return;
		}
		const hasInputs = "inputs" in f && f.inputs.length > 0;
		const hasOutputs = "outputs" in f && f.outputs.length > 0;
		if (isMachineFacility(f) || f.id === "Protocol Stash") {
			if (hasInputs && inLinksOf(i).length === 0) {
				push("error", "connection", `${label(i)}: 入力が1つも接続されていません。`, [i]);
			}
			if (hasOutputs && outLinksOf(i).length === 0) {
				push("error", "connection", `${label(i)}: 出力が1つも接続されていません。`, [i]);
			}
		}
		if (f.id === "Depot Loader" && inLinksOf(i).length === 0) {
			push("warning", "connection", `${label(i)}: 何も接続されていません。`, [i]);
		}
		if (f.id === "Depot Unloader" && outLinksOf(i).length === 0) {
			push("warning", "connection", `${label(i)}: 何も接続されていません。`, [i]);
		}
		// 向かい合っているのに接続できていないポート (入力同士・出力同士の向かい合い)
		const checkFacing = (ports: GlobalPort[], isInput: boolean) => {
			const samePort = (a: GlobalPort, b: GlobalPort) => a.x === b.x && a.y === b.y && a.dir === b.dir;
			for (const port of ports) {
				const linked = isInput
					? inLinksOf(i).some((li) => samePort(links[li].toPort, port))
					: outLinksOf(i).some((li) => samePort(links[li].fromPort, port));
				if (linked) continue;
				const { nx, ny } = neighborOf(port);
				const j = cellIndex.get(`${nx},${ny}`);
				if (j === undefined || j === i) continue;
				const neighborPorts = [...map.getInputs(placements[j]), ...map.getOutputs(placements[j])];
				const facing = neighborPorts.some((p) => p.x === nx && p.y === ny && p.dir === opposite(port.dir));
				if (facing) {
					push(
						"error",
						"connection",
						`${label(i)}: ${SIDE_NAMES[port.dir]}側のポートが ${label(j)} と向かい合っていますが接続できていません（入力同士・出力同士の向かい合い、または向きの不一致）。`,
						[i, j],
					);
				}
			}
		};
		checkFacing(map.getInputs(pf), true);
		checkFacing(map.getOutputs(pf), false);
	});

	/**
	 * コンベア内部の結線: 入リンク1本に対して、そのまま流れ着く出リンク群を返す。
	 * パターンの conn (from -> to) 単位で対応付けるため、ベルトブリッジでは
	 * 入った軸と違う軸へは流れ出ない (交差する2フローは混ざらない)。
	 * コンベアでない施設は全ての出リンクへ通す。
	 */
	const pairedOutLinks = (i: number, inLink: Link): number[] => {
		const pf = placements[i];
		const f = pf.facility;
		if (isConveyorFacility(f) && "patterns" in f) {
			const pattern = f.patterns[pf.conveyorPatternIndex ?? 0] ?? f.patterns[0];
			if (!pattern) return [];
			const outs: number[] = [];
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

	/* ---------- 素材の制約伝播 (2 の前提) ---------- */
	// コンベアを素通りして辿れる「実効的な接続先」: 機械 (consumer) と搬入先 (sink) を集める。
	// 貯蔵箱は通過バッファだが、余りの逃げ先でもあるため sink として扱い、そこで止める。
	// 辿り方はリンク単位とし、コンベア内部は pairedOutLinks で軸ごとに辿る。
	const downstreamOf = (start: number): { consumers: Set<number>; sinkReached: boolean } => {
		const consumers = new Set<number>();
		let sinkReached = false;
		const visitedLinks = new Set<number>();
		const queue: number[] = [...outLinksOf(start)];
		while (queue.length > 0) {
			const li = queue.shift()!;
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
	const downstream = new Map<number, { consumers: Set<number>; sinkReached: boolean }>();
	for (const m of machineIdxs) downstream.set(m, downstreamOf(m));

	// 目標アイテムが分かる場合、それを作れて搬入先へ届く機械はそのレシピに絞る
	const viable = new Map<number, Recipe[]>();
	for (const m of machineIdxs) {
		let candidates = recipesByMachine.get(placements[m].facility.id) ?? [];
		if (targetItemId && downstream.get(m)?.sinkReached) {
			const forTarget = candidates.filter((r) => r.producedItemId === targetItemId);
			if (forTarget.length > 0) candidates = forTarget;
		}
		viable.set(m, [...candidates]);
	}

	/** リンクに流れうる素材集合を、現在の候補レシピから計算する */
	const computeLinkPossible = (): Set<ItemId>[] => {
		const possible: Set<ItemId>[] = links.map(() => new Set<ItemId>());
		for (let iter = 0; iter < placements.length + links.length + 5; iter++) {
			let changed = false;
			const setLink = (li: number, items: Iterable<ItemId>) => {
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
					const products = new Set<ItemId>((viable.get(i) ?? []).map((r) => r.producedItemId));
					for (const li of outLinks) setLink(li, products);
					return;
				}
				if (f.id === "Protocol Stash") {
					const union = new Set<ItemId>();
					for (const li of inLinksOf(i)) for (const item of possible[li]) union.add(item);
					for (const li of outLinks) setLink(li, union);
					return;
				}
				if (isConveyorFacility(f) && "patterns" in f) {
					const pattern = f.patterns[pf.conveyorPatternIndex ?? 0] ?? f.patterns[0];
					const conns = pattern.map((c) => ({ from: rotateDirection(c.from, pf.rotation), to: rotateDirection(c.to, pf.rotation) }));
					if (f.id === "Splitter" || f.id === "Converger") {
						const union = new Set<ItemId>();
						for (const li of inLinksOf(i)) for (const item of possible[li]) union.add(item);
						for (const li of outLinks) setLink(li, union);
					} else {
						// ベルト・ブリッジ共通: conn (from -> to) 単位で一方向にだけ伝播する。
						// ブリッジの2軸は別々の conn なので、素材は交差点で混ざらない。
						for (const c of conns) {
							const inflow = new Set<ItemId>();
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

	// 候補レシピの絞り込みを固定点まで繰り返す
	let linkPossible = computeLinkPossible();
	for (let round = 0; round < 20; round++) {
		let pruned = false;
		for (const m of machineIdxs) {
			const current = viable.get(m) ?? [];
			if (current.length === 0) continue;
			const inLinks = inLinksOf(m);
			if (inLinks.length === 0) continue;
			// 空集合のラインは「上流が壊れていて種類不明」として扱い、絞り込みには使わない
			const usableInLinks = inLinks.filter((li) => linkPossible[li].size > 0);
			const { consumers, sinkReached } = downstream.get(m)!;
			const consumerIngredients = new Set<ItemId>();
			for (const c of consumers) {
				// 消費者側の候補が尽きた場合は元の候補で見る (上流への誤った連鎖絞り込みを防ぐ)
				const consumerRecipes = (viable.get(c) ?? []).length > 0 ? viable.get(c)! : (recipesByMachine.get(placements[c].facility.id) ?? []);
				for (const r of consumerRecipes) for (const g of r.ingredients) consumerIngredients.add(g.itemId);
			}
			const next = current.filter((r) => {
				if (usableInLinks.length > 0) {
					// (a) 全ての材料が、どれかの入力ラインで運べること
					for (const g of r.ingredients) {
						if (!usableInLinks.some((li) => linkPossible[li].has(g.itemId))) return false;
					}
					// (b) どの入力ラインも、このレシピで使う素材を運べること
					for (const li of usableInLinks) {
						if (!r.ingredients.some((g) => linkPossible[li].has(g.itemId))) return false;
					}
				}
				// (c) 下流の機械へ届く (かつ搬入先へは届かない) 場合、その機械が使う素材であること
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

	/* ---------- 流量伝播 (3・5 の前提) ---------- */
	const linkFlows: Flow[] = links.map(() => emptyFlow());
	interface MachineState {
		/** 流量計算に使うレシピ (候補が1つ、または生産物が1種類に定まる場合のみ) */
		recipe: Recipe | null;
		cycles: number;
		outRate: number;
	}
	const machineStates = new Map<number, MachineState>();
	const chosenRecipe = (m: number): Recipe | null => {
		const v = viable.get(m) ?? [];
		if (v.length === 1) return v[0];
		if (v.length > 1 && v.every((r) => r.producedItemId === v[0].producedItemId)) return v[0];
		return null;
	};

	const computeOutflows = (i: number): Map<number, Flow> => {
		const result = new Map<number, Flow>();
		const pf = placements[i];
		const f = pf.facility;
		const inLinks = inLinksOf(i);
		const outLinks = outLinksOf(i);
		const setOut = (linkIdx: number, flow: Flow) => {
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
				const targets = conns
					.map((c) => outLinks.find((li) => links[li].fromPort.dir === c.to))
					.filter((v): v is number => v !== undefined);
				const uniqueTargets = [...new Set(targets)];
				if (uniqueTargets.length > 0) {
					for (const li of uniqueTargets) setOut(li, scaledFlow(inflow, 1 / uniqueTargets.length));
				}
			} else if (f.id === "Converger") {
				const inflow = emptyFlow();
				for (const li of inLinks) addFlow(inflow, linkFlows[li]);
				for (const li of outLinks) setOut(li, inflow);
			} else {
				// ベルト・ブリッジ共通: conn (from -> to) 単位で一方向にだけ通す。
				// ブリッジの2軸は別々の conn なので、流量は交差点で合流しない。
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
			let state: MachineState;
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
		const next: Flow[] = links.map(() => emptyFlow());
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

	/* ---------- 2. 素材の整合性 ---------- */
	for (const m of machineIdxs) {
		const f = placements[m].facility;
		if (inLinksOf(m).length === 0) continue; // 接続チェック側で指摘済み
		const candidates = recipesByMachine.get(f.id) ?? [];
		if (candidates.length === 0) {
			push("warning", "material", `${label(m)}: レシピデータがないため素材の整合性を検証できません。`, [m]);
			continue;
		}
		const v = viable.get(m) ?? [];
		const inLinks = inLinksOf(m);
		const delivered = new Set<ItemId>();
		for (const li of inLinks) for (const item of linkPossible[li]) delivered.add(item);
		if (v.length === 0) {
			const itemsText = delivered.size > 0 && delivered.size < ALL_ITEM_IDS.length ? `（届いている素材: ${[...delivered].map((k) => itemName(k)).join("・")}）` : "";
			push("error", "material", `${label(m)}: 届いている素材に対応するレシピがありません${itemsText}。`, [m]);
			continue;
		}
		if (v.length === 1) {
			const recipe = v[0];
			// 素材不足: どの入力ラインでも運べない材料
			for (const g of recipe.ingredients) {
				const suppliable = inLinks.some((li) => linkPossible[li].size === 0 || linkPossible[li].has(g.itemId));
				if (!suppliable) {
					push("error", "material", `${label(m)}: 素材「${itemName(g.itemId)}」が届いていません。`, [m]);
				}
			}
		} else {
			const products = new Set(v.map((r) => r.producedItemId));
			if (products.size > 1) {
				push("warning", "material", `${label(m)}: 接続関係からはレシピを1つに特定できません（候補: ${[...products].map((p) => itemName(p)).join("・")}）。`, [m]);
			}
		}
	}
	// ライン上での素材の混合
	links.forEach((link, li) => {
		const kinds = [...linkFlows[li].items.entries()].filter(([, v]) => v > EPS).map(([k]) => k);
		if (kinds.length >= 2) {
			push(
				"error",
				"material",
				`${label(link.from)} → ${label(link.to)} のラインで素材が混ざっています（${kinds.map((k) => itemName(k)).join("・")}）。`,
				[link.from, link.to],
			);
		}
	});
	placements.forEach((pf, i) => {
		if (pf.facility.id !== "Converger") return;
		const kinds = new Set<ItemId>();
		let fastInputs = 0;
		for (const li of inLinksOf(i)) {
			for (const [item, rate] of linkFlows[li].items) {
				if (rate > EPS) kinds.add(item);
			}
			if (flowTotal(linkFlows[li]) >= BELT_RATE - 1e-9) fastInputs++;
		}
		if (kinds.size >= 2) {
			push("error", "material", `${label(i)}: 合流器で異なる素材（${[...kinds].map((k) => itemName(k)).join("・")}）が合流しています。`, [i]);
		}
		if (fastInputs >= 2) {
			push("error", "flow", `${label(i)}: 速い流れ（0.5個/s）同士が合流器で合流しています。`, [i]);
		}
	});

	/* ---------- 3. 流量チェック ---------- */
	links.forEach((link, li) => {
		const total = flowTotal(linkFlows[li]);
		if (total > BELT_RATE + 1e-9) {
			push(
				"error",
				"flow",
				`${label(link.from)} → ${label(link.to)} の流量が ${Math.round(total * 100) / 100}個/s で上限0.5個/sを超えています。`,
				[link.from, link.to],
			);
		}
	});
	// ベルトの行き止まり (流れがあるのに出口が無い単独接続コンベア)
	placements.forEach((pf, i) => {
		if (!isConveyorFacility(pf.facility) || pf.facility.id === "Splitter") return;
		if (inLinksOf(i).length === 0 || outLinksOf(i).length > 0) return;
		const inflow = emptyFlow();
		for (const li of inLinksOf(i)) addFlow(inflow, linkFlows[li]);
		if (flowTotal(inflow) > EPS) {
			push("warning", "flow", `${label(i)}: ベルトの先がどこにも接続されていません（流れが行き止まりです）。`, [i]);
		}
	});

	/* ---------- 4. 電力チェック ---------- */
	const powerFacilities = placements.map((pf, i) => ({ pf, i })).filter(({ pf }) => isPowerFacility(pf.facility));
	const isCovered = (targetIdx: number): boolean => {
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
			push("error", "power", `${label(i)}: 送電範囲外のため稼働できません。`, [i]);
		}
	});

	/* ---------- 5. 入出の完結 ---------- */
	// 到達可能性はリンク単位で辿る (コンベア内部は pairedOutLinks で軸ごとに対応付け、
	// ブリッジの交差点で別軸へ曲がる到達は数えない)。
	const reachableFrom = (starts: number[]): Set<number> => {
		const seen = new Set<number>(starts);
		const visitedLinks = new Set<number>();
		const queue: number[] = [];
		for (const s of starts) for (const li of outLinksOf(s)) queue.push(li);
		while (queue.length > 0) {
			const li = queue.shift()!;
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
	const coreIdxs = placements.map((pf, i) => (pf.facility.id === "Agreement Core" ? i : -1)).filter((i) => i >= 0);
	const loaderIdxs = placements.map((pf, i) => (pf.facility.id === "Depot Loader" ? i : -1)).filter((i) => i >= 0);
	const stashIdxs = placements.map((pf, i) => (pf.facility.id === "Protocol Stash" ? i : -1)).filter((i) => i >= 0);

	/**
	 * 自立循環ループ (植物ループ) の認定。audit.ts の checkPhysicalConnectivity
	 * と同一の基準: 強連結成分について「全機械が未給電」「消費する全素材が
	 * 成分内で生産されている」「各機械が成分内から供給を受ける」を満たす
	 * 場合のみ、その成分を給電済みとして扱う。レシピが1つに定まらない機械を
	 * 含む成分や、素材が閉じていない成分は認定しない (従来どおり未供給)。
	 * 認定した成分の機械は供給済みとし、そこからの到達伝播も再開する
	 * (ループの下流にある機械も供給済みになる)。
	 * audit.ts 側はポート単位の到達グラフ、こちらはリンク単位の downstream
	 * を使う点が異なるが、判定基準は同じ。基準を変える場合は両方を揃えること。
	 */
	const certifySelfSustainingLoops = (initialReached: Set<number>): Set<number> => {
		const reached = new Set(initialReached);
		// 機械 -> その出力が (コンベアを辿って) 届く機械 の供給グラフ
		const feedEdges = new Map<number, Set<number>>();
		for (const m of machineIdxs) feedEdges.set(m, new Set(downstream.get(m)?.consumers ?? []));
		const reach = new Map<number, Set<number>>();
		for (const i of machineIdxs) {
			const seen = new Set<number>();
			const stack = [...(feedEdges.get(i) ?? [])];
			while (stack.length > 0) {
				const j = stack.pop()!;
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
				const scc = machineIdxs.filter((j) => j === i || (reach.get(i)!.has(j) && reach.get(j)!.has(i)));
				const hasCycle = scc.length > 1 || (feedEdges.get(i)?.has(i) ?? false);
				if (!hasCycle) continue;
				if (scc.some((j) => reached.has(j))) continue;
				const recipes = scc.map((j) => chosenRecipe(j));
				if (recipes.some((r) => r === null)) continue;
				const produced = new Set(recipes.map((r) => r!.producedItemId));
				const closed = recipes.every((r) => r!.ingredients.every((g) => produced.has(g.itemId)));
				if (!closed) continue;
				const fedInternally = scc.every((j) => scc.some((k) => feedEdges.get(k)?.has(j)));
				if (!fedInternally) continue;
				// 自立ループと認定: 成分内の機械と、そこから届く範囲を供給済みにする
				for (const j of scc) reached.add(j);
				for (const j of reachableFrom(scc)) reached.add(j);
				seeded = true;
			}
		}
		return reached;
	};

	if (coreIdxs.length === 0) {
		push("error", "completion", "協約核心が配置されていません。", []);
	} else if (coreIdxs.length > 1) {
		push("error", "completion", "協約核心は1つだけ配置してください。", coreIdxs);
	}
	const sources = placements.map((_, i) => i).filter((i) => isSourceFacility(i));
	if (machineIdxs.length > 0) {
		// 供給の到達範囲は、供給元からの伝播に自立ループの認定を加えたもの。
		// ループだけで全機械がまかなえる配置では、供給元が無くてもエラーにしない。
		const reached = certifySelfSustainingLoops(reachableFrom(sources));
		if (sources.length === 0 || sources.every((s) => outLinksOf(s).length === 0)) {
			if (!machineIdxs.every((m) => reached.has(m))) {
				push("error", "completion", "素材の供給元（協約核心の出力または倉庫搬出口）が接続されておらず、素材が供給されていません。", coreIdxs);
			}
		} else if (!machineIdxs.some((m) => reached.has(m))) {
			push("error", "completion", "協約核心・倉庫搬出口からの供給が、どの機械にも届いていません。", [...sources]);
		}
		const sinks = new Set([...coreIdxs, ...loaderIdxs.filter((i) => attachInfo[i]?.status === "attached")]);
		const anyDelivered = machineIdxs.some((m) => {
			const reached = reachableFrom([m]);
			return [...sinks].some((s) => s !== m && reached.has(s));
		});
		if (sinks.size > 0 && !anyDelivered) {
			push("error", "completion", "生産物が協約核心の入力（または倉庫搬入口）まで届いていません。", machineIdxs.slice(0, 1));
		}
		// 余りの逃げ先
		const produced = new Map<ItemId, { rate: number; producers: number[] }>();
		const consumed = new Map<ItemId, number>();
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
				const reached = reachableFrom([m]);
				return stashIdxs.some((s) => reached.has(s)) || [...sinks].some((s) => reached.has(s));
			});
			if (!escaped) {
				push(
					"error",
					"completion",
					`「${itemName(item)}」の余り（約${Math.round(excess * 60 * 10) / 10}個/分）の逃げ先がありません。協約貯蔵箱へ接続してください。`,
					entry.producers,
				);
			}
		}
	}

	return issues;
}
