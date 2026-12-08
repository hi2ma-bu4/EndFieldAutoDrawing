import { RECIPES, getMachine, itemName, AGREEMENT_CORE, PROTOCOL_STASH, type ItemId, type Recipe } from "../src/data";
import { planProduction, type ProductionPlan } from "../src/engine";
import { auditLayout } from "../src/audit";
import { buildLayout, type LayoutResult } from "../src/layout";

/*
 * 検証スイープ (拡大版)
 *
 * 全生産可能アイテム x 代表レート (基本単位x1 / x2 / 非釣合) を
 * エンジン -> レイアウト -> 厳密監査に通し、問題を種類別に集計する。
 *
 * 問題は2カテゴリに分けて数える:
 *   (ア) 物理的上限の診断: 単一の協約核心の供給ポート容量を超える規模。
 *        診断そのものが正しい挙動であり、そのケースで付随する未供給等の
 *        問題は容量超過の帰結として分離する。
 *   (イ) ソルバーの問題: 容量の範囲内で発生した未達・違反。
 *
 * 大規模ケース (機械100台超) はレイアウト生成が分単位に膨らむため、
 * 容量超過が確定している場合に限りレイアウトを省略し、診断対象として数える。
 */

const CORE_PORTS = AGREEMENT_CORE.outputs.length;
const LAYOUT_MACHINE_LIMIT = 100;

/** 計画が必要とする核心供給スロット数 (レイアウト側の算出と同一: 機械ごとに 0.5/s 単位で切り上げ) */
function supplySlotsNeeded(plan: ProductionPlan): number {
	let slots = 0;
	for (const rp of plan.recipes) {
		const recipe: Recipe = rp.recipe;
		const perMachine = recipe.producedCount / recipe.processingTime;
		for (const ing of recipe.ingredients) {
			const raw = plan.rawInputs.find((r) => r.item === ing.itemId);
			if (!raw) continue;
			const perInstance = (ing.count / recipe.producedCount) * perMachine * rp.utilization;
			slots += rp.count * Math.ceil(perInstance / 0.5 - 1e-9);
		}
	}
	return slots;
}

/** 問題文を種類キーに正規化する (座標・数値・アイテム名を落として集計可能にする) */
function problemKind(message: string): string {
	if (message.includes("供給ポート容量を超えています")) return "核心容量超過の診断";
	if (message.includes("物理的に未供給の機械")) return "物理的に未供給の機械";
	if (message.includes("ブリッジ") && message.includes("実フローがありません")) return "ブリッジ軸に実フローなし";
	if (message.includes("段間接続を配置できませんでした")) return "段間接続の配置失敗";
	if (message.includes("材料が不足しています")) return "材料不足 (供給フロー不足)";
	if (message.includes("余りの搬出ラインを配置できませんでした")) return "余り搬出ラインの配置失敗";
	if (message.includes("搬入接続を配置できませんでした")) return "搬入接続の配置失敗";
	if (message.includes("鉱石供給ラインを配置できませんでした")) return "鉱石供給ラインの配置失敗";
	if (message.includes("機械を配置できませんでした")) return "機械の配置失敗";
	if (message.includes("占有")) return "占有違反";
	if (message.includes("範囲外")) return "範囲外違反";
	return message.replace(/\(.*?\)/g, "").replace(/[0-9]+/g, "N").slice(0, 60);
}

interface CaseOutcome {
	label: string;
	/** 容量超過ケースか (診断が正しい挙動) */
	overCapacity: boolean;
	/** レイアウトを省略したか */
	skipped: boolean;
	problems: string[];
}

const outcomes: CaseOutcome[] = [];

