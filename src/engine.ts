/**
 * 流量計算エンジン。
 *
 * - レシピ選択: 単位レート生産に必要な総機械台数が最小のレシピを選ぶ (循環レシピは除外)。
 * - 基本単位: 全機械の台数が整数になり、全機械が稼働率100%で釣り合う最小の構成。
 * - 要求レートは最低値として扱い、それを満たす最小の基本単位倍数を採用する。
 *   出力が要求を超える分は余りではなく正当な生産量として数える。
 *
 * 計算は有理数 (Fraction) で厳密に行う。
 */
import { getMachine, getRecipesFor, isRawItem, type ItemId, type Recipe } from "./data";

/* ------------------------------------------------------------------ */
/* 有理数                                                              */
/* ------------------------------------------------------------------ */

function gcd(a: number, b: number): number {
	a = Math.abs(a);
	b = Math.abs(b);
	while (b !== 0) {
		const t = a % b;
		a = b;
		b = t;
	}
	return a === 0 ? 1 : a;
}

function lcm(a: number, b: number): number {
	return (a / gcd(a, b)) * b;
}

/** 簡易有理数 */
export class Fraction {
	readonly num: number;
	readonly den: number;

	constructor(num: number, den: number = 1) {
		if (den === 0) throw new Error("fraction denominator is 0");
		if (den < 0) {
			num = -num;
			den = -den;
		}
		const g = gcd(num, den);
		this.num = num / g;
		this.den = den / g;
	}

	static of(n: number): Fraction {
		return new Fraction(n, 1);
	}

	add(o: Fraction): Fraction {
		return new Fraction(this.num * o.den + o.num * this.den, this.den * o.den);
	}

	sub(o: Fraction): Fraction {
		return new Fraction(this.num * o.den - o.num * this.den, this.den * o.den);
	}

	mul(o: Fraction): Fraction {
		return new Fraction(this.num * o.num, this.den * o.den);
	}

	div(o: Fraction): Fraction {
		return new Fraction(this.num * o.den, this.den * o.num);
	}

	isInteger(): boolean {
		return this.den === 1;
	}

	ceil(): number {
		return Math.ceil(this.num / this.den - 1e-12);
	}

	toNumber(): number {
		return this.num / this.den;
	}
}

/* ------------------------------------------------------------------ */
/* 植物ループ (採種機 + 栽培機)                                        */
/* ------------------------------------------------------------------ */

/**
 * 植物ループの定義。
 *
 * 植物は外部から搬入する素材ではなく、栽培機で育てた植物の一部を
 * 採種機に戻して種を取り、ループ内で自立的に回り続ける補充方式。
 * 栽培の総生産 G のうち、種の再生産に必要な分 R が採種機へ戻り、
 * 正味の生産量は G - R だけが下流へ渡る。
 */
export interface PlantLoop {
	plantItem: ItemId;
	seedItem: ItemId;
	/** 栽培機のレシピ (種 -> 植物) */
	plantRecipe: Recipe;
	/** 採種機のレシピ (植物 -> 種) */
	seedRecipe: Recipe;
	/** 植物1個を育てるのに必要な種の個数 a */
	seedPerPlant: Fraction;
	/** 植物1個を採種して得られる種の個数 b (b > a でないと自立しない) */
	seedsPerPlant: Fraction;
	/** 正味1個あたりの総生産倍率 G = b / (b - a) */
	grossFactor: Fraction;
}

const plantLoopCache = new Map<ItemId, PlantLoop | null>();

/**
 * アイテムが「採種機 + 栽培機」の循環ループで自立供給される植物なら、その定義を返す。
 * 該当しなければ null。
 */
export function getPlantLoop(item: ItemId): PlantLoop | null {
	const cached = plantLoopCache.get(item);
	if (cached !== undefined) return cached;
	let result: PlantLoop | null = null;
	for (const plantRecipe of getRecipesFor(item)) {
		if (plantRecipe.machineId !== "Planting Unit") continue;
		if (plantRecipe.ingredients.length !== 1) continue;
		const seedIng = plantRecipe.ingredients[0]!;
		for (const seedRecipe of getRecipesFor(seedIng.itemId)) {
			if (seedRecipe.machineId !== "Seed-Picking Unit") continue;
			if (seedRecipe.ingredients.length !== 1) continue;
			const plantIng = seedRecipe.ingredients[0]!;
			if (plantIng.itemId !== item) continue;
			const a = new Fraction(seedIng.count, plantRecipe.producedCount);
			const b = new Fraction(seedRecipe.producedCount, plantIng.count);
			const diff = b.sub(a);
			if (diff.num <= 0) continue;
			result = {
				plantItem: item,
				seedItem: seedIng.itemId,
				plantRecipe,
				seedRecipe,
				seedPerPlant: a,
				seedsPerPlant: b,
				grossFactor: b.div(diff),
			};
			break;
		}
		if (result) break;
	}
	plantLoopCache.set(item, result);
	return result;
}

