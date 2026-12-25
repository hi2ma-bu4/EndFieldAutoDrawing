/**
 * 倉庫連結ハブのマップ別パターン。
 *
 * 調査結果 (docs/depot-bus-spec.md):
 * - 四号谷地: ハブ部品は移動できず集成エリアの外周に固定。設置するか
 *   しないかは選べず常設であり、配置計算では障害物として扱う。
 *   部品 (8x4) は設置範囲の境界を跨ぎ、半分が範囲外に出る。範囲内を
 *   占有するのは内側の半分 (深さ2マス) だけである。
 * - 四号谷地・中枢: ハブは隣り合う二辺に沿ったL字型で大きい
 *   (note 2件で確認)。
 * - 四号谷地・その他 (サブ協約核心): 面積が狭く、ハブは1辺のみに
 *   配置される (GameWith サブ協約核心)。中枢の2辺 (L字) とは別
 *   ルールで、本ツールではその1辺を上辺として扱う。
 * - 武陵: 基礎を起点に部品をエリア内へ自由配置できる。部品の設置上限は
 *   マップごとに異なり、武陵城25個・景玉谷12個・首礎12個 (最大拡張時)。
 *
 * エリア最大拡張時の一辺 (areaSide) の出典と確度 (2026-12-23調査、
 * 詳細は docs/depot-bus-spec.md):
 * - 武陵城80・景玉谷50・首礎50: 確定。Wikiの拡張表 (景玉谷・首礎は
 *   30→40→50) と、武陵城は藍図作者の明記+複数図面の外接が一致。
 * - 四号谷地サブ40: 源石研究パーク・エネルギー高地はWiki拡張表で確定。
 *   谷地通路 (仮設居住地) は寸法の明記出典が無く未確定だが、同じ
 *   サブ協約核心として40を設計目標に使う。
 * - 四号谷地・中枢70: 参考値 (有力だが確定ではない)。中国語記事の
 *   「地図の有効範囲70x70」と最終図面2件の外接70x70が傍証だが、
 *   公式・Wikiの寸法表は無く、80説の反証もある。ユーザーの方針
 *   「固定サイズで収める」に従い70を設計目標とし、監査文面にも
 *   参考値であることを明示する。確定情報が出たらここを直す。
 * - 基礎4x4・部品8x4・搬出口/搬入口3x1、いずれも消費電力0。
 *
 * 占有幅は場所で異なる: 固定ハブでは辺ごとに占有する長さ (エリアの
 * 一辺) が違い、範囲内へ入る深さは半分の2マス。自由配置では部品
 * 全体 (深さ4マス) が範囲内を占有する。
 */

import { BELT, DEPOT_BUS_SECTION } from "./data";
import type { Direction, PlacedFacility, Rotation } from "./facilities_data";
import { getRotatedDimensions, rotateDirection } from "./utils";

export type HubPatternId =
	| "valley-core-fixed"
	| "valley-sub-fixed"
	| "wuling-city-free"
	| "wuling-jingyu-free"
	| "wuling-shouso-free";

/** 固定ハブが沿う辺。L字は隣り合う二辺 (上辺+左辺) */
export type HubEdge = "top" | "left";

export interface HubPattern {
	id: HubPatternId;
	name: string;
	/** fixed-perimeter: 外周固定で移動不可・常設 / free: エリア内自由配置 */
	placement: "fixed-perimeter" | "free";
	shape: string;
	/** 自由配置では基礎が起点として必須。固定では基礎は存在しない */
	baseRequired: boolean;
	/** 部品の設置上限。nullは拡張段階依存で上限を固定値として扱わない */
	sectionLimit: number | null;
	/** 固定ハブが沿う辺 (自由配置では空) */
	edges: readonly HubEdge[];
	/**
	 * 固定部品が設置範囲内を占有する深さ (マス)。部品の厚み4マスの
	 * 半分が範囲外に出るため2。自由配置では全体が範囲内なので4。
	 */
	insideDepth: number;
	/** 常設で撤去できず、障害物として配置計算に入れるか */
	permanentObstacle: boolean;
	/**
	 * エリア最大拡張時の一辺 (マス)。固定サイズで、この範囲内に
	 * 収めるのが設計前提。出典と確度は冒頭コメント参照 (中枢70は
	 * 参考値、他は確定または一部未確定)。
	 */
	areaSide: number | null;
	/** areaSideが複数出典で確定しているか。falseは参考値 (設計目標) */
	areaSideConfirmed: boolean;
}

