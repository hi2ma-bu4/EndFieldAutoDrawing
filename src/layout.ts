/**
 * 配置・配線レイアウト。
 *
 * 設計方針 (ユーザーの最小構成から抽出した原則 + フロー優先の考え方):
 * - 優先すべきは「詰めること」ではなくフローの形。各リンクが交差せず短く直進できる
 *   配置を先に決め、機械位置はそれに従属させる。ベルトを通すための隙間を機械間に
 *   作る設計はしない (間にベルトをねじ込むと交差と余分なセルを消費する)。
 * - 機械の回転 (0/90/180/270) を第一級の配置変数とし、出力面と入力面を向かい合わせる
 *   横向きペアで段間1〜2マスの直結を作る。
 * - 機械は消費側 (下段) から順に置き、各生産機械は「置済みの消費者へのリンクが
 *   最も素直に引ける位置」を候補列挙 + 実ルーティング評価で選ぶ (加工クラスタ方式)。
 *
 * 詰まり具合の扱い (ユーザーの優先順位: 外周が小さくデッドスペースが無いこと、
 * 効率は前提条件):
 * - 試行同士の最終評価 (scoreLayout) はデッドスペース (外接矩形内の未使用セル)
 *   の最小化が主軸だが、占有に数えるのは生産施設だけでベルト・ブリッジは
 *   配線として数えない。ベルトを敷けばデッドが減る旧定義では、箱内を長く
 *   通るベルトでデッドを削る解が選ばれる歪みがあった (詳細は scoreLayout)。
 *   外周の寸法や縦横の形そのものは競わない。
 * - ただし逐次配置の候補評価を機械外接や推定面積で辞書式に強くすると、配置が
 *   帯状・塔状の極端な形に落ち、最終面積も供給の到達可能性もかえって悪化した
 *   (実測: 目標ケースで面積 418 -> 700、スイープ問題数も増加)。そのため配置中の
 *   評価はリンクの形を中心とし、外接の拡大は弱い圧力に留める。
 * - 供給・搬入・余りのラインには全体外接 (機械+核心) をソフト矩形として与え、
 *   外側へのはみ出しにコストを掛ける。ラインが肩の内側に寄ることで、
 *   配置本体の外接をラインが押し広げる事態を抑える。
 * - 配置の封鎖防止 (供給は配置評価で試行しないため、到達可能性を別途守る):
 *   原料機械の入力面を下に向けないこと、入力ポート全部または出力ポート全部の
 *   前面セルが施設に埋まる配置を弾くこと、リンクの無い機械による入力面の
 *   全幅封鎖 (前面列・その外側列) を弾くこと。
 * - 協約核心は回転180でクラスタの上に置く。鉱石供給は核心の側面ポートから
 *   縦トランク列を降ろし、対象機械の前面行へ横断フィードする H-V-H 型で
 *   生成する (トランク生成。失敗したスロットだけ従来の個別最短路に
 *   フォールバック)。最終製品の搬入は核心の下面ポートへ集約する。
 *   外周ペナルティは経路の候補生成器として使い、実際に引けた経路同士を
 *   物理コストで比較して最良を選ぶ (外周回りは実際に有利な場合にだけ
 *   選ばれる。2026-12-06 に first-success 方式から是正)。段間リンクの
 *   ポートペア選択も同じ原則で、最初に引けた経路ではなく実コスト最小
 *   の経路を採る。リンクの生産者は配置前にリスト順で決まるため、配置
 *   完了後に未ルーティングリンクの生産者を実コストで再割当てする。
 * - 分流器・合流器は使わない。流量分割は核心の複数出力ポートと
 *   機械の複数入力ポートへの個別割当で吸収する。
 * - 送電スタンドは機械間のデッドスペースを優先して埋め込み、全機械カバーの
 *   最小個数を目指す。
 *
 * 2段階の後処理 (ブリッジのバラし):
 * - 第1段階は上記のフロー優先で圧縮しきる。この段階では交差のブリッジ化は可。
 * - 第2段階で、完成したレイアウトに残った余白 (外接矩形内の空きマス) だけを使って、
 *   ブリッジをベルトコンベアの迂回に置き換える。ブリッジは設置数上限を消費する
 *   施設だがベルトコンベアは消費しないため、余白でバラせるブリッジはバラす。
 *   配置の途中でデッドスペースを判断することはしない (定義が曖昧になるため)。
 *
 * 絶対ルール: 流量・ポート上限 0.5個/s、1マス1施設、ベルト1本1種類、
 * 速い機械同士の合流禁止 (合流自体をしない)、機械同士の直接接続禁止
 * (間に最低1マスのコンベア)。
 *
 * 構成的ビルド (buildLayoutOptimized → buildLayoutConstructive, 2026-12-07):
 * - 旧来の多スタート探索 (パラメータ族 + 乱数試行を試行回数と時間予算で
 *   競わせる) は廃止した。実測で、結果が実行環境の速度とシードに強く
 *   依存していた (中容量: シード変更だけで決定的ビルド並みに劣化。
 *   鋼: 単一ビルド自体が時間予算を超え探索が一切働かない。サンドリーフ:
 *   局所探索の時間予算 1.5秒→6秒でデッド 150→99 と品質が予算に比例)。
 *   「予算を増やせば良くなる」方式そのものが誤りというユーザーの指摘に
 *   よる転換。現在の生成は決定的な構成手順のみで組み立てる:
 *   原則の異なる2つの構成 (既定 / フロー優先) を乱数なしで作り、
 *   監査NGなら監査が指す未供給の機械だけを動かす決定的な修復を行い、
 *   最後に機械の移動・回転による改良を、時間予算ではなく収束と
 *   評価件数の上限で打ち切る有限パスとして行う。評価は厳密監査
 *   (src/audit.ts) の問題数を必須条件とし、デッドスペース (生産施設のみを
 *   占有と数える) → 供給+搬入のベルト長 → 面積 → ベルト以外の施設数 →
 *   ベルト総数の辞書式 (scoreLayout)。
 * - 候補生成は帯の重ね配置を含む: 消費者の横に隙間 0〜2・行の重なり全域、
 *   および配置済み機械全般の左右に同じ行・底辺揃えで並べる候補を生成する。
 *   候補総数が増えたため、ショートリストは出自 (ポート整列/真上/横/帯)
 *   ごとに層化して取り、楽観ヒューリスティクスの上位だけでは本命の
 *   ポート整列候補が押し出されないようにする。これにより決定的ビルドは
 *   面積 418 → 375・デッドスペース 152 → 100 まで改善した。
 * - 実測 (検証ターゲット): 勝者は面積 345 (15x23)・デッドスペース 177
 *   (生産施設のみを占有と数える定義)・供給+搬入 78・施設 99・送電 2基で、
 *   デッドスペースではユーザー構成 (159) に届くが、面積 340・施設 79・
 *   送電 1基には届かない。残る差は配置幾何にある: 勝者系の配置では
 *   段の帯が重ならずクラスタ高さが 12行になる (ユーザーは 10行)。
 *   原料機械を最後尾に回す配置 (rawLast) はクラスタ高さ 9行・供給+搬入
 *   55〜78 を出すが、横に広がってデッドスペースが 118〜141 に悪化し、
 *   核心直下の前面行が混む配置では供給 1スロットが落ちることがある。
 * - トランク列の事前確保 (trunkReserve) は、効く試行では供給・搬入を
 *   大きく縮めるが、候補を塞いで配置自体を悪化させる試行もあり、
 *   探索の一軸として残す。核心の密着 (coreGap 0) はクラスタ最上行の
 *   機械が搬入ポート前面を塞いで違反源になるため探索から外した。
 * - 送電1基の条件は「クラスタ高さ + 隙間行 ≦ 11行」と等価 (カバーの
 *   窓 12行が核心下端とクラスタ下端の両方に掛かる必要がある) で、
 *   勝者系の 14行では構造的に 2基になる。送電ポケットのハード予約
 *   (pocketPos) は段0前面の回廊 (前面行) を塞いで段間リンクを
 *   通せなくするため、ファミリーには含めていない。
 *
 * 帯共有コストと協調配置 (2026-12-06):
 * - 帯共有コスト (bandShareWeight): 外接の拡大を帯単位で数え直す。
 *   新規行は帯全体の幅を課金し、既存帯への入りは機械自身の高さ分 +
 *   核心の行の分 (幅を広げると機械が決して入らない核心の 9行 + 隙間
 *   1行のデッドも広がるため) の限界コストだけにする。実測でクラスタ
 *   高さ 14行 -> 9〜10行まで下がったが、幅が 16〜18列に広がって
 *   デッドスペース 149〜180・面積 441〜462 に悪化し、旧勝者
 *   (375・デッド 97) には届かない。帯共有だけでは幅の膨らみを抑え
 *   きれない (核心の行のデッドが幅に比例するため)。
 * - 協調配置 (coopStage1Band): 段1機械が包装機の帯と行を共有する候補に
 *   ボーナスを与える。対象は原料を消費しない段1機械 (組立機) に限る。
 *   粉砕機を包装機の帯まで低く置くと供給が 20セル超になる (実測)。
 *   ボーナスが発火するには組立機が粉砕機より先に置かれる必要があり、
 *   rawLast との組み合わせで初めて効く (置き順が粉砕機先だと側面を
 *   粉砕機が先取りする)。rawLast 族の最良は面積 380・デッド 109・
 *   供給+搬入 81・施設 106 (クラスタ 18x9) で、供給は旧勝者 (91) より
 *   短いがデッドで負ける。別シードでは施設 89・供給+搬入 63
 *   (ユーザー並み) も出るが、供給スロットが落ちて厳密監査 NG になる
 *   試行が半数近くあり、ゲートで弾かれる。
 * - 残る壁: 幅。組立機が 180度回転して水平フローになると製錬炉が包装機
 *   の帯の両側に並ぶ 18幅の帯ができ、核心の行のデッドと搬入の外周長が
 *   膨らむ。送電1基にはクラスタ幅 ≦ 16列程度も必要 (窓 12列が両端の
 *   機械に届くため) で、18幅では構造的に 2基になる。目標の面積 340・
 *   施設 90・送電 1基には届いていない。
 *
 * 局所探索フェーズ (localSearchLayout):
 * - 構成的ビルドの改良フェーズとして、起点の配置から機械1台の移動・
 *   回転と2台の位置交換で帯共有型への移行を試みる。評価は全機械ピン
 *   の再ビルド + scoreLayout の厳密改善のみを受理し、厳密監査を
 *   ゲートにする。2026-12-07 の構成化で決定的モード (終了条件は
 *   収束と評価件数の上限のみ) が標準になった。なおピン照合は
 *   (machineId, index) だけでは同一機械種を複数レシピが使うプラン
 *   (鋼など) でインスタンスを取り違え、再ビルドが起点を再現しない
 *   バグがあったため、生産アイテムまで含めたキーに修正した
 *   (修正後は全ケースで再現が完全一致することを確認済み)。
 * - ニアミス修復: 監査NGだが施設・供給の良い試行 (実測で施設 85〜91・
 *   供給 65〜75) も別枠で追跡し、供給の落ちた機械を最優先で動かす
 *   修復探索をかける。実測で [2,200,65,368] -> [0,177,76,345] の修復
 *   に成功した例がある。ただし修復は施設を増やす方向に動きやすく、
 *   E4 (345・施設90・供給70・監査2件) の修復は単一移動では直らなかった。
 *   供給落ちの根本原因は前面行の混雑 (トランク列が単一レーンで別種を
 *   通せない) で、協調的な2台移動が次の課題。
 * - 種の修正: 多スタートの種生成式が trunk-gapF に監査NGの種を当てて
 *   いたため、勝者が 375 まで悪化していた (2026-12-06 実測)。種を
 *   (族番号, ストリーム) から決め、族0・ストリーム0 を種 1
 *   (345・監査0件) に固定した。決定論的ビルドの配置順 (orderMode) の
 *   変更では帯構造は変わらず、供給スロットの落ち方だけが変わることも
 *   同日実測で確認済み。
 *
 * 固定化した構造前提の棚卸し (2026-12-06):
 * - 「縦に重なるなら2行のサービス空間が必須」という固定行数の規律は、
 *   実仕様ではなく実装都合の固定化だった。間隔は本来、接続ごとの
 *   ポート位置とベルト形状 (直進・ターン・ブリッジ交差) から決まる
 *   結果であり、1行の共有行で捌ける接続は多い。ただし全面撤廃すると
 *   大規模ケースで供給・段間リンクが破綻した (スイープ 59 -> 91件)
 *   ため、規律は探索軸 serviceGap (既定 ON) に格下げして残した。
 *   切った試行では、代替の歯止めとして「未供給ポートの前面セルが
 *   ベルト幾何で封鎖されていないか」の到達可能性ガード
 *   (corridorGuard) が働く: ガード無しで切ると検証対象でも
 *   段間リンクが引けず監査 2件に悪化する。
 * - 同様に、消費者の下への配置禁止 (allowBelow)、原料機械の下向き
 *   入力禁止 (allowRawDown)、ポート前面セルの全数予約
 *   (frontReserveMode)、段0機械の回転固定 (stage0Rotation) を
 *   探索軸に格下げした。いずれも検証対象の決定的ビルドでは無変化か
 *   悪化で、必要条件ではない。入力面の封鎖防止の深さ2チェック
 *   (faceSealDepth) は逆に、深さ1へ緩めるとボトル単位x2 が
 *   0 -> 2件に悪化し、実質的な必要条件と分かったため既定 2 のまま。
 * - 探索の実行順も固定化だった: 違反だらけで 2.3秒かかる試行が
 *   先頭にあり、時間予算 (2.5秒) を単独で食い潰していた。乱数列と
 *   設定の対応は生成順で固定したまま、実行順だけを実測の優先度で
 *   並べ替えた (速く良いトランク+rawLast 族を先頭へ)。
 * - 現在の到達点 (検証ターゲット、出荷デフォルト、2026-12-07 実測):
 *   面積 345 (15x23)・デッドスペース 177 (生産施設のみを占有と数える
 *   定義。ユーザー 159)・供給+搬入 80 (ユーザー 63)・施設 99
 *   (非ベルト 15・ベルト 84。ユーザー 79)・送電 2基・監査 0件。
 *   構成的ビルドで決定的に (同一入力→同一配置) 到達する。旧探索の
 *   最良到達点 (面積 345・デッド 177・供給+搬入 78・施設 99) と
 *   実質同等。目標 (面積 340・施設 90・送電 1基) には届いていない:
 *   残る差は配置幾何そのもの (帯の重なりと幅) にあり、物量では
 *   解決しないことが旧探索の実測でも示されている。
 */
import {
	AGREEMENT_CORE,
	BELT,
	BELT_RATE,
	BRIDGE,
	ELECTRIC_PYLON,
	PROTOCOL_STASH,
	RELAY_TOWER,
	getMachine,
	isRawItem,
	type Direction,
	type ItemId,
	type PlacedFacility,
	type Port,
	type PowerLine,
	type Recipe,
	type Rotation,
} from "./data";
import { rotateDirection, rotatePort } from "./utils";
import { auditLayout } from "./audit";
import { getPlantLoop, planProductionExact, type ProductionPlan } from "./engine";
import { buildGoalLayoutWithFallbackSteps, isGoalScale } from "./goalbuild";
import { buildBusLayout, isBusPlan } from "./busbuild";
import { completeFixedHub, hubPattern, type HubPatternId } from "./hub";
import { activeNow, mapSteps, runStepsSync, type DesignProgress, type ProgressSteps } from "./progress";
import {
	BRIDGE_COST,
	BRIDGE_FLAG,
	BRIDGE_SELECT_EXTRA,
	DIR_DELTA,
	OPPOSITE,
	ORDER_PENALTY,
	TURN_COST,
	TURN_LEFT,
	TURN_RIGHT,
	monotoneMatch,
	searchRoute,
	selectBestRouteSteps,
	type EnterCell,
} from "./router";

/* ------------------------------------------------------------------ */
/* 型                                                                  */
/* ------------------------------------------------------------------ */

/** 配置された機械インスタンス */
export interface MachineInstance {
	recipe: Recipe;
	/** 同レシピ内の通し番号 */
	index: number;
	/** 段 (0 = 最終製品の段) */
	stage: number;
	x: number;
	y: number;
	/** 回転後の占有幅・高さ */
	w: number;
	h: number;
	rotation: Rotation;
	utilization: number;
	surplusRate: number;
}

/** 接続の記録 (検証・統計用) */
export interface ConnectionRecord {
	item: ItemId;
	flow: number;
	kind: "stage" | "supply" | "delivery" | "surplus";
	/** ベルト系施設のセル数 (ブリッジ含む) */
	beltCells: number;
	/** ベルト行内の横引きを使った例外接続か */
	horizontalRun: boolean;
}

/** レイアウト結果 */
export interface LayoutResult {
	plan: ProductionPlan;
	facilities: PlacedFacility[];
	machines: MachineInstance[];
	connections: ConnectionRecord[];
	core: { x: number; y: number };
	pylons: { facility: PowerLine; x: number; y: number }[];
	/** 外接矩形 */
	width: number;
	height: number;
	/** 段間接続の最長ベルト長 (横引き例外を除く) */
	maxBeltRun: number;
	/** 横引き例外接続の数 */
	horizontalRunCount: number;
	/** 満たせなかったルールの内容 */
	violations: string[];
	/**
	 * 指定レートが1区画に収まらず、約数ライン (完結した小さな単位) を
	 * 代替として返す場合の注記 (goalbuild のフォールバック用)。
	 */
	fallbackNote?: string;
	/** 倉庫連結ハブのマップ別パターン (未指定は武陵城・自由配置として監査) */
	hubPattern?: HubPatternId;
}

/* ------------------------------------------------------------------ */
/* 占有マップ                                                          */
/* ------------------------------------------------------------------ */

// セルキーは数値化する (文字列生成が配線探索の支配的コストだったため)。
// 座標は数百セル程度に収まる前提で、±4096 の範囲では単射になる。
const key = (x: number, y: number): number => (x + 4096) * 8192 + (y + 4096);

class Occupancy {
	private cells = new Map<number, string>();

	clone(): Occupancy {
		const o = new Occupancy();
		o.cells = new Map(this.cells);
		return o;
	}

	/** 矩形が空いているか */
	isFree(x: number, y: number, w: number, h: number): boolean {
		for (let dy = 0; dy < h; dy++) {
			for (let dx = 0; dx < w; dx++) {
				if (this.cells.has(key(x + dx, y + dy))) return false;
			}
		}
		return true;
	}

	isFreeCell(x: number, y: number): boolean {
		return !this.cells.has(key(x, y));
	}

	occupy(x: number, y: number, w: number, h: number, label: string): void {
		for (let dy = 0; dy < h; dy++) {
			for (let dx = 0; dx < w; dx++) {
				this.cells.set(key(x + dx, y + dy), label);
			}
		}
	}

	occupyCell(x: number, y: number, label: string): void {
		this.cells.set(key(x, y), label);
	}

	/** 指定ラベルのセルを全て解放する (トランク列・ポケットの予約解除用) */
	releaseLabel(label: string): void {
		for (const [k, v] of this.cells) {
			if (v === label) this.cells.delete(k);
		}
	}

	label(x: number, y: number): string | undefined {
		return this.cells.get(key(x, y));
	}

	entries(): IterableIterator<[number, string]> {
		return this.cells.entries();
	}
}

/* ------------------------------------------------------------------ */
/* 方向・ポートのヘルパー                                              */
/* ------------------------------------------------------------------ */

/* 方向ヘルパーと配線コスト定数は共有ルーター (router.ts) から使う */
const ROTATIONS: readonly Rotation[] = [0, 90, 180, 270];

/** 回転後の占有サイズ */
function rotatedDims(w: number, h: number, rotation: Rotation): { w: number; h: number } {
	return rotation === 90 || rotation === 270 ? { w: h, h: w } : { w, h };
}

/** グローバル座標に解決したポート */
export interface GlobalPortInfo {
	/** 元のポート定義 (ローカル) */
	local: Port;
	/** 回転後の面 (= グローバルな向き) */
	dir: Direction;
	/** ポートがあるセル */
	x: number;
	y: number;
}

/** 施設 (幅w・高さh) を (x, y) に rotation で置いたときのポート一覧を返す */
function globalPorts(w: number, h: number, ports: readonly Port[], x: number, y: number, rotation: Rotation): GlobalPortInfo[] {
	const { w: rw, h: rh } = rotatedDims(w, h, rotation);
	return ports.map((p) => {
		const rp = rotatePort(p, w, h, rotation);
		let gx = x;
		let gy = y;
		if (rp.side === "top") gx += rp.position;
		else if (rp.side === "bottom") {
			gx += rp.position;
			gy += rh - 1;
		} else if (rp.side === "left") gy += rp.position;
		else {
			gx += rw - 1;
			gy += rp.position;
		}
		return { local: p, dir: rp.side, x: gx, y: gy };
	});
}

/** ポートの識別キー (ローカル面+位置) */
function portKey(p: GlobalPortInfo): string {
	return `${p.local.side}:${p.local.position}`;
}

/** (from -> to) の単一接続ベルトの rotation / pattern を求める */
function beltConfig(from: Direction, to: Direction): { rotation: Rotation; patternIndex: number } {
	const dirs: Direction[] = ["top", "right", "bottom", "left"];
	const rot = (d: Direction, r: number): Direction => dirs[(dirs.indexOf(d) + r / 90) % 4]!;
	for (const r of ROTATIONS) {
		for (let i = 0; i < BELT.patterns.length; i++) {
			const pattern = BELT.patterns[i]!;
			if (pattern.length !== 1) continue;
			const conn = pattern[0]!;
			if (rot(conn.from, r) === from && rot(conn.to, r) === to) {
				return { rotation: r, patternIndex: i };
			}
		}
	}
	throw new Error(`no belt config for ${from} -> ${to}`);
}

/** ベルトセルの向き分類から占有ラベルを作る */
function beltLabel(from: Direction, to: Direction, item: ItemId): string {
	if ((from === "top" && to === "bottom") || (from === "bottom" && to === "top")) return `belt-v:${item}`;
	if ((from === "left" && to === "right") || (from === "right" && to === "left")) return `belt-h:${item}`;
	return `belt-t:${item}`;
}

/* ------------------------------------------------------------------ */
/* ルーター (Dijkstra)                                                 */
/* ------------------------------------------------------------------ */

/** ルーティング1件分の計画 */
export interface RoutePlan {
	/** 経路セル (開始セル→目標セルの順)。dir はそのセルを出る向き */
	cells: { x: number; y: number; dir: Direction }[];
	/** 開始セルへ流入する流れの向き (先頭セルのベルト形状決定用) */
	startDir: Direction;
	/** ブリッジ化する既存ベルトセル */
	conversions: { x: number; y: number }[];
	cost: number;
}

export interface RouteOpts {
	bounds: { minX: number; maxX: number; minY: number; maxY: number };
	maxCost?: number;
	/** この矩形の内側を通るセルへの追加コスト (搬入の外周優先など) */
	interiorRect?: { x0: number; y0: number; x1: number; y1: number } | null;
	interiorPenalty?: number;
	/** 空きセルのみを通る (ブリッジ化もしない)。ブリッジのバラし用 */
	freeOnly?: boolean;
	/**
	 * ソフト外接矩形: この矩形の外側を通る空きセルへの追加コスト。
	 * 供給・搬入ラインが全体の外接矩形を押し広げないよう、肩の内側に寄せるために使う
	 */
	softRect?: { x0: number; y0: number; x1: number; y1: number } | null;
	outsidePenalty?: number;
}

/* ブリッジ化・ターン・選択時のコスト定数は共有ルーター (router.ts) のものを使う */

/**
 * ルーティングで試すポートペアの上限 (前面セル間距離の近い順)。
 * 以前は 8件で打ち切っていたが、近いペアが全て塞がれていても遠いペア
 * なら引けるケースを切り捨てる固定化になるため 16件に広げた。
 */
const PORT_PAIR_TRIES = 16;

/**
 * startCell から goalCell へベルトを引く経路を探す。
 * startDir は開始セルへ流入する流れの向き、goalDir は目標セルを出る向き
 * (= 消費側ポートへ向かう向き)。
 * 探索の機械は共有ルーター (router.ts) に寄せ、ここでは Occupancy の
 * セル判定 (ラベルによる進入可否・コスト) だけを与える。
 */
function routeCells(occ: Occupancy, startX: number, startY: number, startDir: Direction, goalX: number, goalY: number, goalDir: Direction, opts: RouteOpts): RoutePlan | null {
	const interior = opts.interiorRect ?? null;
	const interiorPenalty = opts.interiorPenalty ?? 0;
	const soft = opts.softRect ?? null;
	const outsidePenalty = opts.outsidePenalty ?? 0;

	/** セルへの進入コスト。進入不可なら null。ブリッジ化する場合はその印を返す */
	const enter: EnterCell = (x, y, travelDir) => {
		const label = occ.label(x, y);
		if (label === undefined || label === "reserve") {
			let cost = 1;
			if (interior && x >= interior.x0 && x <= interior.x1 && y >= interior.y0 && y <= interior.y1) cost += interiorPenalty;
			if (soft && (x < soft.x0 || x > soft.x1 || y < soft.y0 || y > soft.y1)) cost += outsidePenalty;
			return cost;
		}
		if (opts.freeOnly) return -1;
		if (label.startsWith("belt-v") && (travelDir === "left" || travelDir === "right")) return BRIDGE_COST + BRIDGE_FLAG;
		if (label.startsWith("belt-h") && (travelDir === "top" || travelDir === "bottom")) return BRIDGE_COST + BRIDGE_FLAG;
		// ターンベルト (belt-t) は跨げない: ブリッジは2本の直進フローの交差専用であり、
		// セル内で折れる流れはブリッジに置き換えた時点で壊れてしまうため、迂回させる。
		return -1;
	};

	const res = searchRoute(enter, startX, startY, startDir, goalX, goalY, goalDir, {
		bounds: opts.bounds,
		maxCost: opts.maxCost ?? 90,
	});
	if (!res) return null;
	return { cells: res.cells, startDir, conversions: res.conversions, cost: res.cost };
}

/** ポートからポートへのルーティング (ポート前面セル同士を結ぶ) */
function routePorts(
	occ: Occupancy,
	from: { x: number; y: number; dir: Direction },
	to: { x: number; y: number; dir: Direction },
	opts: RouteOpts,
): RoutePlan | null {
	const sx = from.x + DIR_DELTA[from.dir].dx;
	const sy = from.y + DIR_DELTA[from.dir].dy;
	const gx = to.x + DIR_DELTA[to.dir].dx;
	const gy = to.y + DIR_DELTA[to.dir].dy;
	return routeCells(occ, sx, sy, from.dir, gx, gy, OPPOSITE[to.dir], opts);
}

/* ------------------------------------------------------------------ */
/* 段付け                                                              */
/* ------------------------------------------------------------------ */

