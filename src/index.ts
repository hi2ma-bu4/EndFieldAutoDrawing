/**
 * エンドフィールド ライン設計ツール (UI エントリ)。
 *
 * - 自動設計モード: 目標アイテムとレートを指定すると、流量計算 (engine) -> 配置・配線 (layout) -> 描画 (render) を実行する。
 * - 手動編集モード: グリッド上で施設を配置・移動・回転・削除でき、整合性チェック (manual) が常時かかる。
 *   配置全体は JSON で export / import できる。
 */
import {
	CONVEYORS,
	MACHINES,
	POWER_LINES,
	WAREHOUSES,
	getMachine,
	getRecipesFor,
	ITEMS,
	itemName,
	type Facility,
	type ItemId,
	type PlacedFacility,
	type Rotation,
} from "./data";
import { planProduction, type ProductionPlan } from "./engine";
import { buildLayoutOptimized, type LayoutResult } from "./layout";
import { auditLayout } from "./audit";
import {
	canPlace,
	checkIntegrity,
	exportLayout,
	facilityRect,
	importLayout,
	isConveyorFacility,
	summarizePlacements,
	type CheckIssue,
} from "./manual";
import { renderLayout, renderManual } from "./render";
import { CELL_SIZE } from "./renderer";

/** 個/s を 個/分 表記にする */
function perMin(ratePerSec: number): string {
	const v = ratePerSec * 60;
	return `${Math.round(v * 10) / 10}`;
}

/** 割合を % 表記にする */
function percent(ratio: number): string {
	return `${Math.round(ratio * 1000) / 10}%`;
}

function el<T extends HTMLElement>(id: string): T {
	return document.getElementById(id) as T;
}

/* ------------------------------------------------------------------ */
/* 自動設計モード                                                      */
/* ------------------------------------------------------------------ */

let lastPlan: ProductionPlan | null = null;
let lastLayout: LayoutResult | null = null;

function buildSummary(plan: ProductionPlan, layout: LayoutResult): string {
	const lines: string[] = [];

	// 約数ラインへのフォールバック注記 (指定レートが1区画に収まらなかった場合)
	if (layout.fallbackNote) {
		lines.push(`<p class="warn">⚠️ ${layout.fallbackNote}</p>`);
	}

	// 釣り合い判定。要求レートは最低値として扱うため、採用構成は常に
	// 釣り合い構成 (基本単位の整数倍・全機械稼働率100%) になる。出力が
	// 指定を超える場合は、その分も生産量として正当に数える (余りや
	// 失敗としては扱わない)。
	if (plan.outputRate > plan.requestedRate + 1e-9) {
		lines.push(`<p class="ok">✅ 指定レートは最低値として扱います。この構成の出力は ${perMin(plan.outputRate)}個/分（指定 ${perMin(plan.requestedRate)}個/分以上、基本単位 ×${plan.balancedScale}、全機械稼働率100%）です</p>`);
	} else {
		lines.push(`<p class="ok">✅ 釣り合い構成です（基本単位 ×${plan.balancedScale}、全機械稼働率100%）</p>`);
	}

	// 全体統計
	const pylonText = layout.pylons.length === 0 ? "なし" : layout.pylons.map((p) => p.facility.name).join("、");
	const totalFacilities = layout.facilities.length;
	const nonBeltFacilities = layout.facilities.filter((pf) => pf.facility.id !== "Belt Conveyor").length;
	lines.push(`<table class="stats">
		<tr><th>機械台数</th><td>${plan.totalMachines}台</td><th>総電力</th><td>${plan.totalPower}</td></tr>
		<tr><th>占有面積</th><td>${layout.width}×${layout.height}＝${layout.width * layout.height}マス</td><th>送電設備</th><td>${layout.pylons.length}基（${pylonText}）</td></tr>
		<tr><th>段間ベルト最長</th><td>${layout.maxBeltRun}マス</td><th>横引き例外</th><td>${layout.horizontalRunCount}件</td></tr>
		<tr><th>施設総数</th><td>${totalFacilities}件</td><th>ベルトコンベア以外の施設数</th><td>${nonBeltFacilities}件</td></tr>
	</table>`);

	// 機械構成
	lines.push(`<h2>機械構成</h2><table class="machines">`);
	for (const rp of plan.recipes) {
		const machine = getMachine(rp.recipe.machineId);
		lines.push(`<tr><td>${machine.name}（${itemName(rp.recipe.producedItemId)}）</td><td>×${rp.count}</td><td>稼働率 ${percent(rp.utilization)}</td></tr>`);
	}
	lines.push(`</table>`);

	// 鉱石供給
	if (plan.rawInputs.length > 0) {
		lines.push(`<h2>協約核心からの供給</h2><ul>`);
		for (const raw of plan.rawInputs) {
			lines.push(`<li>${itemName(raw.item)}: ${perMin(raw.rate)}個/分</li>`);
		}
		lines.push(`</ul>`);
	}

	// 問題
	if (layout.violations.length > 0) {
		lines.push(`<h2>⚠️ 問題</h2><ul class="violations">`);
		for (const v of layout.violations) {
			lines.push(`<li>${v}</li>`);
		}
		lines.push(`</ul>`);
	}

	return lines.join("\n");
}

