/**
 * 共有ルーター (layout.ts / goalbuild.ts 共通の配線理論)。
 *
 * ユーザーの原則「小さい・大きい関係なく同じ理論で圧縮できるはず。
 * 規模で分けるな」に従い、配線まわりは規模によらずこのモジュールの
 * 同じ関数・同じ定数を使う。振り分け (isGoalScale によるビルダー選択)
 * は初期配置の規模対応として残るが、配線理論はここに一本化する。
 *
 * - 経路探索 (Dijkstra): セルへの進入可否・コストだけを呼び出し側が
 *   与える (enter 関数)。占有モデルが違う (layout.ts は Occupancy の
 *   ラベル、goalbuild.ts は Grid の状態配列) ため、セル判定そのものは
 *   各ビルダーに残し、探索の機械 (ヒープ・状態・ターン・ブリッジ・
 *   自己交差リトライ) は共有する。
 * - 経路の選択: ポートペア (×ペナルティ変種) の候補を列挙し、最初に
 *   引けた経路ではなく実コスト最小の経路を選ぶ。ペナルティ類は候補
 *   生成器として使い、選ぶ基準は常に物理コストである。
 * - 単調マッチング: 並行ライン群のポート割当てで並び順の逆転 (交差の
 *   強制) を避けるための DP。指定は誘導であり強制ではない。
 */
import type { Direction } from "./facilities_data";

/* ------------------------------------------------------------------ */
/* 定数 (両ビルダーで同一)                                             */
/* ------------------------------------------------------------------ */

/** ブリッジ化の追加コスト。ベルト迂回 (セル単価1) より重く、長い迂回よりは軽く置く */
export const BRIDGE_COST = 3;
/** ターンの追加コスト */
export const TURN_COST = 0.3;
/**
 * 経路同士を比較して選ぶときにブリッジへ上乗せするコスト。ブリッジは
 * ベルトと違って設置上限を消費する施設であり、交差そのものも避けたい
 * 対象なので、経路探索の内部コスト (BRIDGE_COST) より重く数える。
 * 探索内部では軽めに置き (必要な交差まで避けすぎない)、選択では重く
 * 置く (同じくらいなら交差しない経路を採る) のがこの二段構えの意図。
 */
export const BRIDGE_SELECT_EXTRA = 3;
/** 単調対応で指定されたポートを外したペアへの追加コスト (試行順を決めるだけの重み) */
export const ORDER_PENALTY = 12;
/** 自己交差した最安経路への再試行回数 (既定: 初回 + 5回 = 従来の6試行)。0 = 初回のみ (再試行なし) */
export const DUP_RETRIES = 5;
/** 自己交差セルへ1回の再試行あたり加えるペナルティ (既定) */
export const DUP_PENALTY = 3;

/* ------------------------------------------------------------------ */
/* 方向ヘルパー (両ビルダーで同一)                                     */
/* ------------------------------------------------------------------ */

export const DIR_DELTA: Record<Direction, { dx: number; dy: number }> = {
	top: { dx: 0, dy: -1 },
	bottom: { dx: 0, dy: 1 },
	left: { dx: -1, dy: 0 },
	right: { dx: 1, dy: 0 },
};
export const OPPOSITE: Record<Direction, Direction> = { top: "bottom", bottom: "top", left: "right", right: "left" };
export const TURN_LEFT: Record<Direction, Direction> = { top: "left", left: "bottom", bottom: "right", right: "top" };
export const TURN_RIGHT: Record<Direction, Direction> = { top: "right", right: "bottom", bottom: "left", left: "top" };

export const key = (x: number, y: number): string => `${x},${y}`;

/** ポートの前面セル (ベルトがポートから最初に出るセル) */
export function frontCell(p: { x: number; y: number; dir: Direction }): { x: number; y: number } {
	return { x: p.x + DIR_DELTA[p.dir].dx, y: p.y + DIR_DELTA[p.dir].dy };
}

/** 2ポートの前面セル間マンハッタン距離 (リンクの「近さ」の基準) */
export function frontDist(a: { x: number; y: number; dir: Direction }, b: { x: number; y: number; dir: Direction }): number {
	const fa = frontCell(a);
	const fb = frontCell(b);
	return Math.abs(fa.x - fb.x) + Math.abs(fa.y - fb.y);
}

/* ------------------------------------------------------------------ */
/* 経路探索 (Dijkstra + 自己交差リトライ)                              */
/* ------------------------------------------------------------------ */

