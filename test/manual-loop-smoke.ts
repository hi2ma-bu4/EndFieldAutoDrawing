/**
 * 手動編集モードの植物ループ (自立循環) 判定の検証:
 * - 手組みしたサンドリーフループ (栽培機+採種機) が未供給エラーにならないこと
 *   (audit.ts の自立ループ認定と同一基準であること)
 * - 素材が閉じていない見せかけの循環 (栽培機 <-> 粉砕機) は従来どおり
 *   未供給 (完結エラー) として検出されること
 * - ソルバー生成の植物ループ配置が、厳密監査と手動チェッカーの両方を
 *   0件で通過すること (audit.ts と manual.ts の判定の一致)
 */
import { auditLayout } from "../src/audit";
import { planProduction } from "../src/engine";
import { buildLayout } from "../src/layout";
import { checkIntegrity, getFacilityById, type CheckIssue } from "../src/manual";
import type { PlacedFacility, Rotation } from "../src/facilities_data";

let failures = 0;
function assert(cond: boolean, message: string): void {
	if (cond) {
		console.log(`  ok: ${message}`);
	} else {
		console.log(`  NG: ${message}`);
		failures++;
	}
}

const belt = (x: number, y: number, pattern: number, rotation: Rotation): PlacedFacility => ({
	facility: getFacilityById("Belt Conveyor")!,
	x,
	y,
	rotation,
	conveyorPatternIndex: pattern,
});
const bridge = (x: number, y: number, rotation: Rotation): PlacedFacility => ({
	facility: getFacilityById("Belt Bridge")!,
	x,
	y,
	rotation,
	conveyorPatternIndex: 0,
});
const fac = (id: string, x: number, y: number, rotation: Rotation): PlacedFacility => ({
	facility: getFacilityById(id)!,
	x,
	y,
	rotation,
});

/* ---------------- 手組みサンドリーフループ ----------------
 * 栽培機 A (0,6) + 採種機 B (0,13) の循環。核心 (8,2) + 搬入口 (14,1)
 * 付きで、搬出口は無し (原料はループ内で自立補充するため不要)。
 * A の正味出力はブリッジで B->A の戻り列を横切り、搬入口へ届く。
 * 送電スタンド (0,11) が両機械をカバーする。 */
console.log("=== 手組みサンドリーフループ ===");
{
	const placements: PlacedFacility[] = [
		fac("Agreement Core", 8, 2, 180),
		fac("Depot Loader", 14, 1, 180),
		fac("Planting Unit", 0, 6, 0),
		fac("Seed-Picking Unit", 0, 13, 0),
		fac("Electric Pylon", 0, 11, 0),
		// A -> B (下向き)
		belt(2, 11, 0, 180),
		belt(2, 12, 0, 180),
		// B -> A (東側 x=6 を回って上へ)
		belt(2, 18, 2, 180),
		belt(3, 18, 0, 90),
		belt(4, 18, 0, 90),
		belt(5, 18, 0, 90),
		belt(6, 18, 2, 90),
		belt(6, 17, 0, 0),
		belt(6, 16, 0, 0),
		belt(6, 15, 0, 0),
		belt(6, 14, 0, 0),
		belt(6, 13, 0, 0),
		belt(6, 11, 0, 0),
		belt(6, 10, 0, 0),
		belt(6, 9, 0, 0),
		belt(6, 8, 0, 0),
		belt(6, 7, 0, 0),
		belt(6, 6, 0, 0),
		belt(6, 5, 2, 0),
		belt(5, 5, 0, 270),
		belt(4, 5, 2, 270),
		// A の正味出力 -> 搬入口 (ブリッジで x=6 の戻り列を横切る)
		belt(4, 11, 0, 180),
		belt(4, 12, 2, 180),
		belt(5, 12, 0, 90),
		bridge(6, 12, 0),
		belt(7, 12, 0, 90),
		belt(8, 12, 0, 90),
		belt(9, 12, 0, 90),
		belt(10, 12, 0, 90),
		belt(11, 12, 0, 90),
		belt(12, 12, 0, 90),
		belt(13, 12, 0, 90),
		belt(14, 12, 0, 90),
		belt(15, 12, 0, 90),
		belt(16, 12, 0, 90),
		belt(17, 12, 2, 90),
		belt(17, 11, 0, 0),
		belt(17, 10, 0, 0),
		belt(17, 9, 0, 0),
		belt(17, 8, 0, 0),
		belt(17, 7, 0, 0),
		belt(17, 6, 0, 0),
		belt(17, 5, 0, 0),
		belt(17, 4, 0, 0),
		belt(17, 3, 0, 0),
		belt(17, 2, 0, 0),
		belt(17, 1, 0, 0),
		belt(17, 0, 2, 0),
		belt(16, 0, 0, 270),
		belt(15, 0, 2, 270),
	];
	const issues = checkIntegrity(placements, "Sandleaf");
	for (const i of issues) console.log(`  [${i.severity}/${i.category}] ${i.message}`);
	assert(issues.length === 0, `手組みサンドリーフループが整合性チェック 0件 (実際 ${issues.length}件)`);
}

