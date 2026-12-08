/**
 * 多スタート探索 (buildLayoutOptimized) の smoke テスト。
 *
 * - 検証ターゲット (中容量谷地バッテリー 6個/分) で、厳密監査
 *   (src/audit.ts: 占有・外接・物理接続・ソルバー自己申告) が 0 件であること。
 * - 探索結果がベースライン (単一ビルド) よりデッドスペースで悪化しないこと。
 * - 探索に時間予算の上限が効いていること (同期的に終わる)。
 */
import { auditLayout } from "../src/audit";
import { planProduction } from "../src/engine";
import { buildLayout, buildLayoutOptimized, scoreLayout } from "../src/layout";

let failures = 0;
const check = (cond: boolean, label: string): void => {
	console.log(`${cond ? "ok" : "NG"}: ${label}`);
	if (!cond) failures++;
};

{
	const plan = planProduction("SC Valley Battery", 6);
	const baseline = buildLayout(plan);
	const t0 = Date.now();
	const optimized = buildLayoutOptimized(plan);
	const elapsed = Date.now() - t0;

	const baseScore = scoreLayout(baseline);
	const optScore = scoreLayout(optimized);
	console.log(`ベースライン: デッドスペース(配線除く) ${baseScore[1]} / 供給+搬入 ${baseScore[2]} / 面積 ${baseScore[3]} / 厳密監査 ${baseScore[0]} 件`);
	console.log(`探索結果:     デッドスペース(配線除く) ${optScore[1]} / 供給+搬入 ${optScore[2]} / 面積 ${optScore[3]} (${optimized.width}x${optimized.height}) / 厳密監査 ${optScore[0]} 件 / 送電 ${optimized.pylons.length} 基 / ${elapsed}ms`);

	check(auditLayout(optimized).length === 0, "探索結果が厳密監査を通過する (0件)");
	check(optScore[1]! <= baseScore[1]!, `探索結果のデッドスペース(配線除く)がベースライン以下 (${optScore[1]} <= ${baseScore[1]})`);
	check(optimized.plan.totalMachines === 8 && optimized.plan.totalPower === 85, "機械8台・電力85を維持");
	check(elapsed < 30000, `探索が時間予算内に終わる (${elapsed}ms)`);
}

{
	// 別の基本単位ケースでも厳密監査 0 件を維持すること
	const plan = planProduction("Ferrium Component", 60);
	const unitRate = plan.unitRate * 60;
	const unitPlan = planProduction("Ferrium Component", unitRate);
	const optimized = buildLayoutOptimized(unitPlan, { attempts: 16, maxMs: 10000 });
	const errs = auditLayout(optimized);
	console.log(`青鉄装備部品 単位x1: 面積 ${optimized.width}x${optimized.height} / 厳密監査 ${errs.length} 件`);
	check(errs.length === 0, "青鉄装備部品 (単位x1) の探索結果が厳密監査を通過する");
}

if (failures > 0) {
	console.log(`\n${failures} 件の失敗`);
	process.exit(1);
}
console.log("\n全て合格");