function design(): void {
	const select = el<HTMLSelectElement>("targetItem");
	const rateInput = el<HTMLInputElement>("rateInput");
	const summary = el<HTMLDivElement>("summary");
	const item = select.value as ItemId;
	const rate = Number(rateInput.value);
	if (!item || !Number.isFinite(rate) || rate <= 0) {
		summary.innerHTML = `<p class="warn">目標アイテムと正のレート（個/分）を指定してください。</p>`;
		return;
	}
	const plan = planProduction(item, rate);
	// 多スタート探索で面積最小を競わせた最良レイアウトを使う (試行回数・時間予算に上限あり)
	const layout = buildLayoutOptimized(plan);
	lastPlan = plan;
	lastLayout = layout;
	// 完成ゲート: 厳密監査で未接続・未供給が残る配置は「結果」として
	// 提示しない。図面は描かず、未完成であることと診断だけを示す。
	const problems = auditLayout(layout);
	const incomplete = problems.some(
		(p) =>
			p.includes("物理的に未供給の機械") ||
			p.includes("配置できませんでした") ||
			p.includes("実フローがありません") ||
			p.includes("材料が不足しています"),
	);
	if (incomplete) {
		const canvas = el<HTMLCanvasElement>("mapCanvas");
		const ctx = canvas.getContext("2d");
		if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
		const shown = problems.slice(0, 20);
		summary.innerHTML =
			`<p class="warn">⛔ 未完成のため設計結果として表示できません（問題 ${problems.length}件）。</p>` +
			(layout.fallbackNote ? `<p class="warn">⚠️ ${layout.fallbackNote}</p>` : "") +
			`<h2>診断</h2><ul class="violations">${shown.map((p) => `<li>${p}</li>`).join("")}${problems.length > shown.length ? `<li>…他 ${problems.length - shown.length}件</li>` : ""}</ul>`;
		return;
	}
	renderLayout("mapCanvas", layout);
	// フォールバック時はレイアウト側のプラン (約数ライン) で集計する
	summary.innerHTML = buildSummary(layout.plan, layout);
	for (const chip of summary.querySelectorAll<HTMLButtonElement>(".rate-chip")) {
		chip.addEventListener("click", () => {
			rateInput.value = chip.dataset.rate ?? rateInput.value;
			design();
		});
	}
}

/* ------------------------------------------------------------------ */
/* 手動編集モード                                                      */
/* ------------------------------------------------------------------ */

const manual = {
	placements: [] as PlacedFacility[],
	gridW: 40,
	gridH: 40,
	target: { itemId: null, ratePerMin: null } as { itemId: string | null; ratePerMin: number | null },
	selected: -1,
	armed: null as Facility | null,
	armedRotation: 0 as Rotation,
	armedPattern: 0,
	issues: [] as CheckIssue[],
};