/** 経路探索1件分の結果 (両ビルダー共通の形) */
export interface RouteSearchResult {
	/** 経路セル (開始セル→目標セルの順)。dir はそのセルを出る向き */
	cells: { x: number; y: number; dir: Direction }[];
	/** ブリッジ化する既存ベルトセル */
	conversions: { x: number; y: number }[];
	cost: number;
}

/** セルへの進入可否とコスト。進入不可なら null、ブリッジ化する場合は bridge: true */
export type EnterCell = (x: number, y: number, travelDir: Direction) => { cost: number; bridge: boolean } | null;

export interface RouteSearchOpts {
	/** 探索範囲。未指定なら enter 側の判定に委ねる */
	bounds?: { minX: number; maxX: number; minY: number; maxY: number };
	maxCost: number;
	/** セルごとの追加コスト (呼び出し側の都合によるペナルティ) */
	cellPenalty?: ReadonlyMap<string, number> | null;
	/** 自己交差した最安経路への再試行回数 (既定 DUP_RETRIES)。0 = 初回のみ */
	dupRetries?: number;
	/** 自己交差セルへ1回の再試行あたり加えるペナルティ (既定 DUP_PENALTY) */
	dupPenalty?: number;
}

function searchRouteOnce(
	enter: EnterCell,
	startX: number,
	startY: number,
	startDir: Direction,
	goalX: number,
	goalY: number,
	goalDir: Direction,
	opts: RouteSearchOpts,
	cellPenalty: ReadonlyMap<string, number> | null,
	dupOut: { cells: { x: number; y: number }[] | null },
): RouteSearchResult | null {
	const maxCost = opts.maxCost;
	const bounds = opts.bounds ?? null;

	/** セルへの進入コスト (セル単位ペナルティ込み)。進入不可なら null */
	const enterInfo = (x: number, y: number, travelDir: Direction): { cost: number; bridge: boolean } | null => {
		const info = enter(x, y, travelDir);
		if (!info) return null;
		const extra = cellPenalty?.get(key(x, y)) ?? 0;
		return { cost: info.cost + extra, bridge: info.bridge };
	};

	interface State {
		x: number;
		y: number;
		dir: Direction;
		bridge: boolean;
		cost: number;
		parent: State | null;
	}
	const startInfo = enterInfo(startX, startY, startDir);
	if (!startInfo) return null;

	// 二分ヒープによる優先度付きキュー
	const open: State[] = [];
	const best = new Map<string, number>();
	const stateKey = (s: State): string => `${s.x},${s.y},${s.dir},${s.bridge ? 1 : 0}`;
	const pushState = (s: State): void => {
		const k = stateKey(s);
		if ((best.get(k) ?? Infinity) <= s.cost) return;
		best.set(k, s.cost);
		open.push(s);
		let i = open.length - 1;
		while (i > 0) {
			const p = (i - 1) >> 1;
			if (open[p]!.cost <= open[i]!.cost) break;
			const tmp = open[p]!;
			open[p] = open[i]!;
			open[i] = tmp;
			i = p;
		}
	};
	const popState = (): State => {
		const top = open[0]!;
		const last = open.pop()!;
		if (open.length > 0) {
			open[0] = last;
			let i = 0;
			for (;;) {
				const l = 2 * i + 1;
				const r = 2 * i + 2;
				let m = i;
				if (l < open.length && open[l]!.cost < open[m]!.cost) m = l;
				if (r < open.length && open[r]!.cost < open[m]!.cost) m = r;
				if (m === i) break;
				const tmp = open[m]!;
				open[m] = open[i]!;
				open[i] = tmp;
				i = m;
			}
		}
		return top;
	};

	for (const d of [startDir, TURN_LEFT[startDir], TURN_RIGHT[startDir]]) {
		if (startInfo.bridge && d !== startDir) continue; // ブリッジ内では曲がれない
		pushState({ x: startX, y: startY, dir: d, bridge: startInfo.bridge, cost: startInfo.cost + (d === startDir ? 0 : TURN_COST), parent: null });
	}
	while (open.length > 0) {
		const cur = popState();
		if (cur.cost > (best.get(stateKey(cur)) ?? Infinity)) continue; // 古い状態
		if (cur.cost > maxCost) continue;
		if (cur.x === goalX && cur.y === goalY && cur.dir === goalDir) {
			const cells: { x: number; y: number; dir: Direction }[] = [];
			const conversions: { x: number; y: number }[] = [];
			let node: State | null = cur;
			while (node) {
				cells.unshift({ x: node.x, y: node.y, dir: node.dir });
				if (node.bridge) conversions.push({ x: node.x, y: node.y });
				node = node.parent;
			}
			const seen = new Set<string>();
			let dup = false;
			for (const c of cells) {
				const k = key(c.x, c.y);
				if (seen.has(k)) {
					dup = true;
					break;
				}
				seen.add(k);
			}
			if (dup) {
				// 自己交差する経路はベルト配置できない。ただし「経路なし」とは
				// 違う: 最安経路がたまたま交差しただけのことが多い。
				// 交差セルを呼び出し側に返し、ペナルティを付けて再探索する。
				dupOut.cells = cells;
				return null;
			}
			return { cells, conversions, cost: cur.cost };
		}
		// 状態の dir は「このセルを出る向き」。次のセルへは必ず dir 方向へ進み、
		// 次のセルを出る向きは直進か左右ターンになる。
		const nx = cur.x + DIR_DELTA[cur.dir].dx;
		const ny = cur.y + DIR_DELTA[cur.dir].dy;
		if (bounds && (nx < bounds.minX || nx > bounds.maxX || ny < bounds.minY || ny > bounds.maxY)) continue;
		const info = enterInfo(nx, ny, cur.dir);
		if (!info) continue;
		const nextDirs = info.bridge ? [cur.dir] : [cur.dir, TURN_LEFT[cur.dir], TURN_RIGHT[cur.dir]];
		for (const nd of nextDirs) {
			pushState({ x: nx, y: ny, dir: nd, bridge: info.bridge, cost: cur.cost + info.cost + (nd === cur.dir ? 0 : TURN_COST), parent: cur });
		}
	}
	return null;
}

