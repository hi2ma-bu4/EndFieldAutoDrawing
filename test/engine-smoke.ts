import { planProduction } from "../src/engine";
import { itemName } from "../src/data";

const plan = planProduction("SC Valley Battery", 6);
console.log("target:", itemName(plan.targetItem), plan.requestedRate, "/s");
console.log("unitRate:", plan.unitRate, "balanced:", plan.balanced, "scale:", plan.balancedScale);
for (const rp of plan.recipes) {
	console.log(`  ${rp.recipe.machineId} -> ${itemName(rp.recipe.producedItemId)} x${rp.count} util=${rp.utilization} surplus=${rp.surplusRate}`);
}
console.log("rawInputs:", plan.rawInputs.map((r) => `${itemName(r.item)} ${r.rate}/s (${r.rate * 60}/min)`).join(", "));
console.log("totalMachines:", plan.totalMachines, "totalPower:", plan.totalPower);