function runCase(label: string, plan: ProductionPlan): CaseOutcome {
	const slots = supplySlotsNeeded(plan);
	const overCapacity = slots > CORE_PORTS;
	if (overCapacity && plan.totalMachines > LAYOUT_MACHINE_LIMIT) {
		console.log(`\n=== ${label} ===`);
		console.log(`  機械 ${plan.totalMachines}台 / 電力 ${plan.totalPower} / 供給スロット必要 ${slots} 本 > 核心ポート ${CORE_PORTS} 本`);
		console.log(`  -> 容量超過が確定している大規模ケースのためレイアウト省略 (診断対象)`);
		return { label, overCapacity, skipped: true, problems: [] };
	}
	const result = buildLayout(plan);
	const errors = auditLayout(result);
	const stageConns = result.connections.filter((c) => c.kind === "stage");
	console.log(`\n=== ${label} ===`);
	console.log(`  機械 ${result.plan.totalMachines}台 / 電力 ${result.plan.totalPower} / 面積 ${result.width}x${result.height}=${result.width * result.height}マス`);
	console.log(`  送電設備 ${result.pylons.length}基 (${result.pylons.map((p) => p.facility.name).join(", ") || "なし"})`);
	console.log(`  段間接続 ${stageConns.length}件 (最長ベルト ${result.maxBeltRun}マス, 横引き例外 ${result.horizontalRunCount}件)`);
	console.log(`  接続内訳: 供給 ${result.connections.filter((c) => c.kind === "supply").length} / 搬入 ${result.connections.filter((c) => c.kind === "delivery").length} / 余り ${result.connections.filter((c) => c.kind === "surplus").length}`);
	if (overCapacity) console.log(`  ※ 供給スロット必要 ${slots} 本 > 核心ポート ${CORE_PORTS} 本 (容量超過ケース)`);
	if (errors.length > 0) {
		console.log(`  !! 問題 ${errors.length}件:`);
		for (const e of errors.slice(0, 10)) console.log(`     - ${e}`);
		if (errors.length > 10) console.log(`     ... 他 ${errors.length - 10}件`);
	}
	return { label, overCapacity, skipped: false, problems: errors };
}

let targetErrors = 0;

/* ---------------- 検証ターゲット: 中容量 (従来基準) ---------------- */
{
	const plan = planProduction("SC Valley Battery", 6);
	const result = buildLayout(plan);
	const errors = auditLayout(result);
	console.log(`\n=== 検証ターゲット: 中容量谷地バッテリー 6個/分 ===`);
	console.log(`  機械 ${result.plan.totalMachines}台 / 電力 ${result.plan.totalPower} / 面積 ${result.width}x${result.height}=${result.width * result.height}マス`);
	console.log(`  送電設備 ${result.pylons.length}基 (${result.pylons.map((p) => p.facility.name).join(", ") || "なし"})`);
	if (errors.length > 0) {
		console.log(`  !! 問題 ${errors.length}件:`);
		for (const e of errors.slice(0, 10)) console.log(`     - ${e}`);
		targetErrors += errors.length;
	}
	const counts = new Map<string, number>();
	for (const rp of plan.recipes) counts.set(rp.recipe.machineId, rp.count);
	const expect: [string, number][] = [
		["Packaging Unit", 1],
		["Fitting Unit", 2],
		["Shredding Unit", 3],
		["Refining Unit", 2],
	];
	for (const [machineId, n] of expect) {
		if (counts.get(machineId) !== n) {
			console.log(`  !! 台数不一致: ${machineId} 期待 ${n} 実際 ${counts.get(machineId)}`);
			targetErrors++;
		}
	}
	if (plan.totalPower !== 85) {
		console.log(`  !! 電力不一致: 期待 85 実際 ${plan.totalPower}`);
		targetErrors++;
	}
	const pylonCount = result.pylons.filter((p) => p.facility.id === "Electric Pylon").length;
	if (pylonCount !== 1 || result.pylons.length !== 1) {
		console.log(`  !! 送電スタンド: 期待 1基 実際 ${result.pylons.length}基`);
		targetErrors++;
	}
	console.log(`  機械配置:`);
	for (const m of result.machines) {
		console.log(`    ${getMachine(m.recipe.machineId).name} (${itemName(m.recipe.producedItemId)}) stage=${m.stage} at (${m.x},${m.y}) 稼働率 ${Math.round(m.utilization * 100)}%`);
	}
	console.log(`  核心 at (${result.core.x},${result.core.y}), 送電: ${result.pylons.map((p) => `${p.facility.name}@(${p.x},${p.y})`).join(" ")}`);
}

/* ---------------- 検証ターゲット: 植物ループ ---------------- */
{
	// 植物は外部搬入ではなく採種機+栽培機のループで自立する。
	// ループ単体と、ループを上流に持つ製品の両方で監査0件を期待する。
	for (const [item, rate] of [["Sandleaf", 30], ["Sandleaf Powder", 90]] as const) {
		const plan = planProduction(item, rate);
		if (plan.rawInputs.length > 0) {
			console.log(`  !! 植物ループ: ${itemName(item)} に原料搬入が含まれています (${plan.rawInputs.map((r) => itemName(r.item)).join(", ")})`);
			targetErrors++;
		}
		const outcome = runCase(`検証ターゲット: 植物ループ ${itemName(item)} ${rate}個/分`, plan);
		outcomes.push(outcome);
		if (outcome.problems.length > 0) targetErrors += outcome.problems.length;
	}
}