/** 最終製品からの最長路で各アイテムの段を求める */
function computeStages(plan: ProductionPlan): Map<ItemId, number> {
	const stages = new Map<ItemId, number>();
	stages.set(plan.targetItem, 0);
	// 植物ループ (植物 <-> 種) の内部辺は段付けから除外する。
	// 循環したまま緩和すると段が際限なく増え続けるため、種は植物と同じ段
	// (= ループは1つのブロック) として扱う。
	const loopInternalEdges = new Set<string>();
	const loopPairs: { plant: ItemId; seed: ItemId }[] = [];
	for (const rp of plan.recipes) {
		const loop = getPlantLoop(rp.recipe.producedItemId);
		if (loop && rp.recipe === loop.plantRecipe) {
			loopInternalEdges.add(`${loop.plantItem}->${loop.seedItem}`);
			loopInternalEdges.add(`${loop.seedItem}->${loop.plantItem}`);
			loopPairs.push({ plant: loop.plantItem, seed: loop.seedItem });
		}
	}
	let changed = true;
	while (changed) {
		changed = false;
		for (const rp of plan.recipes) {
			const product = rp.recipe.producedItemId;
			const s = stages.get(product);
			if (s === undefined) continue;
			for (const ing of rp.recipe.ingredients) {
				if (loopInternalEdges.has(`${product}->${ing.itemId}`)) continue;
				const cur = stages.get(ing.itemId) ?? -1;
				if (cur < s + 1) {
					stages.set(ing.itemId, s + 1);
					changed = true;
				}
			}
		}
	}
	for (const { plant, seed } of loopPairs) {
		const s = stages.get(plant);
		if (s !== undefined) stages.set(seed, s);
	}
	return stages;
}

function recipeRate(recipe: Recipe): number {
	return recipe.producedCount / recipe.processingTime;
}

/* ------------------------------------------------------------------ */
/* レイアウト本体                                                      */
/* ------------------------------------------------------------------ */

/**
 * ビルドの探索オプション (多スタート探索用)。
 * 未指定なら従来どおりの決定的な単一ビルドになる。
 */
export interface LayoutOptions {
	/** 候補ピックと配置順シャッフルに使う乱数 */
	rng?: () => number;
	/**
	 * インスタンスキー (machineId#index#生産アイテム) → 候補順位の上書き。
	 * 指定したインスタンスは、評価済み候補の最良 (順位0) ではなく
	 * 指定順位の候補を選ぶ。構成的ビルドのバックトラック用: 完成した
	 * 配置で供給/段間リンクが落ちた機械について、その配置判断だけを
	 * 次善候補に差し替えて再構成する。候補列挙は幾何から決まる有限個
	 * であり、順位の範囲も呼び出し側で bound する。
	 */
	candidateRanks?: ReadonlyMap<string, number>;
	/** 候補評価の上位この件数の中から rng で1つ選ぶ (1 = 最良選択) */
	pickTopK?: number;
	/** 配置評価における機械外接拡大への重み (既定 0.3) */
	growthWeight?: number;
	/** 外接の高さが増える方向への追加の重み (横長クラスタへの誘導用、既定 0) */
	heightWeight?: number;
	/** 配置順: 0=上流リンク少なめ優先 / 1=多め優先 / 2=同段内シャッフル / 3=面積の大きい機械優先 / 4=Kahn法で深い生産者を先に置く (消費者が揃ったものから段の深い順) */
	orderMode?: number;
	/** 核心の x 位置へのオフセット (空いている場合のみ適用) */
	coreOffsetX?: number;
	/**
	 * 送電スタンド埋め込みポケットの、段0機械の左上からのオフセット。
	 * 指定した 2x2 は機械配置の強いペナルティ対象になり、デッドスペースとして
	 * 空きやすい (ベルトは通れる)。送電スタンド1基を機械間に埋める型の再現用。
	 */
	pocketOffset?: { dx: number; dy: number } | null;
	/**
	 * 送電配置を供給・搬入ルーティングより前に行う (探索変種)。
	 * ベルトが敷かれる前はクラスタ中央のデッドスペースが空いており、
	 * 送電スタンド1基の全面カバーに収まりやすい。
	 */
	powerEarly?: boolean;
	/** 候補評価のショートリスト件数 (既定 128)。増やすと側面配置など遠い候補も評価される */
	shortlistSize?: number;
	/**
	 * 鉱石供給ラインの生成方式 (既定 "trunk")。
	 * "trunk": 核心の側面ポートから縦トランク列を降ろし、対象機械の前面行へ
	 * 横断フィードする H-V-H 型の経路を優先生成する (ユーザーの実構造)。
	 * 生成に失敗したスロットだけ従来の個別最短路 (Dijkstra) にフォールバックする。
	 * "dijkstra": 全スロットを従来方式で引く (探索の多様化用)。
	 */
	supplyMode?: "trunk" | "dijkstra";
	/** トランク列の同点時の優先: 0 = 核心に近い列から (既定) / 1 = 外側の列から */
	trunkPref?: number;
	/**
	 * 供給スロットの処理順 (既定 "shortest")。
	 * "position": 対象機械の位置順。 "longest": 推定経路長の長い順 —
	 * 深い位置へのラインを混雑前に引けるが、配置形状によっては先行ラインが
	 * 後のラインの通り道を塞ぎ全体が膨らむこともある。 "shortest": 推定
	 * 経路長の短い順 — 短いラインを先に確定させると混雑部でも物理的に
	 * 届く経路が残りやすい (大規模・非釣合ケースの実測で既定に採用)。
	 * いずれも配置形状との相性があるため、多スタート探索で競わせる。
	 */
	supplyOrder?: "position" | "longest" | "shortest";
	/**
	 * 原料を消費する機械の配置候補への「深さ」バイアスの重み (既定 0 = 無効)。
	 * 供給は核心 (クラスタの上) から来るため、入力前面セルがクラスタ上端より
	 * 深い原料機械ほど供給ラインは長く混雑しやすい。その代理指標として
	 * (前面セルの最上行 - 配置時点の機械外接の上端) に重みを掛けて候補コストに
	 * 加える。ユーザーの最小構成で原料機械が上段の帯に集まる形の再現用。
	 */
	supplyDepthWeight?: number;
	/** 核心直下の隙間行 (0 = 隙間なしで核心をクラスタに密着させる。既定 1) */
	coreGap?: 0 | 1;
	/**
	 * トランク列の事前確保 (0 = 無効、1 = 核心フェイス隣接の1列ずつ、2 = 2列ずつ)。
	 * 有効時は核心の x 位置を段0外接の中心に固定し、その左右フェイス列を
	 * 機械配置から予約する (ベルトは通れる)。供給トランクの縦列が機械本体に
	 * 塞がれて外周列へ逃げるのを防ぐためのもの。
	 */
	trunkReserve?: 0 | 1 | 2;
	/**
	 * 原料のみを消費する機械を配置順の最後尾へ回す。
	 * 消費者は全て低段で先に置かれるため順序の正しさは保たれる。原料機械を
	 * 既成クラスタの上段・外周に置くことで、供給の下降が短くなる。
	 */
	rawLast?: boolean;
	/**
	 * 帯共有コストの重み (0/未指定 = 従来の外接面積成長コスト)。
	 * 指定時は外接の拡大コストを帯単位で数え直す: 新しい行を起こす
	 * (外接の高さが伸びる) 場合は帯全体の幅 (新しい外接幅 × 新規行数)
	 * を課金し、既存の帯に入る場合 (外接の幅だけが伸びる) は機械自身の
	 * 高さ分 + 核心の行の分 (新規列数 × (機械高さ + 核心高さ + 隙間行))
	 * の限界コストだけを数える。帯の高さは先行機械が既に払っており、
	 * 後から入る機械が重ねて払わない、という共有の考え方。幅を広げると
	 * 核心の行のデッドも広がるため、その分は幅の限界コストに含める。
	 * 逐次配置が横チェーンを安く見て帯を積み上げる近視眼を正し、
	 * 帯の共有 (横に広い・低いクラスタ) へ誘導するためのノブ。
	 */
	bandShareWeight?: number;
	/**
	 * 協調配置: 段1機械が段0機械 (包装機) の帯と行を共有した場合の
	 * ボーナス (共有する行数 × この重みをコストから引く。0/未指定 = 無効)。
	 * 包装機の位置を先に決め、段1機械をその帯の両側へ寄せる試行用。
	 * ユーザーの最小構成では段1機械の一部が包装機の帯に収まっており、
	 * クラスタ高さを 1段分だけ低くする要になっている。
	 * 対象は原料を消費しない段1機械 (組立機) に限る: 原料を消費する
	 * 段1機械 (粉砕機) を包装機の帯まで低く置くと、核心からの供給が
	 * クラスタを縦断して 20セル超になる (実測) ため。
	 */
	coopStage1Band?: number;
	/**
	 * 機械クラスタの幅上限 (列数)。指定時は、候補配置で機械外接の幅が
	 * 上限を超える分に強いペナルティを課す (上限を超える配置を評価で
	 * 落とす。ハードに弾くと配置不能に陥るため、罰による抑制に留める)。
	 * 送電1基にはクラスタ幅 ≦16列程度が必要なため、14/16/18 を
	 * 探索軸として使う。未指定 = 無制限。
	 */
	maxClusterWidth?: number;
	/**
	 * 核心の行のデッドコストの重み (0/未指定 = 無効)。
	 * 候補で機械外接の幅が広がる場合、その分だけ核心の行 (核心の高さ
	 * + 隙間行、機械が決して入らない行) のデッドセルも広がる。幅1列
	 * あたり (核心高さ + 隙間行) セルのデッドをこの重みで価格付けし、
	 * 幅方向への無駄な広がりを抑制する。帯共有コストとは独立のノブで、
	 * 強すぎると配置自体を壊すため、0.5/1/2 を探索で実測する。
	 */
	coreRowDeadWeight?: number;
	/**
	 * 送電ポケットのハード予約 (段0機械の左上からのオフセット)。
	 * 指定した 2x2 は機械・ベルトの双方から予約され、送電配置の直前に
	 * 解放されて真っ先に試される。pocketOffset (ソフトな回避) とは別物。
	 */
	pocketPos?: { dx: number; dy: number } | null;
	/**
	 * 生産者を配置済み消費者の下に置くことを許可する (既定 false)。
	 * 既定の「消費者の下には置かない」は流れの逆行を避けるための規律で、
	 * 実仕様ではない。解除すると候補は増えるが蛇行・交差も増えやすい
	 * ため、探索の多様化軸として切り分けられるようにした。
	 */
	allowBelow?: boolean;
	/**
	 * 縦に重なる配置で「2行のサービス空間 (生産者の前面行 + 消費者の
	 * 前面行)」を要求する (既定 true)。
	 * これはゲームの実仕様ではない: 間隔は本来、接続ごとのポート位置と
	 * ベルト形状から決まる結果であり、1行の共有行でも捌ける接続は多い
	 * (検証対象では本軸を切ると 1行ギャップが生成され、面積・送電で
	 * 改善する)。ただし大規模な生産では、密な配置が後の供給ルーティ
	 * ングの回廊を奪い、監査問題が増えることが実測された (スイープ
	 * 59件 -> 91件)。貪欲配置 + 供給ルーターの現行実装にとっては
	 * 実質的な必要条件として働くため、既定では有効にし、実測で有効
	 * だった探索試行 (およびランダム試行の一部) でのみ切る。
	 */
	serviceGap?: boolean;
	/**
	 * 試行配置ごとに「未供給の入力ポート前面セルがベルト幾何で封鎖
	 * されていないか」を検査する到達可能性ガード (既定: serviceGap
	 * を切った場合のみ有効)。
	 * serviceGap を切ると、前面行を共有する密な配置で後続の生産者が
	 * 締め出される封鎖が起こりうるため、その代替の歯止めとして使う。
	 * ただし方向なしの到達可能性で判定する近似であり、通常の
	 * (serviceGap 有効な) 配置では候補を落としすぎて大規模ケースの
	 * 結果を悪化させることが実測されたため、既定では serviceGap を
	 * 切った試行でのみ有効にする。
	 */
	corridorGuard?: boolean;
	/**
	 * 原料を消費する機械の「入力が全て下向き」な配置を許可する
	 * (既定 false)。既定の禁止は核心が上にある前提での到達可能性の
	 * 傾向にすぎないため、探索軸として切り分けられるようにした。
	 */
	allowRawDown?: boolean;
	/**
	 * 既配置機械のポート前面セルの保護の強さ (既定 "all")。
	 * "all": 候補が前面セルを1つでも覆えば棄却する。
	 * "face": 1つの面の前面セルが全て (候補 + 既配置機械で) 覆われる
	 * 場合だけ棄却する。面には複数ポートがあるため、部分被覆は残りの
	 * ポートで受けられる。
	 */
	frontReserveMode?: "all" | "face";
	/**
	 * 入力面の封鎖防止で見る前面列の深さ (既定 2)。
	 * 深さ1の全幅被覆は物理的に到達不能。深さ2だけの被覆は深さ1の
	 * 行を横から使う余地が残るため、当初は固定化として既定 1 を
	 * 試したが、スイープで成形機のケース (ボトル単位x2) が
	 * 0件 -> 2件に悪化した: 前面行自体は到達可能でも、奥の列が
	 * 埋まると実際のベルト方向つき経路が成立しない配置があり、
	 * 方向なしの到達可能性検査では代替できなかった。深さ2は
	 * 実質的な必要条件として既定に残し、1 は探索軸として残す。
	 */
	faceSealDepth?: 1 | 2;
	/** 段0機械 (最終製品) の回転 (既定 0)。以前は 0 に固定していた */
	stage0Rotation?: Rotation;
	/**
	 * 機械の固定配置 (局所探索用)。machineId + index でインスタンスを特定し、
	 * 指定した位置・回転に置く。置けない場合 (占有済み・直接隣接) はその機械
	 * だけ通常の候補評価へフォールバックする。全機械を固定すれば、配置は
	 * 再現され、供給・搬入・送電だけが引き直される (局所探索の近傍評価用)。
	 */
	pinMachines?: MachinePin[];
	/**
	 * 固定配置の厳格化 (局所探索用)。true の場合、ピンが置けない機械は
	 * 候補評価へフォールバックせず、未配置のまま後段のフォールバック配置
	 * (空き走査) へ回す。近傍評価で無効なピンを弾く際、候補評価の
	 * フルコスト (~800ms) を払わずに済むためのもの。通常ビルドでは使わない。
	 */
	pinStrict?: boolean;
}

/** 機械1台の固定指定 (局所探索用)。index は同レシピ内の通し番号 */
export interface MachinePin {
	machineId: string;
	index: number;
	/**
	 * そのインスタンスのレシピが生産するアイテム。同一の機械種を複数の
	 * レシピが使うプラン (鋼の粉砕機・製錬炉など) では (machineId, index)
	 * だけではインスタンスを一意に特定できないため、ピンの照合には
	 * この値も使う。未指定なら従来どおり (machineId, index) で照合する。
	 */
	itemId?: ItemId;
	x: number;
	y: number;
	rotation: Rotation;
}

/** ピン指定からインスタンスに対応するものを探す (itemId 指定時は生産アイテムまで一致を要求する) */
function matchPin(pins: readonly MachinePin[] | undefined, inst: MachineInstance): MachinePin | undefined {
	return (pins ?? []).find(
		(p) => p.machineId === inst.recipe.machineId && p.index === inst.index && (p.itemId === undefined || p.itemId === inst.recipe.producedItemId),
	);
}

/** 配置・配線を最後まで同期実行する (従来API)。実体は buildLayoutSteps */
export function buildLayout(plan: ProductionPlan, options: LayoutOptions = {}): LayoutResult {
	return runStepsSync(buildLayoutSteps(plan, options));
}

/**
 * 配置・配線の本体。候補評価1件・配線1本などの区切りで進捗を yield する
 * ため、呼び出し側は途中で画面へ譲って進捗表示を描き直せる。計算の順序は
 * 同期実行と同一であり、結果も変わらない。fraction はこの1回のビルド内での
 * 割合で、段階ごとの配分 (配置0.45 / 供給0.15 / 搬入0.18 など) は実測の
 * 処理時間比に基づく目安。件数の detail は実数。
 */
