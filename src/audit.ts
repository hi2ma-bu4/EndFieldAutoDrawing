/**
 * レイアウトの厳密監査。
 *
 * ソルバーの接続記録 (connections) は見ず、最終配置だけから独立に判定する。
 * test/verify.ts の回帰チェックと同一の実装を、ソルバーの探索評価でも
 * 共用するために切り出したもの。数値の申告は必ずこの監査を通過した
 * 配置だけで行うこと。
 */
import { BELT_RATE } from "./data";
import { FactoryMap } from "./factory";
import type { Direction, PlacedFacility } from "./facilities_data";
import type { LayoutResult } from "./layout";
import { getRotatedDimensions, rotateDirection } from "./utils";
import { hubPattern, type HubPatternId } from "./hub";

const HUB_DELTA: Record<Direction, { dx: number; dy: number }> = {
	top: { dx: 0, dy: -1 },
	bottom: { dx: 0, dy: 1 },
	left: { dx: -1, dy: 0 },
	right: { dx: 1, dy: 0 },
};

/** 倉庫連結ハブを構成する施設か (基礎 / 部品) */
export function isHubFacilityId(id: string): boolean {
	return id === "Depot Bus Port" || id === "Depot Bus Section";
}

/**
 * 倉庫連結ハブネットワークの稼働状態を判定する。
 *
 * 公式説明: 倉庫連結ハブ基礎はハブの起点として自由に設置でき、倉庫連結
 * ハブ部品は「倉庫連結ハブ基礎または他の稼働中の倉庫連結ハブ部品と接続
 * する必要がある」。接続は施設同士が辺で接していること (接点は1マスで
 * 足りる) とし、基礎から到達できる部品だけが稼働中になる。基礎に繋がっ
 * ていない部品は機能せず、そこに付けた搬出口 / 搬入口も機能しない。
 */
export function hubNetworkState(placements: readonly PlacedFacility[], patternId?: HubPatternId): { hubIndices: Set<number>; activeHubs: Set<number> } {
	const hubIndices = new Set<number>();
	placements.forEach((pf, i) => {
		if (isHubFacilityId(pf.facility.id)) hubIndices.add(i);
	});
	const cellsOf = (i: number): { x: number; y: number }[] => {
		const pf = placements[i]!;
		const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
		const cells: { x: number; y: number }[] = [];
		for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) cells.push({ x: pf.x + dx, y: pf.y + dy });
		return cells;
	};
	const cellOwner = new Map<string, number>();
	for (const i of hubIndices) {
		for (const c of cellsOf(i)) cellOwner.set(`${c.x},${c.y}`, i);
	}
	const adjacentHubs = (i: number): Set<number> => {
		const out = new Set<number>();
		for (const c of cellsOf(i)) {
			for (const d of Object.values(HUB_DELTA)) {
				const j = cellOwner.get(`${c.x + d.dx},${c.y + d.dy}`);
				if (j !== undefined && j !== i) out.add(j);
			}
		}
		return out;
	};
	const activeHubs = new Set<number>();
	const queue: number[] = [];
	// 四号谷地の固定ハブは基礎が無く、既設部品そのものが稼働する。
	// 武陵の自由配置では基礎に接続した部品だけが稼働する。
	const fixed = hubPattern(patternId).placement === "fixed-perimeter";
	for (const i of hubIndices) {
		if (fixed || placements[i]!.facility.id === "Depot Bus Port") {
			activeHubs.add(i);
			queue.push(i);
		}
	}
	while (queue.length > 0) {
		const i = queue.shift()!;
		for (const j of adjacentHubs(i)) {
			if (!activeHubs.has(j)) {
				activeHubs.add(j);
				queue.push(j);
			}
		}
	}
	return { hubIndices, activeHubs };
}

export type DepotAttachState =
	| { status: "attached"; kind: "unloader" | "loader"; hubIndex: number }
	| { status: "inactive-hub"; kind: "unloader" | "loader"; hubIndex: number }
	| { status: "detached"; kind: "unloader" | "loader" };

/**
 * 倉庫搬出口 / 倉庫搬入口が倉庫連結ハブに付着しているかを判定する。
 *
 * 公式説明: 搬出口・搬入口は「倉庫連結ハブに接続して設置することができる」
 * 可動式ポートであり、協約核心に付ける設備ではない。付着とは、設備の
 * 背面 (ポートと反対側の辺) がハブ施設に接していること。接しているハブが
 * 基礎に繋がっていない (未稼働) 場合は付着していても機能しない。
 */
