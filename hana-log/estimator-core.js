(function (root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.HanaEstimatorCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const DEFAULT_WEIGHTS = Object.freeze({
    version: 1,
    numeric: Object.freeze({ big: 0.55, reg: 1.05, combined: 0, bell: 0.7, bigWatermelon: 0.85 }),
    strongHigh: Object.freeze({
      minGames: 3000,
      minSignals: 3,
      numericScale: 1.4,
      sideScale: 2.9,
      occurrenceScale: 0.8,
      skipRegEndZero: true
    }),
    sideLamp: Object.freeze({
      scale: 0.55,
      oddProbability: 0.58,
      setting6OddProbability: 0.5,
      color: Object.freeze({ blue: 1, yellow: 1, green: 1, red: 1 })
    }),
    endLamp: Object.freeze({
      baseSlope: 0.18,
      rainbowSlope: 0.42,
      color: Object.freeze({ blue: 1, yellow: 1, green: 1, red: 1, rainbow: 1 })
    }),
    occurrence: Object.freeze({ scale: 1, confirmedHighScale: 0.56, hitScale: 1, missScale: 1 }),
    temperature: 1.35,
    machineCorrections: Object.freeze({})
  });

  const COLOR_KEYS = Object.freeze({ "青": "blue", "黄": "yellow", "緑": "green", "赤": "red", "虹": "rainbow" });

  function finiteNumber(value) {
    const converted = Number(value);
    return Number.isFinite(converted) ? Math.max(0, converted) : 0;
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function mergeWeights(base, override) {
    const output = clone(base || DEFAULT_WEIGHTS);
    if (!override || typeof override !== "object") return output;
    Object.entries(override).forEach(([key, value]) => {
      if (value && typeof value === "object" && !Array.isArray(value)) {
        output[key] = mergeWeights(output[key] || {}, value);
      } else if (value !== undefined) {
        output[key] = value;
      }
    });
    return output;
  }

  function logFactorial(value) {
    let result = 0;
    for (let index = 2; index <= value; index += 1) result += Math.log(index);
    return result;
  }

  function logPoisson(observed, lambda) {
    if (lambda <= 0) return 0;
    return observed * Math.log(lambda) - lambda - logFactorial(observed);
  }

  function boundedProbability(value) {
    return Math.min(0.995, Math.max(0.005, value));
  }

  function logOccurrence(observed, opportunities, probability, hitScale, missScale) {
    if (opportunities <= 0 || observed < 0 || observed > opportunities) return 0;
    const bounded = boundedProbability(probability);
    return hitScale * observed * Math.log(bounded)
      + missScale * (opportunities - observed) * Math.log(1 - bounded);
  }

  function findLampMaster(lamp, machineId, lampSignals) {
    const pool = lampSignals.filter(item => item.machineId === machineId);
    return pool.find(item => item.timing === lamp.timing && item.lampType === lamp.lampType && item.color === lamp.color)
      || pool.find(item => item.lampType === lamp.lampType && item.color === lamp.color)
      || null;
  }

  function hasStrongHighNumeric(entry, machineSpec, inputWeights) {
    const weights = mergeWeights(DEFAULT_WEIGHTS, inputWeights);
    const games = finiteNumber(entry.games);
    const big = finiteNumber(entry.big);
    const reg = finiteNumber(entry.reg);
    const bell = finiteNumber(entry.bell);
    const watermelon = finiteNumber(entry.bigWatermelon);
    const highSpec = machineSpec.specs[4];
    if (games < weights.strongHigh.minGames || !highSpec) return false;
    const signals = [
      big > 0 && games / big <= highSpec.big,
      reg > 0 && games / reg <= highSpec.reg,
      bell > 0 && games / bell <= highSpec.bell,
      big > 0 && watermelon > 0 && (big * 20) / watermelon <= highSpec.bigWatermelon
    ];
    return signals.filter(Boolean).length >= weights.strongHigh.minSignals;
  }

  function normalizeScores(scores, minimumSetting, temperature) {
    const constrained = scores.map((score, index) => index + 1 < minimumSetting ? -1e300 : score);
    const maxScore = Math.max(...constrained);
    const divisor = Number.isFinite(temperature) && temperature > 0 ? temperature : DEFAULT_WEIGHTS.temperature;
    const exponentials = constrained.map(score => Number.isFinite(score) ? Math.exp((score - maxScore) / divisor) : 0);
    const total = exponentials.reduce((sum, value) => sum + value, 0);
    const safeTotal = Number.isFinite(total) && total > 0 ? total : 1;
    const raw = exponentials.map(value => value / safeTotal * 100);
    const rawTotal = raw.reduce((sum, value) => sum + value, 0);
    if (rawTotal !== 100) {
      const lastAllowed = raw.map((value, index) => value > 0 ? index : -1).filter(index => index >= 0).pop();
      if (lastAllowed !== undefined) raw[lastAllowed] += 100 - rawTotal;
    }
    return raw.map((probability, index) => ({ setting: index + 1, probability, score: constrained[index] }));
  }

  function estimate(machineSpec, entry, lamps, lampSignals, inputWeights) {
    if (!machineSpec || !Array.isArray(machineSpec.specs) || machineSpec.specs.length !== 6) {
      throw new Error("MachineSpec must contain exactly six setting specifications.");
    }
    const weights = mergeWeights(DEFAULT_WEIGHTS, inputWeights);
    const signals = Array.isArray(lampSignals) ? lampSignals : [];
    const recognizedLamps = (Array.isArray(lamps) ? lamps : [])
      .map(lamp => ({ lamp, master: findLampMaster(lamp, machineSpec.machineId, signals) }))
      .filter(item => item.master && finiteNumber(item.lamp.count) > 0);
    const confirmedMinSetting = recognizedLamps
      .filter(item => item.master.signalType === "min_setting")
      .reduce((minimum, item) => Math.max(minimum, finiteNumber(item.master.minSetting)), 1);
    const strongHighNumeric = hasStrongHighNumeric(entry, machineSpec, weights);
    const numericScale = strongHighNumeric ? weights.strongHigh.numericScale : 1;
    const sideScale = weights.sideLamp.scale * (strongHighNumeric ? weights.strongHigh.sideScale : 1);
    const trackedLampCount = recognizedLamps.reduce((sum, item) => sum + finiteNumber(item.lamp.count), 0);
    const sideCounts = { blue: 0, yellow: 0, green: 0, red: 0 };

    recognizedLamps.forEach(({ lamp, master }) => {
      const colorKey = COLOR_KEYS[lamp.color];
      if (master.signalType === "odd_even" && colorKey && colorKey !== "rainbow") {
        sideCounts[colorKey] += finiteNumber(lamp.count);
      }
    });

    const games = finiteNumber(entry.games);
    const big = finiteNumber(entry.big);
    const reg = finiteNumber(entry.reg);
    const bell = finiteNumber(entry.bell);
    const watermelon = finiteNumber(entry.bigWatermelon);
    const scores = machineSpec.specs.map(spec => {
      let score = 0;
      if (games > 0) {
        score += numericScale * weights.numeric.big * logPoisson(big, games / spec.big);
        score += numericScale * weights.numeric.reg * logPoisson(reg, games / spec.reg);
        const combinedDenominator = 1 / (1 / spec.big + 1 / spec.reg);
        score += numericScale * weights.numeric.combined * logPoisson(big + reg, games / combinedDenominator);
      }
      if (games > 0 && bell > 0) score += numericScale * weights.numeric.bell * logPoisson(bell, games / spec.bell);
      if (big > 0 && watermelon > 0) {
        score += numericScale * weights.numeric.bigWatermelon * logPoisson(watermelon, (big * 20) / spec.bigWatermelon);
      }

      const sideTotal = Object.values(sideCounts).reduce((sum, value) => sum + value, 0);
      if (sideTotal > 0) {
        const oddProbability = spec.setting === 6
          ? weights.sideLamp.setting6OddProbability
          : (spec.setting % 2 === 1 ? weights.sideLamp.oddProbability : 1 - weights.sideLamp.oddProbability);
        const odd = boundedProbability(oddProbability);
        score += sideScale * (
          sideCounts.blue * weights.sideLamp.color.blue * Math.log(odd)
          + sideCounts.green * weights.sideLamp.color.green * Math.log(odd)
          + sideCounts.yellow * weights.sideLamp.color.yellow * Math.log(1 - odd)
          + sideCounts.red * weights.sideLamp.color.red * Math.log(1 - odd)
        );
      }

      recognizedLamps.forEach(({ lamp, master }) => {
        if (master.signalType !== "high_setting") return;
        const colorKey = COLOR_KEYS[lamp.color] || "blue";
        const countStrength = Math.log1p(finiteNumber(lamp.count));
        const level = finiteNumber(master.highSettingExpectation) || (lamp.color === "虹" ? 6 : 4);
        const expectation = Math.max(0, level - 1) / 5;
        const slope = lamp.color === "虹" ? weights.endLamp.rainbowSlope : weights.endLamp.baseSlope;
        score += countStrength * slope * expectation * (weights.endLamp.color[colorKey] || 1) * (spec.setting - 3.5);
      });

      if (machineSpec.lampOccurrenceRates && trackedLampCount > 0) {
        Object.entries(machineSpec.lampOccurrenceRates).forEach(([timing, rates]) => {
          const opportunities = timing.startsWith("BIG") ? big : reg;
          if (!opportunities) return;
          const observed = recognizedLamps
            .filter(item => item.lamp.timing === timing && item.master.lampType !== "サイドランプ")
            .reduce((sum, item) => sum + finiteNumber(item.lamp.count), 0);
          if (strongHighNumeric && timing === "REG終了時" && observed === 0 && weights.strongHigh.skipRegEndZero) return;
          const contextScale = confirmedMinSetting >= 5
            ? weights.occurrence.confirmedHighScale
            : (strongHighNumeric ? weights.strongHigh.occurrenceScale : 1);
          score += weights.occurrence.scale * contextScale * logOccurrence(
            Math.min(observed, opportunities), opportunities, rates[spec.setting - 1],
            weights.occurrence.hitScale, weights.occurrence.missScale
          );
        });
      }

      const correction = weights.machineCorrections?.[machineSpec.machineId]?.[spec.setting - 1];
      if (Number.isFinite(correction)) score += correction;
      return score;
    });

    const probabilities = normalizeScores(scores, confirmedMinSetting, weights.temperature);
    const top = [...probabilities].sort((left, right) => right.probability - left.probability)[0];
    return { probabilities, top, confirmedMinSetting, strongHighNumeric, scores };
  }

  return {
    DEFAULT_WEIGHTS,
    COLOR_KEYS,
    estimate,
    findLampMaster,
    hasStrongHighNumeric,
    mergeWeights,
    normalizeScores
  };
});