export function* buildLayoutSteps(plan: ProductionPlan, options: LayoutOptions = {}): ProgressSteps<LayoutResult> {
	// 進捗表示用の現在位置。候補評価など深い場所からも同じ詳細を yield
	// できるよう、段階が進むたびにここを更新して tick() で取り出す。
	let progressStage = "機械配置";
	let progressDetail = "";
	let progressFraction = 0;
	const tick = (): DesignProgress => ({ stage: progressStage, detail: progressDetail || undefined, fraction: progressFraction });
	yield tick();
	const violations: string[] = [];
	const connections: ConnectionRecord[] = [];
	const facilities: PlacedFacility[] = [];
	const occ = new Occupancy();
	/** ベルトセル -> 配置済みベルト施設 (ブリッジ化用) */
	const beltAt = new Map<number, PlacedFacility>();
	/** 接続ごとの使用セル (ブリッジのバラしでベルト数を数え直すため) */
	const connectionCells = new Map<ConnectionRecord, { x: number; y: number }[]>();

	const stages = computeStages(plan);

	/* ---------------- 機械インスタンス ---------------- */

	const instances: MachineInstance[] = [];
	for (const rp of plan.recipes) {
		const machine = getMachine(rp.recipe.machineId);
		const stage = stages.get(rp.recipe.producedItemId) ?? 0;
		for (let i = 0; i < rp.count; i++) {
			instances.push({
				recipe: rp.recipe,
				index: i,
				stage,
				x: 0,
				y: 0,
				w: machine.w,
				h: machine.h,
				rotation: 0,
				utilization: rp.utilizations?.[i] ?? rp.utilization,
				surplusRate: rp.surplusRate,
			});
		}
	}
	const placed = new Set<MachineInstance>();

	/* ---------------- ポート使用量 ---------------- */

	const portFlow = new Map<string, number>();
	const instId = new Map<MachineInstance, number>();
	instances.forEach((inst, i) => instId.set(inst, i));
	const portFlowKey = (inst: MachineInstance, side: "in" | "out", p: GlobalPortInfo): string => `${instId.get(inst)}:${side}:${portKey(p)}`;
	const portAvailable = (inst: MachineInstance, side: "in" | "out", p: GlobalPortInfo, flow: number): boolean =>
		(portFlow.get(portFlowKey(inst, side, p)) ?? 0) + flow <= BELT_RATE + 1e-9;
	const addPortFlow = (inst: MachineInstance, side: "in" | "out", p: GlobalPortInfo, flow: number): void => {
		const k = portFlowKey(inst, side, p);
		portFlow.set(k, (portFlow.get(k) ?? 0) + flow);
	};

	const outPortsOf = (inst: MachineInstance): GlobalPortInfo[] => {
		const m = getMachine(inst.recipe.machineId);
		return globalPorts(m.w, m.h, m.outputs, inst.x, inst.y, inst.rotation);
	};
	const inPortsOf = (inst: MachineInstance): GlobalPortInfo[] => {
		const m = getMachine(inst.recipe.machineId);
		return globalPorts(m.w, m.h, m.inputs, inst.x, inst.y, inst.rotation);
	};

	/* ---------------- ベルト配置 ---------------- */

	/**
	 * 直進ベルトセルをブリッジに置換する (交差する流れを通す)。
	 * ブリッジは「既存の直進フロー」と「交差する直進フロー」の2軸だけを運ぶため、
	 * 回転は両フローの向きと一致するものに限る (ブリッジのパターンは回転ごとに
	 * 縦軸・横軸の流れる向きが決まっている)。既存の流れがターン (直進でない) の
	 * セルはブリッジでは運べないので変換しない。
	 * crossDir は交差フローがこのセルを出る向き。
	 */
	const convertToBridge = (x: number, y: number, crossDir: Direction): boolean => {
		const pf = beltAt.get(key(x, y));
		if (!pf || pf.facility !== BELT) return false;
		const basePattern = BELT.patterns[pf.conveyorPatternIndex ?? 0] ?? BELT.patterns[0]!;
		const conn = basePattern[0];
		if (!conn) return false;
		const existFrom = rotateDirection(conn.from, pf.rotation);
		const existTo = rotateDirection(conn.to, pf.rotation);
		if (OPPOSITE[existFrom] !== existTo) return false; // ターンはブリッジで運べない
		const existVertical = existTo === "top" || existTo === "bottom";
		const crossVertical = crossDir === "top" || crossDir === "bottom";
		if (existVertical === crossVertical) return false; // 同じ軸同士は交差ではない
		// 各軸の流れの向き (出口方向) から、両軸とも一致する回転を1つに定める。
		// rot0: 縦=上向き・横=右向き / rot90: 縦=下向き・横=右向き /
		// rot180: 縦=下向き・横=左向き / rot270: 縦=上向き・横=左向き
		const vExit = existVertical ? existTo : crossDir;
		const hExit = existVertical ? crossDir : existTo;
		pf.facility = BRIDGE;
		pf.rotation = (vExit === "top" && hExit === "right" ? 0 : vExit === "bottom" && hExit === "right" ? 90 : vExit === "bottom" && hExit === "left" ? 180 : 270) as Rotation;
		delete pf.conveyorPatternIndex;
		occ.occupyCell(x, y, `bridge:${occ.label(x, y)?.split(":")[1] ?? ""}`);
		return true;
	};

	/** ルート計画を実配置に反映する。使ったベルトセル数を返す */
	const applyPlan = (target: Occupancy, planPath: RoutePlan, item: ItemId, writeFacilities: boolean): number => {
		let count = 0;
		const convSet = new Set(planPath.conversions.map((c) => key(c.x, c.y)));
		for (let i = 0; i < planPath.cells.length; i++) {
			const cell = planPath.cells[i]!;
			if (convSet.has(key(cell.x, cell.y))) {
				if (writeFacilities) {
					if (!convertToBridge(cell.x, cell.y, cell.dir)) {
						violations.push(`ブリッジ化できないセルを交差経路が通っています: (${cell.x},${cell.y})`);
					}
				} else target.occupyCell(cell.x, cell.y, "bridge:");
				count++;
				continue;
			}
			const entryDir = i === 0 ? planPath.startDir : planPath.cells[i - 1]!.dir;
			const from = OPPOSITE[entryDir];
			const to = cell.dir;
			if (writeFacilities) {
				const cfg = beltConfig(from, to);
				const pf: PlacedFacility = { facility: BELT, x: cell.x, y: cell.y, rotation: cfg.rotation, conveyorPatternIndex: cfg.patternIndex };
				facilities.push(pf);
				beltAt.set(key(cell.x, cell.y), pf);
			}
			target.occupyCell(cell.x, cell.y, beltLabel(from, to, item));
			count++;
		}
		return count;
	};

	/* ---------------- 機械間リンク (流量スロット) ---------------- */

	interface FlowLink {
		producer: MachineInstance;
		consumer: MachineInstance;
		item: ItemId;
		flow: number;
	}
	const flowLinks: FlowLink[] = [];
	{
		// 消費者ごとの需要スロットと、生産者ごとの供給スロットを突き合わせる
		interface Slot {
			inst: MachineInstance;
			item: ItemId;
			flow: number;
		}
		const demands: Slot[] = [];
		const supplies: Slot[] = [];
		for (const consumer of instances) {
			for (const ing of consumer.recipe.ingredients) {
				if (isRawItem(ing.itemId)) continue;
				const totalRate = (ing.count / consumer.recipe.producedCount) * recipeRate(consumer.recipe) * consumer.utilization;
				let remaining = totalRate;
				while (remaining > 1e-9) {
					const f = Math.min(BELT_RATE, remaining);
					demands.push({ inst: consumer, item: ing.itemId, flow: f });
					remaining -= f;
				}
			}
		}
		for (const producer of instances) {
			const totalRate = recipeRate(producer.recipe) * producer.utilization;
			let remaining = totalRate;
			while (remaining > 1e-9) {
				const f = Math.min(BELT_RATE, remaining);
				supplies.push({ inst: producer, item: producer.recipe.producedItemId, flow: f });
				remaining -= f;
			}
		}
		/**
		 * 需要スロット列と供給スロット列を先頭から突き合わせてリンクを作る。
		 * 余ったスロットは残量を減らした形で返す (呼び出し側でプールに戻す)。
		 */
		const matchSlots = (dsIn: Slot[], ssIn: Slot[], item: ItemId): { remDemands: Slot[]; remSupplies: Slot[] } => {
			// 同量スロット同士を先に突き合わせる。逐次マッチングだけだと
			// 端数スロットが後続の同量スロットを割り、1つの需要が複数
			// ポートに分散して入力ポート容量を断片化させる。
			const ds = [...dsIn];
			const ss = [...ssIn];
			for (let di = 0; di < ds.length; di++) {
				const si = ss.findIndex((s) => Math.abs(s.flow - ds[di]!.flow) < 1e-9);
				if (si < 0) continue;
				flowLinks.push({ producer: ss[si]!.inst, consumer: ds[di]!.inst, item, flow: ds[di]!.flow });
				ds.splice(di, 1);
				ss.splice(si, 1);
				di--;
			}
			let di = 0;
			let si = 0;
			let dRem = ds[0]?.flow ?? 0;
			let sRem = ss[0]?.flow ?? 0;
			while (di < ds.length && si < ss.length) {
				const flow = Math.min(dRem, sRem);
				if (flow > 1e-9) flowLinks.push({ producer: ss[si]!.inst, consumer: ds[di]!.inst, item, flow });
				dRem -= flow;
				sRem -= flow;
				if (dRem <= 1e-9) {
					di++;
					dRem = ds[di]?.flow ?? 0;
				}
				if (sRem <= 1e-9) {
					si++;
					sRem = ss[si]?.flow ?? 0;
				}
			}
			const remDemands: Slot[] = [];
			if (di < ds.length) {
				remDemands.push({ inst: ds[di]!.inst, item, flow: dRem });
				for (let i = di + 1; i < ds.length; i++) remDemands.push(ds[i]!);
			}
			const remSupplies: Slot[] = [];
			if (si < ss.length) {
				remSupplies.push({ inst: ss[si]!.inst, item, flow: sRem });
				for (let i = si + 1; i < ss.length; i++) remSupplies.push(ss[i]!);
			}
			return { remDemands, remSupplies };
		};
		/**
		 * スロットプールから (item, inst) の流量を amount まで削る。
		 * 実際に削れた量を返す (ループ配分の二重計上防止用)。
		 */
		const reduceSlots = (pool: Slot[], item: ItemId, inst: MachineInstance, amount: number): number => {
			let reduced = 0;
			for (let i = 0; i < pool.length && reduced < amount - 1e-9; i++) {
				const s = pool[i]!;
				if (s.item !== item || s.inst !== inst) continue;
				const cut = Math.min(s.flow, amount - reduced);
				s.flow -= cut;
				reduced += cut;
				if (s.flow <= 1e-9) {
					pool.splice(i, 1);
					i--;
				}
			}
			return reduced;
		};

		/*
		 * 植物ループの配分は汎用マッチングから分ける。
		 * 汎用の逐次マッチングはリスト順に端数を割り振るため、非釣合レートでは
		 * 1台の栽培機の流れが「採種機への戻り + 下流への正味」に端数で割れたり、
		 * 採種機が同じ栽培機へ複数ポートで供給したりする分岐 (三股) が生じる。
		 * ループの本体は「総生産が戻りと正味の2方向に分かれる」構造なので、
		 * 栽培機と採種機をペアリングし、インスタンス単位の総量で配分する:
		 * 種は各栽培機がペアの採種機からだけ受け取り、植物の戻りはペアの
		 * 栽培機から優先して賄う。ペアで賄えない分だけが汎用マッチングへ
		 * 落ちる (分岐点はそこだけ)。
		 */
		for (const rp of plan.recipes) {
			const loop = getPlantLoop(rp.recipe.producedItemId);
			if (!loop || rp.recipe !== loop.plantRecipe) continue;
			const units = instances.filter((i) => i.recipe === loop.plantRecipe);
			const pickers = instances.filter((i) => i.recipe === loop.seedRecipe);
			if (units.length === 0 || pickers.length === 0) continue;
			const seedIng = loop.plantRecipe.ingredients[0]!;
			const plantIng = loop.seedRecipe.ingredients[0]!;
			const unitSeedDemand = (u: MachineInstance): number =>
				(seedIng.count / loop.plantRecipe.producedCount) * recipeRate(loop.plantRecipe) * u.utilization;
			const pickerPlantDemand = (p: MachineInstance): number =>
				(plantIng.count / loop.seedRecipe.producedCount) * recipeRate(loop.seedRecipe) * p.utilization;
			const seedSupplyLeft = new Map<MachineInstance, number>(pickers.map((p) => [p, recipeRate(loop.seedRecipe) * p.utilization]));
			const plantSupplyLeft = new Map<MachineInstance, number>(units.map((u) => [u, recipeRate(loop.plantRecipe) * u.utilization]));
			/** producer -> consumer へリンクを作り、スロットプールからも同量を削る */
			const linkLoop = (producer: MachineInstance, consumer: MachineInstance, item: ItemId, amount: number): number => {
				let made = 0;
				let rest = amount;
				while (rest > 1e-9) {
					const flow = Math.min(BELT_RATE, rest);
					flowLinks.push({ producer, consumer, item, flow });
					made += flow;
					rest -= flow;
				}
				if (made > 0) {
					reduceSlots(supplies, item, producer, made);
					reduceSlots(demands, item, consumer, made);
				}
				return made;
			};
			// 種: 各栽培機はペアの採種機 (栽培機 j には採種機 j mod 台数) から受け取る
			units.forEach((u, j) => {
				const home = pickers[j % pickers.length]!;
				let need = unitSeedDemand(u);
				const fromHome = Math.min(need, seedSupplyLeft.get(home)!);
				if (fromHome > 1e-9) {
					const made = linkLoop(home, u, loop.seedItem, fromHome);
					seedSupplyLeft.set(home, seedSupplyLeft.get(home)! - made);
					need -= made;
				}
				for (const p of pickers) {
					if (need <= 1e-9) break;
					if (p === home) continue;
					const take = Math.min(need, seedSupplyLeft.get(p)!);
					if (take <= 1e-9) continue;
					const made = linkLoop(p, u, loop.seedItem, take);
					seedSupplyLeft.set(p, seedSupplyLeft.get(p)! - made);
					need -= made;
				}
			});
			// 植物の戻り: 各採種機はペアの栽培機 (採種機 k には栽培機 k) から優先して受ける
			pickers.forEach((p, k) => {
				let need = pickerPlantDemand(p);
				const paired = units[k];
				if (paired) {
					const take = Math.min(need, plantSupplyLeft.get(paired)!);
					if (take > 1e-9) {
						const made = linkLoop(paired, p, loop.plantItem, take);
						plantSupplyLeft.set(paired, plantSupplyLeft.get(paired)! - made);
						need -= made;
					}
				}
				for (const u of units) {
					if (need <= 1e-9) break;
					if (u === paired) continue;
					const take = Math.min(need, plantSupplyLeft.get(u)!);
					if (take <= 1e-9) continue;
					const made = linkLoop(u, p, loop.plantItem, take);
					plantSupplyLeft.set(u, plantSupplyLeft.get(u)! - made);
					need -= made;
				}
			});
		}
		const items = new Set([...demands.map((d) => d.item), ...supplies.map((s) => s.item)]);
		for (const item of items) {
			const ds = demands.filter((d) => d.item === item);
			const ss = supplies.filter((s) => s.item === item);
			matchSlots(ds, ss, item);
		}
	}
	const linksFrom = (inst: MachineInstance): FlowLink[] => flowLinks.filter((l) => l.producer === inst);
	const linksTo = (inst: MachineInstance): FlowLink[] => flowLinks.filter((l) => l.consumer === inst);
	/** 実際にベルトを引けたリンク (材料充足の検証用) */
	const routedLinks = new Set<FlowLink>();
	/** コミット済みリンクの使用ポート (ポート割当ての順序保存で確定分を固定する) */
	const linkPorts = new Map<FlowLink, { fromPort: GlobalPortInfo; toPort: GlobalPortInfo }>();

	/* ---------------- ルーティングの共通処理 ---------------- */

	const clusterBounds = (pad: number): { minX: number; maxX: number; minY: number; maxY: number } => {
		let minX = Infinity;
		let minY = Infinity;
		let maxX = -Infinity;
		let maxY = -Infinity;
		for (const [k, lbl] of occ.entries()) {
			if (lbl === "reserve" || lbl === "pocket") continue;
			const x = Math.floor(k / 8192) - 4096;
			const y = (k % 8192) - 4096;
			minX = Math.min(minX, x);
			minY = Math.min(minY, y);
			maxX = Math.max(maxX, x);
			maxY = Math.max(maxY, y);
		}
		if (!Number.isFinite(minX)) return { minX: -pad, maxX: pad, minY: -pad, maxY: pad };
		return { minX: minX - pad, maxX: maxX + pad, minY: minY - pad, maxY: maxY + pad };
	};

	/* ---------------- ポート割当ての順序保存 ---------------- */
	/*
	 * 並行するライン群 (同一生産者・同一アイテムのリンク群、および同一
	 * 消費者・同一アイテムのリンク群) では、出発点の並び順と到着点の
	 * 並び順が逆転すると、その逆転自体が交差 (ブリッジ) を強制する。
	 * 従来はリンクごとに前面セル間距離の近いポートペアから貪欲に選んで
	 * いたため、近い消費者へのリンクが遠い消費者のためのポートを先取り
	 * し、残ったリンクが逆転したポートへ回って交差を量産していた
	 * (実測: 鋼6個/分で、サンドリーフ粉末の分配ポート x=15/16 の割当てが
	 * 研磨機 #1/#2 に対して逆転していた)。
	 * ここでは割当て段階で単調対応 (並び順が一致する割当て) を作り、
	 * ルーティングでは指定ポートを含むペアを優先して試す。指定は優先で
	 * あって強制ではなく、指定ペアで引けない場合は従来の距離順に落ちる。
	 */

	/* 単調マッチングの DP 本体は共有ルーター (router.ts) の monotoneMatch を使う */

	/** 面の並び軸に沿ったポート座標 (上下の面なら x、左右の面なら y) */
	const portAxisCoord = (p: GlobalPortInfo): number => (p.dir === "top" || p.dir === "bottom" ? p.x : p.y);
	/** 面の並び軸に沿った機械中心座標 */
	const centerAxisCoord = (inst: MachineInstance, vertical: boolean): number =>
		vertical ? inst.x + (inst.w - 1) / 2 : inst.y + (inst.h - 1) / 2;

	/**
	 * リンク群の中での単調対応から、このリンクに指定されるポートを求める。
	 * side = "out": 同一生産者・同一アイテムのリンク群で生産者側ポートを、
	 * side = "in": 同一消費者・同一アイテムのリンク群で消費者側ポートを決める。
	 * 既にコミット済みのリンクはそのポートに固定 (アンカー) し、残りの
	 * リンクはアンカーと矛盾しない範囲で単調に割り当てる。
	 * 指定できない場合 (群が1件だけ、ポートが複数面にまたがる等) は null。
	 */
	const designatePort = (link: FlowLink, side: "out" | "in"): GlobalPortInfo | null => {
		const self = side === "out" ? link.producer : link.consumer;
		const ports = side === "out" ? outPortsOf(self) : inPortsOf(self);
		if (ports.length < 2) return null;
		const dir = ports[0]!.dir;
		if (!ports.every((p) => p.dir === dir)) return null;
		const vertical = dir === "top" || dir === "bottom";
		const siblings = flowLinks.filter((l) =>
			side === "out"
				? l.producer === self && l.item === link.item && placed.has(l.consumer)
				: l.consumer === self && l.item === link.item && placed.has(l.producer),
		);
		if (siblings.length < 2 || !siblings.includes(link)) return null;
		const sortedPorts = [...ports].sort((a, b) => portAxisCoord(a) - portAxisCoord(b) || (portKey(a) < portKey(b) ? -1 : 1));
		const portIndex = new Map(sortedPorts.map((p, i) => [portKey(p), i] as const));
		const items = siblings.map((l) => {
			const committed = linkPorts.get(l);
			const fixedPort = committed ? (side === "out" ? committed.fromPort : committed.toPort) : null;
			return {
				link: l,
				ord: flowLinks.indexOf(l),
				target: centerAxisCoord(side === "out" ? l.consumer : l.producer, vertical),
				fixed: fixedPort ? (portIndex.get(portKey(fixedPort)) ?? null) : null,
			};
		});
		items.sort((a, b) => a.target - b.target || a.ord - b.ord);
		const portCoords = sortedPorts.map(portAxisCoord);
		const blocked = new Set<number>();
		for (const it of items) if (it.fixed !== null) blocked.add(it.fixed);
		sortedPorts.forEach((p, i) => {
			if (!portAvailable(self, side, p, link.flow)) blocked.add(i);
		});
		const run = (useBounds: boolean): number[] | null => {
			const lo = items.map((it) => {
				let v = 0;
				if (useBounds && it.fixed === null) {
					for (const a of items) if (a.fixed !== null && a.target < it.target) v = Math.max(v, a.fixed + 1);
				}
				return v;
			});
			const hi = items.map((it) => {
				let v = portCoords.length - 1;
				if (useBounds && it.fixed === null) {
					for (const a of items) if (a.fixed !== null && a.target > it.target) v = Math.min(v, a.fixed - 1);
				}
				return v;
			});
			return monotoneMatch(
				items.map((it) => it.target),
				portCoords,
				items.map((it) => it.fixed),
				lo,
				hi,
				blocked,
			);
		};
		const assign = run(true) ?? run(false);
		if (!assign) return null;
		const myIdx = items.findIndex((it) => it.link === link);
		const pi = assign[myIdx]!;
		return pi >= 0 ? sortedPorts[pi]! : null;
	};

	/**
	 * 機械間リンク1件を、指定した占有マップ上で引く。
	 * 成功したら { plan, fromPort, toPort }、失敗したら null。
	 * ポート使用量は呼び出し側で管理する (この関数は portFlow を見て候補を絞るだけ)。
	 */
	const routeMachineLink = function* (
		target: Occupancy,
		link: FlowLink,
		extra?: { interiorRect?: RouteOpts["interiorRect"]; interiorPenalty?: number },
	): ProgressSteps<{ plan: RoutePlan; fromPort: GlobalPortInfo; toPort: GlobalPortInfo } | null> {
		const outs = outPortsOf(link.producer).filter((p) => portAvailable(link.producer, "out", p, link.flow));
		const ins = inPortsOf(link.consumer).filter((p) => portAvailable(link.consumer, "in", p, link.flow));
		const bounds = clusterBounds(8);
		// 並行リンク群の中での単調対応で指定されたポートを優先する
		const desFrom = designatePort(link, "out");
		const desTo = designatePort(link, "in");
		const pairs: { fp: GlobalPortInfo; tp: GlobalPortInfo; manhattan: number; penalty: number }[] = [];
		for (const fp of outs) {
			for (const tp of ins) {
				const fx = fp.x + DIR_DELTA[fp.dir].dx;
				const fy = fp.y + DIR_DELTA[fp.dir].dy;
				const tx = tp.x + DIR_DELTA[tp.dir].dx;
				const ty = tp.y + DIR_DELTA[tp.dir].dy;
				const penalty =
					(desFrom && portKey(fp) !== portKey(desFrom) ? ORDER_PENALTY : 0) +
					(desTo && portKey(tp) !== portKey(desTo) ? ORDER_PENALTY : 0);
				pairs.push({ fp, tp, manhattan: Math.abs(fx - tx) + Math.abs(fy - ty), penalty });
			}
		}
		pairs.sort((a, b) => a.manhattan + a.penalty - (b.manhattan + b.penalty));
		/*
		 * ポートペアは「最初に引けた経路」ではなく、実コストが最小の経路で
		 * 選ぶ。従来の first-success では、端点間距離が近いだけのペアが
		 * 混雑した回廊やブリッジ交差を含む経路でも即採用され、少し遠い
		 * ペアの素直な経路が検討されなかった。選択コストは経路コスト +
		 * 指定ポートを外すペナルティ (単調対応の誘導は残すが、実コストで
		 * 大きく負ける指定経路は押し切らない)。経路コストの下限は
		 * 前面セル間マンハッタン距離 + ペナルティなので、それが現在の
		 * 最良以上になったペアは枝刈りする。選択の機械は共有ルーター
		 * (router.ts) の selectBestRoute に寄せる。
		 */
		const best = yield* mapSteps(
			selectBestRouteSteps<{ fp: GlobalPortInfo; tp: GlobalPortInfo }, RoutePlan>(
				pairs.map(({ fp, tp, manhattan, penalty }) => ({ value: { fp, tp }, lowerBound: manhattan + penalty, penalty })),
				(c) => routePorts(target, c.value.fp, c.value.tp, { bounds, interiorRect: extra?.interiorRect ?? null, interiorPenalty: extra?.interiorPenalty ?? 0 }),
				{ maxTries: PORT_PAIR_TRIES },
			),
			() => tick(),
		);
		return best ? { plan: best.route, fromPort: best.candidate.value.fp, toPort: best.candidate.value.tp } : null;
	};

	/** 機械間リンクを実配置にコミットする */
	const commitMachineLink = (link: FlowLink, routed: { plan: RoutePlan; fromPort: GlobalPortInfo; toPort: GlobalPortInfo }): void => {
		routedLinks.add(link);
		linkPorts.set(link, { fromPort: routed.fromPort, toPort: routed.toPort });
		const cells = applyPlan(occ, routed.plan, link.item, true);
		addPortFlow(link.producer, "out", routed.fromPort, link.flow);
		addPortFlow(link.consumer, "in", routed.toPort, link.flow);
		const rec: ConnectionRecord = {
			item: link.item,
			flow: link.flow,
			kind: "stage",
			beltCells: cells,
			horizontalRun: cells > 2,
		};
		connections.push(rec);
		connectionCells.set(rec, routed.plan.cells.map((c) => ({ x: c.x, y: c.y })));
	};

	/* ---------------- 機械配置 ---------------- */

	/** 配置済み施設 (機械・貯蔵箱) のポート (直接隣接チェック用) */
	interface PlacedEndpoint {
		x: number;
		y: number;
		w: number;
		h: number;
		ins: GlobalPortInfo[];
		outs: GlobalPortInfo[];
	}
	const placedEndpoints: PlacedEndpoint[] = [];

	/** (x, y, rotation) に置いた機械が、配置済み施設とポート直接向かい合いになるか */
	const hasDirectAdjacency = (w: number, h: number, portsIn: readonly Port[], portsOut: readonly Port[], x: number, y: number, rotation: Rotation): boolean => {
		const ins = globalPorts(w, h, portsIn, x, y, rotation);
		const outs = globalPorts(w, h, portsOut, x, y, rotation);
		const faces = (mine: GlobalPortInfo[], theirs: GlobalPortInfo[]): boolean => {
			for (const p of mine) {
				const nx = p.x + DIR_DELTA[p.dir].dx;
				const ny = p.y + DIR_DELTA[p.dir].dy;
				for (const q of theirs) {
					if (q.x === nx && q.y === ny && q.dir === OPPOSITE[p.dir]) return true;
				}
			}
			return false;
		};
		for (const e of placedEndpoints) {
			if (faces(outs, e.ins)) return true;
			if (faces(ins, e.outs)) return true;
		}
		return false;
	};

	const placeMachine = (inst: MachineInstance, x: number, y: number, rotation: Rotation): void => {
		const machine = getMachine(inst.recipe.machineId);
		const dims = rotatedDims(machine.w, machine.h, rotation);
		inst.x = x;
		inst.y = y;
		inst.w = dims.w;
		inst.h = dims.h;
		inst.rotation = rotation;
		facilities.push({ facility: machine, x, y, rotation });
		occ.occupy(x, y, dims.w, dims.h, `machine:${machine.id}`);
		placedEndpoints.push({ x, y, w: dims.w, h: dims.h, ins: inPortsOf(inst), outs: outPortsOf(inst) });
		placed.add(inst);
	};

	/** クラスタ外接矩形 (機械のみ) */
	const machineBBox = (): { x0: number; y0: number; x1: number; y1: number } | null => {
		if (placed.size === 0) return null;
		let x0 = Infinity;
		let y0 = Infinity;
		let x1 = -Infinity;
		let y1 = -Infinity;
		for (const m of placed) {
			x0 = Math.min(x0, m.x);
			y0 = Math.min(y0, m.y);
			x1 = Math.max(x1, m.x + m.w - 1);
			y1 = Math.max(y1, m.y + m.h - 1);
		}
		return { x0, y0, x1, y1 };
	};

	// 段0 (最終製品) は横一列に置く。回転は探索軸 stage0Rotation (既定 0)。
	// 以前は回転0に固定していたが、段0の向きも配置の自由度の一部として
	// 変数化した (後段の候補生成・供給・搬入はポート位置から汎用に決まる)。
	{
		let x = 0;
		const r0 = options.stage0Rotation ?? 0;
		for (const inst of instances.filter((i) => i.stage === 0)) {
			// 固定配置 (局所探索用): 段0機械もピン指定があればその位置に置く。
			// 置けない場合は通常の横一列配置へフォールバックする。
			const pin0 = matchPin(options.pinMachines, inst);
			if (pin0) {
				const m0 = getMachine(inst.recipe.machineId);
				const d0 = rotatedDims(m0.w, m0.h, pin0.rotation);
				if (occ.isFree(pin0.x, pin0.y, d0.w, d0.h) && !hasDirectAdjacency(m0.w, m0.h, m0.inputs, m0.outputs, pin0.x, pin0.y, pin0.rotation)) {
					placeMachine(inst, pin0.x, pin0.y, pin0.rotation);
					// ピンが0行目にある場合、後続の横一列配置が重ならないようカーソルを進める
					if (pin0.y === 0) x = Math.max(x, pin0.x + d0.w);
					continue;
				}
				// pinStrict: 置けないピンは横一列配置へもフォールバックしない
				if (options.pinStrict) continue;
			}
			placeMachine(inst, x, 0, r0);
			x += inst.w;
		}
	}

	/* ---------------- トランク列の事前確保・送電ポケットのハード予約 ---------------- */
	// 供給トランクの縦列は、核心フェイス隣接列が機械本体に塞がれると外周列へ
	// 逃げて長くなる (実測: トランク候補の失敗理由の最多は機械セル)。
	// そこで段0の外接から核心の x 位置を先に決め、その左右フェイス列を
	// 機械配置から予約する。予約セルは occ に専用ラベルで入れる。ベルトは
	// 通過できる (ルーター側は空きとして扱う) ため、段間リンクの通り道は
	// 塞がない。ポケットは機械・ベルトの双方から予約する。
	const s0Box = machineBBox();
	let plannedCoreX: number | null = null;
	const trunkReserve = options.trunkReserve ?? 0;
	if (trunkReserve > 0 && s0Box) {
		plannedCoreX = Math.round((s0Box.x0 + s0Box.x1 + 1 - AGREEMENT_CORE.w) / 2) + (options.coreOffsetX ?? 0);
		const cols: number[] = [];
		for (let i = 1; i <= trunkReserve; i++) {
			cols.push(plannedCoreX - i, plannedCoreX + AGREEMENT_CORE.w - 1 + i);
		}
		for (const cx of cols) {
			for (let y = s0Box.y0 - 48; y <= s0Box.y1; y++) {
				if (occ.isFreeCell(cx, y)) occ.occupyCell(cx, y, "reserve");
			}
		}
	}
	let pocketCell: { x: number; y: number } | null = null;
	if (options.pocketPos) {
		const anchor = instances.find((i) => i.stage === 0);
		if (anchor) {
			const px = anchor.x + options.pocketPos.dx;
			const py = anchor.y + options.pocketPos.dy;
			let okPocket = true;
			for (let dy = 0; dy < ELECTRIC_PYLON.h; dy++) {
				for (let dx = 0; dx < ELECTRIC_PYLON.w; dx++) {
					const lbl = occ.label(px + dx, py + dy);
					if (lbl !== undefined && lbl !== "reserve") okPocket = false;
				}
			}
			if (okPocket) {
				pocketCell = { x: px, y: py };
				for (let dy = 0; dy < ELECTRIC_PYLON.h; dy++) {
					for (let dx = 0; dx < ELECTRIC_PYLON.w; dx++) occ.occupyCell(px + dx, py + dy, "pocket");
				}
			}
		}
	}
	let reserveFreed = false;
	const freeReserve = (): void => {
		if (reserveFreed) return;
		reserveFreed = true;
		occ.releaseLabel("reserve");
	};
	let pocketFreed = false;
	const freePocket = (): void => {
		if (!pocketCell || pocketFreed) return;
		pocketFreed = true;
		occ.releaseLabel("pocket");
	};

	// 送電スタンドの埋め込みポケット (多スタート探索用)。
	// 送電カバーの窓に収まる位置に 2x2 の空きが残っていないと、どれだけ
	// 詰めても送電スタンドは2基必要になる。ユーザーの最小構成は機械の
	// 行間のデッドスペースに1基を埋めているため、段0機械の上方にポケットを
	// 定め、機械配置に強いペナルティを課して空けておく。ハードに予約すると
	// ポケット自体が段間リンクの通り道を塞いでしまう (実測: 組立機->包装機の
	// 2本目のリンクが全滅した) ため、ベルトは通れるソフトな空け方にする。
	let pocket: { x: number; y: number } | null = null;
	if (options.pocketOffset) {
		const anchor = instances.find((i) => i.stage === 0);
		if (anchor) {
			pocket = { x: anchor.x + options.pocketOffset.dx, y: anchor.y + options.pocketOffset.dy };
		}
	}
	const overlapsPocket = (x: number, y: number, w: number, h: number): boolean =>
		pocket !== null && x < pocket.x + ELECTRIC_PYLON.w && pocket.x < x + w && y < pocket.y + ELECTRIC_PYLON.h && pocket.y < y + h;

	/** 候補位置で inst を評価する。リンク全件が引ければ総コスト、無理なら null */
	// costCeiling: 既知の最良コスト。リンク費用の累積がこれを超えた候補は
	// 最良になり得ない (コストの全項は非負) ため評価を打ち切る (分枝限定)
	const evaluateCandidate = function* (
		inst: MachineInstance,
		x: number,
		y: number,
		rotation: Rotation,
		costCeiling = Infinity,
	): ProgressSteps<{ cost: number; routed: { link: FlowLink; r: { plan: RoutePlan; fromPort: GlobalPortInfo; toPort: GlobalPortInfo } }[] } | null> {
		const machine = getMachine(inst.recipe.machineId);
		const dims = rotatedDims(machine.w, machine.h, rotation);
		if (!occ.isFree(x, y, dims.w, dims.h)) return null;
		if (hasDirectAdjacency(machine.w, machine.h, machine.inputs, machine.outputs, x, y, rotation)) return null;
		// 原料を消費する機械は、入力面を下に向けない (既定)。核心は常にクラスタの上に
		// 置かれるため、下向きの入力は供給ラインがクラスタを大きく迂回しないと届かず、
		// 混雑した内側の行では行き止まりになって供給不能に陥りやすい。ただしこれは
		// 到達可能性の傾向にすぎないため、探索軸 allowRawDown で解除できる。
		if (!options.allowRawDown && inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) {
			const inSides = globalPorts(machine.w, machine.h, machine.inputs, x, y, rotation).map((p) => p.dir);
			if (inSides.length > 0 && inSides.every((d) => d === "bottom")) return null;
		}
		// 入力面の封鎖防止: リンクの無い機械同士では、一方の入力面について
		// 「前面セルの列」または「その1つ外側の列」が、面の幅いっぱいに機械で
		// 覆われてはならない。全幅が覆われると、その面へのラインは物理的に
		// 到達できなくなる。部分的な被覆は残りのポートで受けられるため許容する。
		// リンクで結ばれた相手は対象外 (その面は相手との接続に使う)。
		// 深さ2の列まで見るかは探索軸 faceSealDepth (既定 2)。深さ1の列の
		// 全幅被覆は物理的に到達不能だが、深さ2だけの被覆は深さ1の行を
		// 横から使う余地が残るため、固定化として切り分けられるよう軸にした。
		const faceSealed = (
			mx: number,
			my: number,
			mw: number,
			mh: number,
			mrot: Rotation,
			mdef: ReturnType<typeof getMachine>,
			blockers: { x: number; y: number; w: number; h: number }[],
		): boolean => {
			const dirs = new Set(globalPorts(mdef.w, mdef.h, mdef.inputs, mx, my, mrot).map((p) => p.dir));
			const depths = (options.faceSealDepth ?? 2) === 1 ? [1] : [1, 2];
			for (const d of dirs) {
				for (const depth of depths) {
					const cells: { x: number; y: number }[] = [];
					if (d === "top") for (let cx = mx; cx < mx + mw; cx++) cells.push({ x: cx, y: my - depth });
					else if (d === "bottom") for (let cx = mx; cx < mx + mw; cx++) cells.push({ x: cx, y: my + mh - 1 + depth });
					else if (d === "left") for (let cy = my; cy < my + mh; cy++) cells.push({ x: mx - depth, y: cy });
					else for (let cy = my; cy < my + mh; cy++) cells.push({ x: mx + mw - 1 + depth, y: cy });
					const allCovered = cells.every((c) => blockers.some((b) => c.x >= b.x && c.x < b.x + b.w && c.y >= b.y && c.y < b.y + b.h));
					if (allCovered) return true;
				}
			}
			return false;
		};
		{
			const candRect = { x, y, w: dims.w, h: dims.h };
			const placedRects = [...placed].map((o) => ({ x: o.x, y: o.y, w: o.w, h: o.h }));
			if (faceSealed(x, y, dims.w, dims.h, rotation, machine, placedRects)) return null;
			for (const other of placed) {
				const linked = linksFrom(inst).some((l) => l.consumer === other) || linksFrom(other).some((l) => l.consumer === inst);
				if (linked) continue;
				const om = getMachine(other.recipe.machineId);
				if (faceSealed(other.x, other.y, other.w, other.h, other.rotation, om, [...placedRects, candRect])) return null;
			}
		}
		// 自分のポート前面セルが他の施設 (機械・核心・貯蔵箱) の内側にあるポートは
		// 永遠に接続できない。ただし機械は面ごとに複数ポートを持ち、1つ塞がれても
		// 残りで受けられるため、弾くのは「入力ポート全部」または「出力ポート全部」が
		// 塞がれた場合に限る (実測: 製錬炉の入力面が隣の製錬炉に密着し供給不能になった
		// ケースの防止。全ポート一律で弾くと正常な配置まで落ちることも実測済み)。
		const frontBlocked = (ports: GlobalPortInfo[]): boolean =>
			ports.every((p) => {
				const fx = p.x + DIR_DELTA[p.dir].dx;
				const fy = p.y + DIR_DELTA[p.dir].dy;
				const lbl = occ.label(fx, fy);
				return lbl !== undefined && !lbl.startsWith("belt") && !lbl.startsWith("bridge");
			});
		if (frontBlocked(globalPorts(machine.w, machine.h, machine.inputs, x, y, rotation))) return null;
		if (frontBlocked(globalPorts(machine.w, machine.h, machine.outputs, x, y, rotation))) return null;
		// フロー方向の規律: 消費者の下に置くと流れが逆行し、蛇行と交差の
		// 原因になるため、既定では生産者を配置済み消費者の下には置かない
		// (探索軸 allowBelow で解除できる)。
		// 段間ギャップの行数は本来固定ではない。機械同士の間隔は、個々の
		// 接続のポート位置とベルト形状から接続ごとに決まる結果であり、
		// 引けるかどうかはこの後の試行ルーティングがケースごとに証明
		// する。ただし実測では、大規模な生産でサービス空間の余裕を
		// 完全に無くすと供給ルーティングが破綻しやすかったため、
		// 2行のサービス空間の要求は探索軸 serviceGap (既定 true) として
		// 残し、切った場合の到達可能性は試行ルーティングと前面セルの
		// 到達可能性検査が担保する。
		const myConsumers = [...new Set(linksFrom(inst).map((l) => l.consumer).filter((c) => placed.has(c)))];
		if (!options.allowBelow) {
			for (const c of myConsumers) {
				if (y >= c.y + c.h) return null;
			}
		}
		if (options.serviceGap ?? true) {
			for (const c of myConsumers) {
				const xOverlap = x < c.x + c.w && c.x < x + dims.w;
				// 縦に重なるなら2行のサービス空間 (生産者の前面行 + 消費者の前面行)
				if (xOverlap && y + dims.h > c.y - 2) return null;
			}
		}
		// 既配置機械のポート前面セルは、その機械のリンクの起点/終点になる場所。
		// 既定 (frontReserveMode: "all") では1セルでも塞がない。"face" では
		// 1つの面の前面セルが (候補と既配置機械の本体で) 全て塞がれる場合
		// だけを弾く: 面には複数ポートがあり、部分的な被覆は残りのポートで
		// 受けられるため、全セル保護は可能性を削る固定化になりうる。
		const frontReserveMode = options.frontReserveMode ?? "all";
		for (const other of instances) {
			if (other === inst || !placed.has(other)) continue;
			const om = getMachine(other.recipe.machineId);
			const portGroups = [
				globalPorts(om.w, om.h, om.inputs, other.x, other.y, other.rotation),
				globalPorts(om.w, om.h, om.outputs, other.x, other.y, other.rotation),
			];
			for (const ports of portGroups) {
				const byDir = new Map<Direction, GlobalPortInfo[]>();
				for (const p of ports) {
					const arr = byDir.get(p.dir) ?? [];
					arr.push(p);
					byDir.set(p.dir, arr);
				}
				for (const facePorts of byDir.values()) {
					const cells = facePorts.map((p) => ({ fx: p.x + DIR_DELTA[p.dir].dx, fy: p.y + DIR_DELTA[p.dir].dy }));
					const inCand = (c: { fx: number; fy: number }): boolean => c.fx >= x && c.fx < x + dims.w && c.fy >= y && c.fy < y + dims.h;
					if (frontReserveMode === "all") {
						if (cells.some(inCand)) return null;
					} else {
						const inPlaced = (c: { fx: number; fy: number }): boolean =>
							[...placed].some((o) => o !== inst && c.fx >= o.x && c.fx < o.x + o.w && c.fy >= o.y && c.fy < o.y + o.h);
						if (cells.every((c) => inCand(c) || inPlaced(c))) return null;
					}
				}
			}
		}
		// 仮置きして試行する
		const saved = { x: inst.x, y: inst.y, w: inst.w, h: inst.h, rotation: inst.rotation };
		inst.x = x;
		inst.y = y;
		inst.w = dims.w;
		inst.h = dims.h;
		inst.rotation = rotation;
		const trial = occ.clone();
		trial.occupy(x, y, dims.w, dims.h, `machine:${machine.id}`);
		const myLinks = linksFrom(inst).filter((l) => placed.has(l.consumer));
		// 短いリンクから引く
		const sorted = [...myLinks].sort((a, b) => {
			const da = Math.abs(a.consumer.x + a.consumer.w / 2 - (x + dims.w / 2)) + Math.abs(a.consumer.y - y);
			const db = Math.abs(b.consumer.x + b.consumer.w / 2 - (x + dims.w / 2)) + Math.abs(b.consumer.y - y);
			return da - db;
		});
		const routed: { link: FlowLink; r: { plan: RoutePlan; fromPort: GlobalPortInfo; toPort: GlobalPortInfo } }[] = [];
		let cost = 0;
		let ok = true;
		// 試行中は portFlow を汚さないよう、消費ポートの使用はローカルに記録して routeMachineLink の
		// 判定に反映できないため、同一機械の複数リンクはポート重複を避けて手動で管理する
		const usedOut = new Map<string, number>();
		const usedIn = new Map<MachineInstance, Map<string, number>>();
		for (const link of sorted) {
			yield tick();
			// ポート可用性を trial 用にチェックするラッパ
			const outs = outPortsOf(inst).filter((p) => portAvailable(inst, "out", p, link.flow) && (usedOut.get(portKey(p)) ?? 0) + link.flow <= BELT_RATE + 1e-9);
			const ins = inPortsOf(link.consumer).filter((p) => {
				const used = usedIn.get(link.consumer)?.get(portKey(p)) ?? 0;
				return portAvailable(link.consumer, "in", p, link.flow) && used + link.flow <= BELT_RATE + 1e-9;
			});
			// 最終ルーティング (routeMachineLink) と同じく、並行リンク群の
			// 単調対応で指定されたポートを優先する (評価と確定で割当てが
			// 食い違うと、評価で見た形と違う配線が確定してしまうため)
			const desFrom = designatePort(link, "out");
			const desTo = designatePort(link, "in");
			const pairs: { fp: GlobalPortInfo; tp: GlobalPortInfo; fx: number; fy: number; tx: number; ty: number; dist: number }[] = [];
			for (const fp of outs) {
				for (const tp of ins) {
					const fx = fp.x + DIR_DELTA[fp.dir].dx;
					const fy = fp.y + DIR_DELTA[fp.dir].dy;
					const tx = tp.x + DIR_DELTA[tp.dir].dx;
					const ty = tp.y + DIR_DELTA[tp.dir].dy;
					const penalty =
						(desFrom && portKey(fp) !== portKey(desFrom) ? ORDER_PENALTY : 0) +
						(desTo && portKey(tp) !== portKey(desTo) ? ORDER_PENALTY : 0);
					pairs.push({ fp, tp, fx, fy, tx, ty, dist: Math.abs(fx - tx) + Math.abs(fy - ty) + penalty });
				}
			}
			pairs.sort((a, b) => a.dist - b.dist);
			let found: { plan: RoutePlan; fromPort: GlobalPortInfo; toPort: GlobalPortInfo } | null = null;
			// 試行ルーティングの上限 (ペア数・コスト) は最終ルーティング
			// (routeMachineLink) と揃える。以前は maxCost 40 と最終側 (90)
			// より厳しく、最終的には引ける候補を評価段階で落とす固定化に
			// なっていた。探索範囲だけは評価専用に、2つの前面セルを中心と
			// する局所境界に絞る (評価は候補を絞るための濾過であり、配置の
			// 実現可能性の証明は最終ルーティングと厳密監査が行う)。
			for (const { fp, tp, fx, fy, tx, ty } of pairs.slice(0, PORT_PAIR_TRIES)) {
				yield tick();
				const bounds = {
					minX: Math.min(fx, tx) - 8,
					maxX: Math.max(fx, tx) + 8,
					minY: Math.min(fy, ty) - 8,
					maxY: Math.max(fy, ty) + 8,
				};
				const planPath = routePorts(trial, fp, tp, { bounds, maxCost: 90 });
				if (planPath) {
					found = { plan: planPath, fromPort: fp, toPort: tp };
					break;
				}
			}
			if (!found) {
				ok = false;
				break;
			}
			applyPlan(trial, found.plan, link.item, false);
			usedOut.set(portKey(found.fromPort), (usedOut.get(portKey(found.fromPort)) ?? 0) + link.flow);
			if (!usedIn.has(link.consumer)) usedIn.set(link.consumer, new Map());
			const cm = usedIn.get(link.consumer)!;
			cm.set(portKey(found.toPort), (cm.get(portKey(found.toPort)) ?? 0) + link.flow);
			routed.push({ link, r: found });
			// リンクの形がコストの中心: セル数を支配的に重くし、
			// 2マスを超えるリンクには強い追加の罰を与える (段間リンクは1〜2マスが基本形)
			cost += found.plan.cost * 2 + found.plan.cells.length * 6 + Math.max(0, found.plan.cells.length - 2) * 10;
			if (cost > costCeiling) {
				ok = false;
				break;
			}
		}
		if (ok && (options.corridorGuard ?? !(options.serviceGap ?? true))) {
			// 到達可能性の保持 (封鎖防止): この候補を置いた結果、配置済み機械
			// (と自分) の「まだ供給が残っている入力ポート」の前面セルが、
			// ベルトの幾何で封鎖されていないかを検査する。将来のリンクの
			// 経路は「空きセル」と「直進ベルト (ブリッジで交差できる)」だけを
			// 通れるため、前面セルから占有領域の外周までその集合で辿れる
			// ことは、リンクが引けるための必要条件になる。ターン中のベルト
			// や施設で囲まれたポケットの中の前面セルは到達不能であり、
			// そのような候補は将来の生産者を締め出してしまう。
			// 固定行数の規律ではなく、接続ごとの形状から決まる条件である。
			// (全ての供給チェーンは最終的に核心=外側へ辿れる前提。
			//  ポケット内部で完結する閉ループはこの前提の対象外)
			let bx0 = Infinity;
			let by0 = Infinity;
			let bx1 = -Infinity;
			let by1 = -Infinity;
			for (const [k, lbl] of trial.entries()) {
				if (lbl === "reserve" || lbl === "pocket") continue;
				const cx = Math.floor(k / 8192) - 4096;
				const cy = (k % 8192) - 4096;
				if (cx < bx0) bx0 = cx;
				if (cy < by0) by0 = cy;
				if (cx > bx1) bx1 = cx;
				if (cy > by1) by1 = cy;
			}
			if (Number.isFinite(bx0)) {
				bx0 -= 2;
				by0 -= 2;
				bx1 += 2;
				by1 += 2;
				const passable = (cx: number, cy: number): boolean => {
					const lbl = trial.label(cx, cy);
					if (lbl === undefined || lbl === "reserve" || lbl === "pocket") return true;
					return lbl.startsWith("belt-v") || lbl.startsWith("belt-h");
				};
				const visited = new Set<number>();
				const queue: { x: number; y: number }[] = [];
				const seedCell = (cx: number, cy: number): void => {
					const k = key(cx, cy);
					if (visited.has(k) || !passable(cx, cy)) return;
					visited.add(k);
					queue.push({ x: cx, y: cy });
				};
				for (let cx = bx0; cx <= bx1; cx++) {
					seedCell(cx, by0);
					seedCell(cx, by1);
				}
				for (let cy = by0; cy <= by1; cy++) {
					seedCell(bx0, cy);
					seedCell(bx1, cy);
				}
				while (queue.length > 0) {
					const cur = queue.pop()!;
					for (const d of ["top", "right", "bottom", "left"] as Direction[]) {
						const nx = cur.x + DIR_DELTA[d].dx;
						const ny = cur.y + DIR_DELTA[d].dy;
						if (nx < bx0 || nx > bx1 || ny < by0 || ny > by1) continue;
						seedCell(nx, ny);
					}
				}
				const demandOf = (m: MachineInstance): number => {
					let total = 0;
					for (const ing of m.recipe.ingredients) {
						total += (ing.count / m.recipe.producedCount) * recipeRate(m.recipe) * m.utilization;
					}
					return total;
				};
				for (const m of [...placed, inst]) {
					let routedIn = 0;
					for (const p of inPortsOf(m)) routedIn += portFlow.get(portFlowKey(m, "in", p)) ?? 0;
					const trialIn = usedIn.get(m);
					if (trialIn) for (const v of trialIn.values()) routedIn += v;
					const remaining = demandOf(m) - routedIn;
					if (remaining <= 1e-9) continue;
					const slots = Math.ceil(remaining / BELT_RATE - 1e-9);
					let reachable = 0;
					for (const p of inPortsOf(m)) {
						const fx = p.x + DIR_DELTA[p.dir].dx;
						const fy = p.y + DIR_DELTA[p.dir].dy;
						const lbl = trial.label(fx, fy);
						// ポートへ落ちる向きと平行な直進ベルトがある前面セルは、
						// そのポートへの供給か通過で既に埋まっているので数えない
						const dropAxis = p.dir === "top" || p.dir === "bottom" ? "belt-v" : "belt-h";
						if (lbl !== undefined && lbl.startsWith(dropAxis)) continue;
						if (!passable(fx, fy)) continue;
						if (visited.has(key(fx, fy))) reachable++;
					}
					if (reachable < slots) {
						ok = false;
						break;
					}
				}
			}
		}
		inst.x = saved.x;
		inst.y = saved.y;
		inst.w = saved.w;
		inst.h = saved.h;
		inst.rotation = saved.rotation;
		if (!ok) return null;
		// 送電ポケットに被る配置は強く避ける (デッドスペースとして空けておく)
		if (overlapsPocket(x, y, dims.w, dims.h)) cost += 60;
		// 外接矩形の拡大 (有用なスペースの占有) への圧力。単一ビルドでは弱い圧力に
		// 留める (面積は結果として付いてくる) が、多スタート探索では試行ごとに
		// 重みを変え、最終面積の実測で競わせる。
		const bb = machineBBox();
		if (bb) {
			const nx0 = Math.min(bb.x0, x);
			const ny0 = Math.min(bb.y0, y);
			const nx1 = Math.max(bb.x1, x + dims.w - 1);
			const ny1 = Math.max(bb.y1, y + dims.h - 1);
			const bandWeight = options.bandShareWeight ?? 0;
			if (bandWeight > 0) {
				// 帯共有コスト: 新規行は帯全体の幅を課金し、既存帯への
				// 入り (幅の拡張のみ) は機械自身の高さ分 + 核心の行の分の
				// 限界コストにする。従来の外接面積成長 (新規行・新規列とも
				// 外接全体で課金) では、帯に入る機械まで帯の高さ分を重ねて
				// 払わされ、帯の共有より新しい帯を起こす横チェーンの方が
				// 安く見える近視眼があった。幅を広げると核心の行 (核心の高さ
				// 9行 + 隙間1行 = 機械が決して入らない10行) のデッドも広がる
				// ため、その分は幅の限界コストに含める。クラスタ行の残りは
				// 後続機械と共有するものとして課金しない。
				const newRows = Math.max(0, ny1 - ny0 + 1 - (bb.y1 - bb.y0 + 1));
				const newCols = Math.max(0, nx1 - nx0 + 1 - (bb.x1 - bb.x0 + 1));
				const coreRows = AGREEMENT_CORE.h + 1;
				cost += (newRows * (nx1 - nx0 + 1) + newCols * (dims.h + coreRows)) * bandWeight;
			} else {
				const growth = (nx1 - nx0 + 1) * (ny1 - ny0 + 1) - (bb.x1 - bb.x0 + 1) * (bb.y1 - bb.y0 + 1);
				cost += growth * (options.growthWeight ?? 0.3);
				// 高さの増加は「増えた行 × 新しい幅」の帯面積分を追加で課す。
				// 縦に伸びる配置は送電カバーの窓 (12行) からも外れやすく、
				// 横長クラスタ (ユーザーの最小構成の形) へ誘導するためのノブ。
				const heightGrowth = Math.max(0, ny1 - ny0 + 1 - (bb.y1 - bb.y0 + 1)) * (nx1 - nx0 + 1);
				cost += heightGrowth * (options.heightWeight ?? 0);
			}
			// 幅上限と核心の行のデッドコスト (2026-12-06)。
			// 幅の拡大は核心の行 (機械が決して入らない核心高さ + 隙間行) の
			// デッドも広げる。幅上限は超えた分に強い罰 (1列あたり 60 =
			// リンク1本分より重い) を課し、核心行のデッドは拡大列数 ×
			// 核心の行数に重みを掛けて価格付けする。
			const newColsAll = Math.max(0, nx1 - nx0 + 1 - (bb.x1 - bb.x0 + 1));
			const maxW = options.maxClusterWidth;
			if (maxW !== undefined && nx1 - nx0 + 1 > maxW) {
				cost += (nx1 - nx0 + 1 - maxW) * 60;
			}
			const coreDeadW = options.coreRowDeadWeight ?? 0;
			if (coreDeadW > 0 && newColsAll > 0) {
				cost += newColsAll * (AGREEMENT_CORE.h + (options.coreGap ?? 1)) * coreDeadW;
			}
			// 原料機械の深さバイアス: 供給はクラスタの上 (核心) から来るため、
			// 入力前面セルが深い候補ほど供給が長くなる。前面セルの最上行が
			// 現在の機械外接の上端からどれだけ下にあるかで罰する。
			const depthWeight = options.supplyDepthWeight ?? 0;
			if (depthWeight > 0 && inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) {
				const inPorts = globalPorts(machine.w, machine.h, machine.inputs, x, y, rotation);
				if (inPorts.length > 0) {
					const minFrontY = Math.min(...inPorts.map((p) => p.y + DIR_DELTA[p.dir].dy));
					cost += Math.max(0, minFrontY - bb.y0) * depthWeight;
				}
			}
		}
		// 協調配置: 段1機械が包装機 (段0) の帯と行を共有する候補を優遇する。
		// 共有行数に比例したボーナスで、包装機の両側へ段1機械を寄せる。
		const coopBonus = options.coopStage1Band ?? 0;
		if (coopBonus > 0 && inst.stage === 1 && !inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) {
			let overlap = 0;
			for (const m of placed) {
				if (m.stage !== 0) continue;
				overlap += Math.max(0, Math.min(y + dims.h, m.y + m.h) - Math.max(y, m.y));
			}
			cost -= overlap * coopBonus;
		}
		return { cost, routed };
	};

	/**
	 * 消費者への素直なリンクが作れる候補位置を列挙する。
	 * cls は候補の出自 (0=ポート整列 / 1=消費者の真上 / 2=消費者の横 /
	 * 3=帯の共有) で、ショートリストの層化に使う。同じ位置が複数の出自で
	 * 生成された場合は小さい cls を優先する。
	 */
	const generateCandidates = (inst: MachineInstance): { x: number; y: number; rotation: Rotation; cls: number }[] => {
		const machine = getMachine(inst.recipe.machineId);
		const map = new Map<string, { x: number; y: number; rotation: Rotation; cls: number }>();
		const add = (x: number, y: number, rotation: Rotation, cls = 0) => {
			const k = `${x},${y},${rotation}`;
			const prev = map.get(k);
			if (!prev || cls < prev.cls) map.set(k, { x, y, rotation, cls });
		};
		const consumers = [...new Set(linksFrom(inst).map((l) => l.consumer).filter((c) => placed.has(c)))];
		const portCellOffset = (rp: { side: Direction; position: number }, dims: { w: number; h: number }): { dx: number; dy: number } => {
			if (rp.side === "top") return { dx: rp.position, dy: 0 };
			if (rp.side === "bottom") return { dx: rp.position, dy: dims.h - 1 };
			if (rp.side === "left") return { dx: 0, dy: rp.position };
			return { dx: dims.w - 1, dy: rp.position };
		};
		for (const consumer of consumers) {
			for (const tp of inPortsOf(consumer)) {
				const ex = tp.x + DIR_DELTA[tp.dir].dx;
				const ey = tp.y + DIR_DELTA[tp.dir].dy;
				const flowDir = OPPOSITE[tp.dir];
				for (const r of ROTATIONS) {
					const dims = rotatedDims(machine.w, machine.h, r);
					for (const lp of machine.outputs) {
						const rp = rotatePort(lp, machine.w, machine.h, r);
						const off = portCellOffset(rp, dims);
						const front = { dx: off.dx + DIR_DELTA[rp.side].dx, dy: off.dy + DIR_DELTA[rp.side].dy };
						const place = (fx: number, fy: number) => add(fx - front.dx, fy - front.dy, r);
						if (rp.side === flowDir) {
							place(ex, ey); // 直進1マス (前面セル共有)
							place(ex - DIR_DELTA[flowDir].dx, ey - DIR_DELTA[flowDir].dy); // 直進2マス
							place(ex - 2 * DIR_DELTA[flowDir].dx, ey - 2 * DIR_DELTA[flowDir].dy); // 直進3マス
						}
						// 前面セル共有 + 横向き出口: 生産者の前面セルが消費者の前面セルと
						// 同一で、そのセル内のベルトが横向きの流れを消費側へターンさせる形。
						// ユーザーの最小構成の粉砕機(15,15)->包装機、製錬炉(10,10)->組立機が
						// この形で、段間1マスを保ったまま生産者を消費者の帯の横に
						// めり込ませる要のパターン。
						if (rp.side === TURN_LEFT[flowDir] || rp.side === TURN_RIGHT[flowDir]) {
							place(ex, ey);
						}
						// L字2マス: 前面セル F が E の隣 (流れ方向と直交する向き)
						for (const t of [TURN_LEFT[flowDir], TURN_RIGHT[flowDir]]) {
							if (t === OPPOSITE[rp.side]) continue;
							place(ex - DIR_DELTA[t].dx, ey - DIR_DELTA[t].dy);
						}
					}
				}
			}
			// 汎用候補: 消費者の真上 (段積み) と左右
			for (const r of ROTATIONS) {
				const dims = rotatedDims(machine.w, machine.h, r);
				for (let dx = -dims.w + 1; dx < consumer.w; dx++) {
					add(consumer.x + dx, consumer.y - 1 - dims.h, r, 1);
					add(consumer.x + dx, consumer.y - 2 - 2 * dims.h, r, 1); // 2段上の帯
				}
				// 横配置: 消費者の帯と行を重ねる (帯の重ね配置)。
				// 隙間 0 (密着) 〜 2 まで、行の重なり全域を候補にする
				for (let dy = -dims.h + 1; dy < consumer.h; dy++) {
					for (const gap of [0, 1, 2]) {
						add(consumer.x - gap - dims.w, consumer.y + dy, r, 2);
						add(consumer.x + consumer.w + gap, consumer.y + dy, r, 2);
					}
				}
			}
		}
		// 帯の共有: 配置済み機械 (消費者以外も含む) の左右に、同じ行・
		// 底辺揃えで並べる候補。段の異なる機械同士が同じ帯に重なり、
		// クラスタの高さが帯の単純な積み上げより低くなる形を作る
		for (const m of placed) {
			if (consumers.includes(m)) continue;
			for (const r of ROTATIONS) {
				const dims = rotatedDims(machine.w, machine.h, r);
				for (const gap of [0, 1, 2]) {
					add(m.x - gap - dims.w, m.y, r, 3);
					add(m.x + m.w + gap, m.y, r, 3);
					add(m.x - gap - dims.w, m.y + m.h - dims.h, r, 3);
					add(m.x + m.w + gap, m.y + m.h - dims.h, r, 3);
				}
			}
		}
		return [...map.values()];
	};

	/** フォールバック配置: クラスタの上方向へ空きを探す */
	const fallbackPlace = (inst: MachineInstance): boolean => {
		const machine = getMachine(inst.recipe.machineId);
		const bb = machineBBox() ?? { x0: 0, y0: 0, x1: 0, y1: 0 };
		for (let ring = 0; ring < 12; ring++) {
			for (const r of ROTATIONS) {
				const dims = rotatedDims(machine.w, machine.h, r);
				for (let y = bb.y0 - ring - dims.h; y <= bb.y1 + ring; y++) {
					for (let x = bb.x0 - ring; x <= bb.x1 + ring; x++) {
						if (!occ.isFree(x, y, dims.w, dims.h)) continue;
						if (overlapsPocket(x, y, dims.w, dims.h)) continue;
						if (hasDirectAdjacency(machine.w, machine.h, machine.inputs, machine.outputs, x, y, r)) continue;
						placeMachine(inst, x, y, r);
						return true;
					}
				}
			}
		}
		return false;
	};

	/** 評価済み候補から1つ選ぶ。pickTopK > 1 のときは上位から rng で選ぶ (多スタート探索用) */
	const pickEvaluated = (list: { cost: number; x: number; y: number; rotation: Rotation }[], rank?: number): { cost: number; x: number; y: number; rotation: Rotation } | null => {
		if (list.length === 0) return null;
		const sorted = [...list].sort((a, b) => a.cost - b.cost);
		// 候補順位の上書き (バックトラック用): 決定的に指定順位の候補を選ぶ
		if (rank !== undefined) return sorted[Math.min(rank, sorted.length - 1)]!;
		const k = Math.min(options.pickTopK ?? 1, sorted.length);
		if (k <= 1 || !options.rng) return sorted[0]!;
		const idx = Math.min(k - 1, Math.floor(Math.pow(options.rng(), 2) * k));
		return sorted[idx]!;
	};

	// 段の昇順 (消費者側から) に生産機械を置く
	// 配置順: 段の昇順。同段内では上流リンクの少ない機械を先に置く
	// (原料供給のみの機械は置き場所の自由度が低く、先にリンクを確定させないと
	//  後から置く機械にリンク回廊を塞がれるため)
	const orderMode = options.orderMode ?? 0;
	const order = [...instances].filter((i) => i.stage > 0);
	if (orderMode === 1) {
		order.sort((a, b) => a.stage - b.stage || linksTo(b).length - linksTo(a).length);
	} else if (orderMode === 2 && options.rng) {
		const keys = new Map<MachineInstance, number>();
		for (const i of order) keys.set(i, options.rng());
		order.sort((a, b) => a.stage - b.stage || (keys.get(a)! - keys.get(b)!));
	} else if (orderMode === 3) {
		const areaOf = (i: MachineInstance): number => {
			const m = getMachine(i.recipe.machineId);
			return m.w * m.h;
		};
		order.sort((a, b) => a.stage - b.stage || areaOf(b) - areaOf(a) || linksTo(a).length - linksTo(b).length);
	} else if (orderMode === 4) {
		// Kahn法: 消費者が全て置かれた機械のうち、最も深い段から置く。
		// 段の昇順 (0→1→2…) は「生産者は消費者より後に置く」の十分条件に
		// すぎず、消費者が揃いさえすれば段を跨いで先に置ける。深い生産者を
		// 先に置くことで、原料機械 (製錬炉) が上段の帯を先取りし、粉砕機が
		// 後から下段・側面へ回る形 (ユーザーの最小構成の帯共有) を作れる。
		// 消費者が揃っていない機械は置けないため、位相順序は保たれる。
		const remaining = [...order];
		const readyPlaced = new Set<MachineInstance>(instances.filter((i) => i.stage === 0));
		const kahn: MachineInstance[] = [];
		while (remaining.length > 0) {
			const ready = remaining.filter((m) => linksFrom(m).every((l) => readyPlaced.has(l.consumer)));
			if (ready.length === 0) {
				// 循環等で進まない場合は残りを段順で置く (安全弁)
				remaining.sort((a, b) => a.stage - b.stage || linksTo(a).length - linksTo(b).length);
				kahn.push(...remaining);
				break;
			}
			ready.sort((a, b) => b.stage - a.stage || linksTo(b).length - linksTo(a).length);
			const pick = ready[0]!;
			kahn.push(pick);
			readyPlaced.add(pick);
			remaining.splice(remaining.indexOf(pick), 1);
		}
		order.length = 0;
		order.push(...kahn);
	} else {
		order.sort((a, b) => a.stage - b.stage || linksTo(a).length - linksTo(b).length);
	}
	// 原料のみを消費する機械は最後尾へ回す (rawLast)。
	// 安定ソートで orderMode の順序を保ったまま純原料機械だけを後ろへ送る
	if (options.rawLast) {
		const isPureRaw = (i: MachineInstance): boolean => i.recipe.ingredients.every((ing) => isRawItem(ing.itemId));
		order.sort((a, b) => Number(isPureRaw(a)) - Number(isPureRaw(b)));
	}
	let orderIndex = 0;
	for (const inst of order) {
		progressStage = "機械配置";
		progressDetail = `${placed.size}/${instances.length}台`;
		progressFraction = order.length > 0 ? (0.45 * orderIndex) / order.length : 0.45;
		yield tick();
		orderIndex++;
		// 固定配置 (局所探索用): 指定位置に置けるなら候補評価を飛ばして置く。
		// 占有済み・直接隣接で置けない場合は通常の候補評価へフォールバックする。
		// リンクの引き直しは通常配置と同じ手順で行う。
		const pin = matchPin(options.pinMachines, inst);
		if (pin) {
			const pinMachine = getMachine(inst.recipe.machineId);
			const pinDims = rotatedDims(pinMachine.w, pinMachine.h, pin.rotation);
			if (occ.isFree(pin.x, pin.y, pinDims.w, pinDims.h) && !hasDirectAdjacency(pinMachine.w, pinMachine.h, pinMachine.inputs, pinMachine.outputs, pin.x, pin.y, pin.rotation)) {
				placeMachine(inst, pin.x, pin.y, pin.rotation);
				const pinLinks = linksFrom(inst).filter((l) => placed.has(l.consumer));
				const pinSorted = [...pinLinks].sort((a, b) => {
					const da = Math.abs(a.consumer.x + a.consumer.w / 2 - (inst.x + inst.w / 2)) + Math.abs(a.consumer.y - inst.y);
					const db = Math.abs(b.consumer.x + b.consumer.w / 2 - (inst.x + inst.w / 2)) + Math.abs(b.consumer.y - inst.y);
					return da - db;
				});
				for (const link of pinSorted) {
					const routed = yield* routeMachineLink(occ, link);
					if (!routed) {
						violations.push(`段間接続を配置できませんでした: ${link.item} (${link.producer.recipe.machineId} -> ${link.consumer.recipe.machineId})`);
						continue;
					}
					commitMachineLink(link, routed);
				}
				continue;
			}
			// pinStrict: 置けないピンは候補評価へフォールバックせず、未配置の
			// まま後段のフォールバック配置へ回す (近傍評価の高速化用)。
			if (options.pinStrict) continue;
		}
		const rawCandidates = generateCandidates(inst);
		// 置けない候補 (占有済み) を先に落としてからでないと、消費者に近いだけの
		// 候補がショートリストを埋めて本命が評価前に脱落する
		const candidates = rawCandidates.filter((c) => {
			const m = getMachine(inst.recipe.machineId);
			const dims = rotatedDims(m.w, m.h, c.rotation);
			return occ.isFree(c.x, c.y, dims.w, dims.h);
		});
		// ヒューリスティクスで候補を絞る (リンクの前面セル間マンハッタン距離 + 外接拡大)
		const bb = machineBBox();
		const heuristic = (c: { x: number; y: number; rotation: Rotation }): number => {
			const machine = getMachine(inst.recipe.machineId);
			const dims = rotatedDims(machine.w, machine.h, c.rotation);
			const outs = globalPorts(machine.w, machine.h, machine.outputs, c.x, c.y, c.rotation);
			let d = 0;
			for (const link of linksFrom(inst).filter((l) => placed.has(l.consumer))) {
				let bestLink = Infinity;
				for (const fp of outs) {
					const fx = fp.x + DIR_DELTA[fp.dir].dx;
					const fy = fp.y + DIR_DELTA[fp.dir].dy;
					for (const tp of inPortsOf(link.consumer)) {
						const tx = tp.x + DIR_DELTA[tp.dir].dx;
						const ty = tp.y + DIR_DELTA[tp.dir].dy;
						bestLink = Math.min(bestLink, Math.abs(fx - tx) + Math.abs(fy - ty));
					}
				}
				d += bestLink;
			}
			if (bb) {
				// evaluateCandidate と同じ帯共有コストで順位付ける (従来は
				// 外接面積成長)。帯に入る候補がショートリストから漏れないよう、
				// 実コストと同じ考え方で数える。
				const nx1 = Math.max(bb.x1, c.x + dims.w - 1);
				const nx0 = Math.min(bb.x0, c.x);
				const ny1 = Math.max(bb.y1, c.y + dims.h - 1);
				const ny0 = Math.min(bb.y0, c.y);
				const bandWeight = options.bandShareWeight ?? 0;
				if (bandWeight > 0) {
					const newRows = Math.max(0, ny1 - ny0 + 1 - (bb.y1 - bb.y0 + 1));
					const newCols = Math.max(0, nx1 - nx0 + 1 - (bb.x1 - bb.x0 + 1));
					const coreRows = AGREEMENT_CORE.h + 1;
					d += (newRows * (nx1 - nx0 + 1) + newCols * (dims.h + coreRows)) * bandWeight * 0.25;
				} else {
					const growth = (nx1 - nx0 + 1) * (ny1 - ny0 + 1) - (bb.x1 - bb.x0 + 1) * (bb.y1 - bb.y0 + 1);
					d += growth * 0.25;
				}
				// 幅上限と核心の行のデッドコストも評価と同じ考え方で反映する
				// (0.25倍のヒューリスティクス尺度)。幅の広い候補がショート
				// リストを埋めないようにする。
				const newW = nx1 - nx0 + 1;
				const maxW = options.maxClusterWidth;
				if (maxW !== undefined && newW > maxW) d += (newW - maxW) * 60 * 0.25;
				const coreDeadW = options.coreRowDeadWeight ?? 0;
				if (coreDeadW > 0) {
					const newColsAll = Math.max(0, newW - (bb.x1 - bb.x0 + 1));
					d += newColsAll * (AGREEMENT_CORE.h + (options.coreGap ?? 1)) * coreDeadW * 0.25;
				}
			}
			// 協調配置のボーナスもショートリスト順位に反映する。段1機械が
			// 包装機の帯を共有する横候補は前面セル間距離が長く見えがちで、
			// ボーナス無しでは評価前に脱落してしまうため。
			const coopBonus = options.coopStage1Band ?? 0;
			if (coopBonus > 0 && inst.stage === 1 && !inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) {
				let overlap = 0;
				for (const m of placed) {
					if (m.stage !== 0) continue;
					overlap += Math.max(0, Math.min(c.y + dims.h, m.y + m.h) - Math.max(c.y, m.y));
				}
				d -= overlap * coopBonus;
			}
			return d;
		};
		// ショートリストは出自ごとに層化して取る。候補の総数が増えると、
		// ヒューリスティクス (楽観的な前面セル間距離) の上位だけでは
		// 横・帯候補が本命のポート整列候補を押し出してしまうため、
		// カテゴリごとの枠を保証してから残りを全体の上位で埋める
		progressDetail = `${placed.size}/${instances.length}台・候補 ${candidates.length}件を評価中`;
		yield tick();
		const shortlistSize = options.shortlistSize ?? 128;
		const byHeuristic = [...candidates].sort((a, b) => heuristic(a) - heuristic(b));
		const quotas = new Map<number, number>([
			[0, Math.ceil(shortlistSize * 0.45)],
			[2, Math.ceil(shortlistSize * 0.25)],
			[3, Math.ceil(shortlistSize * 0.2)],
			[1, Math.ceil(shortlistSize * 0.1)],
		]);
		const picked = new Set<(typeof candidates)[number]>();
		for (const [cls, quota] of quotas) {
			let taken = 0;
			for (const c of byHeuristic) {
				if (taken >= quota || picked.size >= shortlistSize) break;
				if (c.cls !== cls || picked.has(c)) continue;
				picked.add(c);
				taken++;
			}
		}
		for (const c of byHeuristic) {
			if (picked.size >= shortlistSize) break;
			picked.add(c);
		}
		const shortlist = [...picked];
		let ceiling = Infinity;
		const evaluated: { cost: number; x: number; y: number; rotation: Rotation }[] = [];
		let candidateIndex = 0;
		for (const c of shortlist) {
			candidateIndex++;
			progressDetail = `${placed.size}/${instances.length}台・候補評価 ${candidateIndex}/${shortlist.length}件`;
			progressFraction = order.length > 0 ? (0.45 * (orderIndex - 1 + candidateIndex / Math.max(1, shortlist.length))) / order.length : 0.45;
			yield tick();
			const ev = yield* evaluateCandidate(inst, c.x, c.y, c.rotation, ceiling);
			if (ev) {
				evaluated.push({ cost: ev.cost, x: c.x, y: c.y, rotation: c.rotation });
				if (ev.cost < ceiling) ceiling = ev.cost;
			}
		}
		const rankOverride = options.candidateRanks?.get(instanceKey(inst.recipe.machineId, inst.index, inst.recipe.producedItemId));
		let best: { cost: number; x: number; y: number; rotation: Rotation } | null = pickEvaluated(evaluated, rankOverride);
		if (!best) {
			// リトライ: 生成候補で見つからなければ、クラスタ周辺を走査して評価する
			const bb2 = machineBBox();
			if (bb2) {
				const machine = getMachine(inst.recipe.machineId);
				const scan: { x: number; y: number; rotation: Rotation }[] = [];
				for (const r of ROTATIONS) {
					const dims = rotatedDims(machine.w, machine.h, r);
					for (let y = bb2.y0 - dims.h - 1; y <= bb2.y1 + 1; y++) {
						for (let x = bb2.x0 - dims.w - 1; x <= bb2.x1 + 1; x++) {
							if (occ.isFree(x, y, dims.w, dims.h)) scan.push({ x, y, rotation: r });
						}
					}
				}
				scan.sort((a, b) => heuristic(a) - heuristic(b));
				const evaluated2: { cost: number; x: number; y: number; rotation: Rotation }[] = [];
				const scanShortlist = scan.slice(0, 120);
				let scanIndex = 0;
				for (const c of scanShortlist) {
					scanIndex++;
					progressDetail = `${placed.size}/${instances.length}台・候補評価 ${scanIndex}/${scanShortlist.length}件`;
					yield tick();
					const ev = yield* evaluateCandidate(inst, c.x, c.y, c.rotation, ceiling);
					if (ev) {
						evaluated2.push({ cost: ev.cost, x: c.x, y: c.y, rotation: c.rotation });
						if (ev.cost < ceiling) ceiling = ev.cost;
					}
				}
				best = pickEvaluated(evaluated2, rankOverride);
			}
		}
		if (best) {
			placeMachine(inst, best.x, best.y, best.rotation);
			// リンクを引き直してコミットする (評価時と同じ手順)
			const myLinks = linksFrom(inst).filter((l) => placed.has(l.consumer));
			const sorted = [...myLinks].sort((a, b) => {
				const da = Math.abs(a.consumer.x + a.consumer.w / 2 - (inst.x + inst.w / 2)) + Math.abs(a.consumer.y - inst.y);
				const db = Math.abs(b.consumer.x + b.consumer.w / 2 - (inst.x + inst.w / 2)) + Math.abs(b.consumer.y - inst.y);
				return da - db;
			});
			for (const link of sorted) {
				const routed = yield* routeMachineLink(occ, link);
				if (!routed) {
					violations.push(`段間接続を配置できませんでした: ${link.item} (${link.producer.recipe.machineId} -> ${link.consumer.recipe.machineId})`);
					continue;
				}
				commitMachineLink(link, routed);
			}
		} else if (!fallbackPlace(inst)) {
			violations.push(`機械を配置できませんでした: ${inst.recipe.machineId}`);
		} else {
			// フォールバック配置でもリンクは試みる
			for (const link of linksFrom(inst).filter((l) => placed.has(l.consumer))) {
				const routed = yield* routeMachineLink(occ, link);
				if (!routed) {
					violations.push(`段間接続を配置できませんでした: ${link.item} (${link.producer.recipe.machineId} -> ${link.consumer.recipe.machineId})`);
					continue;
				}
				commitMachineLink(link, routed);
			}
		}
	}
	// 消費者を持たない等で未配置の機械が残っていたらフォールバックで置く
	for (const inst of instances) {
		if (placed.has(inst)) continue;
		if (!fallbackPlace(inst)) {
			violations.push(`機械を配置できませんでした: ${inst.recipe.machineId}`);
			continue;
		}
		for (const link of linksFrom(inst).filter((l) => placed.has(l.consumer))) {
			const routed = yield* routeMachineLink(occ, link);
			if (routed) commitMachineLink(link, routed);
		}
		// この機械への入力リンク (生産者が後から置かれた場合) も引く
		for (const link of linksTo(inst).filter((l) => placed.has(l.producer))) {
			const routed = yield* routeMachineLink(occ, link);
			if (routed) commitMachineLink(link, routed);
		}
	}
	/*
	 * 配置完了後の生産者再割当て (未ルーティングの段間リンクのみ)。
	 * リンクの生産者は配置前にリスト順で決まるため、配置幾何と合わない
	 * 割当てが残る (実測: サンドリーフのループで、採種機から遠い西端の
	 * 栽培機が戻り線を担い、隣の栽培機の搬入がその戻り線をブリッジで
	 * 跨ぐ形になった)。同レシピの生産者は供給量 (定格 x 稼働率) が等しく
	 * 互換なので、実ルーティングのプローブコストが下がる生産者へ
	 * 差し替える。差し替え後も各生産者の総流出が供給量を超えないこと
	 * を条件とし、コミット済みリンクには触れない。搬入量は後段で
	 * routedLinks から再計算されるため、差し替えは搬入側の割当てにも
	 * そのまま反映される。
	 */
	{
		const supplyOf = (inst: MachineInstance): number => recipeRate(inst.recipe) * inst.utilization;
		const outflowOf = (inst: MachineInstance): number => {
			let s = 0;
			for (const l of flowLinks) if (l.producer === inst) s += l.flow;
			return s;
		};
		/** 2機械の前面セル間マンハッタン距離の最小値 (プローブの事前絞り込み用) */
		const frontGap = (a: MachineInstance, b: MachineInstance): number => {
			let bestGap = Infinity;
			for (const fp of outPortsOf(a)) {
				const fx = fp.x + DIR_DELTA[fp.dir].dx;
				const fy = fp.y + DIR_DELTA[fp.dir].dy;
				for (const tp of inPortsOf(b)) {
					const tx = tp.x + DIR_DELTA[tp.dir].dx;
					const ty = tp.y + DIR_DELTA[tp.dir].dy;
					bestGap = Math.min(bestGap, Math.abs(fx - tx) + Math.abs(fy - ty));
				}
			}
			return bestGap;
		};
		const probeCost = function* (producer: MachineInstance, link: FlowLink): ProgressSteps<number> {
			const tmp: FlowLink = { producer, consumer: link.consumer, item: link.item, flow: link.flow };
			const r = yield* routeMachineLink(occ, tmp);
			return r ? r.plan.cost : Infinity;
		};
		let probes = 0;
		let improved = true;
		let guard = 0;
		progressStage = "生産者再割当て";
		progressFraction = 0.47;
		while (improved && guard++ < 24) {
			improved = false;
			for (const link of flowLinks) {
				progressDetail = `プローブ ${probes}回`;
				yield tick();
				if (routedLinks.has(link)) continue;
				if (!placed.has(link.producer) || !placed.has(link.consumer)) continue;
				const cur = link.producer;
				// 候補は同レシピの別個体だけ。幾何が明らかに遠い候補は
				// プローブするまでもなく対象外にする
				const cands = instances.filter(
					(c) =>
						c !== cur &&
						c.recipe === cur.recipe &&
						c.recipe.producedItemId === link.item &&
						placed.has(c) &&
						frontGap(c, link.consumer) < frontGap(cur, link.consumer) &&
						outflowOf(c) + link.flow <= supplyOf(c) + 1e-9,
				);
				if (cands.length === 0) continue;
				const curCost = yield* probeCost(cur, link);
				if (!Number.isFinite(curCost)) continue;
				for (const cand of cands) {
					if (probes++ > 400) break;
					const c = yield* probeCost(cand, link);
					if (c < curCost - 1e-9) {
						link.producer = cand;
						improved = true;
						break;
					}
				}
			}
		}
	}
	// 循環リンク (植物ループの戻り線など) は、配置順の都合で生産者が消費者より
	// 先に置かれる方向が生じ、配置時のリンク引きでは拾えない。全機械の配置後に
	// 未ルーティングのリンクを一括で引き直す。
	// 引き直しは端点間距離の昇順に行う: 短いリンクが先に回廊を確保し、
	// 長いリンクが迂回を引き受ける方が、合計コストも交差も少なくなる
	// (逆順だと短いリンクの目標前面セルが長いリンクの経路上に残り、
	// ブリッジ交差が強制される)。
	{
		const frontDist = (l: FlowLink): number => {
			let bestDist = Infinity;
			for (const fp of outPortsOf(l.producer)) {
				const fx = fp.x + DIR_DELTA[fp.dir].dx;
				const fy = fp.y + DIR_DELTA[fp.dir].dy;
				for (const tp of inPortsOf(l.consumer)) {
					const tx = tp.x + DIR_DELTA[tp.dir].dx;
					const ty = tp.y + DIR_DELTA[tp.dir].dy;
					bestDist = Math.min(bestDist, Math.abs(fx - tx) + Math.abs(fy - ty));
				}
			}
			return bestDist;
		};
		const sweep = flowLinks
			.filter((l) => !routedLinks.has(l) && placed.has(l.producer) && placed.has(l.consumer))
			.sort((a, b) => frontDist(a) - frontDist(b) || flowLinks.indexOf(a) - flowLinks.indexOf(b));
		progressStage = "段間配線";
		let sweepIndex = 0;
		for (const link of sweep) {
			sweepIndex++;
			progressDetail = `${sweepIndex}/${sweep.length}本`;
			progressFraction = 0.47 + (0.03 * sweepIndex) / Math.max(1, sweep.length);
			yield tick();
			const routed = yield* routeMachineLink(occ, link);
			if (routed) {
				commitMachineLink(link, routed);
			} else {
				violations.push(`段間接続を配置できませんでした: ${link.item} (${link.producer.recipe.machineId} -> ${link.consumer.recipe.machineId})`);
			}
		}
	}

	/* ---------------- 協約核心 (回転180でクラスタの上) ---------------- */
	progressStage = "協約核心・送電";
	progressDetail = "";
	progressFraction = 0.52;
	yield tick();

	const mbb = machineBBox() ?? { x0: 0, y0: 0, x1: 0, y1: 0 };
	const coreGap = options.coreGap ?? 1;
	let coreX = mbb.x0;
	let coreY = mbb.y0 - coreGap - AGREEMENT_CORE.h;
	// 核心は機械の配置後に置かれるため、核心の矩形が原料機械の入力前面セルを
	// 覆うと、その機械への供給ラインは物理的に引けなくなる (coreGap=0 で
	// 最上行の機械が核心に密着する形が典型: 実測で粉砕機・製錬炉の供給落ち
	// の原因になっていた)。下面入力ポートの前面セルが機械で塞がれると搬入も
	// 届かない。候補の核心位置が「原料機械の入力を全て塞ぐ」か「下面ポートを
	// 全て塞ぐ」場合は、その位置自体を棄却する。部分的な塞ぎは1セルあたりの
	// ペナルティとして価格付けする (供給は残りのポートで受けられるため)。
	const coreInRect = (cx: number, cy: number, fx: number, fy: number): boolean =>
		fx >= cx && fx < cx + AGREEMENT_CORE.w && fy >= cy && fy < cy + AGREEMENT_CORE.h;
	const coreBlocksSupply = (cx: number, cy: number): boolean => {
		for (const inst of instances) {
			if (!inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) continue;
			const ins = inPortsOf(inst);
			if (ins.length === 0) continue;
			const allBlocked = ins.every((p) => coreInRect(cx, cy, p.x + DIR_DELTA[p.dir].dx, p.y + DIR_DELTA[p.dir].dy));
			if (allBlocked) return true;
		}
		return false;
	};
	const coreSupplyBlockedCells = (cx: number, cy: number): number => {
		let n = 0;
		for (const inst of instances) {
			if (!inst.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) continue;
			for (const p of inPortsOf(inst)) {
				if (coreInRect(cx, cy, p.x + DIR_DELTA[p.dir].dx, p.y + DIR_DELTA[p.dir].dy)) n++;
			}
		}
		return n;
	};
	const coreBottomIns = (cx: number, cy: number): GlobalPortInfo[] =>
		globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.inputs, cx, cy, 180).filter((p) => p.dir === "bottom");
	const coreDeliveryBlockedCells = (cx: number, cy: number): number => {
		let n = 0;
		for (const p of coreBottomIns(cx, cy)) {
			const fx = p.x + DIR_DELTA[p.dir].dx;
			const fy = p.y + DIR_DELTA[p.dir].dy;
			const lbl = occ.label(fx, fy);
			if (lbl !== undefined && lbl.startsWith("machine:")) n++;
		}
		return n;
	};
	const coreBlocksDelivery = (cx: number, cy: number): boolean => {
		const bottomIns = coreBottomIns(cx, cy);
		return bottomIns.length > 0 && coreDeliveryBlockedCells(cx, cy) >= bottomIns.length;
	};
	// トランク列を事前確保した試行では、核心の x を予約と一致させる
	let coreFixed = false;
	if (plannedCoreX !== null && occ.isFree(plannedCoreX, coreY, AGREEMENT_CORE.w, AGREEMENT_CORE.h) && !coreBlocksSupply(plannedCoreX, coreY) && !coreBlocksDelivery(plannedCoreX, coreY)) {
		coreX = plannedCoreX;
		coreFixed = true;
	}
	if (!coreFixed) {
		// 供給・搬入の推定距離が最小になる核心位置を選ぶ (占有が空いている範囲で)
		const coreInsGlobal = (cx: number, cy: number) => globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.inputs, cx, cy, 180);
		const coreOutsGlobal = (cx: number, cy: number) => globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.outputs, cx, cy, 180);
		let bestScore = Infinity;
		for (let dy = 0; dy <= 4; dy++) {
			const cy = mbb.y0 - coreGap - AGREEMENT_CORE.h - dy;
			for (let cx = mbb.x0 - AGREEMENT_CORE.w; cx <= mbb.x1; cx++) {
				if (!occ.isFree(cx, cy, AGREEMENT_CORE.w, AGREEMENT_CORE.h)) continue;
				if (coreBlocksSupply(cx, cy) || coreBlocksDelivery(cx, cy)) continue;
				let score = dy * 4 + coreSupplyBlockedCells(cx, cy) * 10 + coreDeliveryBlockedCells(cx, cy) * 10;
				const outs = coreOutsGlobal(cx, cy);
				const bottomIns = coreInsGlobal(cx, cy).filter((p) => p.dir === "bottom");
				for (const inst of instances) {
					const ins = inPortsOf(inst);
					for (const ing of inst.recipe.ingredients) {
						if (!isRawItem(ing.itemId)) continue;
						const tp = ins[Math.floor(ins.length / 2)]!;
						let d = Infinity;
						for (const op of outs) {
							d = Math.min(d, Math.abs(op.x + DIR_DELTA[op.dir].dx - (tp.x + DIR_DELTA[tp.dir].dx)) + Math.abs(op.y + DIR_DELTA[op.dir].dy - (tp.y + DIR_DELTA[tp.dir].dy)));
						}
						score += d;
					}
				}
				for (const inst of instances.filter((i) => i.stage === 0)) {
					const outsM = outPortsOf(inst);
					const op = outsM[Math.floor(outsM.length / 2)]!;
					let d = Infinity;
					for (const tp of bottomIns) {
						d = Math.min(d, Math.abs(op.x + DIR_DELTA[op.dir].dx - (tp.x + DIR_DELTA[tp.dir].dx)) + Math.abs(op.y + DIR_DELTA[op.dir].dy - (tp.y + DIR_DELTA[tp.dir].dy)));
					}
					score += d;
				}
				if (score < bestScore) {
					bestScore = score;
					coreX = cx;
					coreY = cy;
				}
			}
			if (bestScore < Infinity) break;
		}
	}
	// 多スタート探索用: 核心位置の横オフセット (空いている場合のみ。
	// トランク予約で固定した場合は plannedCoreX に折り込み済みのため適用しない)
	const coreOffsetX = options.coreOffsetX ?? 0;
	if (!coreFixed && coreOffsetX !== 0 && occ.isFree(coreX + coreOffsetX, coreY, AGREEMENT_CORE.w, AGREEMENT_CORE.h) && !coreBlocksSupply(coreX + coreOffsetX, coreY) && !coreBlocksDelivery(coreX + coreOffsetX, coreY)) {
		coreX += coreOffsetX;
	}
	// 送電ポケットが核心の矩形と重なる場合はポケットを諦める (核心を優先)
	if (
		pocketCell &&
		pocketCell.x < coreX + AGREEMENT_CORE.w &&
		coreX < pocketCell.x + ELECTRIC_PYLON.w &&
		pocketCell.y < coreY + AGREEMENT_CORE.h &&
		coreY < pocketCell.y + ELECTRIC_PYLON.h
	) {
		freePocket();
		pocketCell = null;
	}
	facilities.push({ facility: AGREEMENT_CORE, x: coreX, y: coreY, rotation: 180 });
	occ.occupy(coreX, coreY, AGREEMENT_CORE.w, AGREEMENT_CORE.h, "core");
	placedEndpoints.push({
		x: coreX,
		y: coreY,
		w: AGREEMENT_CORE.w,
		h: AGREEMENT_CORE.h,
		ins: globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.inputs, coreX, coreY, 180),
		outs: globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.outputs, coreX, coreY, 180),
	});
	const coreOutPorts = globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.outputs, coreX, coreY, 180);
	const coreInPorts = globalPorts(AGREEMENT_CORE.w, AGREEMENT_CORE.h, AGREEMENT_CORE.inputs, coreX, coreY, 180);
	const corePortFlow = new Map<string, number>();
	const corePortAvailable = (p: GlobalPortInfo, flow: number): boolean => (corePortFlow.get(portKey(p)) ?? 0) + flow <= BELT_RATE + 1e-9;
	const addCorePortFlow = (p: GlobalPortInfo, flow: number): void => {
		corePortFlow.set(portKey(p), (corePortFlow.get(portKey(p)) ?? 0) + flow);
	};

	/* ---------------- 協約貯蔵箱 (余りがある場合) ---------------- */

	let stashPos: { x: number; y: number } | null = null;
	if (plan.surplus.length > 0) {
		const candidates = [
			{ x: mbb.x1 + 2, y: mbb.y0 },
			{ x: mbb.x0 - 2 - PROTOCOL_STASH.w, y: mbb.y0 },
			{ x: mbb.x1 + 2, y: mbb.y1 - PROTOCOL_STASH.h + 1 },
			{ x: mbb.x0 - 2 - PROTOCOL_STASH.w, y: mbb.y1 - PROTOCOL_STASH.h + 1 },
			{ x: mbb.x0, y: mbb.y1 + 2 },
		];
		for (const cand of candidates) {
			if (!occ.isFree(cand.x, cand.y, PROTOCOL_STASH.w, PROTOCOL_STASH.h)) continue;
			if (hasDirectAdjacency(PROTOCOL_STASH.w, PROTOCOL_STASH.h, PROTOCOL_STASH.inputs, PROTOCOL_STASH.outputs, cand.x, cand.y, 0)) continue;
			facilities.push({ facility: PROTOCOL_STASH, x: cand.x, y: cand.y, rotation: 0 });
			occ.occupy(cand.x, cand.y, PROTOCOL_STASH.w, PROTOCOL_STASH.h, "stash");
			placedEndpoints.push({
				x: cand.x,
				y: cand.y,
				w: PROTOCOL_STASH.w,
				h: PROTOCOL_STASH.h,
				ins: globalPorts(PROTOCOL_STASH.w, PROTOCOL_STASH.h, PROTOCOL_STASH.inputs, cand.x, cand.y, 0),
				outs: globalPorts(PROTOCOL_STASH.w, PROTOCOL_STASH.h, PROTOCOL_STASH.outputs, cand.x, cand.y, 0),
			});
			stashPos = cand;
			break;
		}
		if (!stashPos) violations.push("余りの搬入先として協約貯蔵箱を配置できませんでした");
	}

	/** 送電配置 (デッドスペース優先の貪欲集合被覆)。二重実行はしない */
	const pylons: { facility: PowerLine; x: number; y: number }[] = [];
	let powerPlaced = false;
	const placePower = function* (nominalFraction: number): ProgressSteps<void> {
		if (powerPlaced) return;
		powerPlaced = true;
		/* ---------------- 送電設備 (デッドスペース優先の貪欲集合被覆) ---------------- */

		interface PowerTarget {
			x: number;
			y: number;
			w: number;
			h: number;
			label: string;
		}
		const powerTargets: PowerTarget[] = instances.map((m) => ({ x: m.x, y: m.y, w: m.w, h: m.h, label: getMachine(m.recipe.machineId).name }));
		if (stashPos) powerTargets.push({ x: stashPos.x, y: stashPos.y, w: PROTOCOL_STASH.w, h: PROTOCOL_STASH.h, label: PROTOCOL_STASH.name });
		const covers = (px: number, py: number, pw: number, ph: number, r: number, t: PowerTarget): boolean => {
			const rx0 = px - r;
			const ry0 = py - r;
			const rx1 = px + pw - 1 + r;
			const ry1 = py + ph - 1 + r;
			return t.x <= rx1 && t.x + t.w - 1 >= rx0 && t.y <= ry1 && t.y + t.h - 1 >= ry0;
		};
		// 送電ポケットが予約されていたら真っ先に試す: ポケット位置の
		// 送電スタンド1基で全対象をカバーできるなら、それで確定する
		if (pocketCell) {
			const pc = pocketCell;
			freePocket();
			pocketCell = null;
			const kind = ELECTRIC_PYLON;
			if (occ.isFree(pc.x, pc.y, kind.w, kind.h) && powerTargets.every((t) => covers(pc.x, pc.y, kind.w, kind.h, kind.inradius, t))) {
				facilities.push({ facility: kind, x: pc.x, y: pc.y, rotation: 0 });
				occ.occupy(pc.x, pc.y, kind.w, kind.h, `power:${kind.id}`);
				pylons.push({ facility: kind, x: pc.x, y: pc.y });
				return;
			}
		}
		{
			const uncovered = new Set(powerTargets);
			const allMinX = Math.min(mbb.x0, coreX);
			const allMaxX = Math.max(mbb.x1, coreX + AGREEMENT_CORE.w - 1);
			const allMinY = coreY;
			const allMaxY = Math.max(mbb.y1, stashPos ? stashPos.y + PROTOCOL_STASH.h - 1 : mbb.y1);
			const feedRowY = coreY + AGREEMENT_CORE.h; // 核心直下の行は供給・搬入が使うため避ける
			while (uncovered.size > 0) {
				progressStage = "送電設備";
				progressDetail = `${pylons.length}基配置済み・残り対象 ${uncovered.size}件`;
				progressFraction = nominalFraction;
				yield tick();
				interface Cand {
					facility: PowerLine;
					x: number;
					y: number;
					covered: PowerTarget[];
					score: number;
				}
				const cands: Cand[] = [];
				for (const kind of [ELECTRIC_PYLON, RELAY_TOWER]) {
					for (let py = allMinY - kind.inradius - 2; py <= allMaxY + 2; py++) {
						for (let px = allMinX - kind.inradius - 2; px <= allMaxX + 2; px++) {
							if (!occ.isFree(px, py, kind.w, kind.h)) continue;
							const covered = [...uncovered].filter((t) => covers(px, py, kind.w, kind.h, kind.inradius, t));
							if (covered.length === 0) continue;
							// スコア: カバー数が最優先。次に機械間のデッドスペース (機械外接の内側) を優先し、
							// 全体外接の拡大と核心直下行・クラスタ側面列の占有を避ける。
							const inside = px >= mbb.x0 && py >= mbb.y0 && px + kind.w - 1 <= mbb.x1 && py + kind.h - 1 <= mbb.y1 ? 0 : 1;
							const growth =
								(Math.max(allMaxX, px + kind.w - 1) - Math.min(allMinX, px) + 1) * (Math.max(allMaxY, py + kind.h - 1) - Math.min(allMinY, py) + 1) -
								(allMaxX - allMinX + 1) * (allMaxY - allMinY + 1);
							let lanePenalty = 0;
							for (let dy = 0; dy < kind.h; dy++) if (py + dy === feedRowY) lanePenalty += 2;
							for (let dx = 0; dx < kind.w; dx++) {
								if (px + dx === mbb.x0 - 1 || px + dx === mbb.x1 + 1) lanePenalty += 1;
							}
							const score = -covered.length * 1000 + inside * 10 + growth * 0.5 + lanePenalty;
							cands.push({ facility: kind, x: px, y: py, covered, score });
						}
					}
					if (kind === ELECTRIC_PYLON && cands.length > 0) break;
				}
				cands.sort((a, b) => a.score - b.score);
				const bestCand = cands[0] ?? null;
				if (!bestCand) {
					for (const t of uncovered) violations.push(`送電範囲に収められない施設があります: ${t.label}`);
					break;
				}
				facilities.push({ facility: bestCand.facility, x: bestCand.x, y: bestCand.y, rotation: 0 });
				occ.occupy(bestCand.x, bestCand.y, bestCand.facility.w, bestCand.facility.h, `power:${bestCand.facility.id}`);
				pylons.push({ facility: bestCand.facility, x: bestCand.x, y: bestCand.y });
				for (const t of bestCand.covered) uncovered.delete(t);
			}
		}
	};
	// 探索変種: 送電を供給・搬入ルーティングより前に置く。ベルトが敷かれる前は
	// クラスタ中央のデッドスペースが空いており、全面カバーの1基に収まりやすい。
	if (options.powerEarly) yield* placePower(0.55);

	/* ---------------- 鉱石供給ライン (核心 -> 機械) ---------------- */

	// 供給・搬入ラインが全体外接を押し広げないためのソフト矩形 (機械クラスタ + 核心)。
	// この矩形の外側の空きセルには追加コストが掛かり、ラインは肩の内側に寄る。
	// ハードな禁止ではないので、内側で引けないラインは外側を通ってでも引ける。
	const overallRect = {
		x0: Math.min(mbb.x0, coreX),
		y0: Math.min(mbb.y0, coreY),
		x1: Math.max(mbb.x1, coreX + AGREEMENT_CORE.w - 1),
		y1: Math.max(mbb.y1, coreY + AGREEMENT_CORE.h - 1),
	};

	interface SupplySlot {
		inst: MachineInstance;
		item: ItemId;
		flow: number;
	}
	const supplySlots: SupplySlot[] = [];
	for (const inst of instances) {
		for (const ing of inst.recipe.ingredients) {
			if (!isRawItem(ing.itemId)) continue;
			const totalRate = (ing.count / inst.recipe.producedCount) * recipeRate(inst.recipe) * inst.utilization;
			let remaining = totalRate;
			while (remaining > 1e-9) {
				const f = Math.min(BELT_RATE, remaining);
				supplySlots.push({ inst, item: ing.itemId, flow: f });
				remaining -= f;
			}
		}
	}
	/*
	 * 供給ポートの割当てについて: スロットを推定長の短い順に処理し、各
	 * スロットがその時点で最良の核心ポートを取る現在の方式では、西側の
	 * 機械が東ポートから給電されるような並びの逆転が起こりうる (実測:
	 * 鋼6個/分で製錬炉#3 (青鉄塊) が東ポート割当て)。ただしこの件は、
	 * 西側の原料消費機械4台に対して西ポートが3つしかないポート不足が
	 * 原因で、割当てを入れ替えても交差は減らない (他の西機械を東へ回す
	 * とそちらの交差が増える)。全スロット x 全ポートの総コスト最小
	 * マッチング (長さ + 交差数 x 重み) も試したが、見積もりがルーティ
	 * ング前の占有で計算されるため逐次ルーティングの混雑で裏目に出る
	 * ケースが相殺し、スイープ全体では改善しなかった。そのため供給側の
	 * 割当ては従来方式のままにし、順序逆転の解消は段間リンク側 (ポート
	 * 割当ての順序保存) に限定する。
	 */

	/* ---------------- 供給トランク生成 ---------------- */
	/*
	 * ユーザーの実構造に倣い、供給ラインを「核心の側面ポート -> (ポート行を横へ)
	 * -> 縦トランク列を下降 -> (対象機械の前面行を横へ) -> 入力ポート」の
	 * H-V-H 型で生成する。各ラインは専用のトランク列を持ち、他のラインの
	 * 直進ベルトとはブリッジ交差でのみ交わる。ターンセルや同軸ベルトとは
	 * 交われないため、その場合は候補 (ポート x 列) を替えるか、
	 * 従来の Dijkstra にフォールバックする。
	 */

	/** トランク型の供給経路1件を構築する。成功したら経路と使用ポート、失敗したら null */
	const constructTrunkPath = (
		cp: GlobalPortInfo,
		column: number,
		tp: GlobalPortInfo,
	): RoutePlan | null => {
		const sx = cp.x + DIR_DELTA[cp.dir].dx;
		const sy = cp.y + DIR_DELTA[cp.dir].dy;
		const fx = tp.x + DIR_DELTA[tp.dir].dx;
		const fy = tp.y + DIR_DELTA[tp.dir].dy;
		if (fy < sy) return null; // 対象がポート行より上にある形はトランクで引かない
		if (cp.dir !== "left" && cp.dir !== "right") return null;
		if (cp.dir === "left" && column > sx) return null;
		if (cp.dir === "right" && column < sx) return null;
		// ポリラインのセル列 (角のセルは重複させない)
		const pos: { x: number; y: number }[] = [];
		const pushPos = (x: number, y: number): void => {
			const last = pos[pos.length - 1];
			if (!last || last.x !== x || last.y !== y) pos.push({ x, y });
		};
		const stepX = column > sx ? 1 : -1;
		for (let x = sx; ; x += stepX) {
			pushPos(x, sy);
			if (x === column) break;
		}
		for (let y = sy; ; y += 1) {
			pushPos(column, y);
			if (y === fy) break;
		}
		const stepX2 = fx > column ? 1 : -1;
		for (let x = column; ; x += stepX2) {
			pushPos(x, fy);
			if (x === fx) break;
		}
		if (pos.length === 0) return null;
		// 各セルの出る向き (最後のセルはポートへ向かう向き)
		const intoDir = OPPOSITE[tp.dir];
		const dirBetween = (a: { x: number; y: number }, b: { x: number; y: number }): Direction =>
			b.x > a.x ? "right" : b.x < a.x ? "left" : b.y > a.y ? "bottom" : "top";
		const cells: { x: number; y: number; dir: Direction }[] = pos.map((p, i) => ({
			x: p.x,
			y: p.y,
			dir: i + 1 < pos.length ? dirBetween(p, pos[i + 1]!) : intoDir,
		}));
		// 占有検証: 空きセルか、直進で交差できる直進ベルト (ブリッジ化) のみ通れる
		const conversions: { x: number; y: number }[] = [];
		for (let i = 0; i < cells.length; i++) {
			const cell = cells[i]!;
			const entry = i === 0 ? cp.dir : cells[i - 1]!.dir;
			if (cell.dir === OPPOSITE[entry]) return null; // 逆行 (Uターン) はベルトにできない
			const label = occ.label(cell.x, cell.y);
			if (label === undefined || label === "reserve") continue;
			const vertical = label.startsWith("belt-v");
			const horizontal = label.startsWith("belt-h");
			if (!vertical && !horizontal) return null;
			if (entry !== cell.dir) return null; // 占有セル上では曲がれない
			const myVertical = cell.dir === "top" || cell.dir === "bottom";
			if (vertical === myVertical) return null; // 同軸のベルトとは交差できない (合流になる)
			conversions.push({ x: cell.x, y: cell.y });
		}
		return { cells, startDir: cp.dir, conversions, cost: cells.length };
	};

	/** 供給スロット1件をトランク型で引く。成功したら { plan, cp, tp }、失敗したら null */
	const tryTrunkRoute = (slot: SupplySlot): { plan: RoutePlan; cp: GlobalPortInfo; tp: GlobalPortInfo } | null => {
		const coreCenterX = coreX + (AGREEMENT_CORE.w - 1) / 2;
		const tps = inPortsOf(slot.inst)
			.filter((p) => portAvailable(slot.inst, "in", p, slot.flow))
			.map((p) => {
				const fx = p.x + DIR_DELTA[p.dir].dx;
				const fy = p.y + DIR_DELTA[p.dir].dy;
				return { p, fx, fy };
			})
			.sort((a, b) => a.fy - b.fy || Math.abs(a.fx - coreCenterX) - Math.abs(b.fx - coreCenterX));
		interface Cand {
			cp: GlobalPortInfo;
			tp: GlobalPortInfo;
			column: number;
			len: number;
			inner: number;
		}
		const cands: Cand[] = [];
		for (const { p: tp, fx, fy } of tps) {
			for (const cp of coreOutPorts) {
				if (!corePortAvailable(cp, slot.flow)) continue;
				if (cp.dir !== "left" && cp.dir !== "right") continue;
				const sx = cp.x + DIR_DELTA[cp.dir].dx;
				const sy = cp.y + DIR_DELTA[cp.dir].dy;
				if (fy < sy) continue;
				const faceX = cp.dir === "left" ? coreX - 1 : coreX + AGREEMENT_CORE.w;
				const colSet = new Set<number>();
				for (let d = 0; d <= 4; d++) colSet.add(faceX + (cp.dir === "left" ? -d : d));
				colSet.add(fx); // 対象の前面列をそのままトランク列にする
				colSet.add(mbb.x0 - 1); // クラスタ外周の列
				colSet.add(mbb.x1 + 1);
				for (const column of colSet) {
					if (cp.dir === "left" && column > sx) continue;
					if (cp.dir === "right" && column < sx) continue;
					const len = Math.abs(column - sx) + (fy - sy) + Math.abs(fx - column);
					cands.push({ cp, tp, column, len, inner: Math.abs(column - faceX) });
				}
			}
		}
		const pref = options.trunkPref ?? 0;
		cands.sort((a, b) => a.len - b.len || (pref === 0 ? a.inner - b.inner : b.inner - a.inner));
		for (const cand of cands.slice(0, 32)) {
			const plan = constructTrunkPath(cand.cp, cand.column, cand.tp);
			if (plan) return { plan, cp: cand.cp, tp: cand.tp };
		}
		return null;
	};

	{
		const totalDemands = supplySlots.length;
		if (totalDemands > coreOutPorts.length) {
			violations.push(
				`協約核心の供給ポート容量を超えています: 必要 ${totalDemands} 本 > ポート ${coreOutPorts.length} 本 (この規模は核心を分けた複数ラインで構成してください)`,
			);
		}
		// 処理順はオプションで切り替える。既定は "shortest" (推定経路長の
		// 短いものから): 混雑した大規模配置では、短いラインを先に確定させる
		// 方が物理的に届く経路が残りやすい。"longest" は深い位置へのラインを
		// 混雑前に引ける利点があり、配置形状との相性で優劣が入れ替わるため、
		// 多スタート探索では各順序を競わせる。
		const slotEstimate = (slot: SupplySlot): number => {
			let best = Infinity;
			for (const tp of inPortsOf(slot.inst)) {
				const fx = tp.x + DIR_DELTA[tp.dir].dx;
				const fy = tp.y + DIR_DELTA[tp.dir].dy;
				for (const cp of coreOutPorts) {
					const sx = cp.x + DIR_DELTA[cp.dir].dx;
					const sy = cp.y + DIR_DELTA[cp.dir].dy;
					best = Math.min(best, Math.abs(fx - sx) + Math.abs(fy - sy));
				}
			}
			return best;
		};
		const sorted =
			(options.supplyOrder ?? "shortest") === "longest"
				? [...supplySlots].sort((a, b) => slotEstimate(b) - slotEstimate(a) || a.inst.y - b.inst.y || a.inst.x - b.inst.x)
				: (options.supplyOrder ?? "shortest") === "shortest"
					? [...supplySlots].sort((a, b) => slotEstimate(a) - slotEstimate(b) || a.inst.y - b.inst.y || a.inst.x - b.inst.x)
					: [...supplySlots].sort((a, b) => a.inst.y - b.inst.y || a.inst.x - b.inst.x);
		progressStage = "供給配線";
		let supplyIndex = 0;
		for (const slot of sorted) {
			supplyIndex++;
			progressDetail = `${supplyIndex}/${sorted.length}本`;
			progressFraction = 0.55 + (0.15 * supplyIndex) / Math.max(1, sorted.length);
			yield tick();
			let done = false;
			// トランク型の生成を優先する (失敗したスロットだけ従来方式へ)
			if ((options.supplyMode ?? "trunk") === "trunk") {
				const trunk = tryTrunkRoute(slot);
				if (trunk) {
					const cells = applyPlan(occ, trunk.plan, slot.item, true);
					addPortFlow(slot.inst, "in", trunk.tp, slot.flow);
					addCorePortFlow(trunk.cp, slot.flow);
					const rec: ConnectionRecord = { item: slot.item, flow: slot.flow, kind: "supply", beltCells: cells, horizontalRun: true };
					connections.push(rec);
					connectionCells.set(rec, trunk.plan.cells.map((c) => ({ x: c.x, y: c.y })));
					done = true;
				}
			}
			if (done) continue;
			const targets = inPortsOf(slot.inst)
				.filter((p) => portAvailable(slot.inst, "in", p, slot.flow))
				.map((p) => ({
					p,
					d: Math.min(...coreOutPorts.map((cp) => Math.abs(cp.x - p.x) + Math.abs(cp.y - p.y))),
				}))
				.sort((a, b) => a.d - b.d);
			for (const { p: tp } of targets) {
				if (done) break;
				const sources = coreOutPorts
					.filter((cp) => corePortAvailable(cp, slot.flow))
					.sort((a, b) => Math.abs(a.x - tp.x) + Math.abs(a.y - tp.y) - (Math.abs(b.x - tp.x) + Math.abs(b.y - tp.y)));
				for (const cp of sources) {
					yield tick();
					const planPath = routePorts(occ, cp, tp, { bounds: clusterBounds(12), softRect: overallRect, outsidePenalty: 1, maxCost: 240 });
					if (!planPath) continue;
					const cells = applyPlan(occ, planPath, slot.item, true);
					addPortFlow(slot.inst, "in", tp, slot.flow);
					addCorePortFlow(cp, slot.flow);
					const rec: ConnectionRecord = { item: slot.item, flow: slot.flow, kind: "supply", beltCells: cells, horizontalRun: true };
					connections.push(rec);
					connectionCells.set(rec, planPath.cells.map((c) => ({ x: c.x, y: c.y })));
					done = true;
					break;
				}
			}
			if (!done) violations.push(`鉱石供給ラインを配置できませんでした: ${slot.item} -> ${slot.inst.recipe.machineId}`);
		}
	}

	/* ---------------- 最終製品の搬入 (段0 -> 核心の下面ポート、外周優先) ---------------- */

	{
		const bottomIns = coreInPorts.filter((p) => p.dir === "bottom");
		interface DeliverySlot {
			inst: MachineInstance;
			flow: number;
		}
		const slots: DeliverySlot[] = [];
		for (const inst of instances.filter((i) => i.stage === 0 && i.recipe.producedItemId === plan.targetItem)) {
			// 搬入できるのは総生産から内部消費 (植物ループの戻り分など) を差し引いた正味だけ。
			// 通常の最終製品では内部消費は無いため、従来どおり総生産がそのまま搬入量になる。
			let internalUse = 0;
			for (const l of flowLinks) {
				if (l.producer === inst && l.item === plan.targetItem && routedLinks.has(l)) internalUse += l.flow;
			}
			let remaining = recipeRate(inst.recipe) * inst.utilization - internalUse;
			while (remaining > 1e-9) {
				const f = Math.min(BELT_RATE, remaining);
				slots.push({ inst, flow: f });
				remaining -= f;
			}
		}
		const interiorRect = { x0: mbb.x0, y0: mbb.y0, x1: mbb.x1, y1: mbb.y1 };
		// 搬入先ポートは従来どおり距離順の割当てのままにする。段0の並びと
		// 下面入力の並びを単調に対応させる案は実測で逆効果だった (鋼6個/分
		// でブリッジ +3): 搬入ラインは一旦東へ出てから北上し西へ折れる櫛形
		// になるため、折れ行の上下順と入力の左右順は「逆転」した割当ての
		// 方が自己交差しない。端点の左右順だけを見た単調化は、この経路形
		// 状では交差を増やす。
		// 搬入先は下面ポートが基本形。下面で届かない場合のみ上面ポートへ回す
		const targetSets = [bottomIns, coreInPorts.filter((p) => p.dir === "top")];
		progressStage = "搬入配線";
		let deliveryIndex = 0;
		for (const slot of slots) {
			deliveryIndex++;
			progressDetail = `${deliveryIndex}/${slots.length}本`;
			progressFraction = 0.7 + (0.18 * deliveryIndex) / Math.max(1, slots.length);
			yield tick();
			const outs = outPortsOf(slot.inst).filter((p) => portAvailable(slot.inst, "out", p, slot.flow));
			let done = false;
			for (const targets of targetSets) {
				if (done) break;
				const pairs: { fp: GlobalPortInfo; tp: GlobalPortInfo; dist: number }[] = [];
				for (const fp of outs) {
					for (const tp of targets) {
						if (!corePortAvailable(tp, slot.flow)) continue;
						const fx = fp.x + DIR_DELTA[fp.dir].dx;
						const fy = fp.y + DIR_DELTA[fp.dir].dy;
						const tx = tp.x + DIR_DELTA[tp.dir].dx;
						const ty = tp.y + DIR_DELTA[tp.dir].dy;
						pairs.push({ fp, tp, dist: Math.abs(fx - tx) + Math.abs(fy - ty) });
					}
				}
				pairs.sort((a, b) => a.dist - b.dist);
				/*
				 * 外周ペナルティは「強い順に試して最初に成功した経路を採る」
				 * 習慣ではなく、経路の候補生成器として扱う。ペナルティ
				 * 16 / 4 / 0 とポートペアの組合せで実際に引けた経路同士を
				 * 物理コスト (セル数 + ブリッジ換算) で比較し、最良を選ぶ。
				 * 外周回り (ユーザーの搬入の形) は、それが実際に短い/同等な
				 * 場合にだけ、同点時の「クラスタ内部を通るセル数の少なさ」
				 * で自然に選ばれる。従来方式では強いペナルティで最初に
				 * 引けた遠回り (実測: サンドリーフで 45セル) が無条件に
				 * 採用されていた。選択の機械は共有ルーター (router.ts) の
				 * selectBestRoute に寄せる。
				 * 反復はペア (端点間距離の昇順) を外側にし、各ペアでペナルティ
				 * 候補を試す。物理コストの下限は dist + 1 なので、dist が
				 * 現在の最良以上になったペアは勝ち目がなく枝刈りできる。
				 * 評価回数には上限を設け、混雑した配置でも破綻させない。
				 */
				const best = yield* mapSteps(
					selectBestRouteSteps<{ fp: GlobalPortInfo; tp: GlobalPortInfo; penalty: number }, RoutePlan>(
						pairs.slice(0, PORT_PAIR_TRIES).flatMap(({ fp, tp, dist }) =>
							[16, 4, 0].map((penalty) => ({ value: { fp, tp, penalty }, lowerBound: dist })),
						),
						(c) =>
							routePorts(occ, c.value.fp, c.value.tp, {
								bounds: clusterBounds(12),
								interiorRect,
								interiorPenalty: c.value.penalty,
								softRect: overallRect,
								outsidePenalty: 1,
								maxCost: 240,
							}),
						{
							maxEvals: 24,
							earlyExit: false,
							score: (planPath) => planPath.cells.length + (BRIDGE_COST + BRIDGE_SELECT_EXTRA) * planPath.conversions.length,
							tieBreak: (planPath) => {
								let interiorCells = 0;
								for (const c of planPath.cells) {
									if (c.x >= interiorRect.x0 && c.x <= interiorRect.x1 && c.y >= interiorRect.y0 && c.y <= interiorRect.y1) interiorCells++;
								}
								return interiorCells;
							},
						},
					),
					() => tick(),
				);
				if (best) {
					const cells = applyPlan(occ, best.route, plan.targetItem, true);
					addPortFlow(slot.inst, "out", best.candidate.value.fp, slot.flow);
					addCorePortFlow(best.candidate.value.tp, slot.flow);
					const rec: ConnectionRecord = { item: plan.targetItem, flow: slot.flow, kind: "delivery", beltCells: cells, horizontalRun: cells > 1 };
					connections.push(rec);
					connectionCells.set(rec, best.route.cells.map((c) => ({ x: c.x, y: c.y })));
					done = true;
				}
			}
			if (!done) violations.push(`搬入接続を配置できませんでした: ${plan.targetItem}`);
		}
	}

	/* ---------------- 余り -> 協約貯蔵箱 ---------------- */

	if (stashPos && plan.surplus.length > 0) {
		const stashIns = globalPorts(PROTOCOL_STASH.w, PROTOCOL_STASH.h, PROTOCOL_STASH.inputs, stashPos.x, stashPos.y, 0);
		// 余りライン用のソフト矩形は貯蔵箱も含める (搬入先そのものが外接の外にあるため)
		const surplusRect = {
			x0: Math.min(overallRect.x0, stashPos.x),
			y0: Math.min(overallRect.y0, stashPos.y),
			x1: Math.max(overallRect.x1, stashPos.x + PROTOCOL_STASH.w - 1),
			y1: Math.max(overallRect.y1, stashPos.y + PROTOCOL_STASH.h - 1),
		};
		const stashFlow = new Map<string, number>();
		for (const rp of plan.recipes) {
			if (rp.surplusRate <= 1e-9) continue;
			// surplusRate はレシピ全台分の合計の余り (engine 側の定義)。
			// ここで台数を掛けると余りが台数倍に膨らみ、存在しない余りを
			// 何ポートも使って搬出しようとして分岐と失敗が増える。
			let remaining = rp.surplusRate;
			const producers = instances.filter((m) => m.recipe === rp.recipe);
			// 植物ループの植物は、戻りリンクを持つ栽培機を余り搬出の後回しに
			// する (戻りを持つ台に搬出の腕まで付けると三股になるため、
			// 余りは正味側の栽培機から出す)。
			const surplusLoop = getPlantLoop(rp.recipe.producedItemId);
			if (surplusLoop && rp.recipe === surplusLoop.plantRecipe) {
				const hasReturn = (m: MachineInstance): number =>
					flowLinks.some((l) => l.producer === m && l.item === surplusLoop.plantItem && l.consumer.recipe === surplusLoop.seedRecipe) ? 1 : 0;
				producers.sort((a, b) => hasReturn(a) - hasReturn(b));
			}
			for (const producer of producers) {
				progressStage = "余り配線";
				progressDetail = "";
				progressFraction = 0.9;
				yield tick();
				if (remaining <= 1e-9) break;
				for (const fp of outPortsOf(producer)) {
					if (remaining <= 1e-9) break;
					if (!portAvailable(producer, "out", fp, Math.min(BELT_RATE, remaining))) continue;
					const flow = Math.min(BELT_RATE, remaining, BELT_RATE - (portFlow.get(portFlowKey(producer, "out", fp)) ?? 0));
					if (flow <= 1e-9) continue;
					for (const tp of stashIns) {
						if ((stashFlow.get(portKey(tp)) ?? 0) + flow > BELT_RATE + 1e-9) continue;
						const planPath = routePorts(occ, fp, tp, { bounds: clusterBounds(12), softRect: surplusRect, outsidePenalty: 1, maxCost: 240 });
						if (!planPath) continue;
						const cells = applyPlan(occ, planPath, rp.recipe.producedItemId, true);
						addPortFlow(producer, "out", fp, flow);
						stashFlow.set(portKey(tp), (stashFlow.get(portKey(tp)) ?? 0) + flow);
						const rec: ConnectionRecord = { item: rp.recipe.producedItemId, flow, kind: "surplus", beltCells: cells, horizontalRun: true };
						connections.push(rec);
						connectionCells.set(rec, planPath.cells.map((c) => ({ x: c.x, y: c.y })));
						remaining -= flow;
						break;
					}
				}
			}
			if (remaining > 1e-6) violations.push(`余りの搬出ラインを配置できませんでした: ${rp.recipe.producedItemId}`);
		}
	}

	// 送電配置 (powerEarly の場合は配置済み)。
	// ここまでに供給・搬入は引き終わっているため、トランク列の予約は
	// 解放して送電の埋め込み先として使えるようにする
	freeReserve();
	yield* placePower(0.92);

	/* ---------------- 第2段階: ブリッジのバラし ---------------- */
	/*
	 * 完成したレイアウトの余白 (外接矩形内の空きマス) だけを使い、ブリッジを
	 * ベルトコンベアの迂回に置き換える。ブリッジは設置数上限を消費するが
	 * ベルトコンベアは消費しないため、余白でバラせるものはバラす。
	 * 配置途中ではデッドスペースを判断しない (この段階でのみ定義が確定する)。
	 */
	{
		let bx0 = Infinity;
		let by0 = Infinity;
		let bx1 = -Infinity;
		let by1 = -Infinity;
		for (const pf of facilities) {
			const dims = rotatedDims(pf.facility.w, pf.facility.h, pf.rotation);
			bx0 = Math.min(bx0, pf.x);
			by0 = Math.min(by0, pf.y);
			bx1 = Math.max(bx1, pf.x + dims.w - 1);
			by1 = Math.max(by1, pf.y + dims.h - 1);
		}

		const connsOf = (pf: PlacedFacility): { from: Direction; to: Direction }[] => {
			if (!("patterns" in pf.facility)) return [];
			const pattern = pf.facility.patterns[pf.conveyorPatternIndex ?? 0] ?? pf.facility.patterns[0]!;
			return pattern.map((c) => ({ from: rotateDirection(c.from, pf.rotation), to: rotateDirection(c.to, pf.rotation) }));
		};
		const labelItem = (x: number, y: number): string => occ.label(x, y)?.split(":")[1] ?? "";

		interface DState {
			x: number;
			y: number;
			dir: Direction;
			cost: number;
			parent: DState | null;
		}
		/**
		 * entryCell から出て exitCell へ (goalDirs の向きで) 入る、空きマスだけの迂回を探す。
		 * entryTravelDir は entryCell 内での流れの向き (ブリッジ方向へ出ていた向き)。
		 */
		const findDetour = (
			entryCell: { x: number; y: number },
			entryTravelDir: Direction,
			exitCell: { x: number; y: number },
			goalDirs: ReadonlySet<Direction>,
		): RoutePlan | null => {
			const open: DState[] = [];
			const best = new Map<string, number>();
			const push = (s: DState) => {
				const k = `${s.x},${s.y},${s.dir}`;
				if ((best.get(k) ?? Infinity) <= s.cost) return;
				best.set(k, s.cost);
				open.push(s);
			};
			for (const d of [TURN_LEFT[entryTravelDir], TURN_RIGHT[entryTravelDir]]) {
				const nx = entryCell.x + DIR_DELTA[d].dx;
				const ny = entryCell.y + DIR_DELTA[d].dy;
				if (nx < bx0 || nx > bx1 || ny < by0 || ny > by1) continue;
				if (!occ.isFreeCell(nx, ny)) continue;
				// 状態の dir は「このセルを出る向き」。最初のセルの出る向きは3通りありうる
				for (const e of [d, TURN_LEFT[d], TURN_RIGHT[d]]) {
					push({ x: nx, y: ny, dir: e, cost: 1 + TURN_COST + (e === d ? 0 : TURN_COST), parent: null });
				}
			}
			while (open.length > 0) {
				let bi = 0;
				for (let i = 1; i < open.length; i++) if (open[i]!.cost < open[bi]!.cost) bi = i;
				const cur = open.splice(bi, 1)[0]!;
				const gx = cur.x + DIR_DELTA[cur.dir].dx;
				const gy = cur.y + DIR_DELTA[cur.dir].dy;
				if (gx === exitCell.x && gy === exitCell.y && goalDirs.has(cur.dir)) {
					const cells: { x: number; y: number; dir: Direction }[] = [];
					let node: DState | null = cur;
					while (node) {
						cells.unshift({ x: node.x, y: node.y, dir: node.dir });
						node = node.parent;
					}
					const first = cells[0]!;
					const startDir: Direction =
						first.x - entryCell.x === 1 ? "right" : first.x - entryCell.x === -1 ? "left" : first.y - entryCell.y === 1 ? "bottom" : "top";
					return { cells, startDir, conversions: [], cost: cur.cost };
				}
				// 次のセルへは必ず dir 方向へ進む
				const nx = cur.x + DIR_DELTA[cur.dir].dx;
				const ny = cur.y + DIR_DELTA[cur.dir].dy;
				if (nx < bx0 || nx > bx1 || ny < by0 || ny > by1) continue;
				if (!occ.isFreeCell(nx, ny)) continue;
				for (const nd of [cur.dir, TURN_LEFT[cur.dir], TURN_RIGHT[cur.dir]]) {
					push({ x: nx, y: ny, dir: nd, cost: cur.cost + 1 + (nd === cur.dir ? 0 : TURN_COST), parent: cur });
				}
			}
			return null;
		};

		/** ブリッジ1個の流れ c をベルト迂回にバラす。成功したら true */
		const tryDissolve = (bridgePf: PlacedFacility, c: { from: Direction; to: Direction }, other: { from: Direction; to: Direction }): boolean => {
			const bx = bridgePf.x;
			const by = bridgePf.y;
			const entryCell = { x: bx + DIR_DELTA[c.from].dx, y: by + DIR_DELTA[c.from].dy };
			const exitCell = { x: bx + DIR_DELTA[c.to].dx, y: by + DIR_DELTA[c.to].dy };
			const entryPf = beltAt.get(key(entryCell.x, entryCell.y));
			const exitPf = beltAt.get(key(exitCell.x, exitCell.y));
			if (!entryPf || entryPf.facility !== BELT) return false; // 端点がベルトでない流れはバラせない
			if (!exitPf || exitPf.facility !== BELT) return false;
			const entryConn = connsOf(entryPf)[0];
			const exitConn = connsOf(exitPf)[0];
			if (!entryConn || !exitConn) return false;
			// entryPf はブリッジへ向けて出ていて、exitPf はブリッジ側から受けていること
			if (entryCell.x + DIR_DELTA[entryConn.to].dx !== bx || entryCell.y + DIR_DELTA[entryConn.to].dy !== by) return false;
			if (exitCell.x + DIR_DELTA[exitConn.from].dx !== bx || exitCell.y + DIR_DELTA[exitConn.from].dy !== by) return false;
			// exitCell への進入は、現行の入口 (exitConn.from) と出口 (exitConn.to) 以外の面から
			const goalDirs = new Set<Direction>();
			for (const side of ["top", "bottom", "left", "right"] as Direction[]) {
				if (side === exitConn.from || side === exitConn.to) continue;
				goalDirs.add(OPPOSITE[side]);
			}
			const detour = findDetour(entryCell, entryConn.to, exitCell, goalDirs);
			if (!detour) return false;

			const reroutedItem = labelItem(entryCell.x, entryCell.y) as ItemId;
			// 残る流れのアイテム: その入口隣がベルトならそのラベル、無ければ接続記録から引く
			const stayEntryCell = { x: bx + DIR_DELTA[other.from].dx, y: by + DIR_DELTA[other.from].dy };
			const stayEntryPf = beltAt.get(key(stayEntryCell.x, stayEntryCell.y));
			let stayingItem = (stayEntryPf && stayEntryPf.facility === BELT ? labelItem(stayEntryCell.x, stayEntryCell.y) : "") as ItemId | "";
			if (!stayingItem || stayingItem === reroutedItem) {
				for (const [rec, cells] of connectionCells) {
					if (rec.item !== reroutedItem && cells.some((cc) => cc.x === bx && cc.y === by)) {
						stayingItem = rec.item;
						break;
					}
				}
			}
			if (!stayingItem) stayingItem = labelItem(bx, by) as ItemId;

			// ブリッジ -> 残る流れ専用のベルト
			const stayCfg = beltConfig(other.from, other.to);
			bridgePf.facility = BELT;
			bridgePf.rotation = stayCfg.rotation;
			bridgePf.conveyorPatternIndex = stayCfg.patternIndex;
			occ.occupyCell(bx, by, beltLabel(other.from, other.to, stayingItem));

			// 入口ベルトを迂回の向きへ、出口ベルトを迂回からの入口へ付け替える
			const firstDir = detour.startDir;
			const entryCfg = beltConfig(entryConn.from, firstDir);
			entryPf.rotation = entryCfg.rotation;
			entryPf.conveyorPatternIndex = entryCfg.patternIndex;
			occ.occupyCell(entryCell.x, entryCell.y, beltLabel(entryConn.from, firstDir, reroutedItem));
			const lastCell = detour.cells[detour.cells.length - 1]!;
			const exitFrom = OPPOSITE[lastCell.dir];
			const exitCfg = beltConfig(exitFrom, exitConn.to);
			exitPf.rotation = exitCfg.rotation;
			exitPf.conveyorPatternIndex = exitCfg.patternIndex;
			occ.occupyCell(exitCell.x, exitCell.y, beltLabel(exitFrom, exitConn.to, reroutedItem));

			// 迂回セルを配置する
			applyPlan(occ, detour, reroutedItem, true);

			// 接続記録のセル数を数え直す
			for (const [rec, cells] of connectionCells) {
				if (rec.item !== reroutedItem) continue;
				const idx = cells.findIndex((cc) => cc.x === bx && cc.y === by);
				if (idx < 0) continue;
				cells.splice(idx, 1, ...detour.cells.map((cc) => ({ x: cc.x, y: cc.y })));
				rec.beltCells = cells.length;
				break;
			}
			return true;
		};

		let guard = 0;
		let progress = true;
		progressStage = "ブリッジ整理";
		progressFraction = 0.95;
		while (progress && guard++ < 500) {
			progressDetail = `${guard}回目`;
			yield tick();
			progress = false;
			for (const b of facilities.filter((f) => f.facility === BRIDGE)) {
				const conns = connsOf(b);
				if (conns.length !== 2) continue;
				if (tryDissolve(b, conns[0]!, conns[1]!) || tryDissolve(b, conns[1]!, conns[0]!)) {
					progress = true;
					break;
				}
			}
		}
	}

	/* ---------------- 検証 ---------------- */

	for (const [k, flow] of portFlow) {
		if (flow > BELT_RATE + 1e-9) violations.push(`ポート流量が上限を超えています: ${k} = ${flow}/s`);
	}
	for (const [k, flow] of corePortFlow) {
		if (flow > BELT_RATE + 1e-9) violations.push(`協約核心のポート流量が上限を超えています: ${k} = ${flow}/s`);
	}
	for (const inst of instances) {
		for (const ing of inst.recipe.ingredients) {
			if (isRawItem(ing.itemId)) continue;
			const required = (ing.count / inst.recipe.producedCount) * recipeRate(inst.recipe) * inst.utilization;
			const supplied = flowLinks
				.filter((l) => l.consumer === inst && l.item === ing.itemId && routedLinks.has(l))
				.reduce((sum, l) => sum + l.flow, 0);
			if (supplied < required - 1e-6) {
				violations.push(`材料が不足しています: ${ing.itemId} -> ${inst.recipe.machineId} (必要 ${required}/s, 供給 ${supplied}/s)`);
			}
		}
	}

	/* ---------------- 正規化と外接矩形 ---------------- */

	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	for (const pf of facilities) {
		const dims = rotatedDims(pf.facility.w, pf.facility.h, pf.rotation);
		minX = Math.min(minX, pf.x);
		minY = Math.min(minY, pf.y);
		maxX = Math.max(maxX, pf.x + dims.w - 1);
		maxY = Math.max(maxY, pf.y + dims.h - 1);
	}
	const shiftX = -minX;
	const shiftY = -minY;
	for (const pf of facilities) {
		pf.x += shiftX;
		pf.y += shiftY;
	}
	for (const inst of instances) {
		inst.x += shiftX;
		inst.y += shiftY;
	}
	for (const p of pylons) {
		p.x += shiftX;
		p.y += shiftY;
	}

	progressStage = "仕上げ";
	progressDetail = "";
	progressFraction = 0.99;
	yield tick();
	const stageConnections = connections.filter((c) => c.kind === "stage");
	const maxBeltRun = stageConnections.filter((c) => !c.horizontalRun).reduce((max, c) => Math.max(max, c.beltCells), 0);
	const horizontalRunCount = stageConnections.filter((c) => c.horizontalRun).length;

	return {
		plan,
		facilities,
		machines: instances,
		connections,
		core: { x: coreX + shiftX, y: coreY + shiftY },
		pylons,
		width: maxX - minX + 1,
		height: maxY - minY + 1,
		maxBeltRun,
		horizontalRunCount,
		violations,
	};
}

