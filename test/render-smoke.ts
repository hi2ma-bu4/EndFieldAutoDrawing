// canvas / document の最小スタブで描画経路を通す
const ctxStub = new Proxy({}, { get: () => () => undefined, set: () => true });
const canvasStub = { width: 0, height: 0, getContext: () => ctxStub };
(globalThis as Record<string, unknown>).document = { getElementById: () => canvasStub };

const { planProduction } = await import("../src/engine");
const { buildLayout } = await import("../src/layout");
const { renderLayout } = await import("../src/render");

for (const [item, rate] of [["SC Valley Battery", 6], ["Amethyst Bottle", 30], ["LC Valley Battery", 10]] as const) {
	const plan = planProduction(item, rate);
	const layout = buildLayout(plan);
	renderLayout("mapCanvas", layout);
	console.log(`描画OK: ${item} ${rate}個/分 (施設 ${layout.facilities.length}件, ${layout.width}x${layout.height})`);
}

export {};