/* ---------------- 検証ターゲット: 種そのものが目標のループ ---------------- */
{
	// ループ内部のアイテム (種) が目標の場合も、基本単位は原始ベクトル
	// 採種機1 + 栽培機1 = 2台 (正味 30個/分・両機稼働率100%) でなければ
	// ならない。目標レシピの定格出力をアンカーに伝播すると単位が2倍に
	// 膨らむ回帰があったため、ここで固定する。
	const plan = planProduction("Sandleaf Seed", 30);
	console.log(`\n=== 検証ターゲット: サンドリーフの種 30個/分 (基本単位) ===`);
	console.log(`  機械 ${plan.totalMachines}台 / 電力 ${plan.totalPower} / 単位レート ${plan.unitRate * 60}個/分 / 釣り合い ${plan.balanced}`);
	if (!plan.balanced || plan.balancedScale !== 1) {
		console.log(`  !! 種の基本単位が釣り合いになっていません`);
		targetErrors++;
	}
	if (Math.abs(plan.unitRate - 0.5) > 1e-9) {
		console.log(`  !! 単位レート不一致: 期待 30個/分 実際 ${plan.unitRate * 60}個/分`);
		targetErrors++;
	}
	if (plan.totalMachines !== 2) {
		console.log(`  !! 総台数不一致: 期待 2 実際 ${plan.totalMachines}`);
		targetErrors++;
	}
	const expectSeed: [string, number][] = [
		["Seed-Picking Unit", 1],
		["Planting Unit", 1],
	];
	for (const [machineId, n] of expectSeed) {
		const rp = plan.recipes.find((r) => r.recipe.machineId === machineId);
		if (!rp || rp.count !== n || rp.utilization !== 1 || rp.surplusRate !== 0) {
			console.log(`  !! 台数不一致: ${machineId} 期待 x${n} 稼働率100% 実際 x${rp?.count ?? 0} 稼働率 ${rp?.utilization ?? "-"}`);
			targetErrors++;
		}
	}
	if (plan.rawInputs.length > 0) {
		console.log(`  !! 種ループに原料搬入が含まれています`);
		targetErrors++;
	}
	const outcome = runCase("サンドリーフの種 30個/分 (レイアウト)", plan);
	outcomes.push(outcome);
	if (outcome.problems.length > 0) targetErrors += outcome.problems.length;
}