/* ------------------------------------------------------------------ */
/* 構成的ビルド (旧: 多スタート探索)                                    */
/* ------------------------------------------------------------------ */

/**
 * 探索付きビルドの設定 (互換用)。
 * 旧来の多スタート探索は廃止され、buildLayoutOptimized は構成的ビルド
 * (buildLayoutConstructive) に一本化されたため、これらの値は使わない。
 * 呼び出し側 (テスト等) の互換のために型だけ残す。
 */
export interface LayoutSearchOptions {
	/** 乱数シード (廃止: 構成的ビルドは乱数を使わない) */
	seed?: number;
	/** 試行回数の上限 (廃止: 試行の物量で競わせる方式は取らない) */
	attempts?: number;
	/** 時間予算 (廃止: 終了条件は件数と収束で決まる) */
	maxMs?: number;
	/** 局所探索フェーズの時間予算 (廃止: 同上) */
	localSearchMs?: number;
	/** 倉庫連結ハブのマップ別パターン */
	hubPattern?: HubPatternId;
}

/**
 * 探索の評価 (辞書式):
 * [厳密監査の問題数, デッドスペース (ベルト・ブリッジを除く),
 *  供給+搬入のベルト長, 面積, ベルト以外の施設数, ベルト総数]。
 *
 * - 厳密監査の問題数ゼロが必須ゲート。
 * - 主軸はデッドスペースだが、占有に数えるのは生産施設 (機械・核心・
 *   貯蔵箱) だけとし、ベルト・ブリッジ・送電設備は占有に数えない。
 *   旧定義 (全施設を占有と数える) では、ベルトを敷けばデッドが減るため、
 *   箱の中を長く通るベルトでデッドを削る解が選ばれてしまった。実測:
 *   旧勝者 345・デッド72・施設108・供給+搬入86 が、ユーザー構成
 *   340・デッド99・施設79・供給+搬入63 よりデッドで勝つ歪みがあった。
 *   生産施設だけを占有と数えたデッドは面積とほぼ同値になり (同一プラン
 *   では生産施設のセル数は固定)、ユーザーの物差し「面積が縮めば
 *   ベルトも減るのが本来の姿」に近づく。送電設備も占有から外す:
 *   含めると送電1基の配置が2基より4セルだけデッドで不利に見え、
 *   1基化の移動が主目的で負けて局所探索が進まなくなる (実測)。
 *   送電の基数は施設数の要素 (nonBelt) で評価する。
 * - デッドスペースと同点なら、供給+搬入の総ベルト長が短い方を優先する。
 *   デッドスペースは「箱の中を長く通るベルト」でも減ってしまうため、
 *   箱内長ベルトは詰まりの一種として扱い、このタイブレーカーで罰する
 *   (面積が縮めばベルトも減るのが本来の姿、というユーザーの物差し)。
 * - 形状の規則性 (デコボコの少なさ) は評価に入れない。デコボコでも他の施設が
 *   ちょうどめり込む形なら利点になり、「良い形」は周囲の施設次第で決まるため、
 *   単体レイアウトだけでは評価が定まらない (将来課題)。
 * - 段間リンク長は目的ではなく結果として付いてくるものなので、評価には
 *   入れない (タイブレーカー以下に留める、というユーザーの教えに従う)。
 */
