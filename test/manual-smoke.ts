/**
 * 手動編集モード (manual.ts) の検証:
 * - 自動設計 -> export -> import の往復で配置が完全復元されること
 * - 自動設計の配置が整合性チェックでエラー0件であること
 * - 壊れた配置 (重なり・未接続・電力不足・素材違い) を検出できること
 * - 機械同士の直接隣接 (コンベア無し) が接続として扱われないこと
 * - ブリッジが運ばない側への接続 (出力側への流入・入力側からの流出) が
 *   接続として扱われないこと (ブリッジの接続モデル厳密化の回帰)
 * - ユーザーの最小構成 (実データ) が整合性チェック 0 件であること
 */
import * as fs from "node:fs";
import type { PlacedFacility } from "../src/data";
import { planProduction } from "../src/engine";
import { buildLayout } from "../src/layout";
import { canPlace, checkIntegrity, exportLayout, getFacilityById, importLayout, type CheckIssue } from "../src/manual";

let failures = 0;
function assert(cond: boolean, message: string): void {
	if (cond) {
		console.log(`  ok: ${message}`);
	} else {
		console.log(`  !! NG: ${message}`);
		failures++;
	}
}

function pf(id: string, x: number, y: number, rotation: 0 | 90 | 180 | 270 = 0, pattern?: number): PlacedFacility {
	const facility = getFacilityById(id);
	if (!facility) throw new Error(`unknown facility ${id}`);
	const placed: PlacedFacility = { facility, x, y, rotation };
	if (pattern !== undefined) placed.conveyorPatternIndex = pattern;
	return placed;
}

function samePlacements(a: readonly PlacedFacility[], b: readonly PlacedFacility[]): boolean {
	if (a.length !== b.length) return false;
	return a.every((p, i) => {
		const q = b[i];
		return p.facility.id === q.facility.id && p.x === q.x && p.y === q.y && p.rotation === q.rotation && (p.conveyorPatternIndex ?? 0) === (q.conveyorPatternIndex ?? 0);
	});
}

const hasIssue = (issues: CheckIssue[], category: CheckIssue["category"], facilityIdx?: number, textIncludes?: string): boolean =>
	issues.some(
		(i) =>
			i.severity === "error" &&
			i.category === category &&
			(facilityIdx === undefined || i.facilities.includes(facilityIdx)) &&
			(textIncludes === undefined || i.message.includes(textIncludes)),
	);

/* ---------------- 往復確認 ---------------- */
console.log("=== export/import 往復 ===");
{
	const plan = planProduction("SC Valley Battery", 6);
	const layout = buildLayout(plan);
	const placements = layout.facilities;
	const issues = checkIntegrity(placements, "SC Valley Battery");
	const exported = exportLayout(placements, { itemId: "SC Valley Battery", ratePerMin: 6 }, issues.length);
	assert(exported.version === 1, "export version が 1");
	assert(exported.target.itemId === "SC Valley Battery" && exported.target.ratePerMin === 6, "export target が保持される");
	assert(exported.summary.checkProblems === issues.length, "export summary にチェック問題件数が入る");
	assert(exported.summary.totalFacilities === placements.length, "export summary の施設数が一致");
	const json = JSON.stringify(exported);
	const restored = importLayout(JSON.parse(json));
	assert(samePlacements(placements, restored.placements), `配置が完全復元される (${placements.length}件)`);
	assert(restored.target.itemId === "SC Valley Battery", "import で target が復元される");
}

/* ---------------- 自動設計の整合性 ---------------- */
console.log("=== 自動設計 (中容量谷地バッテリー 6個/分) の整合性チェック ===");
{
	const plan = planProduction("SC Valley Battery", 6);
	const layout = buildLayout(plan);
	const issues = checkIntegrity(layout.facilities, "SC Valley Battery");
	for (const i of issues) {
		console.log(`  [${i.severity}/${i.category}] ${i.message}`);
	}
	const errors = issues.filter((i) => i.severity === "error");
	assert(errors.length === 0, `自動設計の配置にエラーが無い (実際 ${errors.length}件)`);
}

/* ---------------- canPlace ---------------- */
console.log("=== canPlace ===");
{
	const placements = [pf("Refining Unit", 0, 0), pf("Agreement Core", 10, 0)];
	const refining = getFacilityById("Refining Unit")!;
	const core = getFacilityById("Agreement Core")!;
	assert(!canPlace(placements, refining, 1, 1, 0), "重なる配置は置けない");
	assert(canPlace(placements, refining, 5, 0, 0), "空きマスには置ける");
	assert(!canPlace(placements, core, 30, 30, 0), "協約核心は2つ目を置けない");
	assert(canPlace(placements, refining, 0, 0, 0, 0), "自分自身を除外すれば同じ場所も可 (移動用)");
}

