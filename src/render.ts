/**
 * レイアウト結果の描画モジュール。
 * 既存の FactoryMap / MapRenderer に施設群を渡して描画する。
 */
import type { PlacedFacility } from "./facilities_data";
import { FactoryMap } from "./factory";
import type { LayoutResult } from "./layout";
import { facilityRect } from "./manual";
import { CELL_SIZE, MapRenderer } from "./renderer";

/** レイアウト結果を canvas に描画する */
export function renderLayout(canvasId: string, layout: LayoutResult): void {
	const map = new FactoryMap();
	for (const pf of layout.facilities) {
		map.addFacility(pf);
	}
	const renderer = new MapRenderer(canvasId, layout.width, layout.height);
	renderer.drawMap(map);
}

/** ハイライト矩形 (グリッド座標) */
export interface HighlightRect {
	x: number;
	y: number;
	w: number;
	h: number;
	color: string;
}

/**
 * 手動編集用: 配置リストをそのまま描画し、問題のある施設と選択中の施設を枠で囲む。
 * issueFacilities は placements へのインデックス集合。
 */
export function renderManual(
	canvasId: string,
	placements: readonly PlacedFacility[],
	gridW: number,
	gridH: number,
	issueFacilities: ReadonlySet<number>,
	selectedIndex: number,
): void {
	const map = new FactoryMap();
	for (const pf of placements) {
		map.addFacility(pf);
	}
	const renderer = new MapRenderer(canvasId, gridW, gridH);
	renderer.drawMap(map);

	const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	const strokeRect = (r: { x: number; y: number; w: number; h: number }, color: string, width: number) => {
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