export function scoreLayout(result: LayoutResult): [number, number, number, number, number, number] {
	const errors = auditLayout(result).length;
	let prodOccupied = 0;
	let nonBelt = 0;
	let belts = 0;
	for (const pf of result.facilities) {
		const dims = rotatedDims(pf.facility.w, pf.facility.h, pf.rotation);
		if (pf.facility.id === BELT.id) belts++;
		else {
			nonBelt++;
			// 生産施設 (機械・核心・貯蔵箱) だけを占有と数える。ベルト・
			// ブリッジは配線、送電設備は電力カバーのための設備であり、
			// デッドスペースの定義には含めない (上記の理由)。
			if (pf.facility.id !== BRIDGE.id && pf.facility.id !== ELECTRIC_PYLON.id && pf.facility.id !== RELAY_TOWER.id) {
				prodOccupied += dims.w * dims.h;
			}
		}
	}
	const area = result.width * result.height;
	const supplyDelivery = result.connections
		.filter((c) => c.kind === "supply" || c.kind === "delivery")
		.reduce((sum, c) => sum + c.beltCells, 0);
	return [errors, area - prodOccupied, supplyDelivery, area, nonBelt, belts];
}

function scoreLess(a: readonly number[], b: readonly number[]): boolean {
	for (let i = 0; i < a.length; i++) {
		if (a[i] !== b[i]) return a[i]! < b[i]!;
	}
	return false;
}

