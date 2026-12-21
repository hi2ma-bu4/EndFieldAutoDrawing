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
import { buildLayoutOptimizedSteps, type LayoutResult } from "./layout";
import { addSuspended, type DesignProgress, type ProgressSteps } from "./progress";
import { auditLayout } from "./audit";
import { HUB_PATTERNS, hubPattern, type HubPatternId } from "./hub";
import {
	BeltStroke,
	canPlace,
	checkIntegrity,
	exportLayout,
	facilityRect,
	importLayout,
	isConveyorFacility,
	recipeKeyOf,
	summarizePlacements,
	traceItemRoutes,
	type ItemRoute,
	type ItemRouteAnalysis,
	type CheckIssue,
} from "./manual";
import { renderLayout, renderManual } from "./render";
import { getRotatedDimensions, rotateDirection } from "./utils";
import type { Direction } from "./facilities_data";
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
/** 自動設計側の情報チップ表示 (手動側と同じ位置・形式で出す) */
let autoInfoLine = "";
/** 現在表示中の盤面サイズ (自動=レイアウト、手動=グリッド)。ズーム計算に使う */
let viewBoardW = 15;
let viewBoardH = 23;

function buildSummary(plan: ProductionPlan, layout: LayoutResult): string {
	const lines: string[] = [];

	// 約数ラインへのフォールバック注記 (指定レートが1区画に収まらなかった場合)
	if (layout.fallbackNote) {
		lines.push(`<p class="warn">⚠️ ${layout.fallbackNote}</p>`);
	}
	if (layout.hubPattern) {
		lines.push(`<p>倉庫連結ハブ: ${hubPattern(layout.hubPattern).name}</p>`);
	}

	// 釣り合い判定。要求レートは最低値として扱うため、採用構成は常に
	// 釣り合い構成 (基本単位の整数倍・全機械稼働率100%) になる。出力が
	// 指定を超える場合は、その分も生産量として正当に数える (余りや
	// 失敗としては扱わない)。
	if (!plan.balanced) {
		lines.push(`<p class="ok">✅ 指定レートちょうどの構成です（台数切り上げ・一部機械は稼働率100%未満）</p>`);
	} else if (plan.outputRate > plan.requestedRate + 1e-9) {
		lines.push(`<p class="ok">✅ 指定レートは最低値として扱います。この構成の出力は ${perMin(plan.outputRate)}個/分（指定 ${perMin(plan.requestedRate)}個/分以上、基本単位 ×${plan.balancedScale}、全機械稼働率100%）です</p>`);
	} else {
		lines.push(`<p class="ok">✅ 釣り合い構成です（基本単位 ×${plan.balancedScale}、全機械稼働率100%）</p>`);
	}

	// 全体統計
	const pylonText = layout.pylons.length === 0 ? "なし" : layout.pylons.map((p) => p.facility.name).join("、");
	const totalFacilities = layout.facilities.length;
	const nonBeltFacilities = layout.facilities.filter((pf) => pf.facility.id !== "Belt Conveyor").length;
	const areaSummary = summarizePlacements(layout.facilities);
	lines.push(`<table class="stats">
		<tr><th>機械台数</th><td>${plan.totalMachines}台</td><th>総電力</th><td>${plan.totalPower}</td></tr>
		<tr><th>外接面積</th><td>${layout.width}×${layout.height}＝${layout.width * layout.height}マス</td><th>送電設備</th><td>${layout.pylons.length}基（${pylonText}）</td></tr>
		<tr><th>外周内面積</th><td>${areaSummary.hullArea}マス（うち空き${areaSummary.emptyInHull}マス）</td><th></th><td></td></tr>
		<tr><th>段間ベルト最長</th><td>${layout.maxBeltRun}マス</td><th>横引き例外</th><td>${layout.horizontalRunCount}件</td></tr>
		<tr><th>施設総数</th><td>${totalFacilities}件</td><th>ベルトコンベア以外の施設数</th><td>${nonBeltFacilities}件</td></tr>
	</table>`);

	// 機械構成
	lines.push(`<h2>機械構成</h2><table class="machines">`);
	for (const rp of plan.recipes) {
		const machine = getMachine(rp.recipe.machineId);
		lines.push(`<tr><td>${machine.name}（<button type="button" class="item-chip" data-item="${rp.recipe.producedItemId}">${itemName(rp.recipe.producedItemId)}</button>）</td><td>×${rp.count}</td><td>稼働率 ${percent(rp.utilization)}</td></tr>`);
	}
	lines.push(`</table>`);

	// 鉱石供給
	if (plan.rawInputs.length > 0) {
		lines.push(`<h2>協約核心からの供給</h2><ul>`);
		for (const raw of plan.rawInputs) {
			lines.push(`<li><button type="button" class="item-chip" data-item="${raw.item}">${itemName(raw.item)}</button>: ${perMin(raw.rate)}個/分</li>`);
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

/*
 * 設計計算は分割実行する。計算本体 (buildLayoutOptimizedSteps) は区切り
 * ごとに進捗を yield するジェネレータであり、ここでは約12msのスライス
 * ごとにイベントループへ譲ってプログレスバーを描き直す。計算の順序と
 * 結果は同期実行と同一。計算中に再度「設計する」が押された場合は新しい
 * 計算を優先し、古い計算は次のスライス境界で打ち切る (designSeq)。
 */
let designSeq = 0;
let designPromise: Promise<void> | null = null;
let progressStartedAt = 0;
let shownFraction = 0;

/** 進捗バーを更新する。割合は全体を通して単調に進め、決して戻さない */
function showProgress(p: DesignProgress): void {
	const box = el<HTMLDivElement>("designProgress");
	const label = el<HTMLDivElement>("designProgressLabel");
	const fill = el<HTMLDivElement>("designProgressFill");
	box.hidden = false;
	let percentText = "";
	if (p.fraction !== undefined) {
		shownFraction = Math.max(shownFraction, Math.min(0.99, p.fraction));
		fill.classList.remove("indeterminate");
		fill.style.width = `${shownFraction * 100}%`;
		box.setAttribute("aria-valuenow", String(Math.floor(shownFraction * 100)));
		percentText = ` ${Math.floor(shownFraction * 100)}%`;
	} else {
		fill.classList.add("indeterminate");
		fill.style.width = "";
		box.removeAttribute("aria-valuenow");
	}
	const elapsed = Math.max(0, (performance.now() - progressStartedAt) / 1000);
	label.textContent = `設計を計算中… ${p.stage}${p.detail ? ` ${p.detail}` : ""}${percentText}（経過 ${elapsed.toFixed(1)}秒）`;
}

function hideProgress(): void {
	el<HTMLDivElement>("designProgress").hidden = true;
}

/*
 * イベントループへ譲る。setTimeout は入れ子で4msに丸められて計算が
 * 遅くなるため MessageChannel を使う (タブが隠れても止まらない)。
 */
const yieldChannel = typeof MessageChannel !== "undefined" ? new MessageChannel() : null;
const yieldResolvers: (() => void)[] = [];
if (yieldChannel) {
	yieldChannel.port1.onmessage = () => {
		yieldResolvers.shift()?.();
	};
}
function yieldToBrowser(): Promise<void> {
	if (!yieldChannel) return new Promise((resolve) => setTimeout(resolve, 0));
	return new Promise((resolve) => {
		yieldResolvers.push(resolve);
		yieldChannel.port2.postMessage(null);
	});
}

/** 進捗つき計算をスライス実行する。新しい計算に置き換えられたら null を返す */
async function driveSteps<T>(steps: ProgressSteps<T>, seq: number): Promise<T | null> {
	let latest: DesignProgress | null = null;
	let sliceStart = performance.now();
	let r = steps.next();
	while (!r.done) {
		latest = r.value;
		if (performance.now() - sliceStart >= 12) {
			if (latest) showProgress(latest);
			const waitStart = Date.now();
			await yieldToBrowser();
			addSuspended(Date.now() - waitStart);
			if (seq !== designSeq) return null;
			sliceStart = performance.now();
		}
		r = steps.next();
	}
	return r.value;
}

function design(): Promise<void> {
	const promise = runDesign();
	designPromise = promise;
	return promise;
}

async function runDesign(): Promise<void> {
	const seq = ++designSeq;
	const select = el<HTMLSelectElement>("targetItem");
	const rateInput = el<HTMLInputElement>("rateInput");
	const summary = el<HTMLDivElement>("summary");
	const item = select.value as ItemId;
	const rate = Number(rateInput.value);
	if (!item || !Number.isFinite(rate) || rate <= 0) {
		hideProgress();
		summary.innerHTML = `<p class="warn">目標アイテムと正のレート（個/分）を指定してください。</p>`;
		return;
	}
	progressStartedAt = performance.now();
	shownFraction = 0;
	showProgress({ stage: "生産計画", detail: "機械台数を計算中", fraction: 0 });
	// 計算を始める前に一度描画へ譲り、バーを先に出す
	const waitStart = Date.now();
	await yieldToBrowser();
	addSuspended(Date.now() - waitStart);
	if (seq !== designSeq) return;
	try {
		const plan = planProduction(item, rate);
		const hubSelect = document.getElementById("hubPattern") as HTMLSelectElement | null;
		const hubPatternId = (hubSelect?.value as HubPatternId | undefined) ?? "valley-core-fixed";
		const layout = await driveSteps(buildLayoutOptimizedSteps(plan, { hubPattern: hubPatternId }), seq);
		if (!layout || seq !== designSeq) return;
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
			autoInfoLine = `⛔ 未完成（問題 ${problems.length}件）`;
			if (mode === "auto") {
				const canvas = el<HTMLCanvasElement>("mapCanvas");
				const ctx = canvas.getContext("2d");
				if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
			}
			const shown = problems.slice(0, 20);
			summary.innerHTML =
				`<p class="warn">⛔ 未完成のため設計結果として表示できません（問題 ${problems.length}件）。</p>` +
				(layout.fallbackNote ? `<p class="warn">⚠️ ${layout.fallbackNote}</p>` : "") +
				`<h2>診断</h2><ul class="violations">${shown.map((p) => `<li>${p}</li>`).join("")}${problems.length > shown.length ? `<li>…他 ${problems.length - shown.length}件</li>` : ""}</ul>`;
			if (mode === "auto") updateInfoChip();
			return;
		}
		{
			const area = summarizePlacements(layout.facilities);
			autoInfoLine = infoLineText(layout.width, layout.height, area.hullArea, layout.facilities.length, problems.length);
		}
		// 計算中に手動編集へ移っていた場合は、その図面を上書きしない
		if (mode === "auto") refreshAutoView();
		// フォールバック時はレイアウト側のプラン (約数ライン) で集計する
		summary.innerHTML = buildSummary(layout.plan, layout);
		for (const chip of summary.querySelectorAll<HTMLButtonElement>(".rate-chip")) {
			chip.addEventListener("click", () => {
				rateInput.value = chip.dataset.rate ?? rateInput.value;
				void design();
			});
		}
	} catch (e) {
		if (seq !== designSeq) return;
		console.error(e);
		autoInfoLine = "⛔ 設計計算でエラーが発生しました";
		if (mode === "auto") updateInfoChip();
		summary.innerHTML = `<p class="warn"></p>`;
		summary.querySelector("p")!.textContent = `⛔ 設計計算でエラーが発生しました: ${e instanceof Error ? e.message : String(e)}`;
	} finally {
		if (seq === designSeq) hideProgress();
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
	eraseMode: false,
	rangeMode: false,
	selectedSet: [] as number[],
	zoom: 1,
	history: [] as PlacedFacility[][],
	issueCursor: -1,
	paletteOpen: false,
	activeGroup: 0,
	hubPattern: "valley-core-fixed" as HubPatternId,
};

let mode: "auto" | "manual" = "auto";

/** 現在表示中の配置 (自動=生成結果、手動=編集中の配置)。選択・情報表示は共通に扱う */
function currentPlacements(): readonly PlacedFacility[] {
	return mode === "manual" ? manual.placements : (lastLayout?.facilities ?? []);
}

/* ---- 素材経路ハイライト ----
   素材アイテム (詳細情報のチップ) や盤面の施設をタップすると、その素材が
   通る経路 (ベルト・機械・搬出口など) をハイライトする。自動設計・手動編集
   どちらでも同じ操作・同じ表示にする。解析は配置が変わったときだけ再計算し、
   ドラッグ中の再描画で毎回回さない。 */
let highlightItem: ItemId | null = null;
let routeCache: { signature: string; analysis: ItemRouteAnalysis } | null = null;

/** 経路解析に使う配置。自動設計側は機械のレシピ設定を注記して渡す */
function placementsForTrace(): readonly PlacedFacility[] {
	if (mode === "manual" || !lastLayout) return currentPlacements();
	return lastLayout.facilities.map((pf) => {
		const machine = lastLayout!.machines.find((m) => m.x === pf.x && m.y === pf.y && m.recipe.machineId === pf.facility.id);
		return machine ? { ...pf, recipeKey: recipeKeyOf(machine.recipe) } : pf;
	});
}

function routeSignature(placements: readonly PlacedFacility[]): string {
	let h = mode === "manual" ? 7 : 13;
	for (const pf of placements) {
		h = (h * 31 + pf.x * 3 + pf.y * 5 + pf.rotation + (pf.conveyorPatternIndex ?? 0) * 7) | 0;
		for (let i = 0; i < pf.facility.id.length; i++) h = (h * 31 + pf.facility.id.charCodeAt(i)) | 0;
		if (pf.recipeKey) for (let i = 0; i < pf.recipeKey.length; i++) h = (h * 31 + pf.recipeKey.charCodeAt(i)) | 0;
	}
	return `${mode}:${placements.length}:${h}`;
}

/** 現在の配置の素材経路解析 (配置が変わっていなければキャッシュを使う) */
function getRouteAnalysis(): ItemRouteAnalysis {
	const placements = placementsForTrace();
	const signature = routeSignature(placements);
	if (routeCache?.signature === signature) return routeCache.analysis;
	const target = mode === "manual" ? manual.target.itemId : (lastLayout?.plan.targetItem ?? null);
	const hub = mode === "manual" ? manual.hubPattern : lastLayout?.hubPattern;
	const analysis = traceItemRoutes(placements, target, hub);
	routeCache = { signature, analysis };
	return analysis;
}

/** ハイライト中の素材の経路。未選択・該当なしは null */
function getHighlightRoute(): ItemRoute | null {
	if (!highlightItem) return null;
	return getRouteAnalysis().routes.get(highlightItem) ?? null;
}

/** 素材ハイライトの切替 (同じ素材をもう一度選ぶと解除) */
function toggleHighlightItem(item: ItemId): void {
	highlightItem = highlightItem === item ? null : item;
	if (mode === "manual") refreshManual();
	else refreshAutoView();
}

/**
 * 施設タップ時のハイライト切替。その施設に関係する素材を順に切り替え、
 * 最後まで行ったら解除する (機械は生産物→材料、ベルトは流れる素材)。
 */
function cycleHighlightForFacility(idx: number): void {
	const items = getRouteAnalysis().facilityItems.get(idx) ?? [];
	if (items.length === 0) {
		highlightItem = null;
		return;
	}
	const current = highlightItem ? items.indexOf(highlightItem) : -1;
	highlightItem = current + 1 < items.length ? items[current + 1] : current >= 0 ? null : items[0];
}

/** 情報チップの1行形式。自動設計・手動編集で同じ位置・同じ形式にする */
function infoLineText(width: number, height: number, hullArea: number, facilities: number, problems: number): string {
	return `外接${width}×${height}＝${width * height}・外周内${hullArea}・施設${facilities}件・問題${problems}件`;
}

/**
 * 盤面周囲の余白の下側を、フローUI (下部ツールバー+パレット) の高さに
 * 合わせる。盤面ぴったりだと最大パンでも盤面下端がツールバーの下から
 * 出てこられず、下部の施設にアクセスできないため。
 */
function updateBoardPad(): void {
	const stage = el<HTMLDivElement>("editorStage");
	const panel = el<HTMLDivElement>("manualPanel");
	const panelH = panel.hidden ? 0 : panel.offsetHeight;
	stage.style.setProperty("--board-pad-bottom", `${panelH + 36}px`);
}

/** 自動設計側の再描画。手動側と同じズーム・選択ハイライト・情報チップを通す */
function refreshAutoView(): void {
	if (!lastLayout) return;
	viewBoardW = lastLayout.width;
	viewBoardH = lastLayout.height;
	renderLayout("mapCanvas", lastLayout);
	applyZoom();
	drawSelectionExtras();
	updateToolbar();
	updateInfoChip();
}

/** 上部情報チップの更新 (両モード共通の入口) */
function updateInfoChip(): void {
	updateArmedInfo();
	updateSelectedInfo();
	updateHighlightInfo();
	updateCheckPanel();
	updateBoardPad();
}

/** 経路ハイライトの表示 (必要なときだけ1行、タップで解除) */
function updateHighlightInfo(): void {
	const info = el<HTMLParagraphElement>("highlightInfo");
	if (!highlightItem) {
		info.textContent = "";
		for (const chip of document.querySelectorAll<HTMLButtonElement>(".item-chip.active")) chip.classList.remove("active");
		return;
	}
	const route = getHighlightRoute();
	for (const chip of document.querySelectorAll<HTMLButtonElement>(".item-chip")) {
		chip.classList.toggle("active", chip.dataset.item === highlightItem);
	}
	info.textContent = route
		? `経路: ${itemName(highlightItem)}（施設${route.facilities.length}件）タップで解除`
		: `経路: ${itemName(highlightItem)}（該当なし）タップで解除`;
}

function manualMessage(text: string): void {
	el<HTMLParagraphElement>("manualMessage").textContent = text;
}

function patternText(facility: Facility, patternIndex: number): string {
	if (!("patterns" in facility)) return "";
	return `、パターン ${patternIndex + 1}/${facility.patterns.length}`;
}

function updateArmedInfo(): void {
	const info = el<HTMLParagraphElement>("armedInfo");
	if (mode !== "manual") {
		info.textContent = "";
	} else if (manual.armed) {
		info.textContent = `配置: ${manual.armed.name} ${manual.armedRotation}°${patternText(manual.armed, manual.armedPattern)}`;
	} else {
		// 既定状態では案内文を出さない (図面を隠すだけのため)
		info.textContent = manual.eraseMode ? "収納モード" : manual.rangeMode ? "範囲選択モード" : manual.selectedSet.length > 1 ? `${manual.selectedSet.length}件選択中` : "";
	}
	for (const btn of document.querySelectorAll<HTMLButtonElement>(".palette-buttons button")) {
		btn.classList.toggle("armed", btn.dataset.facilityId === manual.armed?.id);
	}
}

function updateSelectedInfo(): void {
	const info = el<HTMLParagraphElement>("selectedInfo");
	const pf = currentPlacements()[manual.selected];
	if (pf) {
		info.textContent = `選択: ${pf.facility.name} (${pf.x},${pf.y}) ${pf.rotation}°${isConveyorFacility(pf.facility) ? patternText(pf.facility, pf.conveyorPatternIndex ?? 0) : ""}`;
	} else {
		info.textContent = "";
	}
}

function updateCheckPanel(): void {
	const summary = el<HTMLParagraphElement>("checkSummary");
	const list = el<HTMLUListElement>("issueList");
	list.innerHTML = "";
	if (mode !== "manual") {
		// 自動設計側も手動側と同じ1行形式で、同じチップ位置に出す
		summary.textContent = autoInfoLine;
		return;
	}
	const area = summarizePlacements(manual.placements);
	const line = infoLineText(area.width || manual.gridW, area.height || manual.gridH, area.hullArea, area.totalFacilities, manual.issues.length);
	if (manual.issues.length === 0) {
		summary.textContent = line;
		return;
	}
	const errors = manual.issues.filter((i) => i.severity === "error").length;
	const warnings = manual.issues.length - errors;
	summary.innerHTML = `<span class="err">⛔${errors}</span> <span class="warn-n">⚠️${warnings}</span> `;
	summary.appendChild(document.createTextNode(`${line} ${manual.issues[0].message}`));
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
	// 詳細情報も自動設計側の要約表と同じ形式にする。
	// 素材チップは詳細が開いているときだけ解析して出す (ドラッグ中の再描画を重くしない)。
	// チップをタップするとその素材の経路をハイライトする。
	let itemChips = "";
	if (s.totalFacilities > 0 && el<HTMLDetailsElement>("manualMore").open) {
		const routes = [...getRouteAnalysis().routes.values()].sort((a, b) => b.facilities.length - a.facilities.length);
		if (routes.length > 0) {
			itemChips = `<p>素材経路: ${routes
				.map((r) => `<button type="button" class="item-chip${r.itemId === highlightItem ? " active" : ""}" data-item="${r.itemId}">${itemName(r.itemId)}</button>`)
				.join(" ")}</p>`;
		}
	}
	el<HTMLDivElement>("layoutSummary").innerHTML =
		s.totalFacilities === 0
			? "<p>配置は空です。</p>"
			: `<table class="stats">
		<tr><th>外接面積</th><td>${s.width}×${s.height}＝${s.area}マス</td><th>外周内面積</th><td>${s.hullArea}マス（うち空き${s.emptyInHull}マス）</td></tr>
		<tr><th>施設総数</th><td>${s.totalFacilities}件</td><th>ベルトコンベア以外の施設数</th><td>${s.nonBeltFacilities}件</td></tr>
	</table><p>${counts}</p>${itemChips}`;
}

/* ---- 手動設計の自動保存 ----
   手組みの労力がページ再読込・Spaceを閉じることで消えないよう、配置が
   変わるたびに localStorage へ保存し、起動時に復元する。保存は全ての
   編集操作が通る refreshManual の入口で一括して行い、操作ごとの付け忘れを
   避ける。形式は export JSON (version 1) に gridW/gridH を足したもので、
   復元は importLayout の検証を通す。空の配置では保存自体を消す
   (全消去したら復元されない)。localStorage が使えない環境 (サンドボックス
   iframe 等でアクセス自体が例外になる場合を含む) では黙って諦め、編集は
   そのまま続けられる。 */
const MANUAL_AUTOSAVE_KEY = "endfield-manual-layout-v1";
/** 復元を試みるまでは保存しない (初期の空状態で既存保存を上書きしないため) */
let autosaveReady = false;
/** 読めなかった保存がある間は、空状態への遷移でそれを消さない (明示的な全消去・Importは除く) */
let preserveUnreadSave = false;
/** 復元した施設数。手動タブを最初に開いたときに1回だけ知らせる (0=知らせなし) */
let pendingRestoreNotice = 0;
/** 最後に保存したJSON。選択・ズーム等、配置が変わらない再描画での書き込みを省く */
let lastSavedJson: string | null = null;

/** 現在の手動状態を localStorage へ保存する (空なら保存を消す)。失敗しても例外を出さない */
function saveManualAutosave(): void {
	if (!autosaveReady) return;
	try {
		if (manual.placements.length === 0) {
			if (preserveUnreadSave) return;
			localStorage.removeItem(MANUAL_AUTOSAVE_KEY);
			lastSavedJson = null;
			return;
		}
		const json = JSON.stringify({
			version: 1,
			target: manual.target,
			hubPattern: manual.hubPattern,
			gridW: manual.gridW,
			gridH: manual.gridH,
			placements: manual.placements.map((pf) => {
				const entry: { facilityId: string; x: number; y: number; rotation: Rotation; conveyorPatternIndex?: number } = {
					facilityId: pf.facility.id,
					x: pf.x,
					y: pf.y,
					rotation: pf.rotation,
				};
				if (isConveyorFacility(pf.facility)) entry.conveyorPatternIndex = pf.conveyorPatternIndex ?? 0;
				if (pf.recipeKey) (entry as { recipeKey?: string }).recipeKey = pf.recipeKey;
				return entry;
			}),
		});
		if (json === lastSavedJson) return;
		localStorage.setItem(MANUAL_AUTOSAVE_KEY, json);
		lastSavedJson = json;
		preserveUnreadSave = false;
	} catch {
		// 保存できない環境では自動保存なしで続行する
	}
}

/**
 * 起動時に自動保存があれば手動状態へ復元する。
 * 自動設計タブの初期表示には触らない。復元の知らせは手動タブを開くまで出さない。
 */
function restoreManualAutosave(): void {
	try {
		const raw = localStorage.getItem(MANUAL_AUTOSAVE_KEY);
		if (raw) {
			const parsed: unknown = JSON.parse(raw);
			const { placements, target, hubPattern: savedHub } = importLayout(parsed);
			// 空の保存は「保存なし」と同じ扱いにし、次の再描画でキーごと消す
			lastSavedJson = raw;
			if (placements.length > 0) {
				manual.placements = placements;
				manual.target = target;
				manual.hubPattern = savedHub;
				const s = summarizePlacements(placements);
				const rec = parsed as Record<string, unknown>;
				const savedW = typeof rec.gridW === "number" && Number.isInteger(rec.gridW) ? rec.gridW : manual.gridW;
				const savedH = typeof rec.gridH === "number" && Number.isInteger(rec.gridH) ? rec.gridH : manual.gridH;
				// 配置がグリッドからはみ出して見えなくならないよう、配置の外接までは広げる
				manual.gridW = Math.min(200, Math.max(1, savedW, s.width));
				manual.gridH = Math.min(200, Math.max(1, savedH, s.height));
				el<HTMLInputElement>("gridWInput").value = String(manual.gridW);
				el<HTMLInputElement>("gridHInput").value = String(manual.gridH);
				pendingRestoreNotice = placements.length;
			}
		}
	} catch {
		// 壊れた保存・読めない環境。保存自体は消さず、空状態の再描画でも上書きしない
		preserveUnreadSave = true;
	} finally {
		autosaveReady = true;
	}
}

/** 手動編集画面を再描画し、整合性チェックを再実行する */
function refreshManual(): void {
	saveManualAutosave();
	manual.issues = checkIntegrity(manual.placements, manual.target.itemId, manual.hubPattern);
	const issueFacilities = new Set<number>();
	for (const issue of manual.issues) {
		for (const idx of issue.facilities) issueFacilities.add(idx);
	}
	viewBoardW = manual.gridW;
	viewBoardH = manual.gridH;
	renderManual("mapCanvas", manual.placements, manual.gridW, manual.gridH, issueFacilities, manual.selected);
	applyZoom();
	drawGhost();
	drawSelectionExtras();
	updateToolbar();
	updateInfoChip();
	updateLayoutSummary();
}


/* ---- 一体化UI補助: 履歴・ズーム・ツールバー・ゴースト ---- */
function pushHistory(): void {
	manual.history.push(manual.placements.map((pf) => ({ ...pf })));
	if (manual.history.length > 50) manual.history.shift();
}
function applyZoom(): void {
	const canvas = el<HTMLCanvasElement>("mapCanvas");
	canvas.style.width = `${viewBoardW * CELL_SIZE * manual.zoom}px`;
	canvas.style.height = `${viewBoardH * CELL_SIZE * manual.zoom}px`;
}
let ghost: { x: number; y: number; ok: boolean } | null = null;
function drawGhost(): void {
	if (!ghost || !manual.armed) return;
	const canvas = el<HTMLCanvasElement>("mapCanvas");
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	const dpr = window.devicePixelRatio || 1;
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	const dims = getRotatedDimensions(manual.armed.w, manual.armed.h, manual.armedRotation);
	ctx.fillStyle = ghost.ok ? "rgba(37,99,235,.35)" : "rgba(220,38,38,.35)";
	ctx.fillRect(ghost.x * CELL_SIZE, ghost.y * CELL_SIZE, dims.w * CELL_SIZE, dims.h * CELL_SIZE);
	ctx.strokeStyle = ghost.ok ? "#2563eb" : "#dc2626";
	ctx.lineWidth = 2;
	ctx.strokeRect(ghost.x * CELL_SIZE + 1, ghost.y * CELL_SIZE + 1, dims.w * CELL_SIZE - 2, dims.h * CELL_SIZE - 2);
}

let rangeRect: { x0: number; y0: number; x1: number; y1: number } | null = null;
function drawSelectionExtras(): void {
	const canvas = el<HTMLCanvasElement>("mapCanvas");
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	const dpr = window.devicePixelRatio || 1;
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	const placements = currentPlacements();
	// 素材経路ハイライト: 盤面全体を少し落として、経路の施設とリンクを橙で出す
	const route = getHighlightRoute();
	if (route && route.facilities.length > 0) {
		ctx.fillStyle = "rgba(255,255,255,.45)";
		ctx.fillRect(0, 0, viewBoardW * CELL_SIZE, viewBoardH * CELL_SIZE);
		for (const idx of route.facilities) {
			const pf = placements[idx];
			if (!pf) continue;
			const r = facilityRect(pf);
			ctx.fillStyle = r.w * r.h > 9 ? "rgba(249,115,22,.14)" : "rgba(249,115,22,.45)";
			ctx.fillRect(r.x * CELL_SIZE, r.y * CELL_SIZE, r.w * CELL_SIZE, r.h * CELL_SIZE);
			ctx.strokeStyle = "rgba(234,88,12,.95)";
			ctx.lineWidth = 2;
			ctx.strokeRect(r.x * CELL_SIZE + 1, r.y * CELL_SIZE + 1, r.w * CELL_SIZE - 2, r.h * CELL_SIZE - 2);
		}
		ctx.strokeStyle = "rgba(234,88,12,.9)";
		ctx.lineWidth = 3;
		ctx.lineCap = "round";
		for (const link of route.links) {
			ctx.beginPath();
			ctx.moveTo((link.fromX + 0.5) * CELL_SIZE, (link.fromY + 0.5) * CELL_SIZE);
			ctx.lineTo((link.toX + 0.5) * CELL_SIZE, (link.toY + 0.5) * CELL_SIZE);
			ctx.stroke();
		}
	}
	for (const idx of manual.selectedSet) {
		const pf = placements[idx];
		if (!pf) continue;
		const r = facilityRect(pf);
		ctx.strokeStyle = "rgba(37,99,235,.95)";
		ctx.lineWidth = 2.5;
		ctx.strokeRect(r.x * CELL_SIZE + 1, r.y * CELL_SIZE + 1, r.w * CELL_SIZE - 2, r.h * CELL_SIZE - 2);
	}
	if (mode !== "manual" && manual.selected >= 0 && placements[manual.selected]) {
		const r = facilityRect(placements[manual.selected]);
		ctx.strokeStyle = "rgba(37,99,235,.95)";
		ctx.lineWidth = 2.5;
		ctx.strokeRect(r.x * CELL_SIZE + 1, r.y * CELL_SIZE + 1, r.w * CELL_SIZE - 2, r.h * CELL_SIZE - 2);
	}
	if (rangeRect) {
		const x = Math.min(rangeRect.x0, rangeRect.x1) * CELL_SIZE;
		const y = Math.min(rangeRect.y0, rangeRect.y1) * CELL_SIZE;
		const w = (Math.abs(rangeRect.x1 - rangeRect.x0) + 1) * CELL_SIZE;
		const h = (Math.abs(rangeRect.y1 - rangeRect.y0) + 1) * CELL_SIZE;
		ctx.fillStyle = "rgba(37,99,235,.18)";
		ctx.fillRect(x, y, w, h);
		ctx.strokeStyle = "#2563eb";
		ctx.lineWidth = 2;
		ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
	}
}
function canPlaceGroup(indices: readonly number[], dx: number, dy: number): boolean {
	const inGroup = new Set(indices);
	for (const idx of indices) {
		const pf = manual.placements[idx];
		if (!pf) return false;
		const r = facilityRect(pf);
		if (r.x + dx < 0 || r.y + dy < 0) return false;
		for (let i = 0; i < manual.placements.length; i++) {
			if (inGroup.has(i)) continue;
			const o = facilityRect(manual.placements[i]);
			if (r.x + dx < o.x + o.w && o.x < r.x + dx + r.w && r.y + dy < o.y + o.h && o.y < r.y + dy + r.h) return false;
		}
	}
	return true;
}

function updateToolbar(): void {
	const hasPattern = (f: Facility | null | undefined): boolean => !!f && "patterns" in f && f.patterns.length > 1;
	const sel = manual.placements[manual.selected];
	const isManual = mode === "manual";
	// 下部フローツールバー自体は両モード共通。編集専用ボタンだけ手動側で出す
	el<HTMLButtonElement>("paletteButton").hidden = !isManual;
	el<HTMLButtonElement>("undoButton").hidden = !isManual;
	el<HTMLButtonElement>("rangeButton").hidden = !isManual;
	el<HTMLButtonElement>("eraseButton").hidden = !isManual;
	if (!isManual) el<HTMLDivElement>("palette").hidden = true;
	el<HTMLButtonElement>("paletteButton").textContent = manual.paletteOpen ? "閉" : "施設";
	el<HTMLDivElement>("palette").hidden = !isManual || !manual.paletteOpen;
	el<HTMLButtonElement>("undoButton").disabled = manual.history.length === 0;
	el<HTMLButtonElement>("rotateButton").hidden = !isManual || !(manual.armed || sel);
	el<HTMLButtonElement>("patternButton").hidden = !isManual || !(hasPattern(manual.armed) || (!manual.armed && hasPattern(sel?.facility)));
	el<HTMLButtonElement>("eraseButton").classList.toggle("toggled", manual.eraseMode);
	el<HTMLButtonElement>("rangeButton").classList.toggle("toggled", manual.rangeMode);
	el<HTMLButtonElement>("duplicateButton").hidden = !isManual || manual.selectedSet.length === 0;
	el<HTMLButtonElement>("eraseButton").textContent = manual.selectedSet.length > 1 && !manual.eraseMode ? "収納" : "収納";
	// 倍率表示は出さない (不要で、小数倍率でUIが壊れるため)
	el<HTMLButtonElement>("zoomButton").textContent = "拡大";
	el<HTMLButtonElement>("disarmButton").hidden = !isManual || !(manual.armed || sel || manual.eraseMode || manual.rangeMode || manual.selectedSet.length > 0 || highlightItem);
	updateBoardPad();
}
function centeredOrigin(facility: Facility, rotation: Rotation, cellX: number, cellY: number): { x: number; y: number } {
	const dims = getRotatedDimensions(facility.w, facility.h, rotation);
	return { x: cellX - Math.floor(dims.w / 2), y: cellY - Math.floor(dims.h / 2) };
}
function hitAt(cellX: number, cellY: number): number {
	const placements = currentPlacements();
	for (let i = placements.length - 1; i >= 0; i--) {
		const r = facilityRect(placements[i]);
		if (cellX >= r.x && cellX < r.x + r.w && cellY >= r.y && cellY < r.y + r.h) return i;
	}
	return -1;
}
function scrollCanvasToFacility(idx: number): void {
	const pf = manual.placements[idx];
	if (!pf) return;
	const box = el<HTMLDivElement>("canvasContainer");
	const canvas = el<HTMLCanvasElement>("mapCanvas");
	const r = facilityRect(pf);
	// 盤面周囲の余白分だけキャンバス原点がずれている
	const originX = canvas.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft;
	const originY = canvas.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
	box.scrollTo({
		left: Math.max(0, originX + (r.x + r.w / 2) * CELL_SIZE * manual.zoom - box.clientWidth / 2),
		top: Math.max(0, originY + (r.y + r.h / 2) * CELL_SIZE * manual.zoom - box.clientHeight / 3),
		behavior: "smooth",
	});
}

/** ハイライト経路の中心が画面に入るよう盤面をスクロールする (素材チップ選択時) */
function scrollCanvasToHighlight(): void {
	const route = getHighlightRoute();
	if (!route || route.facilities.length === 0) return;
	const placements = currentPlacements();
	let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
	for (const idx of route.facilities) {
		const pf = placements[idx];
		if (!pf) continue;
		const r = facilityRect(pf);
		minX = Math.min(minX, r.x); minY = Math.min(minY, r.y);
		maxX = Math.max(maxX, r.x + r.w); maxY = Math.max(maxY, r.y + r.h);
	}
	if (!Number.isFinite(minX)) return;
	const box = el<HTMLDivElement>("canvasContainer");
	const canvas = el<HTMLCanvasElement>("mapCanvas");
	const originX = canvas.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft;
	const originY = canvas.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
	box.scrollTo({
		left: Math.max(0, originX + ((minX + maxX) / 2) * CELL_SIZE * manual.zoom - box.clientWidth / 2),
		top: Math.max(0, originY + ((minY + maxY) / 2) * CELL_SIZE * manual.zoom - box.clientHeight / 2),
		behavior: "smooth",
	});
}

function buildPalette(): void {
	const palette = el<HTMLDivElement>("palette");
	const groups: { name: string; facilities: readonly Facility[] }[] = [
		{ name: "機械", facilities: MACHINES },
		{ name: "物流", facilities: CONVEYORS },
		{ name: "倉庫", facilities: WAREHOUSES },
		{ name: "電力", facilities: POWER_LINES },
	];
	const tabs = document.createElement("div");
	tabs.className = "palette-tabs";
	palette.appendChild(tabs);
	const wraps: HTMLDivElement[] = [];
	groups.forEach((group, gi) => {
		const tab = document.createElement("button");
		tab.type = "button";
		tab.textContent = group.name;
		tab.addEventListener("click", () => {
			manual.activeGroup = gi;
			wraps.forEach((w, i) => (w.hidden = i !== gi));
			for (const b of tabs.querySelectorAll("button")) b.classList.toggle("active", b === tab);
		});
		if (gi === manual.activeGroup) tab.classList.add("active");
		tabs.appendChild(tab);
		const wrap = document.createElement("div");
		wrap.className = "palette-group";
		wrap.hidden = gi !== manual.activeGroup;
		const buttons = document.createElement("div");
		buttons.className = "palette-buttons";
		for (const facility of group.facilities) {
			const btn = document.createElement("button");
			btn.type = "button";
			btn.textContent = `${facility.name}\n${facility.w}×${facility.h}`;
			btn.style.whiteSpace = "pre-line";
			btn.dataset.facilityId = facility.id;
			btn.addEventListener("click", () => {
				manual.armed = facility;
				manual.armedRotation = 0;
				manual.armedPattern = 0;
				manual.selected = -1;
				manual.eraseMode = false;
				manual.rangeMode = false;
				manual.selectedSet = [];
				manual.paletteOpen = false;
				manualMessage("");
				refreshManual();
			});
			buttons.appendChild(btn);
		}
		wrap.appendChild(buttons);
		palette.appendChild(wrap);
		wraps.push(wrap);
	});
}

/** キャンバスタップ時の処理 (手動編集モードのみ)。配置はタップ位置が中心になる */
function onCanvasTap(cellX: number, cellY: number): void {
	if (mode !== "manual") {
		// 自動設計側もタップで選択できる (手動側と同じ選択表示)。
		// 施設をタップするとその素材の経路をハイライトし、再タップで次の素材→解除
		const hit = hitAt(cellX, cellY);
		manual.selected = hit;
		manual.selectedSet = [];
		if (hit >= 0) cycleHighlightForFacility(hit);
		else highlightItem = null;
		refreshAutoView();
		return;
	}
	manualMessage("");
	const hit = hitAt(cellX, cellY);
	if (manual.eraseMode) {
		if (hit >= 0) {
			pushHistory();
			manual.placements.splice(hit, 1);
			manual.selected = -1;
			refreshManual();
		}
		return;
	}
	if (manual.armed) {
		const f = manual.armed;
		const o = centeredOrigin(f, manual.armedRotation, cellX, cellY);
		if (!canPlace(manual.placements, f, o.x, o.y, manual.armedRotation)) {
			manualMessage("そこには置けません（重なり、または協約核心が既にあります）");
			return;
		}
		pushHistory();
		const pf: PlacedFacility = { facility: f, x: o.x, y: o.y, rotation: manual.armedRotation };
		if (isConveyorFacility(f)) pf.conveyorPatternIndex = manual.armedPattern;
		manual.placements.push(pf);
		manual.selected = manual.placements.length - 1;
		refreshManual();
		return;
	}
	if (hit >= 0) {
		manual.selected = hit;
		manual.selectedSet = [];
		cycleHighlightForFacility(hit);
		refreshManual();
		return;
	}
	if (manual.selected >= 0) {
		const pf = manual.placements[manual.selected];
		const o = centeredOrigin(pf.facility, pf.rotation, cellX, cellY);
		if (canPlace(manual.placements, pf.facility, o.x, o.y, pf.rotation, manual.selected)) {
			pushHistory();
			pf.x = o.x;
			pf.y = o.y;
			refreshManual();
		} else {
			manualMessage("そこへは移動できません（重なります）");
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
			pushHistory();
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
	pushHistory();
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
	// 情報チップ・下部ツールバー・詳細情報は両モード共通で常に出す。
	// 詳細の中身だけ、自動=要約 / 手動=配置集計+問題一覧+入出力 に切り替える
	el<HTMLDivElement>("manualPanel").hidden = false;
	el<HTMLDivElement>("manualStatus").hidden = false;
	el<HTMLDetailsElement>("manualMore").hidden = false;
	el<HTMLDivElement>("summary").hidden = next !== "auto";
	el<HTMLDivElement>("layoutSummary").hidden = next !== "manual";
	el<HTMLUListElement>("issueList").hidden = next !== "manual";
	el<HTMLDivElement>("manualOnly").hidden = next !== "manual";
	document.body.classList.toggle("manual-mode", next === "manual");
	manual.selected = -1;
	manual.selectedSet = [];
	if (next === "auto") {
		refreshAutoView();
		updateToolbar();
		updateInfoChip();
	} else {
		refreshManual();
		if (pendingRestoreNotice > 0) {
			manualMessage(`前回の手動設計を復元しました（施設${pendingRestoreNotice}件）`);
			pendingRestoreNotice = 0;
		}
	}
}

/** 自動設計の結果を手動編集の初期配置として引き継ぐ */
async function handoverToManual(): Promise<void> {
	// 計算中なら完了を待ってから引き継ぐ
	if (designPromise) await designPromise;
	if (!lastLayout) await design();
	if (!lastLayout) return;
	// レシピ設定とハブパターンも引き継ぐ。配置だけ渡すと手動側で
	// レシピが特定できず、固定ハブが「基礎に未接続」と誤判定される
	manual.hubPattern = lastLayout.hubPattern ?? manual.hubPattern;
	manual.placements = lastLayout.facilities.map((pf) => {
		const copy = { ...pf };
		const machine = lastLayout!.machines.find((m) => m.x === pf.x && m.y === pf.y && m.recipe.machineId === pf.facility.id);
		if (machine) copy.recipeKey = recipeKeyOf(machine.recipe);
		return copy;
	});
	manual.gridW = Math.max(10, lastLayout.width);
	manual.gridH = Math.max(10, lastLayout.height);
	el<HTMLInputElement>("gridWInput").value = String(manual.gridW);
	el<HTMLInputElement>("gridHInput").value = String(manual.gridH);
	const select = el<HTMLSelectElement>("targetItem");
	const rateInput = el<HTMLInputElement>("rateInput");
	manual.target = { itemId: select.value || null, ratePerMin: Number(rateInput.value) || null };
	manual.selected = -1;
	manual.armed = null;
	manual.eraseMode = false;
	manual.history = [];
	manual.paletteOpen = false;
	// 引き継ぎで配置が置き換わるため、復元の知らせは出さない
	pendingRestoreNotice = 0;
	manualMessage("");
	setMode("manual");
}

/* ------------------------------------------------------------------ */
/* Export / Import                                                     */
/* ------------------------------------------------------------------ */

function doExport(): void {
	const data = exportLayout(manual.placements, manual.target, manual.issues.length, manual.hubPattern);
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
		const { placements, target, hubPattern: importedHub } = importLayout(parsed);
		manual.hubPattern = importedHub;
		// 明示的なImportは読めなかった保存より優先する (空のImportなら保存も消える)
		preserveUnreadSave = false;
		pendingRestoreNotice = 0;
		pushHistory();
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
	// 手動設計の自動保存を先に復元する (自動設計の初期表示には触らない)
	restoreManualAutosave();
	const select = el<HTMLSelectElement>("targetItem");
	for (const item of ITEMS) {
		if (getRecipesFor(item.id).length === 0) continue;
		const option = document.createElement("option");
		option.value = item.id;
		option.textContent = item.name;
		select.appendChild(option);
	}
	select.value = "SC Valley Battery";
	const hubSelect = document.getElementById("hubPattern") as HTMLSelectElement | null;
	if (hubSelect) {
		for (const pat of HUB_PATTERNS) {
			const option = document.createElement("option");
			option.value = pat.id;
			option.textContent = pat.name;
			hubSelect.appendChild(option);
		}
		hubSelect.value = manual.hubPattern;
		hubSelect.addEventListener("change", () => {
			manual.hubPattern = hubSelect.value as HubPatternId;
			if (mode === "manual") refreshManual();
		});
	}
	el<HTMLButtonElement>("designButton").addEventListener("click", () => void design());
	el<HTMLButtonElement>("toManualButton").addEventListener("click", () => void handoverToManual());
	el<HTMLButtonElement>("tabAuto").addEventListener("click", () => setMode("auto"));
	el<HTMLButtonElement>("tabManual").addEventListener("click", () => setMode("manual"));

	buildPalette();
	el<HTMLButtonElement>("paletteButton").addEventListener("click", () => {
		manual.paletteOpen = !manual.paletteOpen;
		refreshManual();
	});
	el<HTMLButtonElement>("undoButton").addEventListener("click", () => {
		const prev = manual.history.pop();
		if (!prev) return;
		manual.placements = prev;
		manual.selected = -1;
		manualMessage("");
		refreshManual();
	});
	el<HTMLButtonElement>("rotateButton").addEventListener("click", () => {
		if (manual.armed) {
			manual.armedRotation = ((manual.armedRotation + 90) % 360) as Rotation;
			refreshManual();
		} else rotateSelected();
	});
	el<HTMLButtonElement>("patternButton").addEventListener("click", () => {
		if (manual.armed && "patterns" in manual.armed) {
			manual.armedPattern = (manual.armedPattern + 1) % manual.armed.patterns.length;
			refreshManual();
		} else cyclePatternSelected();
	});
	el<HTMLButtonElement>("eraseButton").addEventListener("click", () => {
		if (!manual.eraseMode && manual.selectedSet.length > 1) {
			pushHistory();
			const drop = new Set(manual.selectedSet);
			manual.placements = manual.placements.filter((_, i) => !drop.has(i));
			manual.selectedSet = [];
			manual.selected = -1;
			refreshManual();
			return;
		}
		manual.eraseMode = !manual.eraseMode;
		if (manual.eraseMode) { manual.armed = null; manual.rangeMode = false; }
		manual.paletteOpen = false;
		refreshManual();
	});
	el<HTMLButtonElement>("rangeButton").addEventListener("click", () => {
		manual.rangeMode = !manual.rangeMode;
		if (manual.rangeMode) { manual.armed = null; manual.eraseMode = false; }
		manual.paletteOpen = false;
		refreshManual();
	});
	el<HTMLButtonElement>("duplicateButton").addEventListener("click", () => {
		if (manual.selectedSet.length === 0) return;
		for (let dist = 2; dist <= 24; dist += 2) {
			for (const [dx, dy] of [[dist, 0], [0, dist], [-dist, 0], [0, -dist], [dist, dist]] as const) {
				if (!canPlaceGroup(manual.selectedSet, dx, dy)) continue;
				if (manual.selectedSet.some((i) => manual.placements[i].facility.id === "Agreement Core")) {
					manualMessage("協約核心は複製できません");
					return;
				}
				pushHistory();
				const copies = manual.selectedSet.map((i) => ({ ...manual.placements[i], x: manual.placements[i].x + dx, y: manual.placements[i].y + dy }));
				const base = manual.placements.length;
				manual.placements.push(...copies);
				manual.selectedSet = copies.map((_, k) => base + k);
				manual.selected = manual.selectedSet[0];
				refreshManual();
				return;
			}
		}
		manualMessage("複製先の空きが見つかりません");
	});
	el<HTMLButtonElement>("zoomButton").addEventListener("click", () => {
		manual.zoom = manual.zoom === 1 ? 1.5 : manual.zoom === 1.5 ? 2 : manual.zoom === 2 ? 0.75 : 1;
		if (mode === "manual") refreshManual();
		else refreshAutoView();
	});
	el<HTMLButtonElement>("disarmButton").addEventListener("click", () => {
		highlightItem = null;
		manual.armed = null;
		manual.eraseMode = false;
		manual.rangeMode = false;
		manual.selectedSet = [];
		manual.selected = -1;
		ghost = null;
		refreshManual();
	});
	el<HTMLParagraphElement>("checkSummary").addEventListener("click", () => {
		if (mode !== "manual") return;
		const withFac = manual.issues.filter((i) => i.facilities.length > 0);
		if (withFac.length === 0) return;
		manual.issueCursor = (manual.issueCursor + 1) % withFac.length;
		const issue = withFac[manual.issueCursor];
		manual.selected = issue.facilities[0];
		manual.armed = null;
		manual.eraseMode = false;
		refreshManual();
		scrollCanvasToFacility(manual.selected);
		manualMessage(issue.message);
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
		// 明示的な全消去では、読めなかった保存も含めて自動保存を消す
		preserveUnreadSave = false;
		pendingRestoreNotice = 0;
		highlightItem = null;
		pushHistory();
		manual.placements = [];
		manual.selected = -1;
		manual.armed = null;
		manual.eraseMode = false;
		manualMessage("");
		refreshManual();
	});
	el<HTMLButtonElement>("exportButton").addEventListener("click", doExport);
	el<HTMLButtonElement>("copyButton").addEventListener("click", () => void doCopy());
	el<HTMLButtonElement>("downloadButton").addEventListener("click", doDownload);
	el<HTMLButtonElement>("importButton").addEventListener("click", doImport);
	document.addEventListener("keydown", (e) => {
		if (mode !== "manual") return;
		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") el<HTMLButtonElement>("undoButton").click();
		else if (e.key === "r" || e.key === "R") el<HTMLButtonElement>("rotateButton").click();
		else if (e.key === "Escape") el<HTMLButtonElement>("disarmButton").click();
		else if ((e.key === "Delete" || e.key === "Backspace") && manual.selected >= 0 && !manual.armed) {
			pushHistory();
			manual.placements.splice(manual.selected, 1);
			manual.selected = -1;
			refreshManual();
		}
	});

	/* 判定分離の設計 (誤操作防止):
	   - 既定モード: 1本指ドラッグは常にパン (画面移動)。施設の上から始めても移動しない。
	     タップだけが選択/配置。施設移動は長押し (350ms) で掴んでからドラッグ。
	   - 明示モード (ベルト配置・収納・範囲選択) のときだけ1本指ドラッグが編集になる。
	   - 2本指はどのモードでもパン+ピンチズーム。編集ドラッグ中に2本目が触れたら編集を中止する。
	   - 移動量8px未満はタップ、それ以上でパン確定。長押し前に動いたらパンになる。 */
	const canvas = el<HTMLCanvasElement>("mapCanvas");
	const box = el<HTMLDivElement>("canvasContainer");
	// 手動編集中のドラッグがページの引っ張って更新やページスクロールに
	// 化けないよう、図面ステージ上の touchmove は既定動作を止める。
	// 施設パレットの横スクロールだけは通す。
	el<HTMLDivElement>("editorStage").addEventListener("touchmove", (e) => {
		if ((e.target as HTMLElement).closest(".palette-buttons")) return;
		e.preventDefault();
	}, { passive: false });
	const cellFromEvent = (e: PointerEvent): { x: number; y: number } => {
		const rect = canvas.getBoundingClientRect();
		return {
			x: Math.floor((e.clientX - rect.left) / (CELL_SIZE * manual.zoom)),
			y: Math.floor((e.clientY - rect.top) / (CELL_SIZE * manual.zoom)),
		};
	};
	type Drag =
		| { kind: "belt"; stroke: BeltStroke }
		| { kind: "move"; indices: number[]; startCellX: number; startCellY: number; lastDX: number; lastDY: number; historyPushed: boolean }
		| { kind: "erase"; historyPushed: boolean }
		| { kind: "range"; startX: number; startY: number }
		| { kind: "maybe"; startPX: number; startPY: number; cellX: number; cellY: number; hit: number; longTimer: number }
		| { kind: "pan"; startPX: number; startPY: number; scrollL: number; scrollT: number }
		| { kind: "pinch"; startDist: number; startZoom: number; startMidX: number; startMidY: number; scrollL: number; scrollT: number };
	let drag: Drag | null = null;
	const activePointers = new Map<number, { x: number; y: number }>();
	const eraseAt = (d: Extract<Drag, { kind: "erase" }>, cellX: number, cellY: number): void => {
		const hit = hitAt(cellX, cellY);
		if (hit < 0) return;
		if (!d.historyPushed) { pushHistory(); d.historyPushed = true; }
		manual.placements.splice(hit, 1);
		manual.selected = -1;
		manual.selectedSet = [];
		refreshManual();
	};
	canvas.addEventListener("pointerdown", (e) => {
		try { canvas.setPointerCapture(e.pointerId); } catch { /* 合成イベント等では掴めないことがある */ }
		activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
		if (activePointers.size === 2) {
			// 2本指: 編集ドラッグを中止してパン+ピンチへ切り替える
			if (drag?.kind === "maybe") window.clearTimeout(drag.longTimer);
			ghost = null;
			rangeRect = null;
			const pts = [...activePointers.values()];
			drag = {
				kind: "pinch",
				startDist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
				startZoom: manual.zoom,
				startMidX: (pts[0].x + pts[1].x) / 2,
				startMidY: (pts[0].y + pts[1].y) / 2,
				scrollL: box.scrollLeft,
				scrollT: box.scrollTop,
			};
			if (mode === "manual") refreshManual();
			else refreshAutoView();
			return;
		}
		if (activePointers.size > 2) return;
		const cell = cellFromEvent(e);
		manualMessage("");
		if (mode === "manual" && manual.eraseMode) {
			drag = { kind: "erase", historyPushed: false };
			eraseAt(drag, cell.x, cell.y);
			return;
		}
		if (mode === "manual" && manual.rangeMode) {
			drag = { kind: "range", startX: cell.x, startY: cell.y };
			rangeRect = { x0: cell.x, y0: cell.y, x1: cell.x, y1: cell.y };
			refreshManual();
			return;
		}
		if (mode === "manual" && manual.armed && isConveyorFacility(manual.armed) && manual.armed.w === 1 && manual.armed.h === 1) {
			const state = { historyPushed: false };
			const stroke = new BeltStroke(
				manual.placements,
				manual.armed,
				manual.armedRotation,
				manual.armedPattern,
				() => {
					if (!state.historyPushed) { pushHistory(); state.historyPushed = true; }
				},
			);
			drag = { kind: "belt", stroke };
			manual.selectedSet = [];
			stroke.start(cell.x, cell.y);
			manual.selected = stroke.lastCreated ? manual.placements.indexOf(stroke.lastCreated) : -1;
			refreshManual();
			return;
		}
		// 既定/配置予定: まず「maybe」。動けばパン、長押しで施設を掴む、離せばタップ
		const hit = mode === "manual" && manual.armed ? -1 : hitAt(cell.x, cell.y);
		if (mode === "manual" && manual.armed) {
			const o = centeredOrigin(manual.armed, manual.armedRotation, cell.x, cell.y);
			ghost = { ...o, ok: canPlace(manual.placements, manual.armed, o.x, o.y, manual.armedRotation) };
			refreshManual();
		}
		const longTimer = window.setTimeout(() => {
			// 長押し移動は手動編集だけ。自動設計側はパンと選択のみ
			if (mode !== "manual" || drag?.kind !== "maybe" || hit < 0) return;
			const indices = manual.selectedSet.includes(hit) && manual.selectedSet.length > 1 ? [...manual.selectedSet] : [hit];
			manual.selected = hit;
			if (indices.length === 1) manual.selectedSet = [];
			drag = { kind: "move", indices, startCellX: cell.x, startCellY: cell.y, lastDX: 0, lastDY: 0, historyPushed: false };
			if (navigator.vibrate) navigator.vibrate(15);
			manualMessage(indices.length > 1 ? `${indices.length}件を移動中` : "移動中（離すと確定）");
			refreshManual();
		}, 350);
		drag = { kind: "maybe", startPX: e.clientX, startPY: e.clientY, cellX: cell.x, cellY: cell.y, hit, longTimer };
	});
	canvas.addEventListener("pointermove", (e) => {
		if (activePointers.has(e.pointerId)) activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
		if (!drag) return;
		const cell = cellFromEvent(e);
		if (drag.kind === "pinch" && activePointers.size >= 2) {
			const pts = [...activePointers.values()];
			const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
			const midX = (pts[0].x + pts[1].x) / 2;
			const midY = (pts[0].y + pts[1].y) / 2;
			manual.zoom = Math.min(3, Math.max(0.5, (drag.startZoom * dist) / drag.startDist));
			applyZoom();
			box.scrollLeft = drag.scrollL - (midX - drag.startMidX);
			box.scrollTop = drag.scrollT - (midY - drag.startMidY);
			updateToolbar();
			return;
		}
		if (drag.kind === "belt") {
			drag.stroke.moveTo(cell.x, cell.y);
			manual.selected = drag.stroke.lastCreated ? manual.placements.indexOf(drag.stroke.lastCreated) : -1;
			refreshManual();
		}
		else if (drag.kind === "erase") eraseAt(drag, cell.x, cell.y);
		else if (drag.kind === "range") {
			rangeRect = { x0: drag.startX, y0: drag.startY, x1: cell.x, y1: cell.y };
			refreshManual();
		} else if (drag.kind === "move") {
			const dx = cell.x - drag.startCellX - drag.lastDX;
			const dy = cell.y - drag.startCellY - drag.lastDY;
			if ((dx !== 0 || dy !== 0) && canPlaceGroup(drag.indices, dx, dy)) {
				if (!drag.historyPushed) { pushHistory(); drag.historyPushed = true; }
				for (const idx of drag.indices) {
					manual.placements[idx].x += dx;
					manual.placements[idx].y += dy;
				}
				drag.lastDX += dx;
				drag.lastDY += dy;
				refreshManual();
			}
		} else if (drag.kind === "maybe") {
			const dx = e.clientX - drag.startPX;
			const dy = e.clientY - drag.startPY;
			if (Math.abs(dx) + Math.abs(dy) > 8) {
				window.clearTimeout(drag.longTimer);
				ghost = null;
				drag = { kind: "pan", startPX: drag.startPX, startPY: drag.startPY, scrollL: box.scrollLeft, scrollT: box.scrollTop };
				if (mode === "manual") refreshManual();
				else refreshAutoView();
			} else if (mode === "manual" && manual.armed) {
				const o = centeredOrigin(manual.armed, manual.armedRotation, cell.x, cell.y);
				ghost = { ...o, ok: canPlace(manual.placements, manual.armed, o.x, o.y, manual.armedRotation) };
				refreshManual();
			}
		} else if (drag.kind === "pan") {
			box.scrollLeft = drag.scrollL - (e.clientX - drag.startPX);
			box.scrollTop = drag.scrollT - (e.clientY - drag.startPY);
		}
	});
	const endPointer = (e: PointerEvent, cancelled: boolean): void => {
		activePointers.delete(e.pointerId);
		if (!drag) { drag = null; return; }
		if (drag.kind === "pinch") {
			if (activePointers.size < 2) drag = null;
			return;
		}
		const cell = cellFromEvent(e);
		if (!cancelled && drag.kind === "maybe") {
			window.clearTimeout(drag.longTimer);
			ghost = null;
			onCanvasTap(cell.x, cell.y);
		} else if (!cancelled && drag.kind === "range" && rangeRect) {
			const x0 = Math.min(rangeRect.x0, rangeRect.x1);
			const x1 = Math.max(rangeRect.x0, rangeRect.x1);
			const y0 = Math.min(rangeRect.y0, rangeRect.y1);
			const y1 = Math.max(rangeRect.y0, rangeRect.y1);
			manual.selectedSet = manual.placements
				.map((pf, i) => ({ r: facilityRect(pf), i }))
				.filter(({ r }) => r.x <= x1 && x0 < r.x + r.w && r.y <= y1 && y0 < r.y + r.h)
				.map(({ i }) => i);
			manual.selected = manual.selectedSet[0] ?? -1;
			manual.rangeMode = false;
			rangeRect = null;
			manualMessage(manual.selectedSet.length > 0 ? "" : "範囲内に施設がありません");
			refreshManual();
		} else {
			if (drag.kind === "maybe") window.clearTimeout(drag.longTimer);
			ghost = null;
			rangeRect = null;
			if (mode === "manual") refreshManual();
			else refreshAutoView();
		}
		drag = null;
	};
	canvas.addEventListener("pointerup", (e) => endPointer(e, false));
	canvas.addEventListener("pointercancel", (e) => endPointer(e, true));
	canvas.addEventListener("wheel", (e) => {
		if (!e.ctrlKey) return;
		e.preventDefault();
		manual.zoom = Math.min(3, Math.max(0.5, manual.zoom * (e.deltaY < 0 ? 1.1 : 0.9)));
		if (mode === "manual") refreshManual();
		else refreshAutoView();
	}, { passive: false });

	// 素材チップ (詳細情報内) のタップで経路ハイライトを切り替える。
	// 要約は再描画で作り直されるため、コンテナ側で受ける
	for (const containerId of ["summary", "layoutSummary"]) {
		el<HTMLDivElement>(containerId).addEventListener("click", (e) => {
			const chip = (e.target as HTMLElement).closest<HTMLButtonElement>(".item-chip");
			if (!chip?.dataset.item) return;
			toggleHighlightItem(chip.dataset.item as ItemId);
			el<HTMLDivElement>("editorStage").scrollIntoView({ behavior: "smooth", block: "start" });
			scrollCanvasToHighlight();
		});
	}
	el<HTMLParagraphElement>("highlightInfo").addEventListener("click", () => {
		highlightItem = null;
		if (mode === "manual") refreshManual();
		else refreshAutoView();
	});
	// 詳細を開いたら素材チップを出す (閉じている間は解析しない)
	el<HTMLDetailsElement>("manualMore").addEventListener("toggle", () => {
		if (mode === "manual" && el<HTMLDetailsElement>("manualMore").open) refreshManual();
	});

	updateToolbar();
	updateInfoChip();
	void design();
};