/**
 * 経路探索 (自己交差リトライ付き)。
 * 最安経路がセルを再訪する形でしかゴールに届かない場合、その経路の
 * セルにペナルティを累積して再探索する (交渉型ラウティングの簡易版)。
 * 高密度配置では「ゴール手前を一度通過して回り込む」経路が最安になり
 * やすく、素朴に失敗扱いすると到達可能なリンクまで落ちる。
 */
export function searchRoute(
	enter: EnterCell,
	startX: number,
	startY: number,
	startDir: Direction,
	goalX: number,
	goalY: number,
	goalDir: Direction,
	opts: RouteSearchOpts,
): RouteSearchResult | null {
	const dupRetries = opts.dupRetries ?? DUP_RETRIES;
	const dupPenalty = opts.dupPenalty ?? DUP_PENALTY;
	const dupOut: { cells: { x: number; y: number }[] | null } = { cells: null };
	// クロージャ経由で読む (直接読むと dupOut.cells = null の代入で
	// プロパティが null に narrowing されてしまうため)
	const readDup = (): { x: number; y: number }[] | null => dupOut.cells;
	const penalty = new Map<string, number>();
	for (let attempt = 0; attempt <= dupRetries; attempt++) {
		dupOut.cells = null;
		const res = searchRouteOnce(enter, startX, startY, startDir, goalX, goalY, goalDir, opts, penalty.size > 0 ? penalty : opts.cellPenalty ?? null, dupOut);
		if (res) return res;
		const dupCells = readDup();
		if (!dupCells) return null; // 本当に経路がない
		for (const c of dupCells) {
			const k = key(c.x, c.y);
			penalty.set(k, (penalty.get(k) ?? 0) + dupPenalty);
		}
	}
	return null;
}

/* ------------------------------------------------------------------ */
/* 経路の選択 (実コスト最小)                                           */
/* ------------------------------------------------------------------ */

/** 選択の候補1件 (ポートペア × ペナルティ変種など) */
export interface RouteCandidate<T> {
	/** 候補の実体 (tryRoute に渡される) */
	value: T;
	/** 選択コストの下限 (前面セル間マンハッタン距離 + 指定ペナルティ等)。昇順ソートと枝刈りに使う */
	lowerBound: number;
	/** 指定ペナルティ等、選択コストへ加算する分 (既定 0) */
	penalty?: number;
}

export interface SelectBestRouteOpts<T, R extends RouteSearchResult = RouteSearchResult> {
	/** 試す候補の上限 (既定: 全件) */
	maxTries?: number;
	/** 評価回数の上限 (枝刈りとは別に、混雑時の破綻を防ぐ。既定: 無制限) */
	maxEvals?: number;
	/** 選択コスト (既定: route.cost + BRIDGE_SELECT_EXTRA * conversions + penalty) */
	score?: (route: R, candidate: RouteCandidate<T>) => number;
	/** 同点時の比較 (小さい方が勝ち。既定: 先勝ち) */
	tieBreak?: (route: R, candidate: RouteCandidate<T>) => number;
	/** 理論下限+1以内で打ち切る早期終了 (既定 true) */
	earlyExit?: boolean;
}