/* ------------------------------------------------------------------ */
/* レシピ選択                                                          */
/* ------------------------------------------------------------------ */

const chosenRecipeCache = new Map<ItemId, Recipe | null>();

/**
 * アイテムを 1/s 生産するのに必要な総機械台数 (有理数)。
 * 循環に入る場合は null を返す。
 */
function unitMachineCost(item: ItemId, visiting: Set<ItemId>): Fraction | null {
	if (isRawItem(item)) return Fraction.of(0);
	const loop = getPlantLoop(item);
	if (loop) {
		// 正味 1/s あたりのループ台数: 総生産 G = grossFactor (個/s)
		const plantRate = new Fraction(loop.plantRecipe.producedCount, loop.plantRecipe.processingTime);
		const seedRate = new Fraction(loop.seedRecipe.producedCount, loop.seedRecipe.processingTime);
		const plantMachines = loop.grossFactor.div(plantRate);
		const seedMachines = loop.grossFactor.mul(loop.seedPerPlant).div(seedRate);
		return plantMachines.add(seedMachines);
	}
	if (visiting.has(item)) return null;
	const recipe = chooseRecipe(item, visiting);
	if (!recipe) return null;
	visiting.add(item);
	let cost = Fraction.of(1).div(new Fraction(recipe.producedCount, recipe.processingTime));
	for (const ing of recipe.ingredients) {
		const sub = unitMachineCost(ing.itemId, visiting);
		if (sub === null) {
			visiting.delete(item);
			return null;
		}
		cost = cost.add(sub.mul(new Fraction(ing.count, recipe.producedCount)));
	}
	visiting.delete(item);
	return cost;
}

/** アイテムの生産レシピを選択する (原料は null) */
export function chooseRecipe(item: ItemId, visiting: Set<ItemId> = new Set()): Recipe | null {
	if (isRawItem(item)) return null;
	const loop = getPlantLoop(item);
	if (loop) {
		// 植物は循環レシピのため通常の選択では弾かれる。代表として栽培レシピを返す
		// (実際の台数計算は propagate がループとして処理する)。
		if (visiting.size === 0) chosenRecipeCache.set(item, loop.plantRecipe);
		return loop.plantRecipe;
	}
	if (visiting.size === 0) {
		const cached = chosenRecipeCache.get(item);
		if (cached !== undefined) return cached;
	}

	let best: Recipe | null = null;
	let bestCost: number | null = null;
	for (const recipe of getRecipesFor(item)) {
		const trial = new Set(visiting);
		trial.add(item);
		let cost = Fraction.of(1).div(new Fraction(recipe.producedCount, recipe.processingTime));
		let ok = true;
		for (const ing of recipe.ingredients) {
			const sub = unitMachineCost(ing.itemId, trial);
			if (sub === null) {
				ok = false;
				break;
			}
			cost = cost.add(sub.mul(new Fraction(ing.count, recipe.producedCount)));
		}
		if (!ok) continue;
		if (bestCost === null || cost.toNumber() < bestCost - 1e-12) {
			best = recipe;
			bestCost = cost.toNumber();
		}
	}
	if (visiting.size === 0) chosenRecipeCache.set(item, best);
	return best;
}

/* ------------------------------------------------------------------ */
/* 需要伝播                                                            */
/* ------------------------------------------------------------------ */

/**
 * 目標アイテムを rate (個/s) 生産するのに必要な各レシピの台数 (有理数) と、
 * 原料 (鉱石) の消費レートを求める。
 */