/* ---------------- 検証ターゲット: 種 6個/分 (単位未満・循環枯渇の回帰) ---------------- */
{
	// 要求レートは最低値: 単位未満の要求には最小の釣り合い単位をそのまま
	// 出すのが正解 (種なら採種機1+栽培機1が稼働率100%で回り、出力
	// 30個/分 >= 要求 6個/分)。かつては exact に合わせようとして
	// 稼働率を絞り、ループ構成員の「定格 - 実効」を余りとして切り出した
	// ため、不要な貯蔵箱が召喚され、種が三股・サンドリーフが二股に
	// 割れて循環への戻りが赤字になり、ループが枯渇する配分になった。
	// ここでは「単位がそのまま稼働・余りなし・貯蔵箱なし・分岐は循環
	// ペア+正味出力のみ・戻りが消費と一致し赤字でない」ことを固定する。
	const plan = planProduction("Sandleaf Seed", 6);
	console.log(`\n=== 検証ターゲット: サンドリーフの種 6個/分 (単位未満) ===`);
	console.log(`  機械 ${plan.totalMachines}台 / 釣り合い ${plan.balanced} x${plan.balancedScale} / 出力 ${plan.outputRate * 60}個/分 (要求 ${plan.requestedRate * 60}個/分以上) / 余り ${plan.surplus.length}件`);
	if (plan.totalMachines !== 2) {
		console.log(`  !! 総台数不一致: 期待 2 実際 ${plan.totalMachines}`);
		targetErrors++;
	}
	if (!plan.balanced || plan.balancedScale !== 1) {
		console.log(`  !! 単位未満の要求には基本単位そのもの (釣り合い x1) を出すはずです`);
		targetErrors++;
	}
	if (Math.abs(plan.outputRate - 0.5) > 1e-9 || plan.outputRate < plan.requestedRate) {
		console.log(`  !! 出力レート不一致: 期待 30個/分 (要求以上) 実際 ${plan.outputRate * 60}個/分`);
		targetErrors++;
	}
	if (plan.surplus.length > 0) {
		console.log(`  !! 余りが発生しています: ${plan.surplus.map((s) => `${itemName(s.item)} ${s.rate}/s`).join(", ")}`);
		targetErrors++;
	}
	for (const rp of plan.recipes) {
		if (rp.surplusRate !== 0) {
			console.log(`  !! 余りが付いています: ${getMachine(rp.recipe.machineId).name} surplusRate=${rp.surplusRate}`);
			targetErrors++;
		}
		if (rp.utilization !== 1) {
			console.log(`  !! 稼働率不一致: ${getMachine(rp.recipe.machineId).name} 期待 100% 実際 ${rp.utilization * 100}%`);
			targetErrors++;
		}
	}
	const result = buildLayout(plan);
	if (result.facilities.some((f) => f.facility === PROTOCOL_STASH)) {
		console.log(`  !! 不要な協約貯蔵箱が配置されています`);
		targetErrors++;
	}
	const sumFlow = (kind: string, item: ItemId): number =>
		result.connections.filter((c) => c.kind === kind && c.item === item).reduce((acc, c) => acc + c.flow, 0);
	if (result.connections.some((c) => c.kind === "surplus")) {
		console.log(`  !! 余り接続が引かれています: ${result.connections.filter((c) => c.kind === "surplus").length}件`);
		targetErrors++;
	}
	// 循環収支: 各機械の消費 (稼働率ベース) に対し、戻りリンクの流量が
	// 不足していないこと (赤字 = 枯渇)。種の消費は栽培機、植物の消費は採種機。
	const planter = plan.recipes.find((r) => r.recipe.machineId === "Planting Unit")!;
	const picker = plan.recipes.find((r) => r.recipe.machineId === "Seed-Picking Unit")!;
	const seedConsumption = planter.utilization * (planter.recipe.producedCount / planter.recipe.processingTime) * (1 / planter.recipe.producedCount);
	const plantConsumption = picker.utilization * (picker.recipe.producedCount / picker.recipe.processingTime) * (1 / picker.recipe.producedCount);
	const seedReturn = sumFlow("stage", "Sandleaf Seed");
	const plantReturn = sumFlow("stage", "Sandleaf");
	const netDelivery = sumFlow("delivery", "Sandleaf Seed");
	console.log(`  循環収支: 種の戻り ${seedReturn.toFixed(4)}/s (栽培機の消費 ${seedConsumption.toFixed(4)}/s), 植物の戻り ${plantReturn.toFixed(4)}/s (採種機の消費 ${plantConsumption.toFixed(4)}/s), 正味搬出 ${netDelivery.toFixed(4)}/s`);
	if (seedReturn < seedConsumption - 1e-9 || plantReturn < plantConsumption - 1e-9) {
		console.log(`  !! 循環への戻りが赤字です (種 ${seedReturn - seedConsumption}/s, 植物 ${plantReturn - plantConsumption}/s)`);
		targetErrors++;
	}
	if (Math.abs(netDelivery - plan.outputRate) > 1e-9 || netDelivery < plan.requestedRate) {
		console.log(`  !! 正味搬出不一致: 期待 ${plan.outputRate}/s (要求 ${plan.requestedRate}/s 以上) 実際 ${netDelivery}/s`);
		targetErrors++;
	}
	const outcome = runCase("サンドリーフの種 6個/分 (単位未満・レイアウト)", plan);
	outcomes.push(outcome);
	if (outcome.problems.length > 0) targetErrors += outcome.problems.length;
}