/* ---------------- import の検証 ---------------- */
console.log("=== import の検証 ===");
{
	const overlapping = {
		version: 1,
		target: { itemId: null, ratePerMin: null },
		placements: [
			{ facilityId: "Refining Unit", x: 0, y: 0, rotation: 0 },
			{ facilityId: "Shredding Unit", x: 1, y: 1, rotation: 0 },
		],
	};
	let threw = false;
	try {
		importLayout(overlapping);
	} catch {
		threw = true;
	}
	assert(threw, "重なりのある import は拒否される");

	const unknown = { version: 1, placements: [{ facilityId: "No Such Facility", x: 0, y: 0, rotation: 0 }] };
	threw = false;
	try {
		importLayout(unknown);
	} catch {
		threw = true;
	}
	assert(threw, "不明な施設IDの import は拒否される");
}

/* ---------------- 壊れた配置の検出 ---------------- */
console.log("=== 壊れた配置の検出 ===");
{
	// 重なり
	const overlapping = [pf("Refining Unit", 0, 0), pf("Shredding Unit", 1, 1)];
	const issues1 = checkIntegrity(overlapping);
	assert(hasIssue(issues1, "occupancy"), "重なりが占有エラーになる");

	// 単独の機械 (未接続・電力なし・核心なし)
	const lone = [pf("Refining Unit", 0, 0)];
	const issues2 = checkIntegrity(lone);
	assert(hasIssue(issues2, "connection", 0), "未接続の機械が接続エラーになる");
	assert(hasIssue(issues2, "power", 0), "送電範囲外の機械が電力エラーになる");
	assert(hasIssue(issues2, "completion", undefined, "協約核心が配置されていません"), "核心なしが完結エラーになる");

	// 素材違い: 粉砕機 (源石粉末に確定) の出力が成形機 (紫晶繊維/青鉄塊しか使えない) に届く配置
	// 核心 -> ベルト -> 粉砕機 -> ベルト2マス -> 成形機、と全てコンベア経由で接続する
	// (核心は自身の出力ポートで倉庫から直接搬出する。以前は直接隣接で接続
	//  していたが、それは仕様違反のためテスト側もベルト経由に直した)
	const wrongItem = [
		pf("Shredding Unit", 10, 9), // 0
		pf("Moulding Unit", 10, 14), // 1
		pf("Packaging Unit", 20, 20), // 2
		pf("Agreement Core", 0, 0, 0), // 3: 右壁の出力ポート (8,7) から直接ベルトへ
		pf("Belt Conveyor", 9, 7, 90, 0), // 4: 核心 -> 粉砕機 (左から右へ直進)
		pf("Belt Conveyor", 10, 7, 90, 1), // 5: 左から入って下へ
		pf("Belt Conveyor", 10, 8, 180, 0), // 6: 上から下
		pf("Belt Conveyor", 11, 12, 180, 0), // 7: 粉砕機 -> 成形機 (1マス目)
		pf("Belt Conveyor", 11, 13, 180, 0), // 8: 粉砕機 -> 成形機 (2マス目)
	];
	const issues3 = checkIntegrity(wrongItem);
	for (const i of issues3) console.log(`  [${i.severity}/${i.category}] ${i.message}`);
	assert(hasIssue(issues3, "material", 1, "対応するレシピがありません"), "成形機への素材違い (源石粉末) が検出される");
}

/* ---------------- 直接隣接は接続にならない (バグ回帰) ---------------- */
console.log("=== 直接隣接 (コンベア無し) の扱い ===");
{
	// 製錬炉 (出力=下) の直下に粉砕機 (入力=上) を密着させる。ポートは向かい合うが接続ではない。
	const direct = [pf("Refining Unit", 0, 0), pf("Shredding Unit", 0, 3)];
	const issues = checkIntegrity(direct);
	for (const i of issues) console.log(`  [${i.severity}/${i.category}] ${i.message}`);
	assert(
		issues.some((i) => i.severity === "error" && i.category === "connection" && i.message.includes("直接向かい合っています")),
		"直接隣接が専用の接続エラーで指摘される",
	);
	assert(hasIssue(issues, "connection", 0, "出力が1つも接続されていません"), "上流 (製錬炉) の出力が未接続として指摘される");
	assert(hasIssue(issues, "connection", 1, "入力が1つも接続されていません"), "下流 (粉砕機) の入力が未接続として指摘される");

	// 間にベルトを1マス挟めば接続になる (ベルトは下向き: 回転180・パターン0)
	const withBelt = [pf("Refining Unit", 0, 0), pf("Belt Conveyor", 1, 3, 180, 0), pf("Shredding Unit", 0, 4)];
	const issues2 = checkIntegrity(withBelt);
	assert(
		!issues2.some((i) => i.message.includes("直接向かい合っています")),
		"ベルトを挟んだ配置では直接隣接エラーが出ない",
	);
	assert(!hasIssue(issues2, "connection", 0, "出力が1つも接続されていません"), "ベルト経由で製錬炉の出力が接続される");
	assert(!hasIssue(issues2, "connection", 2, "入力が1つも接続されていません"), "ベルト経由で粉砕機の入力が接続される");
}