export function depotAttachState(
	map: FactoryMap,
	placements: readonly PlacedFacility[],
	index: number,
	activeHubs?: ReadonlySet<number>,
): DepotAttachState | null {
	const pf = placements[index];
	if (!pf) return null;
	const isUnloader = pf.facility.id === "Depot Unloader";
	const isLoader = pf.facility.id === "Depot Loader";
	if (!isUnloader && !isLoader) return null;
	const kind = isUnloader ? ("unloader" as const) : ("loader" as const);
	const port = (isUnloader ? map.getOutputs(pf) : map.getInputs(pf))[0];
	if (!port) return { status: "detached", kind };
	const active = activeHubs ?? hubNetworkState(placements).activeHubs;
	const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
	const back = HUB_DELTA[port.dir];
	let adjacentHub: number | undefined;
	for (let dy = 0; dy < h && adjacentHub === undefined; dy++) {
		for (let dx = 0; dx < w; dx++) {
			const bx = pf.x + dx - back.dx;
			const by = pf.y + dy - back.dy;
			for (let j = 0; j < placements.length; j++) {
				if (j === index) continue;
				const hub = placements[j]!;
				if (!isHubFacilityId(hub.facility.id)) continue;
				const hd = getRotatedDimensions(hub.facility.w, hub.facility.h, hub.rotation);
				if (bx >= hub.x && bx < hub.x + hd.w && by >= hub.y && by < hub.y + hd.h) {
					adjacentHub = j;
					break;
				}
			}
			if (adjacentHub !== undefined) break;
		}
	}
	if (adjacentHub === undefined) return { status: "detached", kind };
	if (!active.has(adjacentHub)) return { status: "inactive-hub", kind, hubIndex: adjacentHub };
	return { status: "attached", kind, hubIndex: adjacentHub };
}

/** 施設リストから独立に占有重複を検査する */
export function checkOccupancy(result: LayoutResult): string[] {
	const errors: string[] = [];
	const cells = new Map<string, string>();
	for (const pf of result.facilities) {
		const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
		for (let dy = 0; dy < h; dy++) {
			for (let dx = 0; dx < w; dx++) {
				const k = `${pf.x + dx},${pf.y + dy}`;
				const prev = cells.get(k);
				if (prev) {
					errors.push(`占有重複: ${k} に ${prev} と ${pf.facility.name}`);
				} else {
					cells.set(k, pf.facility.name);
				}
			}
		}
	}
	return errors;
}

/** ポート流量・合流規則を connections から検査する (合流は converger 施設の有無で判定) */
export function checkFlowRules(result: LayoutResult): string[] {
	const errors: string[] = [];
	for (const c of result.connections) {
		if (c.flow > BELT_RATE + 1e-9) {
			errors.push(`流量上限違反: ${c.item} ${c.flow}/s (${c.kind})`);
		}
	}
	return errors;
}

/**
 * 報告される外接矩形が全施設の実座標と一致するかを検査する
 * (矩形外への配置や負座標が面積に数えられない「サイズ偽装」の回帰チェック)。
 */
export function checkBounds(result: LayoutResult): string[] {
	const errors: string[] = [];
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	const pat = hubPattern(result.hubPattern);
	const fixed = pat.placement === "fixed-perimeter";
	const out = 4 - pat.insideDepth; // 固定部品が範囲外へ出る半分 (2マス)
	for (const pf of result.facilities) {
		const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
		// 四号谷地の固定部品だけは境界を跨ぎ、半分 (2マス) が設置範囲の
		// 外に出るのが実機の形。それ以外の施設の負座標・はみ出しは不可。
		const isFixedSection = fixed && pf.facility.id === "Depot Bus Section";
		// 角の部品は上辺と左辺の両境界を跨ぐため x=-6 まで許す
		const allowedNegX = isFixedSection && pf.rotation === 90 ? -out : isFixedSection && pf.y === -out ? -6 : 0;
		const allowedNegY = isFixedSection && pf.rotation === 0 ? -out : 0;
		if (pf.x < allowedNegX || pf.y < allowedNegY) {
			errors.push(`負座標の施設: ${pf.facility.name} (${pf.x},${pf.y})`);
		}
		if (!isFixedSection && (pf.x + w > result.width || pf.y + h > result.height)) {
			errors.push(`外接矩形からはみ出す施設: ${pf.facility.name} (${pf.x},${pf.y}) ${w}x${h} (申告 ${result.width}x${result.height})`);
		}
		// 外接は設置範囲内の部分だけで測る (範囲外の半分は数えない)
		minX = Math.min(minX, Math.max(pf.x, 0));
		minY = Math.min(minY, Math.max(pf.y, 0));
		maxX = Math.max(maxX, isFixedSection ? Math.min(pf.x + w - 1, result.width - 1) : pf.x + w - 1);
		maxY = Math.max(maxY, isFixedSection ? Math.min(pf.y + h - 1, result.height - 1) : pf.y + h - 1);
	}
	// マップは固定サイズ。可変サイズで膨らませず、範囲内に収めるのが前提。
	if (pat.areaSide !== null && (result.width > pat.areaSide || result.height > pat.areaSide)) {
		errors.push(`マップ固定サイズ超過: ${result.width}x${result.height} > ${pat.areaSide}x${pat.areaSide} (${pat.name}${pat.areaSideConfirmed ? "" : "、サイズは参考値"})`);
	}
	if (result.facilities.length > 0) {
		if (minX !== 0 || minY !== 0) {
			errors.push(`最小座標が原点に揃っていない: (${minX},${minY})`);
		}
		if (maxX - minX + 1 !== result.width || maxY - minY + 1 !== result.height) {
			errors.push(`外接矩形の申告と実座標が不一致: 申告 ${result.width}x${result.height} / 実測 ${maxX - minX + 1}x${maxY - minY + 1}`);
		}
	}
	return errors;
}