export function propagate(target: ItemId, rate: Fraction): { machineCounts: Map<Recipe, Fraction>; rawRates: Map<ItemId, Fraction> } {
	const machineCounts = new Map<Recipe, Fraction>();
	const rawRates = new Map<ItemId, Fraction>();
	const demand = new Map<ItemId, Fraction>();
	const done = new Map<ItemId, Fraction>();
	demand.set(target, rate);

	const queue: ItemId[] = [target];
	while (queue.length > 0) {
		const item = queue.shift()!;
		const pending = demand.get(item) ?? Fraction.of(0);
		const already = done.get(item) ?? Fraction.of(0);
		const delta = pending.sub(already);
		if (delta.num <= 0) continue;
		done.set(item, pending);

		if (isRawItem(item)) {
			rawRates.set(item, (rawRates.get(item) ?? Fraction.of(0)).add(delta));
			continue;
		}
		const loop = getPlantLoop(item);
		if (loop) {
			// 植物ループ: 正味需要 delta に対し、総生産 G = delta * grossFactor。
			// 栽培機は G を生産し、うち G - delta が採種機へ戻って種 (G * a 個/s) を再生産する。
			// 種はループ内部で完結するため、下流への需要としては伝播しない。
			const gross = delta.mul(loop.grossFactor);
			const plantRate = new Fraction(loop.plantRecipe.producedCount, loop.plantRecipe.processingTime);
			const seedRate = new Fraction(loop.seedRecipe.producedCount, loop.seedRecipe.processingTime);
			machineCounts.set(loop.plantRecipe, (machineCounts.get(loop.plantRecipe) ?? Fraction.of(0)).add(gross.div(plantRate)));
			machineCounts.set(loop.seedRecipe, (machineCounts.get(loop.seedRecipe) ?? Fraction.of(0)).add(gross.mul(loop.seedPerPlant).div(seedRate)));
			continue;
		}
		const recipe = chooseRecipe(item);
		if (!recipe) throw new Error(`no recipe for ${item}`);
		const machines = delta.div(new Fraction(recipe.producedCount, recipe.processingTime));
		machineCounts.set(recipe, (machineCounts.get(recipe) ?? Fraction.of(0)).add(machines));
		for (const ing of recipe.ingredients) {
			const ingredientRate = delta.mul(new Fraction(ing.count, recipe.producedCount));
			demand.set(ing.itemId, (demand.get(ing.itemId) ?? Fraction.of(0)).add(ingredientRate));
			queue.push(ing.itemId);
		}
	}
	return { machineCounts, rawRates };
}

/* ------------------------------------------------------------------ */
/* 生産プラン                                                          */
/* ------------------------------------------------------------------ */

/** レシピ単位の構成 */
export interface RecipePlan {
	recipe: Recipe;
	/** 台数 */
	count: number;
	/** 稼働率 (0..1)。釣り合い構成では常に 1、正確レート構成では平均値 */
	utilization: number;
	/**
	 * 台ごとの稼働率 (正確レート構成のみ)。平均を均等に割ると端数
	 * フローが全台に散り、ポート容量を断片化させるため、可能な台は
	 * 100%に寄せて端数を最後の1台へ集める。
	 */
	utilizations?: number[];
	/**
	 * 余剰生産レート (個/s)。要求レートは最低値として扱うため、要求を
	 * 超える生産は「余り」ではなく正当な出力であり、この値は常に 0。
	 * (レイアウト側の余り搬出まわりの互換のためフィールドだけ残す)
	 */
	surplusRate: number;
}

/** 生産プラン全体 */
export interface ProductionPlan {
	targetItem: ItemId;
	/** 指定レート (個/s)。最低値として扱う (出力はこれ以上になる) */
	requestedRate: number;
	/** 採用構成の実際の出力レート (個/s)。requestedRate 以上 */
	outputRate: number;
	/** 基本単位のレート (個/s) */
	unitRate: number;
	/** 基本単位の機械台数ベクトル */
	unitCounts: Map<Recipe, number>;
	/** 釣り合い構成か。採用構成は常に釣り合い構成のため常に true */
	balanced: boolean;
	/** 採用した基本単位の倍数 */
	balancedScale: number;
	/** 最寄りの釣り合いレート (個/s)。参考情報 */
	nearestBalanced: { lower: number; upper: number };
	/** レシピ単位の構成 */
	recipes: RecipePlan[];
	/** 原料 (鉱石) の供給レート (個/s) */
	rawInputs: { item: ItemId; rate: number }[];
	/** 常に空。要求を超える生産は余りではなく出力として数える */
	surplus: { item: ItemId; rate: number }[];
	/** 総機械台数 */
	totalMachines: number;
	/** 総消費電力 (機械のみ) */
	totalPower: number;
}

/**
 * 目標アイテム・目標レート (個/分) から生産プランを作る。
 *
 * 要求レートは「最低値」として扱う: それを満たす最小の釣り合い構成
 * (基本単位の整数倍) を採用し、全機械が稼働率100%で回る。単位未満の
 * 要求には基本単位そのものを出し、整数倍でない要求は次の整数倍へ
 * 切り上げる。稼働率を絞ったり流量を割ったりして要求レート exact に
 * 合わせることはしない。出力が要求を超える分は「余り」ではなく正当な
 * 生産量として数える (目標品はどの出力先へ出ても出力にカウントする)。
 */