let mode: "auto" | "manual" = "auto";

function manualMessage(text: string): void {
	el<HTMLParagraphElement>("manualMessage").textContent = text;
}

function patternText(facility: Facility, patternIndex: number): string {
	if (!("patterns" in facility)) return "";
	return `、パターン ${patternIndex + 1}/${facility.patterns.length}`;
}

function updateArmedInfo(): void {
	const info = el<HTMLParagraphElement>("armedInfo");
	if (manual.armed) {
		info.textContent = `配置予定: ${manual.armed.name}（回転 ${manual.armedRotation}°${patternText(manual.armed, manual.armedPattern)}）— グリッドをタップして配置します。`;
	} else {
		info.textContent = "パレットから施設を選ぶと、グリッドをタップして配置できます。";
	}
	for (const btn of document.querySelectorAll<HTMLButtonElement>(".palette-buttons button")) {
		btn.classList.toggle("armed", btn.dataset.facilityId === manual.armed?.id);
	}
}

function updateSelectedInfo(): void {
	const info = el<HTMLParagraphElement>("selectedInfo");
	const pf = manual.placements[manual.selected];
	if (pf) {
		info.textContent = `選択中: ${pf.facility.name}（${pf.x},${pf.y}、回転 ${pf.rotation}°${isConveyorFacility(pf.facility) ? patternText(pf.facility, pf.conveyorPatternIndex ?? 0) : ""}）— 空きマスをタップすると移動します。`;
	} else {
		info.textContent = "施設をタップすると選択できます。選択中に空きマスをタップすると移動します。";
	}
}

function updateCheckPanel(): void {
	const summary = el<HTMLParagraphElement>("checkSummary");
	const list = el<HTMLUListElement>("issueList");
	list.innerHTML = "";
	if (manual.issues.length === 0) {
		summary.innerHTML = `<span class="ok">整合性チェック: 問題なし</span>`;
		return;
	}
	const errors = manual.issues.filter((i) => i.severity === "error").length;
	const warnings = manual.issues.length - errors;
	summary.textContent = `整合性チェック: 問題 ${manual.issues.length}件（エラー ${errors}件・警告 ${warnings}件）— 図面では赤枠で表示しています。`;
	for (const issue of manual.issues) {
		const li = document.createElement("li");
		li.className = issue.severity;
		li.textContent = `${issue.severity === "error" ? "⛔" : "⚠️"} ${issue.message}`;
		if (issue.facilities.length > 0) {
			li.style.cursor = "pointer";
			li.addEventListener("click", () => {
				manual.selected = issue.facilities[0];
				refreshManual();
			});
		}
		list.appendChild(li);
	}
}

function updateLayoutSummary(): void {
	const s = summarizePlacements(manual.placements);
	const counts = Object.entries(s.counts)
		.map(([id, n]) => {
			const f = [...MACHINES, ...CONVEYORS, ...POWER_LINES, ...WAREHOUSES].find((x) => x.id === id);
			return `${f?.name ?? id}×${n}`;
		})
		.join("、");
	el<HTMLParagraphElement>("layoutSummary").textContent =
		s.totalFacilities === 0
			? "配置は空です。"
			: `占有面積: ${s.width}×${s.height}＝${s.area}マス / 施設 ${s.totalFacilities}件（うちベルトコンベア以外 ${s.nonBeltFacilities}件）（${counts}）`;
}

/** 手動編集画面を再描画し、整合性チェックを再実行する */
function refreshManual(): void {
	manual.issues = checkIntegrity(manual.placements, manual.target.itemId);
	const issueFacilities = new Set<number>();
	for (const issue of manual.issues) {
		for (const idx of issue.facilities) issueFacilities.add(idx);
	}
	renderManual("mapCanvas", manual.placements, manual.gridW, manual.gridH, issueFacilities, manual.selected);
	updateArmedInfo();
	updateSelectedInfo();
	updateCheckPanel();
	updateLayoutSummary();
}