/* ---------------- ブリッジが運ばない側は接続にならない (バグ回帰) ---------------- */
console.log("=== ブリッジの接続モデル (運ばない側への接続) ===");
{
	// ブリッジ (回転0) が運ぶのは 縦軸: 下->上 と 横軸: 左->右 の2方向だけ。
	// 上側は縦軸の「出口」なので、上からベルトで流入しても接続にはならない。
	// 供給元は核心 (-5,-3) の右壁の出力ポート (3,1) から直接ベルトへ。
	const intoOutSide = [
		pf("Agreement Core", -5, -3, 0), // 0
		pf("Belt Conveyor", 4, 1, 90, 1), // 1: 左から入って下へ
		pf("Belt Conveyor", 4, 2, 180, 0), // 2: 上->下
		pf("Belt Conveyor", 4, 3, 180, 0), // 3: 上->下
		pf("Belt Conveyor", 4, 4, 180, 0), // 4: 上->下 (ブリッジの上側 = 出口側へ流入)
		pf("Belt Bridge", 4, 5, 0), // 5
	];
	const issuesA = checkIntegrity(intoOutSide);
	for (const i of issuesA) console.log(`  [${i.severity}/${i.category}] ${i.message}`);
	assert(
		issuesA.some((i) => i.severity === "warning" && i.category === "flow" && i.facilities.includes(4) && i.message.includes("行き止まり")),
		"ブリッジの出口側へ流入するベルトが行き止まりとして指摘される (旧モデルでは接続扱いだった)",
	);

	// ブリッジの出口側から流入し、入力側から流出する「運ばない経路」の先に機械を置いても、
	// 供給が届いたことにはならない (縦軸の正規の入口は下側で、そこには何も無い)。
	const phantomPath = [
		pf("Agreement Core", -5, -3, 0), // 0
		pf("Belt Conveyor", 4, 1, 90, 1), // 1: 左から入って下へ
		pf("Belt Conveyor", 4, 2, 180, 0), // 2: 上->下
		pf("Belt Conveyor", 4, 3, 180, 0), // 3: 上->下
		pf("Belt Conveyor", 4, 4, 180, 0), // 4: 上->下 (ブリッジの出口側へ)
		pf("Belt Bridge", 4, 5, 0), // 5
		pf("Belt Conveyor", 4, 6, 180, 0), // 6: 上->下 (ブリッジの入力側から受けたことになる経路)
		pf("Shredding Unit", 3, 7), // 7: 入力は上側 (4,7) でベルト6と向かい合う
	];
	const issuesB = checkIntegrity(phantomPath);
	for (const i of issuesB) console.log(`  [${i.severity}/${i.category}] ${i.message}`);
	assert(
		hasIssue(issuesB, "completion", undefined, "どの機械にも届いていません"),
		"ブリッジが運ばない経路では供給が機械に届いたことにならない (旧モデルでは届いた扱いだった)",
	);
	assert(
		issuesB.some((i) => i.severity === "warning" && i.category === "flow" && i.facilities.includes(4) && i.message.includes("行き止まり")),
		"ブリッジ手前のベルトが行き止まりとして指摘される",
	);
}

/* ---------------- ユーザーの最小構成 (実データ) ---------------- */
console.log("=== ユーザーの最小構成 (中容量谷地バッテリー 6個/分) ===");
{
	const path = "/home/hatch/workspace/endfield-user-minimal-sc-battery-6.json";
	const data = JSON.parse(fs.readFileSync(path, "utf-8")) as unknown;
	const { placements, target } = importLayout(data);
	assert(placements.length === 79, `ユーザー構成が79件で読み込める (実際 ${placements.length}件)`);
	const issues = checkIntegrity(placements, target.itemId);
	for (const i of issues) console.log(`  [${i.severity}/${i.category}] ${i.message}`);
	// 協約核心は自身のポートで倉庫と直接搬出入するのが実機の構造であり、
	// この手組み構成 (核心へ直接接続) はそのまま正しい。問題0件を期待する。
	// (一時期「搬出入は核心の壁面に付けた搬出口/搬入口経由のみ」と誤解して
	//  直接接続をエラー扱いにしたモデルがあったが、公式説明の確認で誤りと
	//  判明した。搬出口/搬入口は倉庫連結ハブに付ける別系統の入出設備。)
	const errors = issues.filter((i) => i.severity === "error");
	const warnings = issues.filter((i) => i.severity === "warning");
	assert(errors.length === 0, `ユーザー構成にエラーが無い (実際 ${errors.length}件)`);
	assert(warnings.length === 0, `ユーザー構成に警告が無い (実際 ${warnings.length}件)`);
}

