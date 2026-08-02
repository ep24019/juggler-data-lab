const assert = require("assert");
const JDL = require("./logic.js");

assert.strictEqual(JDL.machines.length, 9);
assert.ok(JDL.machines.every((machine) => machine.settings.length === 6));
assert.ok(JDL.machines.slice(0, 8).every((machine) => machine.settings.every((setting) => Number.isFinite(setting.bigDenominator) && Number.isFinite(setting.regDenominator) && Number.isFinite(setting.grapeDenominator))));
assert.ok(JDL.machines.every((machine) => machine.premiums.every((premium) => premium.machineId === machine.id)));
assert.ok(JDL.machines.every((machine) => machine.premiums.every((premium) => premium.machineName === machine.name)));

const allowedPremiumTypes = new Set(Object.keys(JDL.premiumTypeLabels));
const requiredPremiumFields = ["id", "machineId", "machineName", "name", "type", "description", "occurrenceTiming", "identificationPoint", "proofDifficulty", "isSoundPremium", "isPhotoProofPossible", "caution"];
assert.ok(JDL.machines.every((machine) => machine.premiums.length > 0));
assert.ok(JDL.machines.every((machine) => machine.premiums.every((premium) => requiredPremiumFields.every((field) => Object.prototype.hasOwnProperty.call(premium, field)))));
assert.ok(JDL.machines.every((machine) => machine.premiums.every((premium) => allowedPremiumTypes.has(premium.type))));
assert.ok(JDL.getMachine("im-juggler-ex").premiums.every((premium) => premium.id.startsWith("neoim_")));
assert.ok(!JDL.getMachine("my-juggler-v").premiums.some((premium) => premium.id.startsWith("neoim_")));

const rates = JDL.calcRates({ gameCount: 3000, bigCount: 12, regCount: 10, grapeCount: "" });
assert.strictEqual(rates.bigText, "1/250.0");
assert.strictEqual(rates.regText, "1/300.0");
assert.strictEqual(rates.combinedText, "1/136.4");

const zero = JDL.calcRates({ gameCount: 1000, bigCount: 0, regCount: 0 });
assert.strictEqual(zero.bigText, "未発生");
assert.strictEqual(zero.regText, "未発生");
assert.strictEqual(zero.combinedText, "未発生");

assert.strictEqual(JDL.calcProfit({ investmentYen: 10000, returnYen: 18000 }), 8000);

const machine = JDL.getMachine("my-juggler-v");
assert.strictEqual(JDL.estimateGrapeFromMedals, undefined);
assert.ok(machine.settings.every((setting) => Number.isFinite(setting.standaloneRegDenominator)));
assert.ok(machine.settings.every((setting) => Number.isFinite(setting.cherryRegDenominator)));
assert.ok(machine.settings.every((setting) => Number.isFinite(setting.nonBonusCherryDenominator)));
assert.ok(JDL.getMachine("mister-juggler").settings.every((setting) => setting.standaloneRegDenominator === null));
assert.ok(JDL.getMachine("happy-juggler-v-3").settings.every((setting) => Number.isFinite(setting.nonBonusCherryDenominator)));

const inference = JDL.inferSettings({ gameCount: 3500, bigCount: 14, regCount: 12, grapeCount: 578 }, machine);
assert.strictEqual(inference.ok, true);
assert.strictEqual(inference.probabilities.length, 6);
assert.ok(Math.abs(inference.probabilities.reduce((sum, item) => sum + item.percent, 0) - 100) < 0.0001);

const detailedInference = JDL.inferSettings({
  gameCount: 6000,
  bigCount: 24,
  regCount: 22,
  grapeCount: 1030,
  standaloneRegCount: 16,
  nonBonusCherryCount: 165
}, machine);
assert.strictEqual(detailedInference.ok, true);
assert.strictEqual(detailedInference.usedRegBreakdown, true);
assert.ok(detailedInference.evaluations.standaloneReg);
assert.ok(detailedInference.evaluations.cherryReg);
assert.ok(detailedInference.evaluations.nonBonusCherry);

const invalidStandaloneReg = JDL.validateInput({
  gameCount: 1000,
  bigCount: 3,
  regCount: 5,
  standaloneRegCount: 6
});
assert.ok(invalidStandaloneReg.some((message) => message.includes("REG合計を超え")));

const inferredCherryReg = JDL.inferSettings({
  gameCount: 6000,
  bigCount: 24,
  regCount: 22,
  standaloneRegCount: 16
}, machine);
assert.strictEqual(inferredCherryReg.usedRegBreakdown, true);
assert.strictEqual(inferredCherryReg.regBreakdown.cherryRegCount, 6);
assert.ok(inferredCherryReg.evaluations.cherryReg);

const placeholderInference = JDL.inferSettings({ gameCount: 1000, bigCount: 3, regCount: 2 }, JDL.getMachine("gogo-juggler-3"));
assert.strictEqual(placeholderInference.ok, true);
assert.strictEqual(placeholderInference.probabilities.length, 6);

const report = JDL.monthlyReport([
  { date: "2026-07-01", profitYen: 8000, investmentYen: 10000, returnYen: 18000, gameCount: 1000, bigCount: 4, regCount: 3 },
  { date: "2026-07-02", profitYen: -5000, investmentYen: 15000, returnYen: 10000, gameCount: 1000, bigCount: 2, regCount: 2 }
], "2026-07");
assert.strictEqual(report.profitYen, 3000);
assert.strictEqual(report.practiceDays, 2);
assert.strictEqual(report.winRate, 0.5);

const byMachine = JDL.aggregateByMachine([
  { machineId: "my-juggler-v", gameCount: 25000, profitYen: 15000 },
  { machineId: "gogo-juggler-3", gameCount: 8000, profitYen: -1000 }
]);
assert.strictEqual(byMachine.find((item) => item.machineId === "my-juggler-v").gameCount, 25000);
assert.strictEqual(byMachine.find((item) => item.machineId === "gogo-juggler-3").profitYen, -1000);

console.log("All logic tests passed.");