function buildPalette(): void {
	const palette = el<HTMLDivElement>("palette");
	const groups: { name: string; facilities: readonly Facility[] }[] = [
		{ name: "機械", facilities: MACHINES },
		{ name: "コンベア", facilities: CONVEYORS },
		{ name: "倉庫系", facilities: WAREHOUSES },
		{ name: "送電", facilities: POWER_LINES },
	];
	for (const group of groups) {
		const wrap = document.createElement("div");
		wrap.className = "palette-group";
		const name = document.createElement("p");
		name.className = "group-name";
		name.textContent = group.name;
		wrap.appendChild(name);
		const buttons = document.createElement("div");
		buttons.className = "palette-buttons";
		for (const facility of group.facilities) {
			const btn = document.createElement("button");
			btn.type = "button";
			btn.textContent = facility.name;
			btn.dataset.facilityId = facility.id;
			btn.addEventListener("click", () => {
				manual.armed = facility;
				manual.armedRotation = 0;
				manual.armedPattern = 0;
				manual.selected = -1;
				manualMessage("");
				refreshManual();
			});
			buttons.appendChild(btn);
		}
		wrap.appendChild(buttons);
		palette.appendChild(wrap);
	}
}

/** キャンバスタップ時の処理 (手動編集モードのみ) */
function onCanvasTap(cellX: number, cellY: number): void {
	if (mode !== "manual") return;
	manualMessage("");
	// タップしたマスを含む施設 (後から置いたものを優先)
	let hit = -1;
	for (let i = manual.placements.length - 1; i >= 0; i--) {
		const r = facilityRect(manual.placements[i]);
		if (cellX >= r.x && cellX < r.x + r.w && cellY >= r.y && cellY < r.y + r.h) {
			hit = i;
			break;
		}
	}

	if (manual.armed) {
		const f = manual.armed;
		if (!canPlace(manual.placements, f, cellX, cellY, manual.armedRotation)) {
			manualMessage("そこには置けません（他の施設と重なる、または協約核心が既にあります）。");
			return;
		}
		const pf: PlacedFacility = { facility: f, x: cellX, y: cellY, rotation: manual.armedRotation };
		if (isConveyorFacility(f)) pf.conveyorPatternIndex = manual.armedPattern;
		manual.placements.push(pf);
		manual.selected = manual.placements.length - 1;
		refreshManual();
		return;
	}

	if (hit >= 0) {
		manual.selected = hit;
		refreshManual();
		return;
	}

	if (manual.selected >= 0) {
		const pf = manual.placements[manual.selected];
		if (canPlace(manual.placements, pf.facility, cellX, cellY, pf.rotation, manual.selected)) {
			pf.x = cellX;
			pf.y = cellY;
			refreshManual();
		} else {
			manualMessage("そこへは移動できません（他の施設と重なります）。");
		}
		return;
	}
	manual.selected = -1;
	refreshManual();
}

function rotateSelected(): void {
	const pf = manual.placements[manual.selected];
	if (!pf) {
		manualMessage("まず施設を選択してください。");
		return;
	}
	const rotations: Rotation[] = [0, 90, 180, 270];
	const start = rotations.indexOf(pf.rotation);
	for (let step = 1; step <= 3; step++) {
		const next = rotations[(start + step) % 4];
		if (canPlace(manual.placements, pf.facility, pf.x, pf.y, next, manual.selected)) {
			pf.rotation = next;
			manualMessage("");
			refreshManual();
			return;
		}
	}
	manualMessage("回転できません（どの向きでも他の施設と重なります）。");
}

function cyclePatternSelected(): void {
	const pf = manual.placements[manual.selected];
	if (!pf) {
		manualMessage("まず施設を選択してください。");
		return;
	}
	if (!("patterns" in pf.facility)) {
		manualMessage("選択中の施設にはパターンがありません。");
		return;
	}
	pf.conveyorPatternIndex = ((pf.conveyorPatternIndex ?? 0) + 1) % pf.facility.patterns.length;
	manualMessage("");
	refreshManual();
}