/* ---------------- 倉庫連結ハブと搬出口 / 搬入口 ---------------- */
console.log("=== 倉庫連結ハブ (搬出口 / 搬入口の付着先) ===");
{
	// 稼働中のハブ (基礎) に付着した搬出口は供給元になる:
	// 基礎 (0,0) の下辺に搬出口を背面で接し、ベルト2マスで粉砕機へ届ける。
	const hubSource = [
		pf("Depot Bus Port", 0, 0), // 0: ハブ基礎 (4x4)
		pf("Depot Unloader", 1, 4, 0), // 1: 背面 (y=3行) が基礎に接する。ポートは (2,4) 下向き
		pf("Belt Conveyor", 2, 5, 180, 0), // 2: 上->下
		pf("Belt Conveyor", 2, 6, 180, 0), // 3: 上->下
		pf("Shredding Unit", 1, 7), // 4: 入力は上側 (2,7)
	];
	const issuesH = checkIntegrity(hubSource);
	for (const i of issuesH) console.log(`  [${i.severity}/${i.category}] ${i.message}`);
	assert(
		!issuesH.some((i) => i.severity === "error" && i.message.includes("付着していません")),
		"ハブ基礎に付着した搬出口は付着エラーにならない",
	);
	assert(
		!issuesH.some((i) => i.severity === "error" && i.category === "completion" && i.message.includes("どの機械にも届いていません")),
		"ハブ経由の搬出口から粉砕機へ供給が届く",
	);

	// ハブに接していない搬出口は付着エラーになり、供給元にもならない。
	const detached = [pf("Depot Unloader", 5, 4, 0), pf("Shredding Unit", 4, 7)];
	const issuesD = checkIntegrity(detached);
	for (const i of issuesD) console.log(`  [${i.severity}/${i.category}] ${i.message}`);
	assert(
		hasIssue(issuesD, "connection", 0, "倉庫連結ハブに付着していません"),
		"ハブに接していない搬出口が付着エラーになる",
	);

	// 基礎に繋がっていないハブ部品は機能せず、そこに付けた搬出口も機能しない。
	const inactive = [
		pf("Depot Bus Section", 4, 0), // 0: 基礎と接していない部品 (8x4)
		pf("Depot Unloader", 5, 4, 0), // 1: 背面 (y=3行) が部品に接する
	];
	const issuesI = checkIntegrity(inactive);
	for (const i of issuesI) console.log(`  [${i.severity}/${i.category}] ${i.message}`);
	assert(
		hasIssue(issuesI, "connection", 0, "倉庫連結ハブ基礎に接続されていないため機能していません"),
		"基礎に未接続のハブ部品が機能しないものとして指摘される",
	);
	assert(
		hasIssue(issuesI, "connection", 1, "付着先の倉庫連結ハブが"),
		"未稼働ハブに付着した搬出口が機能しないものとして指摘される",
	);

	// 基礎に接続した部品は稼働し、そこに付けた搬入口も付着エラーにならない。
	const chained = [
		pf("Depot Bus Port", 0, 0), // 0: ハブ基礎 (4x4)
		pf("Depot Bus Section", 4, 0), // 1: 基礎の右辺に接する部品 (8x4) = 稼働中
		pf("Depot Loader", 5, 4, 0), // 2: 背面 (y=3行) が部品に接する。ポートは (6,4) 下向き
	];
	const issuesC = checkIntegrity(chained);
	for (const i of issuesC) console.log(`  [${i.severity}/${i.category}] ${i.message}`);
	assert(
		!issuesC.some((i) => i.severity === "error" && (i.message.includes("付着していません") || i.message.includes("機能していません"))),
		"稼働中のハブ部品に付着した搬入口はエラーにならない",
	);
}

console.log(`\n==== manual-smoke: ${failures === 0 ? "全て合格" : `${failures}件の失敗`} ====`);
process.exit(failures > 0 ? 1 : 0);