/**
 * 厳密な接続モデルで物理的な到達可能性を検査する。
 * ポートはパターンからそのまま引き (ブリッジは回転で決まる2軸だけを運ぶ)、
 * コンベア内部は conn (from -> to) 単位で辿る。ソルバーの接続記録 (connections) は
 * 見ず、最終配置だけから判定するため、記録上は接続されていても物理的に
 * 流れが届かない機械や、入口のないブリッジ軸を検出できる。
 */
export function checkPhysicalConnectivity(result: LayoutResult): string[] {
	const errors: string[] = [];
	const placements = result.facilities;
	const DELTA: Record<Direction, { dx: number; dy: number }> = {
		top: { dx: 0, dy: -1 },
		bottom: { dx: 0, dy: 1 },
		left: { dx: -1, dy: 0 },
		right: { dx: 1, dy: 0 },
	};
	const OPP: Record<Direction, Direction> = { top: "bottom", bottom: "top", left: "right", right: "left" };
	const map = new FactoryMap();
	for (const pf of placements) map.addFacility(pf);
	const cellIdx = new Map<string, number>();
	placements.forEach((pf, i) => {
		const { w, h } = getRotatedDimensions(pf.facility.w, pf.facility.h, pf.rotation);
		for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) cellIdx.set(`${pf.x + dx},${pf.y + dy}`, i);
	});
	type PortRef = { f: number; kind: "in" | "out"; x: number; y: number; dir: Direction };
	const pkey = (p: PortRef): string => `${p.f}:${p.kind}:${p.x},${p.y},${p.dir}`;
	const internal = new Map<string, string[]>();
	const addInt = (a: PortRef, b: PortRef) => {
		const k = pkey(a);
		if (!internal.has(k)) internal.set(k, []);
		internal.get(k)!.push(pkey(b));
	};
	placements.forEach((pf, i) => {
		const ins = map.getInputs(pf).map((p) => ({ f: i, kind: "in" as const, x: p.x, y: p.y, dir: p.dir }));
		const outs = map.getOutputs(pf).map((p) => ({ f: i, kind: "out" as const, x: p.x, y: p.y, dir: p.dir }));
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
	const ext = new Map<string, string>();
	const extIn = new Set<string>();
	placements.forEach((pf, i) => {
		for (const p of map.getOutputs(pf)) {
			const nx = p.x + DELTA[p.dir].dx;
			const ny = p.y + DELTA[p.dir].dy;
			const j = cellIdx.get(`${nx},${ny}`);
			if (j === undefined || j === i) continue;
			const inp = map.getInputs(placements[j]!).find((q) => q.x === nx && q.y === ny && q.dir === OPP[p.dir]);
			if (inp) {
				const ok = pkey({ f: i, kind: "out", x: p.x, y: p.y, dir: p.dir });
				const ik = pkey({ f: j, kind: "in", x: inp.x, y: inp.y, dir: inp.dir });
				ext.set(ok, ik);
				extIn.add(ik);
			}
		}
	});
	const liveOut = new Set<string>();
	const liveIn = new Set<string>();
	const { activeHubs } = hubNetworkState(placements, result.hubPattern);
	placements.forEach((pf, i) => {
		// 倉庫からの搬出の起点は2つある: 協約核心自身の出力ポート (核心は
		// 自身のポートで倉庫と直接搬出入する) と、稼働中の倉庫連結ハブに
		// 付着した倉庫搬出口。ハブに付着していない搬出口や、未稼働のハブに
		// 付着した搬出口は起点にならない。
		if (pf.facility.id === "Agreement Core") {
			for (const p of map.getOutputs(pf)) liveOut.add(pkey({ f: i, kind: "out", x: p.x, y: p.y, dir: p.dir }));
		}
		if (pf.facility.id === "Depot Unloader" && depotAttachState(map, placements, i, activeHubs)?.status === "attached") {
			for (const p of map.getOutputs(pf)) liveOut.add(pkey({ f: i, kind: "out", x: p.x, y: p.y, dir: p.dir }));
		}
	});
	placements.forEach((pf, i) => {
		if (pf.facility.id === "Depot Bus Section" && !activeHubs.has(i)) {
			errors.push(`倉庫連結ハブ部品が倉庫連結ハブ基礎に接続されていません: ${pf.facility.name} (${pf.x},${pf.y})`);
		}
		if (pf.facility.id === "Depot Unloader" || pf.facility.id === "Depot Loader") {
			const attach = depotAttachState(map, placements, i, activeHubs);
			if (attach?.status === "detached") {
				errors.push(`倉庫の入出設備が倉庫連結ハブに付着していません: ${pf.facility.name} (${pf.x},${pf.y})`);
			} else if (attach?.status === "inactive-hub") {
				errors.push(`倉庫の入出設備の付着先ハブが稼働していません (基礎に未接続): ${pf.facility.name} (${pf.x},${pf.y})`);
			}
		}
	});
	// 協約核心は1エリアに1つだけ存在し、移動はできるが増やせない
	{
		const cores = placements.filter((pf) => pf.facility.id === "Agreement Core").length;
		if (cores !== 1) errors.push(`協約核心は1つだけ設置されます (現在${cores}個)`);
	}
	// マップ別ハブパターンの制約 (docs/depot-bus-spec.md)
	{
		const pat = hubPattern(result.hubPattern);
		const sections = placements.filter((pf) => pf.facility.id === "Depot Bus Section");
		const bases = placements.filter((pf) => pf.facility.id === "Depot Bus Port");
		if (pat.placement === "fixed-perimeter") {
			if (bases.length > 0) errors.push(`${pat.name}では倉庫連結ハブ基礎は存在しません (固定部品が既設)`);
			// 固定ハブの辺はパターンごとに違う: 中枢は上辺+左辺のL字、
			// サブは上辺1辺のみ。部品は境界を跨いで半分が範囲外に出る。
			// ハブを使うラインでは、使わない区間も含めその辺の端から端
			// まで部品列が連続していなければならない (必要最低限だけ
			// 置く形は実機に無い)。ハブを全く使わない核心のみのラインは
			// ハブ区間を割り当てていないものとして対象外にする。
			const usesHub = sections.length > 0 || placements.some((pf) => pf.facility.id === "Depot Unloader" || pf.facility.id === "Depot Loader");
			if (usesHub) {
				const out = 4 - pat.insideDepth;
				const topCover = new Array<boolean>(result.width).fill(false);
				const leftCover = new Array<boolean>(result.height).fill(false);
				// 角 (y<深さ) は上辺部品が左辺の内側も覆う
				for (let y = 0; y < Math.min(pat.insideDepth, result.height); y++) leftCover[y] = true;
				for (const pf of sections) {
					if (pf.rotation === 0 && pf.y === -out && pat.edges.includes("top")) {
						for (let x = Math.max(pf.x, 0); x < Math.min(pf.x + 8, result.width); x++) topCover[x] = true;
					} else if (pf.rotation === 90 && pf.x === -out && pat.edges.includes("left")) {
						for (let y = Math.max(pf.y, 0); y < Math.min(pf.y + 8, result.height); y++) leftCover[y] = true;
					} else {
						errors.push(`固定ハブ部品が${pat.shape} (上辺 y=${-out}${pat.edges.includes("left") ? ` / 左辺 x=${-out}` : ""}) にありません: (${pf.x},${pf.y}) 回転${pf.rotation}`);
					}
				}
				if (pat.edges.includes("top") && topCover.some((c) => !c)) errors.push(`固定ハブの上辺に欠けがあります (常設障害物として端から端まで必要)`);
				if (pat.edges.includes("left") && leftCover.some((c) => !c)) errors.push(`固定ハブの左辺に欠けがあります (常設障害物として端から端まで必要)`);
			}
		} else {
			if (sections.length > 0 && bases.length === 0) errors.push(`${pat.name}では倉庫連結ハブ基礎が起点として必要です`);
			if (pat.sectionLimit !== null && sections.length > pat.sectionLimit)
				errors.push(`倉庫連結ハブ部品が${pat.name}の上限${pat.sectionLimit}個を超えています (${sections.length}個)`);
		}
	}
	const propagateLive = (): void => {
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

	/* ---- 自立循環ループ (植物ループ) ----
	 * 採種機 + 栽培機のような閉じた循環は、核心からの流れが届かなくても
	 * ループ内の機械同士が供給し合って自立する (起動時に植物を1つ投入すれば
	 * 回り続ける)。強連結成分について「全機械が未給電」「消費する全素材が
	 * 成分内で生産されている (素材が閉じている)」「各機械が成分内から供給を
	 * 受ける」の3条件を満たす場合のみ、その成分を給電済みとして伝播を再開する。
	 * 素材が閉じていない循環や、成分外への依存がある循環は自立とみなさず、
	 * 従来どおり未供給として検出する。 */
	{
		const recipeByPlacement = new Map<number, { producedItemId: string; ingredients: string[] }>();
		for (const m of result.machines) {
			const idx = placements.findIndex((pf) => pf.x === m.x && pf.y === m.y && pf.facility.id === m.recipe.machineId);
			if (idx >= 0) {
				recipeByPlacement.set(idx, {
					producedItemId: m.recipe.producedItemId,
					ingredients: m.recipe.ingredients.map((ing) => ing.itemId as string),
				});
			}
		}
		const machineIdx = [...recipeByPlacement.keys()];
		// 機械 -> その出力が (コンベアを辿って) 届く機械 の供給グラフ
		const feedEdges = new Map<number, Set<number>>();
		for (const i of machineIdx) {
			const fed = new Set<number>();
			for (const p of map.getOutputs(placements[i]!)) {
				const startKey = pkey({ f: i, kind: "out", x: p.x, y: p.y, dir: p.dir });
				const seen = new Set<string>();
				const stack = [startKey];
				while (stack.length > 0) {
					const ok = stack.pop()!;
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
		const isFed = (i: number): boolean =>
			map.getInputs(placements[i]!).some((p) => liveIn.has(pkey({ f: i, kind: "in", x: p.x, y: p.y, dir: p.dir })));
		// 強連結成分 (相互到達可能性で分類。機械数は最大でも数百なので単純な到達集合で足りる)
		const reach = new Map<number, Set<number>>();
		for (const i of machineIdx) {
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
		const assigned = new Set<number>();
		let seeded = true;
		while (seeded) {
			seeded = false;
			for (const i of machineIdx) {
				if (assigned.has(i)) continue;
				const scc = machineIdx.filter((j) => j === i || (reach.get(i)!.has(j) && reach.get(j)!.has(i)));
				for (const j of scc) assigned.add(j);
				const hasCycle = scc.length > 1 || (feedEdges.get(i)?.has(i) ?? false);
				if (!hasCycle) continue;
				if (scc.some((j) => isFed(j))) continue;
				const produced = new Set(scc.map((j) => recipeByPlacement.get(j)!.producedItemId));
				const closed = scc.every((j) => recipeByPlacement.get(j)!.ingredients.every((ing) => produced.has(ing)));
				if (!closed) continue;
				const fedInternally = scc.every((j) => scc.some((k) => feedEdges.get(k)?.has(j)));
				if (!fedInternally) continue;
				// 自立ループと認定: 成分内の機械の入力ポートを給電済みにして伝播を再開する
				for (const j of scc) {
					for (const p of map.getInputs(placements[j]!)) {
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
			errors.push(`物理的に未供給の機械: ${pf.facility.name} (${pf.x},${pf.y}) には倉庫からの流れが届いていません`);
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
				errors.push(`ブリッジ (${pf.x},${pf.y}) の軸 ${from}->${to}: 出口側に接続があるのに入口に実フローがありません`);
			}
			if (hasInEdge && liveIn.has(inK) && !hasOutEdge) {
				errors.push(`ブリッジ (${pf.x},${pf.y}) の軸 ${from}->${to}: 流れが届くのに出口側が未接続です`);
			}
		}
	});
	return errors;
}

/**
 * 厳密監査の全項目 (占有・流量・外接・物理接続・ソルバーの自己申告違反)。
 * test/verify.ts の report() が集計する問題と同一の集合を返す。
 */
export function auditLayout(result: LayoutResult): string[] {
	return [
		...checkOccupancy(result),
		...checkFlowRules(result),
		...checkBounds(result),
		...checkPhysicalConnectivity(result),
		...result.violations,
	];
}