/* ------------------------------------------------------------------ */
/* モード切替                                                          */
/* ------------------------------------------------------------------ */

function setMode(next: "auto" | "manual"): void {
	mode = next;
	el<HTMLButtonElement>("tabAuto").classList.toggle("active", next === "auto");
	el<HTMLButtonElement>("tabManual").classList.toggle("active", next === "manual");
	el<HTMLDivElement>("autoPanel").hidden = next !== "auto";
	el<HTMLDivElement>("manualPanel").hidden = next !== "manual";
	if (next === "auto") {
		if (lastLayout) renderLayout("mapCanvas", lastLayout);
	} else {
		refreshManual();
	}
}

/** 自動設計の結果を手動編集の初期配置として引き継ぐ */
function handoverToManual(): void {
	if (!lastLayout) design();
	if (!lastLayout) return;
	manual.placements = lastLayout.facilities.map((pf) => ({ ...pf }));
	manual.gridW = Math.max(10, lastLayout.width);
	manual.gridH = Math.max(10, lastLayout.height);
	el<HTMLInputElement>("gridWInput").value = String(manual.gridW);
	el<HTMLInputElement>("gridHInput").value = String(manual.gridH);
	const select = el<HTMLSelectElement>("targetItem");
	const rateInput = el<HTMLInputElement>("rateInput");
	manual.target = { itemId: select.value || null, ratePerMin: Number(rateInput.value) || null };
	manual.selected = -1;
	manual.armed = null;
	manualMessage("");
	setMode("manual");
}

/* ------------------------------------------------------------------ */
/* Export / Import                                                     */
/* ------------------------------------------------------------------ */

function doExport(): void {
	const data = exportLayout(manual.placements, manual.target, manual.issues.length);
	el<HTMLTextAreaElement>("ioText").value = JSON.stringify(data, null, 2);
	manualMessage("");
	updateLayoutSummary();
}

async function doCopy(): Promise<void> {
	const text = el<HTMLTextAreaElement>("ioText");
	if (!text.value) doExport();
	text.select();
	try {
		await navigator.clipboard.writeText(text.value);
		manualMessage("コピーしました。");
	} catch {
		document.execCommand("copy");
		manualMessage("コピーしました。");
	}
}