export const HUB_PATTERNS: readonly HubPattern[] = [
	{ id: "valley-core-fixed", name: "四号谷地・中枢エリア（外周固定・L字型・半分は範囲外）", placement: "fixed-perimeter", shape: "L字型（上辺+左辺）", baseRequired: false, sectionLimit: null, edges: ["top", "left"], insideDepth: 2, permanentObstacle: true, areaSide: 70, areaSideConfirmed: false },
	{ id: "valley-sub-fixed", name: "四号谷地・その他エリア（外周固定・一辺のみ・半分は範囲外）", placement: "fixed-perimeter", shape: "一辺のみ（上辺）", baseRequired: false, sectionLimit: null, edges: ["top"], insideDepth: 2, permanentObstacle: true, areaSide: 40, areaSideConfirmed: false },
	{ id: "wuling-city-free", name: "武陵城（自由配置・部品上限25）", placement: "free", shape: "自由", baseRequired: true, sectionLimit: 25, edges: [], insideDepth: 4, permanentObstacle: false, areaSide: 80, areaSideConfirmed: true },
	{ id: "wuling-jingyu-free", name: "武陵・景玉谷（自由配置・部品上限12）", placement: "free", shape: "自由", baseRequired: true, sectionLimit: 12, edges: [], insideDepth: 4, permanentObstacle: false, areaSide: 50, areaSideConfirmed: true },
	{ id: "wuling-shouso-free", name: "武陵・首礎（自由配置・部品上限12）", placement: "free", shape: "自由", baseRequired: true, sectionLimit: 12, edges: [], insideDepth: 4, permanentObstacle: false, areaSide: 50, areaSideConfirmed: true },
] as const;

export function hubPattern(id: HubPatternId | undefined): HubPattern {
	return HUB_PATTERNS.find((p) => p.id === id) ?? HUB_PATTERNS[2]!;
}

/**
 * 固定ハブを、ライン外接の端から端まで補完する。
 *
 * 固定ハブは「使う区間だけ置く設備」ではない。中枢は上辺+左辺の
 * L字、サブは上辺1辺だけが、常設の障害物として端から端まで既に
 * 設置されている。汎用ビルダーが供給に使った分だけ部品を残す形
 * (基礎+部品を範囲内に置き、未使用末端を除去する) はこの意味と
 * 違うため、ここで実機の形へ直す:
 * - 基礎は存在しないので除去する
 * - 部品は境界を跨ぎ半分が範囲外 (上辺 y=-2 / 左辺 x=-2) で、
 *   パターンの辺いっぱいに欠けなく並ぶ
 * - 搬出口/搬入口は範囲内側の面 (上辺の下・左辺の右) へ移し、
 *   元のベルト始点までの2マスを直進ベルトで繋ぐ
 *
 * ハブを全く使わないライン (核心ポートだけで供給する小規模ライン)
 * は、ハブ区間を割り当てていないものとしてそのまま返す。搬出入口の
 * 位置が既知の形 (上辺 y=4 / 左辺 x=4、または補完済みの y=2 / x=2)
 * でない場合や、補完した部品が既存施設と重なる場合は null を返し、
 * 呼び出し側が未完成として扱う (黙って最低限のまま出さない)。
 */
export function completeFixedHub(
	facilities: readonly PlacedFacility[],
	width: number,
	height: number,
	patternId: HubPatternId | undefined,
): { facilities: PlacedFacility[]; width: number; height: number } | null {
	const pat = hubPattern(patternId);
	if (pat.placement !== "fixed-perimeter") return { facilities: [...facilities], width, height };
	const hubIds = new Set(["Depot Bus Port", "Depot Bus Section", "Depot Unloader", "Depot Loader"]);
	if (!facilities.some((pf) => hubIds.has(pf.facility.id))) {
		return { facilities: [...facilities], width, height };
	}
	const depth = pat.insideDepth;
	const out = DEPOT_BUS_SECTION.h - depth;
	const belt = (x: number, y: number, from: Direction, to: Direction): PlacedFacility => {
		for (const rotation of [0, 90, 180, 270] as Rotation[]) {
			const idx = BELT.patterns.findIndex(
				(pattern) => pattern.length === 1 && rotateDirection(pattern[0]!.from, rotation) === from && rotateDirection(pattern[0]!.to, rotation) === to,
			);
			if (idx >= 0) return { facility: BELT, x, y, rotation, conveyorPatternIndex: idx };
		}
		return { facility: BELT, x, y, rotation: 0, conveyorPatternIndex: 0 };
	};
	const kept: PlacedFacility[] = [];
	const bridges: PlacedFacility[] = [];
	for (const pf of facilities) {
		if (pf.facility.id === "Depot Bus Port" || pf.facility.id === "Depot Bus Section") continue;
		if (pf.facility.id === "Depot Unloader" || pf.facility.id === "Depot Loader") {
			const isLoader = pf.facility.id === "Depot Loader";
			if (pf.rotation === 0 && (pf.y === 4 || pf.y === depth)) {
				if (!pat.edges.includes("top")) return null;
				if (pf.y === 4) {
					// 元のポートは (x+1,4)。搬出は下向き、搬入は下から上向き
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
	// 端から端まで: 部品長8で辺を覆い切るまで並べる。最後の部品が
	// マップ一辺を越えてはみ出す分は範囲外であり、外接には数えない
	// (内容自体が一辺を超える場合はその分だけ外接に残る)。
	const sections: PlacedFacility[] = [];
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
	const occupied = new Set<string>();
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