/* ---------------- 見せかけの循環 (素材が閉じていない) ----------------
 * 栽培機 A (0,6) <-> 粉砕機 G (0,13) をベルトで往復させた循環。
 * A の材料 (サンドリーフの種) は G の生産物 (サンドリーフ粉末) では
 * まかなえないため自立ループではなく、未供給として検出されなければならない。
 * (素材の不整合による material エラーも併せて出るのは正しい) */
console.log("=== 見せかけの循環 (栽培機 <-> 粉砕機) ===");
{
	const placements: PlacedFacility[] = [
		fac("Agreement Core", 8, 2, 180),
		fac("Depot Loader", 14, 1, 180),
		fac("Planting Unit", 0, 6, 0),
		fac("Shredding Unit", 0, 13, 0),
		fac("Electric Pylon", 6, 10, 0),
		// A -> G (下向き)
		belt(1, 11, 0, 180),
		belt(1, 12, 0, 180),
		// G -> A (東側 x=5 を回って上へ)
		belt(1, 16, 2, 180),
		belt(2, 16, 0, 90),
		belt(3, 16, 0, 90),
		belt(4, 16, 0, 90),
		belt(5, 16, 2, 90),
		belt(5, 15, 0, 0),
		belt(5, 14, 0, 0),
		belt(5, 13, 0, 0),
		belt(5, 12, 0, 0),
		belt(5, 11, 0, 0),
		belt(5, 10, 0, 0),
		belt(5, 9, 0, 0),
		belt(5, 8, 0, 0),
		belt(5, 7, 0, 0),
		belt(5, 6, 0, 0),
		belt(5, 5, 2, 0),
		belt(4, 5, 2, 270),
	];
	const issues = checkIntegrity(placements, "Sandleaf Powder");
	for (const i of issues) console.log(`  [${i.severity}/${i.category}] ${i.message}`);
	assert(
		issues.some((i) => i.severity === "error" && i.category === "completion" && i.message.includes("供給元")),
		"見せかけの循環は供給元の完結エラーとして検出される",
	);
}

/* ---------------- ソルバー生成配置との判定の一致 ---------------- */
console.log("=== ソルバー生成の植物ループ配置 (audit と manual の一致) ===");
{
	const plan = planProduction("Sandleaf", 30);
	const layout = buildLayout(plan);
	const auditErrors = auditLayout(layout);
	assert(auditErrors.length === 0, `サンドリーフ30/分が厳密監査 0件 (実際 ${auditErrors.length}件)`);
	const manualIssues = checkIntegrity(layout.facilities, "Sandleaf");
	for (const i of manualIssues) console.log(`  [${i.severity}/${i.category}] ${i.message}`);
	assert(manualIssues.length === 0, `サンドリーフ30/分が手動チェッカー 0件 (実際 ${manualIssues.length}件)`);
}
{
	// ループの下流に粉砕機がつながる場合 (ループ認定からの到達伝播)
	const plan = planProduction("Sandleaf Powder", 90);
	const layout = buildLayout(plan);
	const auditErrors = auditLayout(layout);
	assert(auditErrors.length === 0, `サンドリーフ粉末90/分が厳密監査 0件 (実際 ${auditErrors.length}件)`);
	const manualIssues = checkIntegrity(layout.facilities, "Sandleaf Powder");
	for (const i of manualIssues) console.log(`  [${i.severity}/${i.category}] ${i.message}`);
	assert(manualIssues.length === 0, `サンドリーフ粉末90/分が手動チェッカー 0件 (実際 ${manualIssues.length}件)`);
}

console.log(`\n==== manual-loop-smoke: ${failures === 0 ? "全て合格" : `${failures}件の失敗`} ====`);
process.exit(failures > 0 ? 1 : 0);