export function planProduction(target: ItemId, requestedPerMin: number): ProductionPlan {
	const targetRecipe = chooseRecipe(target);
	if (!targetRecipe) throw new Error(`${target} は生産できません`);

	// 基本単位: 最終機械1台から伝播し、台数の分母の LCM でスケールする
	const unitRateOfOne = new Fraction(targetRecipe.producedCount, targetRecipe.processingTime);
	const one = propagate(target, unitRateOfOne);
	let scale = 1;
	for (const count of one.machineCounts.values()) {
		scale = lcm(scale, count.den);
	}
	const unitCounts = new Map<Recipe, number>();
	for (const [recipe, count] of one.machineCounts) {
		unitCounts.set(recipe, count.mul(Fraction.of(scale)).num);
	}
	let unitRateFrac = unitRateOfOne.mul(Fraction.of(scale));
	// 原始ベクトル化: 伝播はレートに線形なので、台数ベクトルに共通因数が
	// あればその分だけ割っても全機械100%稼働の釣り合い構成のまま小さく
	// できる。ループ内部のアイテム (種など) を目標にすると、目標レシピの
	// 機械がループの戻り分も兼ねるためアンカーの時点で台数が原始単位の
	// 整数倍に膨らむことがあり、そのままでは最小単位にならない。
	let common = 0;
	for (const count of unitCounts.values()) common = gcd(common, count);
	if (common > 1) {
		for (const [recipe, count] of unitCounts) {
			unitCounts.set(recipe, count / common);
		}
		unitRateFrac = unitRateFrac.div(Fraction.of(common));
	}
	const unitRate = unitRateFrac.toNumber();
	const unitRaw = propagate(target, unitRateFrac);

	const requested = requestedPerMin / 60;
	const ratio = requested / unitRate;
	// 要求は最低値: それを満たす最小の基本単位倍数を採用する。
	const adoptedScale = Math.max(1, Math.ceil(ratio - 1e-9));
	const lower = Math.max(1, Math.floor(ratio + 1e-9));
	const upper = Math.max(1, Math.ceil(ratio - 1e-9));

	const recipes: RecipePlan[] = [];
	let totalMachines = 0;
	for (const [recipe, count] of unitCounts) {
		const n = count * adoptedScale;
		recipes.push({ recipe, count: n, utilization: 1, surplusRate: 0 });
		totalMachines += n;
	}
	const rawInputs = [...unitRaw.rawRates.entries()].map(([item, rate]) => ({ item, rate: rate.toNumber() * adoptedScale }));

	let totalPower = 0;
	for (const rp of recipes) {
		totalPower += rp.count * getMachine(rp.recipe.machineId).powerRequired;
	}

	const surplus = recipes
		.filter((rp) => rp.surplusRate > 1e-9)
		.map((rp) => ({ item: rp.recipe.producedItemId, rate: rp.surplusRate }));

	return {
		targetItem: target,
		requestedRate: requested,
		outputRate: unitRate * adoptedScale,
		unitRate,
		unitCounts,
		balanced: true,
		balancedScale: adoptedScale,
		nearestBalanced: { lower: lower * unitRate, upper: upper * unitRate },
		recipes,
		rawInputs,
		surplus,
		totalMachines,
		totalPower,
	};
}

/**
 * 指定レートちょうどの生産プランを作る。
 *
 * 釣り合い構成 (基本単位の整数倍) が1区画に収まらない・完成しない
 * 場合の代替候補。台数は正確な必要台数を切り上げ、稼働率を絞って
 * 指定レートに合わせる。台ごとの稼働率は均等割りにせず、可能な台を
 * 100%に寄せて端数を最後の1台へ集める (端数フローの分散防止)。
 */
export function planProductionExact(target: ItemId, requestedPerMin: number): ProductionPlan {
	const base = planProduction(target, requestedPerMin);
	const rate = new Fraction(requestedPerMin, 60);
	const { machineCounts, rawRates } = propagate(target, rate);
	const recipes: RecipePlan[] = [];
	let totalMachines = 0;
	let totalPower = 0;
	for (const [recipe, countF] of machineCounts) {
		const exact = countF.toNumber();
		const count = Math.max(1, Math.ceil(exact - 1e-9));
		const utilizations: number[] = [];
		let remaining = exact;
		for (let i = 0; i < count; i++) {
			const u = Math.min(1, remaining);
			utilizations.push(u);
			remaining -= u;
		}
		recipes.push({ recipe, count, utilization: exact / count, utilizations, surplusRate: 0 });
		totalMachines += count;
		totalPower += count * getMachine(recipe.machineId).powerRequired;
	}
	return {
		...base,
		requestedRate: requestedPerMin / 60,
		outputRate: requestedPerMin / 60,
		balanced: false,
		balancedScale: 1,
		recipes,
		rawInputs: [...rawRates.entries()].map(([item, r]) => ({ item, rate: r.toNumber() })),
		surplus: [],
		totalMachines,
		totalPower,
	};
}