/* ------------------------------------------------------------------ */
/* 局所探索 (帯共有への移行)                                            */
/* ------------------------------------------------------------------ */

/** 局所探索の設定 */
export interface LocalSearchOptions {
	/** 時間予算 (ms)。既定 1500。deterministic 指定時は使わない */
	maxMs?: number;
	/** 1ラウンドで評価する近傍の上限 (既定 24) */
	maxNeighbors?: number;
	/** 最大サイクル数 (既定 8)。1サイクル = 1台移動の収束 + ペア交換1回 */
	maxCycles?: number;
	/** ペア交換 (2台の位置交換) も試す (既定 true) */
	pairSwaps?: boolean;
	/**
	 * 修復対象の機械。指定した機械の移動を近傍評価で最優先する。
	 * 監査NGのニアミス配置 (供給の落ちた機械など) を起点に、
	 * その機械を動かして供給を修復するためのもの。
	 * itemId は同一機械種を複数レシピが使う場合の識別用。
	 */
	repairMachines?: { machineId: string; index: number; itemId?: ItemId }[];
	/**
	 * 決定的モード: 終了条件から時間予算を排除し、件数の上限
	 * (maxNeighbors / maxCycles / maxEvaluations) と収束だけで止める。
	 * 同じ入力には実行環境の速度によらず同じ結果を返すためのもので、
	 * 構成的ビルド (buildLayoutConstructive) はこちらを使う。
	 */
	deterministic?: boolean;
	/**
	 * 決定的モードでの評価総数 (ピン再ビルド回数) の上限。既定 160。
	 * 近傍候補の列挙は幾何から決まる有限個であり、この上限はその
	 * 評価回数を構造的に bound するための定数 (時間ではない)。
	 */
	maxEvaluations?: number;
	/**
	 * 最初に見つけた改善を即採用する (既定 false = ラウンド内の最良改善を採用)。
	 * 近傍は代理指標 (外接縮小 + リンク距離) で順位付け済みのため、
	 * 先頭側の改善は概ね良い移動であり、評価回数を大きく節約できる。
	 */
	firstImprovement?: boolean;
	/**
	 * 修復専用モード: repairMachines の機械だけを動かし、監査問題数が
	 * 厳密に減る移動だけを受け入れる (スコアの下位要素では受け入れない)。
	 */
	repairOnly?: boolean;
}

