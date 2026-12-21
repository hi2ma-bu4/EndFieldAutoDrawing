/**
 * 設計計算の進捗イベントと、計算を分割実行するための仕組み。
 *
 * 配置・配線の計算は重い (初期表示の構成でも評価を数十回繰り返す) ため、
 * 計算本体はジェネレータとして書き、区切りの良い場所 (候補評価1件、
 * リンク配線1本、局所探索の評価1回など) で進捗イベントを yield する。
 * 呼び出し側はイベントを受け取るたびに画面へ譲るかどうかを決める:
 * UI 側は一定時間ごとにイベントループへ譲ってプログレスバーを描き直し、
 * テストや検証側は runStepsSync で最後まで一気に回す。どちらでも計算の
 * 順序そのものは変わらないので、結果は同期実行と同一になる。
 */

/** 計算の進捗。fraction は全体に対する割合 (0〜1) で、取れる場合だけ入る */
export interface DesignProgress {
	/** 段階名 (例: 機械配置 / 供給配線 / 局所探索) */
	stage: string;
	/** 実件数などの詳細 (例: 評価 45/最大128回・供給配線 3/6本) */
	detail?: string;
	/**
	 * 全体に対する割合。分母は評価上限などの構造的な上限であり、
	 * 収束で早く終わる場合は 1 未満から完了へ跳ぶ (上限に対する
	 * 割合であることは detail の「最大○回」表記で示す)。
	 */
	fraction?: number;
}

/** 進捗イベントを yield しながら計算し、最後に結果を返すジェネレータ */
export type ProgressSteps<T> = Generator<DesignProgress, T, void>;

/** 進捗を捨てて最後まで同期実行する (従来の同期APIの実体) */
export function runStepsSync<T>(steps: ProgressSteps<T>): T {
	let r = steps.next();
	while (!r.done) r = steps.next();
	return r.value;
}

/** 内側の進捗イベントを外側の尺度 (段階名の前置・割合の換算) に写して yield し直す */
export function* mapSteps<T>(steps: ProgressSteps<T>, map: (p: DesignProgress) => DesignProgress): ProgressSteps<T> {
	let r = steps.next();
	while (!r.done) {
		yield map(r.value);
		r = steps.next();
	}
	return r.value;
}

/*
 * 時間予算を持つ探索 (goalbuild の局所改良、局所探索の非決定的モード) 用の
 * 「計算に使った時間」の時計。分割実行で画面へ譲っている間は計算が
 * 止まっているため、その待ち時間を予算から差し引く。譲らなければ
 * Date.now() と同じに進むので、同期実行の挙動は変わらない。
 */
let suspendedMs = 0;

/** 分割実行の待ち時間を除いた現在時刻 (ms) */
export function activeNow(): number {
	return Date.now() - suspendedMs;
}

/** 画面へ譲っていた時間を記録する (UI側のドライバが呼ぶ) */
export function addSuspended(ms: number): void {
	if (ms > 0) suspendedMs += ms;
}