export interface BestRoute<T, R extends RouteSearchResult = RouteSearchResult> {
	candidate: RouteCandidate<T>;
	route: R;
	selCost: number;
}

/**
 * 候補の中から実コスト最小の経路を選ぶ。
 * 「最初に引けた経路」ではなく、引けた経路同士を物理コストで比較する。
 * 候補は lowerBound の昇順に試し、lowerBound が現在の最良以上になった
 * 候補は勝ち目がないので枝刈りする (lowerBound は選択コストの下限で
 * あることが前提: 経路コストは前面セル間マンハッタン距離以上)。
 */
export function selectBestRoute<T, R extends RouteSearchResult>(
	candidates: RouteCandidate<T>[],
	tryRoute: (candidate: RouteCandidate<T>) => R | null,
	opts: SelectBestRouteOpts<T, R> = {},
): BestRoute<T, R> | null {
	const score = opts.score ?? ((route, c) => route.cost + BRIDGE_SELECT_EXTRA * route.conversions.length + (c.penalty ?? 0));
	const sorted = [...candidates].sort((a, b) => a.lowerBound - b.lowerBound);
	const minBound = sorted.length > 0 ? sorted[0]!.lowerBound : Infinity;
	const maxTries = opts.maxTries ?? sorted.length;
	const maxEvals = opts.maxEvals ?? Infinity;
	const earlyExit = opts.earlyExit ?? true;
	let best: BestRoute<T, R> | null = null;
	let bestTie = Infinity;
	let evals = 0;
	for (const c of sorted.slice(0, maxTries)) {
		if (best && c.lowerBound >= best.selCost) break;
		if (evals >= maxEvals) break;
		evals++;
		const route = tryRoute(c);
		if (!route) continue;
		const selCost = score(route, c);
		if (best && selCost > best.selCost) continue;
		const tie = opts.tieBreak ? opts.tieBreak(route, c) : 0;
		if (!best || selCost < best.selCost || (selCost === best.selCost && tie < bestTie)) {
			best = { candidate: c, route, selCost };
			bestTie = tie;
		}
		// 理論上の下限 + 1 以内に収まったら、それ以上探しても意味のある
		// 改善は望めない (残りの候補は下限自体が現在値以上になる)。
		if (earlyExit && best.selCost <= minBound + 1) break;
	}
	return best;
}

/* ------------------------------------------------------------------ */
/* 単調マッチング (並行ライン群のポート割当て)                         */
/* ------------------------------------------------------------------ */

/**
 * 並び順を保った割当て (単調マッチング) を DP で求める。
 * targets / portCoords は共に昇順ソート済み。fixed が指定された要素は
 * そのポートに固定され、free な要素は blocked でないポートの中から
 * [lo, hi] の範囲で、互いに重ならず単調な割当てを受ける。
 * 実現不能なら null。戻り値は要素ごとのポート index。
 */
export function monotoneMatch(
	targets: number[],
	portCoords: number[],
	fixed: (number | null)[],
	lo: number[],
	hi: number[],
	blocked: ReadonlySet<number>,
): number[] | null {
	const n = targets.length;
	const m = portCoords.length;
	const canUse = (i: number, j: number): boolean => {
		if (fixed[i] !== null) return fixed[i] === j;
		return !blocked.has(j) && j >= lo[i]! && j <= hi[i]!;
	};
	// dp[i][j]: 先頭 i 要素を先頭 j ポート (index < j) の範囲で割り当てた最小コスト
	const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(Infinity));
	for (let j = 0; j <= m; j++) dp[0]![j] = 0;
	for (let i = 1; i <= n; i++) {
		for (let j = 1; j <= m; j++) {
			let best = dp[i]![j - 1]!;
			if (canUse(i - 1, j - 1) && dp[i - 1]![j - 1] !== Infinity) {
				best = Math.min(best, dp[i - 1]![j - 1]! + Math.abs(targets[i - 1]! - portCoords[j - 1]!));
			}
			dp[i]![j] = best;
		}
	}
	if (dp[n]![m] === Infinity) return null;
	const assign = new Array<number>(n).fill(-1);
	let i = n;
	let j = m;
	while (i > 0 && j > 0) {
		if (dp[i]![j] === dp[i]![j - 1]) {
			j--;
		} else {
			assign[i - 1] = j - 1;
			i--;
			j--;
		}
	}
	return assign;
}