interface NeighborMove {
	machineId: string;
	index: number;
	itemId: ItemId;
	x: number;
	y: number;
	rotation: Rotation;
}

/** インスタンスの一意キー (同一機械種を複数レシピが使う場合も区別する) */
const instanceKey = (machineId: string, index: number, itemId: ItemId): string => `${machineId}#${index}#${itemId}`;

/**
 * 貪欲配置の結果を起点に、機械1台の移動・回転による近傍探索で帯共有型の
 * 配置へ移行する。近傍は「隣の帯と行を共有する位置」 (他の機械の左右に
 * 同じ行・底辺揃え・1行ずらしで並べる、上下に0〜1行の隙間で重ねる) と
 * その場での回転から生成し、外接矩形の縮小順に並べて上位だけを評価する。
 * 評価は全機械を固定 (pinMachines) した再ビルドで行い、供給・搬入・送電
 * だけを引き直す (ピン再現は決定的ビルドと完全一致することを確認済み)。
 * 厳密監査 (scoreLayout の第1要素) をゲートに、新スコアで改善する移動
 * だけを受け入れる。1台の移動で改善しなくなったら2台の位置交換
 * (帯の入れ替え。製錬炉と粉砕機の帯を交換する等、1台ずつでは越えられない
 * 谷を越えるためのもの) を試し、改善したら1台移動へ戻る。
 * 貪欲の初期解に囚われないためのフェーズであり、探索の多スタートとは別物。
 */
/** 局所探索を最後まで同期実行する (従来API)。実体は localSearchLayoutSteps */
export function localSearchLayout(plan: ProductionPlan, start: LayoutResult, baseOptions: LayoutOptions, search: LocalSearchOptions = {}): LayoutResult {
	return runStepsSync(localSearchLayoutSteps(plan, start, baseOptions, search));
}

/**
 * 局所探索の本体。評価1回 (ピン再ビルド) の内側の区切りまで進捗を
 * yield する。fraction は決定的モードでは評価上限に対する割合、
 * 時間予算モードでは分母が無いため付けない (段階名と評価回数のみ)。
 */