function doDownload(): void {
	const text = el<HTMLTextAreaElement>("ioText");
	if (!text.value) doExport();
	const blob = new Blob([text.value], { type: "application/json" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = "endfield-layout.json";
	a.click();
	URL.revokeObjectURL(url);
}

function doImport(): void {
	const text = el<HTMLTextAreaElement>("ioText").value;
	if (!text.trim()) {
		manualMessage("ImportするJSONを貼り付けてください。");
		return;
	}
	let parsed: unknown;
	try {
		parsed = JSON.parse(text);
	} catch {
		manualMessage("JSONとして読み取れませんでした。");
		return;
	}
	try {
		const { placements, target } = importLayout(parsed);
		manual.placements = placements;
		manual.target = target;
		const s = summarizePlacements(placements);
		manual.gridW = Math.min(200, Math.max(10, s.width));
		manual.gridH = Math.min(200, Math.max(10, s.height));
		el<HTMLInputElement>("gridWInput").value = String(manual.gridW);
		el<HTMLInputElement>("gridHInput").value = String(manual.gridH);
		manual.selected = -1;
		manual.armed = null;
		refreshManual();
		manualMessage(`Importしました（施設 ${placements.length}件）。`);
	} catch (e) {
		manualMessage(e instanceof Error ? e.message : String(e));
	}
}

/* ------------------------------------------------------------------ */
/* 初期化                                                              */
/* ------------------------------------------------------------------ */

window.onload = () => {
	const select = el<HTMLSelectElement>("targetItem");
	for (const item of ITEMS) {
		if (getRecipesFor(item.id).length === 0) continue;
		const option = document.createElement("option");
		option.value = item.id;
		option.textContent = item.name;
		select.appendChild(option);
	}
	select.value = "SC Valley Battery";
	el<HTMLButtonElement>("designButton").addEventListener("click", design);
	el<HTMLButtonElement>("toManualButton").addEventListener("click", handoverToManual);
	el<HTMLButtonElement>("tabAuto").addEventListener("click", () => setMode("auto"));
	el<HTMLButtonElement>("tabManual").addEventListener("click", () => setMode("manual"));

	buildPalette();
	el<HTMLButtonElement>("rotateArmedButton").addEventListener("click", () => {
		if (!manual.armed) {
			manualMessage("まずパレットから施設を選んでください。");
			return;
		}
		manual.armedRotation = ((manual.armedRotation + 90) % 360) as Rotation;
		refreshManual();
	});
	el<HTMLButtonElement>("patternArmedButton").addEventListener("click", () => {
		if (!manual.armed) {
			manualMessage("まずパレットから施設を選んでください。");
			return;
		}
		if (!("patterns" in manual.armed)) {
			manualMessage("選択中の施設にはパターンがありません。");
			return;
		}
		manual.armedPattern = (manual.armedPattern + 1) % manual.armed.patterns.length;
		refreshManual();
	});
	el<HTMLButtonElement>("disarmButton").addEventListener("click", () => {
		manual.armed = null;
		refreshManual();
	});
	el<HTMLButtonElement>("rotateSelectedButton").addEventListener("click", rotateSelected);
	el<HTMLButtonElement>("patternSelectedButton").addEventListener("click", cyclePatternSelected);
	el<HTMLButtonElement>("deleteSelectedButton").addEventListener("click", () => {
		if (manual.selected < 0) {
			manualMessage("まず施設を選択してください。");
			return;
		}
		manual.placements.splice(manual.selected, 1);
		manual.selected = -1;
		manualMessage("");
		refreshManual();
	});
	el<HTMLButtonElement>("deselectButton").addEventListener("click", () => {
		manual.selected = -1;
		refreshManual();
	});
	el<HTMLButtonElement>("gridApplyButton").addEventListener("click", () => {
		const w = Number(el<HTMLInputElement>("gridWInput").value);
		const h = Number(el<HTMLInputElement>("gridHInput").value);
		const s = summarizePlacements(manual.placements);
		manual.gridW = Math.min(200, Math.max(1, Number.isFinite(w) ? w : manual.gridW, s.width));
		manual.gridH = Math.min(200, Math.max(1, Number.isFinite(h) ? h : manual.gridH, s.height));
		el<HTMLInputElement>("gridWInput").value = String(manual.gridW);
		el<HTMLInputElement>("gridHInput").value = String(manual.gridH);
		refreshManual();
	});
	el<HTMLButtonElement>("clearAllButton").addEventListener("click", () => {
		manual.placements = [];
		manual.selected = -1;
		manual.armed = null;
		manualMessage("");
		refreshManual();
	});
	el<HTMLButtonElement>("exportButton").addEventListener("click", doExport);
	el<HTMLButtonElement>("copyButton").addEventListener("click", () => void doCopy());
	el<HTMLButtonElement>("downloadButton").addEventListener("click", doDownload);
	el<HTMLButtonElement>("importButton").addEventListener("click", doImport);
	el<HTMLParagraphElement>("manualMessage").style.whiteSpace = "pre-line";

	const canvas = el<HTMLCanvasElement>("mapCanvas");
	canvas.addEventListener("click", (e) => {
		const rect = canvas.getBoundingClientRect();
		const cellX = Math.floor((e.clientX - rect.left) / CELL_SIZE);
		const cellY = Math.floor((e.clientY - rect.top) / CELL_SIZE);
		onCanvasTap(cellX, cellY);
	});

	design();
};