/* ---------------- 検証ターゲット: 大容量谷地バッテリー ---------------- */
{
	const plan = planProduction("HC Valley Battery", 18);
	console.log(`\n=== 検証ターゲット: 大容量谷地バッテリー 18個/分 (基本単位) ===`);
	console.log(`  機械 ${plan.totalMachines}台 / 電力 ${plan.totalPower} / 釣り合い ${plan.balanced}`);
	for (const rp of plan.recipes) {
		console.log(`    ${getMachine(rp.recipe.machineId).name} (${itemName(rp.recipe.producedItemId)}) x${rp.count} 稼働率 ${Math.round(rp.utilization * 100)}%`);
	}
	console.log(`  原料: ${plan.rawInputs.map((r) => `${itemName(r.item)} ${r.rate * 60}個/分`).join(", ")}`);
	// 基本単位の構成 (調査済みのゲームデータから導出される釣り合い単位)
	const expectCounts: [string, string, number][] = [
		["Packaging Unit", "HC Valley Battery", 3],
		["Fitting Unit", "Steel Part", 6],
		["Grinding Unit", "Dense Originium Powder", 9],
		["Grinding Unit", "Dense Ferrium Powder", 6],
		["Refining Unit", "Steel", 6],
		["Refining Unit", "Ferrium", 12],
		["Shredding Unit", "Originium Powder", 18],
		["Shredding Unit", "Ferrium Powder", 12],
		["Shredding Unit", "Sandleaf Powder", 5],
		["Planting Unit", "Sandleaf", 10],
		["Seed-Picking Unit", "Sandleaf Seed", 5],
	];
	for (const [machineId, produced, n] of expectCounts) {
		const rp = plan.recipes.find((r) => r.recipe.machineId === machineId && r.recipe.producedItemId === produced);
		if (!rp || rp.count !== n) {
			console.log(`  !! 台数不一致: ${machineId} (${produced}) 期待 ${n} 実際 ${rp?.count ?? 0}`);
			targetErrors++;
		}
	}
	if (plan.totalMachines !== 92) {
		console.log(`  !! 総台数不一致: 期待 92 実際 ${plan.totalMachines}`);
		targetErrors++;
	}
	if (plan.totalPower !== 1445) {
		console.log(`  !! 電力不一致: 期待 1445 実際 ${plan.totalPower}`);
		targetErrors++;
	}
	if (!plan.balanced || plan.recipes.some((rp) => rp.utilization !== 1)) {
		console.log(`  !! 基本単位が釣り合っていません`);
		targetErrors++;
	}
	// 単一核心では供給ポート容量を超えるため、レイアウトは容量診断を出すことが正しい挙動。
	const outcome = runCase("大容量谷地バッテリー 18個/分 (レイアウト)", plan);
	outcomes.push(outcome);
	if (!outcome.problems.some((p) => p.includes("供給ポート容量を超えています"))) {
		console.log(`  !! 核心容量超過の診断が出ていません`);
		targetErrors++;
	}
}

/* ---------------- スイープ ---------------- */
{
	const targets = [...new Set(RECIPES.map((r) => r.producedItemId))] as ItemId[];
	console.log(`\n=== スイープ: ${targets.length}アイテム x 3レート ===`);
	for (const target of targets) {
		const unitPlan = planProduction(target, 60); // 仮レートで基本単位を調べる
		const unitPerMin = unitPlan.unitRate * 60;
		const rates: [string, number][] = [
			["単位x1", unitPerMin],
			["単位x2", unitPerMin * 2],
			// 要求は最低値: 端数の要求は次の整数倍へ切り上げた釣り合い構成になる
			["端数→x2", unitPerMin * 1.5 + 1],
		];
		for (const [label, rate] of rates) {
			const plan = planProduction(target, rate);
			outcomes.push(runCase(`${itemName(target)} ${rate.toFixed(1)}個/分 (${label})`, plan));
		}
	}
}

/* ---------------- 集計 ---------------- */
{
	const kindCounts = new Map<string, number>();
	const kindCountsCapacity = new Map<string, number>();
	let solverProblems = 0;
	let capacityProblems = 0;
	let capacityCases = 0;
	let skippedCases = 0;
	let cleanCases = 0;
	for (const o of outcomes) {
		if (o.skipped) {
			skippedCases++;
			capacityCases++;
			continue;
		}
		if (o.overCapacity) capacityCases++;
		if (o.problems.length === 0) cleanCases++;
		for (const p of o.problems) {
			const kind = problemKind(p);
			if (o.overCapacity) {
				capacityProblems++;
				kindCountsCapacity.set(kind, (kindCountsCapacity.get(kind) ?? 0) + 1);
			} else {
				solverProblems++;
				kindCounts.set(kind, (kindCounts.get(kind) ?? 0) + 1);
			}
		}
	}
	console.log(`\n==== 集計 ====`);
	console.log(`  ケース総数: ${outcomes.length} (うち容量超過 ${capacityCases}件, レイアウト省略 ${skippedCases}件, 問題0件 ${cleanCases}件)`);
	console.log(`  (ア) 物理的上限 (容量超過ケースで発生した問題): ${capacityProblems}件`);
	for (const [kind, n] of [...kindCountsCapacity.entries()].sort((a, b) => b[1] - a[1])) {
		console.log(`      ${kind}: ${n}件`);
	}
	console.log(`  (イ) ソルバーの問題 (容量範囲内のケース): ${solverProblems}件`);
	for (const [kind, n] of [...kindCounts.entries()].sort((a, b) => b[1] - a[1])) {
		console.log(`      ${kind}: ${n}件`);
	}
	console.log(`  検証ターゲットの不一致: ${targetErrors}件`);
	console.log(`\n==== 合計: ソルバーの問題 ${solverProblems}件 / 容量超過に伴う問題 ${capacityProblems}件 / ターゲット不一致 ${targetErrors}件 ====`);
	process.exit(solverProblems + targetErrors > 0 ? 1 : 0);
}