export function* localSearchLayoutSteps(
	plan: ProductionPlan,
	start: LayoutResult,
	baseOptions: LayoutOptions,
	search: LocalSearchOptions = {},
): ProgressSteps<LayoutResult> {
	const maxMs = search.maxMs ?? 1500;
	const maxNeighbors = search.maxNeighbors ?? 24;
	const maxCycles = search.maxCycles ?? 8;
	const deterministic = search.deterministic ?? false;
	const maxEvaluations = search.maxEvaluations ?? 160;
	const firstImprovement = search.firstImprovement ?? false;
	const repairOnly = search.repairOnly ?? false;
	const startedAt = activeNow();
	let evaluations = 0;
	// 終了条件: 決定的モードでは評価回数 (構造的な上限) だけを見る。
	// 時間予算は実行環境の速度で結果が変わるため、構成的ビルドでは使わない。
	const budgetExhausted = (): boolean => (deterministic ? evaluations >= maxEvaluations : activeNow() - startedAt > maxMs);
	// 再ビルドは決定的に行う (候補ピックの乱数を切る)。ピンで固定した機械は
	// 候補評価を飛ばすため、乱数の有無は結果に影響しない。
	const baseOpts: LayoutOptions = { ...baseOptions, rng: undefined, pickTopK: 1 };
	let current = start;
	let currentScore = scoreLayout(current);

	const pinsFrom = (machines: MachineInstance[]): MachinePin[] =>
		machines.map((m) => ({ machineId: m.recipe.machineId, index: m.index, itemId: m.recipe.producedItemId, x: m.x, y: m.y, rotation: m.rotation }));
	const buildWithPins = function* (pins: MachinePin[]): ProgressSteps<LayoutResult> {
		evaluations++;
		const evaluation = evaluations;
		return yield* mapSteps(buildLayoutSteps(plan, { ...baseOpts, pinMachines: pins, pinStrict: true }), (p) => ({
			stage: "局所探索",
			detail: `評価 ${evaluation}/${deterministic ? `最大${maxEvaluations}` : maxEvaluations}回・${p.stage}${p.detail ? ` ${p.detail}` : ""}`,
			fraction: deterministic ? (evaluation - 1 + (p.fraction ?? 0)) / maxEvaluations : undefined,
		}));
	};


	/** 機械リストからクラスタ外接矩形を求める */
	const bboxOf = (machines: { x: number; y: number; w: number; h: number }[]): { area: number; w: number; h: number } => {
		let x0 = Infinity;
		let y0 = Infinity;
		let x1 = -Infinity;
		let y1 = -Infinity;
		for (const m of machines) {
			x0 = Math.min(x0, m.x);
			y0 = Math.min(y0, m.y);
			x1 = Math.max(x1, m.x + m.w - 1);
			y1 = Math.max(y1, m.y + m.h - 1);
		}
		return { area: (x1 - x0 + 1) * (y1 - y0 + 1), w: x1 - x0 + 1, h: y1 - y0 + 1 };
	};

	/** 近傍を生成する。外接の縮小順に並べ、上位 maxNeighbors 件を返す */
	const generateNeighbors = function* (machines: MachineInstance[]): ProgressSteps<NeighborMove[]> {
		const moves = new Map<string, NeighborMove>();
		const rects = machines.map((m) => ({ x: m.x, y: m.y, w: m.w, h: m.h }));
		const overlapsOther = (self: MachineInstance, x: number, y: number, w: number, h: number): boolean =>
			rects.some((r, i) => {
				if (machines[i] === self) return false;
				return x < r.x + r.w && r.x < x + w && y < r.y + r.h && r.y < y + h;
			});
		const add = (m: MachineInstance, x: number, y: number, rotation: Rotation): void => {
			if (x === m.x && y === m.y && rotation === m.rotation) return;
			const d = rotatedDims(getMachine(m.recipe.machineId).w, getMachine(m.recipe.machineId).h, rotation);
			if (overlapsOther(m, x, y, d.w, d.h)) return;
			const k = `${instanceKey(m.recipe.machineId, m.index, m.recipe.producedItemId)}:${x},${y},${rotation}`;
			if (!moves.has(k)) moves.set(k, { machineId: m.recipe.machineId, index: m.index, itemId: m.recipe.producedItemId, x, y, rotation });
		};
		const curBox = bboxOf(machines);
		// 修復対象の集合 (itemId 未指定の指定は machineId + index で照合する)
		const repairSet = new Set(
			(search.repairMachines ?? []).flatMap((r) =>
				machines
					.filter((m) => m.recipe.machineId === r.machineId && m.index === r.index && (r.itemId === undefined || r.itemId === m.recipe.producedItemId))
					.map((m) => instanceKey(m.recipe.machineId, m.index, m.recipe.producedItemId)),
			),
		);
		for (const m of machines) {
			yield {
				stage: "局所探索",
				detail: `評価 ${evaluations}/${deterministic ? `最大${maxEvaluations}` : maxEvaluations}回・近傍候補を生成中`,
				fraction: deterministic ? evaluations / maxEvaluations : undefined,
			};
			// 修復専用モードでは修復対象の機械しか動かさない
			if (repairOnly && !repairSet.has(instanceKey(m.recipe.machineId, m.index, m.recipe.producedItemId))) continue;
			// その場での回転
			for (const r of ROTATIONS) add(m, m.x, m.y, r);
			for (const n of machines) {
				if (n === m) continue;
				for (const r of ROTATIONS) {
					const d = rotatedDims(getMachine(m.recipe.machineId).w, getMachine(m.recipe.machineId).h, r);
					// 左右: 同じ行・底辺揃え・1行ずらし
					for (const gap of [0, 1, 2]) {
						for (const y of [n.y, n.y + n.h - d.h, n.y - 1, n.y + 1]) {
							add(m, n.x - gap - d.w, y, r);
							add(m, n.x + n.w + gap, y, r);
						}
					}
					// 上下: 0〜1行の隙間で重ねる
					for (const gap of [0, 1]) {
						for (const x of [n.x, n.x + n.w - d.w, n.x - 1, n.x + 1]) {
							add(m, x, n.y - gap - d.h, r);
							add(m, x, n.y + n.h + gap, r);
						}
					}
				}
			}
		}
		// 外接の縮小順に並べる (面積→高さ→幅)。同点はリンク距離の変化
		// (移動する機械とその接続相手・核心との中心間マンハッタン距離の増減)
		// で順位付ける。外接が変わらない移動でも、供給・段間リンクが短くなる
		// ものが上位に来るようにする。
		const linkDeltaOf = (m: MachineInstance, nx: number, ny: number, nw: number, nh: number): number => {
			const oldCx = m.x + m.w / 2;
			const oldCy = m.y + m.h / 2;
			const newCx = nx + nw / 2;
			const newCy = ny + nh / 2;
			let delta = 0;
			for (const o of machines) {
				if (o === m) continue;
				const linked =
					o.recipe.ingredients.some((ing) => ing.itemId === m.recipe.producedItemId) ||
					m.recipe.ingredients.some((ing) => ing.itemId === o.recipe.producedItemId);
				if (!linked) continue;
				const ocx = o.x + o.w / 2;
				const ocy = o.y + o.h / 2;
				delta += Math.abs(newCx - ocx) + Math.abs(newCy - ocy) - (Math.abs(oldCx - ocx) + Math.abs(oldCy - ocy));
			}
			// 原料機械は核心からの供給距離も見る (核心位置は現在のものを使う)
			if (m.recipe.ingredients.some((ing) => isRawItem(ing.itemId))) {
				const ccx = current.core.x + AGREEMENT_CORE.w / 2;
				const ccy = current.core.y + AGREEMENT_CORE.h / 2;
				delta += Math.abs(newCx - ccx) + Math.abs(newCy - ccy) - (Math.abs(oldCx - ccx) + Math.abs(oldCy - ccy));
			}
			return delta;
		};
		const scored = [...moves.values()].map((mv) => {
			const moved = machines.map((m) => {
				if (instanceKey(m.recipe.machineId, m.index, m.recipe.producedItemId) === instanceKey(mv.machineId, mv.index, mv.itemId)) {
					const d = rotatedDims(getMachine(m.recipe.machineId).w, getMachine(m.recipe.machineId).h, mv.rotation);
					return { x: mv.x, y: mv.y, w: d.w, h: d.h };
				}
				return { x: m.x, y: m.y, w: m.w, h: m.h };
			});
			const b = bboxOf(moved);
			const self = machines.find((m) => instanceKey(m.recipe.machineId, m.index, m.recipe.producedItemId) === instanceKey(mv.machineId, mv.index, mv.itemId))!;
			const d = rotatedDims(getMachine(mv.machineId).w, getMachine(mv.machineId).h, mv.rotation);
			const ld = linkDeltaOf(self, mv.x, mv.y, d.w, d.h);
			// 修復対象の機械は最優先 (外接の縮小より先に評価する)
			const repairBonus = repairSet.has(instanceKey(mv.machineId, mv.index, mv.itemId)) ? -1_000_000 : 0;
			return { mv, key: repairBonus + (b.area - curBox.area) * 10000 + (b.h - curBox.h) * 100 + (b.w - curBox.w), ld };
		});
		// 同点はインスタンスキーと座標で安定に割る (決定的モードでの再現性のため)
		scored.sort(
			(a, b) =>
				a.key - b.key ||
				a.ld - b.ld ||
				instanceKey(a.mv.machineId, a.mv.index, a.mv.itemId).localeCompare(instanceKey(b.mv.machineId, b.mv.index, b.mv.itemId)) ||
				a.mv.x - b.mv.x ||
				a.mv.y - b.mv.y ||
				a.mv.rotation - b.mv.rotation,
		);
		return scored.slice(0, maxNeighbors).map((s) => s.mv);
	};

	/** 1台移動の最良改善を1件探す。無ければ null */
	const bestSingleMove = function* (): ProgressSteps<{ result: LayoutResult; score: ReturnType<typeof scoreLayout> } | null> {
		const neighbors = yield* generateNeighbors(current.machines);
		let best: LayoutResult | null = null;
		let bestScore = currentScore;
		for (const mv of neighbors) {
			if (budgetExhausted()) break;
			const pins = pinsFrom(current.machines).map((p) =>
				p.machineId === mv.machineId && p.index === mv.index && p.itemId === mv.itemId ? { ...p, x: mv.x, y: mv.y, rotation: mv.rotation } : p,
			);
			const cand = yield* buildWithPins(pins);
			const s = scoreLayout(cand);
			// 修復専用モードでは監査問題数が厳密に減る移動だけを改善とみなす
			const improved = repairOnly ? s[0]! < currentScore[0]! && scoreLess(s, bestScore) : scoreLess(s, bestScore);
			if (improved) {
				best = cand;
				bestScore = s;
				if (firstImprovement) break;
			}
		}
		return best ? { result: best, score: bestScore } : null;
	};

	/** ペア交換の最良改善を1件探す (段の異なるペアを先に試す)。無ければ null */
	const bestPairSwap = function* (): ProgressSteps<{ result: LayoutResult; score: ReturnType<typeof scoreLayout> } | null> {
		const ms = current.machines;
		const pairs: [MachineInstance, MachineInstance][] = [];
		for (let i = 0; i < ms.length; i++) {
			for (let j = i + 1; j < ms.length; j++) {
				const a = ms[i]!;
				const b = ms[j]!;
				if (a.x === b.x && a.y === b.y) continue;
				pairs.push([a, b]);
			}
		}
		// 段の異なるペア (帯の入れ替え) を先に、段差の大きい順に試す。
		// 同点はインスタンスキーで安定に割る (決定的モードでの再現性のため)
		pairs.sort(
			(p, q) =>
				Math.abs(q[0].stage - q[1].stage) - Math.abs(p[0].stage - p[1].stage) ||
				instanceKey(p[0].recipe.machineId, p[0].index, p[0].recipe.producedItemId).localeCompare(
					instanceKey(q[0].recipe.machineId, q[0].index, q[0].recipe.producedItemId),
				) ||
				instanceKey(p[1].recipe.machineId, p[1].index, p[1].recipe.producedItemId).localeCompare(
					instanceKey(q[1].recipe.machineId, q[1].index, q[1].recipe.producedItemId),
				),
		);
		// 決定的モードではペア評価も件数で bound する (全ペアは台数の二乗で膨らむため、
		// 段差順の上位 maxNeighbors 件までに限る。それ以外は時間予算側の従来動作)
		const pairCap = deterministic ? maxNeighbors : Infinity;
		let pairEvaluated = 0;
		let best: LayoutResult | null = null;
		let bestScore = currentScore;
		for (const [a, b] of pairs) {
			if (budgetExhausted() || pairEvaluated >= pairCap) break;
			pairEvaluated++;
			// サイズが異なる機械同士の交換は、矩形が重なって置けない場合がある
			// (ピンが無効なら再ビルドが貪欲へフォールバックするため、評価自体は安全)。
			// ただし交換後に外接が広がるだけのものは早めに切り捨てる。
			const keyA = instanceKey(a.recipe.machineId, a.index, a.recipe.producedItemId);
			const keyB = instanceKey(b.recipe.machineId, b.index, b.recipe.producedItemId);
			const pins = pinsFrom(current.machines).map((p) => {
				const pk = instanceKey(p.machineId, p.index, p.itemId as ItemId);
				if (pk === keyA) return { ...p, x: b.x, y: b.y };
				if (pk === keyB) return { ...p, x: a.x, y: a.y };
				return p;
			});
			const cand = yield* buildWithPins(pins);
			const s = scoreLayout(cand);
			const improved = repairOnly ? s[0]! < currentScore[0]! && scoreLess(s, bestScore) : scoreLess(s, bestScore);
			if (improved) {
				best = cand;
				bestScore = s;
				if (firstImprovement) break;
			}
		}
		return best ? { result: best, score: bestScore } : null;
	};

	yield {
		stage: "局所探索",
		detail: `評価 0/${deterministic ? `最大${maxEvaluations}` : maxEvaluations}回`,
		fraction: deterministic ? 0 : undefined,
	};
	for (let cycle = 0; cycle < maxCycles; cycle++) {
		if (budgetExhausted()) break;
		let improvedInCycle = false;
		// 1台移動を収束するまで繰り返す
		for (;;) {
			if (budgetExhausted()) break;
			const improved = yield* bestSingleMove();
			if (!improved) break;
			current = improved.result;
			currentScore = improved.score;
			improvedInCycle = true;
		}
		// ペア交換を試す。改善したら次のサイクルで再び1台移動へ戻る
		if (search.pairSwaps ?? true) {
			if (budgetExhausted()) break;
			const swapped = yield* bestPairSwap();
			if (swapped) {
				current = swapped.result;
				currentScore = swapped.score;
				improvedInCycle = true;
			}
		}
		if (!improvedInCycle) break;
	}
	return current;
}

/**
 * フロー優先構成の固定プロファイル。
 *
 * 旧多スタート探索で実測上最良だった族の「設定値」ではなく、その背後に
 * ある構造原則を固定したもの:
 * - 原料機械は最後に置く (rawLast): 消費者が先に帯を作り、原料機械は
 *   既成クラスタの上段・外周に収まるため、核心からの供給の下降が短くなる。
 * - 供給はトランク方式 + 推定長の長い順 (supplyMode/supplyOrder):
 *   深い位置へのラインを混雑前に確定させる。
 * - 原料機械の深さバイアス (supplyDepthWeight): 供給が届きにくい深い
 *   原料機械を候補評価で割引く。
 * - サービス空間の固定行数は要求しない (serviceGap: false): 間隔は
 *   接続ごとのポート幾何から決まる結果であり、1行で捌ける接続を
 *   2行に広げない。切った場合の歯止めは前面セルの到達可能性ガード
 *   (corridorGuard、serviceGap を切ると自動で有効) が担う。
 * - 候補ピックは常に最良 (pickTopK: 1、乱数なし)。
 *
 * この構成は単独では供給スロットを落とすことがある (中容量で実測:
 * 監査3件 = 供給1件の失敗とその波及)。その失敗は「どの機械が未供給か」
 * という監査の構造情報から特定でき、当該機械の配置判断だけを次善
 * 候補に差し替えるバックトラックで受けられるため、構成の選択肢を
 * 物量で増やす必要はない。
 */
const FLOW_FIRST_PROFILE: LayoutOptions = {
	pickTopK: 1,
	growthWeight: 0.5,
	heightWeight: 0.35,
	orderMode: 0,
	supplyMode: "trunk",
	trunkPref: 0,
	supplyOrder: "longest",
	supplyDepthWeight: 2,
	rawLast: true,
	shortlistSize: 56,
	serviceGap: false,
};

/** バックトラックで試す候補順位の上限 (最良=0 の次から数える)。候補列挙は幾何から決まる有限個であり、順位の範囲はこの定数で bound する */
const MAX_BACKTRACK_RANK = 6;
/** 改良フェーズの評価上限 (ピン再ビルド回数)。近傍列挙は幾何から決まる有限個であり、この上限は評価回数を構造的に bound する定数 */
const REFINE_MAX_EVALUATIONS = 128;

/** 監査メッセージから「物理的に未供給の機械」のインスタンスを特定する */
function unsuppliedMachines(result: LayoutResult): { machineId: string; index: number; itemId: ItemId }[] {
	const out: { machineId: string; index: number; itemId: ItemId }[] = [];
	for (const err of auditLayout(result)) {
		const m = /物理的に未供給の機械: .* \((-?\d+),(-?\d+)\)/.exec(err);
		if (!m) continue;
		const machine = result.machines.find((mc) => mc.x === Number(m[1]) && mc.y === Number(m[2]));
		if (machine) out.push({ machineId: machine.recipe.machineId, index: machine.index, itemId: machine.recipe.producedItemId });
	}
	return out;
}

/**
 * 決定的な構成手順でレイアウトを生成する (多スタート探索の置き換え)。
 *
 * 手順 (ユーザーの手作業の構成をなぞる):
 * 1. 構成: ゴール側 (段0) から逆向きに、ポート整列で機械を置く
 *    (buildLayout)。置き方の原則が異なる2つの構成だけを作る:
 *    既定構成 (サービス空間の余裕を残す保守的な原則) と、フロー優先
 *    構成 (FLOW_FIRST_PROFILE)。どちらも乱数なし・候補は常に最良選択。
 * 2. バックトラック: 品質の良い構成が監査NGなら、監査が指す未供給の
 *    機械の配置判断だけを次善候補 (順位1, 2, ...) に差し替えて再構成
 *    する (順位の上限つき)。完成後に機械を動かして直す修復は、配置の
 *    経済を壊すことが実測されたため採らない。差し替え結果が監査0の
 *    構成より良い場合だけ採用し、駄目なら監査0の構成を使う。
 * 3. 改良: 機械をずらしながら配線し直す決定的な有限パス
 *    (localSearchLayout の決定的モード)。終了は収束と件数上限で
 *    決まり、時間予算は使わない。同じ入力には常に同じ結果を返す。
 *
 * 探索が残る箇所と、その規模を最小化した理由:
 * - 構成が2つあるのは、サービス空間の原則 (余裕を残す/残さない) が
 *   プランの構造によって向き不向きを持ち、配置評価の代理指標だけでは
 *   どちらが正しいか配置前に決められないため。2は「原則の分岐」の
 *   数であり、乱数試行の物量ではない。両構成とも全ケースで常に作り、
 *   選択は厳密監査つきの実スコアで行う (推測で選ばない)。
 * - 改良フェーズの近傍は、他の機械との帯・行の共有とポート整列から
 *   幾何的に列挙される有限個であり、評価は件数で bound する。
 *   全機械の全位置を試すような探索はしない。
 */
/** 構成的ビルドを最後まで同期実行する (従来API)。実体は buildLayoutConstructiveSteps */
export function buildLayoutConstructive(plan: ProductionPlan): LayoutResult {
	return runStepsSync(buildLayoutConstructiveSteps(plan));
}

/**
 * 構成的ビルドの本体。進捗の割合は処理時間の実測比で重み付けする:
 * 構成1件 (候補評価つきのフルビルド) は改良の評価1回 (ピン再ビルド) の
 * 約5倍の時間がかかるため重み5とし、改良の評価回数は上限 (128回) では
 * なく収束までの実測 (近傍24件を2巡+ペア交換程度、初期表示では49回) に
 * 基づく目安56回を分母に使う。目安を超えた分は重みを落として数え続け、
 * バーが止まらないようにする。評価の上限自体は detail の「最大○回」で示す。
 */
export function* buildLayoutConstructiveSteps(plan: ProductionPlan): ProgressSteps<LayoutResult> {
	interface Construction {
		result: LayoutResult;
		options: LayoutOptions;
		score: ReturnType<typeof scoreLayout>;
	}
	const refineCap = plan.totalMachines <= 12 ? REFINE_MAX_EVALUATIONS : 64;
	const constructionWeight = 5;
	const expectedRefineEvals = Math.min(refineCap, 56);
	const totalUnits = 2 * constructionWeight + expectedRefineEvals;
	const constructions: Construction[] = [];
	const constructionOptions: LayoutOptions[] = [{}, FLOW_FIRST_PROFILE];
	for (let i = 0; i < constructionOptions.length; i++) {
		const options = constructionOptions[i]!;
		const result = yield* mapSteps(buildLayoutSteps(plan, options), (p) => ({
			stage: "構成案作成",
			detail: `${i + 1}/${constructionOptions.length}件目・${p.stage}${p.detail ? ` ${p.detail}` : ""}`,
			fraction: ((i + (p.fraction ?? 0)) * constructionWeight) / totalUnits,
		}));
		constructions.push({ options, result, score: [0, 0, 0, 0, 0, 0] });
	}
	for (const c of constructions) c.score = scoreLayout(c.result);
	const byScore = (a: Construction, b: Construction): number => (scoreLess(a.score, b.score) ? -1 : scoreLess(b.score, a.score) ? 1 : 0);
	// 監査0の最良と、監査NGの最良は分けて扱う。NG側は修復で監査0に
	// 届けば品質で勝ることがある (フロー優先構成の中容量がこの形) ため、
	// クリーンな構成がある場合でも、NG側の品質 (監査以外の要素) が
	// クリーン側を上回る場合に限り修復を試し、最後は実スコアで選ぶ。
	const cleanBest = constructions.filter((c) => c.score[0] === 0).sort(byScore)[0];
	const ngBest = constructions.filter((c) => c.score[0]! > 0).sort(byScore)[0];
	let backtrackDone = 0;
	let best: Construction;
	if (ngBest) {
		const qualityDominates =
			!cleanBest || scoreLess([0, ngBest.score[1]!, ngBest.score[2]!, ngBest.score[3]!, ngBest.score[4]!, ngBest.score[5]!], [0, cleanBest.score[1]!, cleanBest.score[2]!, cleanBest.score[3]!, cleanBest.score[4]!, cleanBest.score[5]!]);
		let backtracked: Construction | null = null;
		const targets = qualityDominates ? unsuppliedMachines(ngBest.result) : [];
		// バックトラック: 失敗した機械の配置判断だけを次善候補に差し替えて
		// 再構成する。根原因が少数の場合だけ意味を持つ (多数の同時失敗は
		// 単一機械の判断では直らない) ため、未供給が 1〜3 台の場合に限る。
		// 完成後に機械を動かして直すより、判断そのものを差し替える方が
		// 配置の経済 (ベルト・ブリッジ) を壊さない (実測: 局所探索による
		// 修復は中容量でベルト 73→115 に膨らんだ)。
		if (targets.length >= 1 && targets.length <= 3) {
			const u = targets[0]!;
			const key = instanceKey(u.machineId, u.index, u.itemId);
			for (let rank = 1; rank <= MAX_BACKTRACK_RANK; rank++) {
				backtrackDone = rank;
				const r = yield* mapSteps(buildLayoutSteps(plan, { ...ngBest.options, candidateRanks: new Map([[key, rank]]) }), (p) => ({
					stage: "バックトラック",
					detail: `候補順位${rank}/${MAX_BACKTRACK_RANK}・${p.stage}${p.detail ? ` ${p.detail}` : ""}`,
					fraction: Math.min(0.99, ((2 + rank - 1 + (p.fraction ?? 0)) * constructionWeight) / totalUnits),
				}));
				const s = scoreLayout(r);
				if (!backtracked || scoreLess(s, backtracked.score)) backtracked = { result: r, options: ngBest.options, score: s };
				if (s[0] === 0) break;
			}
		}
		const pool = [cleanBest, backtracked, ngBest].filter((c): c is Construction => c !== null && c !== undefined);
		best = pool.sort(byScore)[0]!;
	} else {
		best = cleanBest!;
	}
	if (best.score[0] === 0) {
		// 改良の評価上限は台数で割る: ピン再ビルドの単価は台数に比例して
		// 伸びるため、評価回数を台数比例で bound すると全体の仕事量が
		// 台数の二乗オーダーに収まる (上限は構造定数であり時間ではない)。
		const refined = yield* mapSteps(
			localSearchLayoutSteps(plan, best.result, best.options, {
				deterministic: true,
				maxNeighbors: 24,
				maxCycles: 8,
				maxEvaluations: refineCap,
			}),
			(p) => {
				const evals = (p.fraction ?? 0) * refineCap;
				const evalUnits = evals <= expectedRefineEvals ? evals : expectedRefineEvals + (evals - expectedRefineEvals) * 0.25;
				return {
					stage: p.stage,
					detail: p.detail,
					fraction: Math.min(0.99, ((2 + backtrackDone) * constructionWeight + evalUnits) / totalUnits),
				};
			},
		);
		const refinedScore = scoreLayout(refined);
		if (scoreLess(refinedScore, best.score)) best = { result: refined, options: best.options, score: refinedScore };
	}
	yield { stage: "仕上げ", fraction: 0.99 };
	return best.result;
}

/**
 * レイアウトを生成する (出荷経路)。
 *
 * 大規模プランはゴール起点ビルダー (goalbuild.ts) に振り分け、それ以外は
 * 構成的ビルド (buildLayoutConstructive) で決定的に生成する。
 * 旧来の多スタート探索 (パラメータ族と乱数試行を時間予算内で競わせる
 * 方式) は廃止した: 結果が実行環境の速度とシードに左右され、品質が
 * 「予算を増やせば良くなる」状態に陥っていたため (2026-12-07 実測:
 * 中容量ではシード変更だけで決定的ビルド並みに劣化し、鋼では単一
 * ビルド自体が時間予算を超えて探索が一切働かなかった)。
 * LayoutSearchOptions は互換のためだけに残し、値は使わない。
 */
/** レイアウト生成を最後まで同期実行する (従来API)。実体は buildLayoutOptimizedSteps */
export function buildLayoutOptimized(plan: ProductionPlan, search: LayoutSearchOptions = {}): LayoutResult {
	return runStepsSync(buildLayoutOptimizedSteps(plan, search));
}

/** レイアウト生成の本体 (出荷経路)。進捗を yield しながら計算する */
export function* buildLayoutOptimizedSteps(plan: ProductionPlan, search: LayoutSearchOptions = {}): ProgressSteps<LayoutResult> {
	// 大規模プラン (92台級) は旧来の前向き貪欲では破綻する (実測: 大容量
	// 谷地バッテリーで 37x273・監査392件の未完成配置が「結果」として
	// 表示されていた)。ゴール起点ビルダー (goalbuild.ts) に振り分ける:
	// 機械だけをゴールから逆向きに置き、配線と一体で局所改良し、
	// 完成しない場合は約数ラインの完成品に落とす。
	// 大容量谷地バッテリーは共有幹線方式を先に試す。時間予算に依存せず
	// 決定的に終わり (18/分で約0.5秒)、監査0で完成する。ゴール起点
	// ビルダーは時間予算依存の局所改良が環境速度で切れ、スマホでは
	// 未接続が大量に出て未完成になっていた (診断182件)。幹線が
	// 完成しない場合だけ従来経路へ落とす。
	if (isBusPlan(plan)) {
		yield { stage: "共有幹線配置", detail: "帯配置と幹線配線", fraction: 0.1 };
		const exact = planProductionExact(plan.targetItem, plan.requestedRate * 60);
		const bus = buildBusLayout(exact, search.hubPattern);
		// 小さい固定マップで幹線が僅差で完成しない場合、汎用経路の
		// 長時間探索 (90秒予算) へ落としても完成せず結果も悪いため、
		// 幹線の最良候補をそのまま返す。
		const busSide = hubPattern(search.hubPattern).areaSide;
		if (bus && busSide !== null && busSide <= 50 && bus.violations.length > 0 && bus.violations.length <= 10) {
			return bus;
		}
		if (bus && bus.violations.length === 0 && auditLayout(bus).length === 0) {
			if (exact.totalMachines !== plan.totalMachines) {
				bus.fallbackNote =
					`指定レート ${Math.round(plan.requestedRate * 600) / 10}個/分ちょうどの構成です。` +
					`釣り合い構成の基本単位は ${Math.round(plan.unitRate * 600) / 10}個/分・${plan.totalMachines}台のため、` +
					`台数を切り上げて一部機械の稼働率を下げ、指定レートに合わせています。`;
			}
			return bus;
		}
	}
	if (isGoalScale(plan)) return yield* buildGoalLayoutWithFallbackSteps(plan, search.hubPattern);
	const constructive = yield* buildLayoutConstructiveSteps(plan);
	constructive.hubPattern = search.hubPattern;
	// 小規模でもハブを使う場合は固定辺の端から端まで補完する。
	// 核心のみのライン (初期表示) はハブ区間未割当としてそのまま。
	if (hubPattern(search.hubPattern).placement === "fixed-perimeter") {
		const completed = completeFixedHub(constructive.facilities, constructive.width, constructive.height, search.hubPattern);
		if (completed) {
			constructive.facilities = completed.facilities;
			constructive.width = completed.width;
			constructive.height = completed.height;
		} else {
			constructive.violations.push("固定ハブを端から端まで設置できませんでした (既存施設と重なります)");
		}
	}
	return constructive;
}
