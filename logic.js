var JDL = (function () {
  function settings(values) {
    return [1, 2, 3, 4, 5, 6].map((settingNo, index) => ({
      settingNo,
      bigDenominator: values?.[index]?.bigDenominator ?? null,
      regDenominator: values?.[index]?.regDenominator ?? null,
      combinedDenominator: values?.[index]?.combinedDenominator ?? null,
      grapeDenominator: values?.[index]?.grapeDenominator ?? null,
      payoutRate: values?.[index]?.payoutRate ?? null
    }));
  }

  function premium(machineId, id, name, category, isSoundPremium = false, isPhotoProofPossible = true) {
    return { id, machineId, name, description: null, category, isSoundPremium, isPhotoProofPossible };
  }

  function placeholderPremiums(machineId) {
    return [
      premium(machineId, `${machineId}-lamp-1`, "プレミア演出A（仮）", "lamp", false, true),
      premium(machineId, `${machineId}-effect-1`, "プレミア演出B（仮）", "effect", false, false),
      premium(machineId, `${machineId}-sound-1`, "特殊ボーナス音（仮）", "sound", true, false)
    ];
  }

  function machineSpec(id, name, options = {}) {
    return {
      id,
      name,
      manufacturer: options.manufacturer || "Kita Denshi",
      bigPayout: options.bigPayout ?? null,
      regPayout: options.regPayout ?? null,
      grapePayout: options.grapePayout ?? null,
      betPerGame: options.betPerGame ?? 3,
      settings: settings(options.settings),
      premiums: options.premiums || placeholderPremiums(id)
    };
  }

  const machines = [
    machineSpec("my-juggler-v", "マイジャグラーV", {
      bigPayout: 240,
      regPayout: 96,
      grapePayout: 8,
      settings: [
        { bigDenominator: 273.1, regDenominator: 409.6, combinedDenominator: 163.8, grapeDenominator: 5.90, payoutRate: 97.0 },
        { bigDenominator: 270.8, regDenominator: 385.5, combinedDenominator: 159.1, grapeDenominator: 5.85, payoutRate: 98.0 },
        { bigDenominator: 266.4, regDenominator: 336.1, combinedDenominator: 148.6, grapeDenominator: 5.80, payoutRate: 99.9 },
        { bigDenominator: 254.0, regDenominator: 290.0, combinedDenominator: 135.4, grapeDenominator: 5.78, payoutRate: 102.8 },
        { bigDenominator: 240.1, regDenominator: 268.6, combinedDenominator: 126.8, grapeDenominator: 5.76, payoutRate: 105.3 },
        { bigDenominator: 229.1, regDenominator: 229.1, combinedDenominator: 114.6, grapeDenominator: 5.66, payoutRate: 109.4 }
      ],
      premiums: [
        premium("my-juggler-v", "my-crystal", "クリスタルGOGO!", "lamp", false, true),
        premium("my-juggler-v", "my-neon", "ネオンGOGO!", "lamp", false, true),
        premium("my-juggler-v", "my-paw", "肉球瞬き", "lamp", false, true),
        premium("my-juggler-v", "my-blackout", "全消灯", "effect", false, false),
        premium("my-juggler-v", "my-special-song", "特殊ボーナス音", "sound", true, false)
      ]
    }),
    machineSpec("im-juggler-ex", "ネオアイムジャグラーEX", {
      bigPayout: 252,
      regPayout: 96,
      grapePayout: 7,
      settings: [
        { bigDenominator: 273.1, regDenominator: 439.8, combinedDenominator: 168.5, grapeDenominator: 6.02, payoutRate: 97.0 },
        { bigDenominator: 269.7, regDenominator: 399.6, combinedDenominator: 161.0, grapeDenominator: 6.02, payoutRate: 98.0 },
        { bigDenominator: 269.7, regDenominator: 331.0, combinedDenominator: 148.6, grapeDenominator: 6.02, payoutRate: 99.5 },
        { bigDenominator: 259.0, regDenominator: 315.1, combinedDenominator: 142.2, grapeDenominator: 6.02, payoutRate: 101.1 },
        { bigDenominator: 259.0, regDenominator: 255.0, combinedDenominator: 128.5, grapeDenominator: 6.02, payoutRate: 103.3 },
        { bigDenominator: 255.0, regDenominator: 255.0, combinedDenominator: 127.5, grapeDenominator: 6.02, payoutRate: 105.5 }
      ],
      premiums: [
        premium("im-juggler-ex", "im-gogo-change", "GOGO!変化", "lamp", false, true),
        premium("im-juggler-ex", "im-flying", "フライング告知", "effect", false, false),
        premium("im-juggler-ex", "im-first-gako", "先ガコッ!", "sound", true, false),
        premium("im-juggler-ex", "im-rainbow", "レインボー告知", "lamp", false, true)
      ]
    }),
    machineSpec("funky-juggler-2", "ファンキージャグラー2", {
      bigPayout: 240,
      regPayout: 96,
      grapePayout: 8,
      settings: [
        { bigDenominator: 266.4, regDenominator: 439.8, combinedDenominator: 165.9, grapeDenominator: 5.94, payoutRate: 97.0 },
        { bigDenominator: 259.0, regDenominator: 407.1, combinedDenominator: 158.3, grapeDenominator: 5.92, payoutRate: 98.5 },
        { bigDenominator: 256.0, regDenominator: 366.1, combinedDenominator: 150.7, grapeDenominator: 5.88, payoutRate: 99.8 },
        { bigDenominator: 249.2, regDenominator: 322.8, combinedDenominator: 140.6, grapeDenominator: 5.82, payoutRate: 102.0 },
        { bigDenominator: 240.1, regDenominator: 299.3, combinedDenominator: 133.2, grapeDenominator: 5.78, payoutRate: 104.3 },
        { bigDenominator: 219.9, regDenominator: 262.1, combinedDenominator: 119.6, grapeDenominator: 5.72, payoutRate: 109.0 }
      ],
      premiums: [
        premium("funky-juggler-2", "fk-dog", "肉球点滅", "lamp", false, true),
        premium("funky-juggler-2", "fk-blackout", "全消灯", "effect", false, false),
        premium("funky-juggler-2", "fk-neon", "ネオンGOGO!", "lamp", false, true),
        premium("funky-juggler-2", "fk-song", "特殊ボーナス音", "sound", true, false)
      ]
    }),
    machineSpec("ultra-miracle-juggler", "ウルトラミラクルジャグラー"),
    machineSpec("mister-juggler", "ミスタージャグラー"),
    machineSpec("juggler-girls-ss", "ジャグラーガールズSS"),
    machineSpec("gogo-juggler-3", "ゴーゴージャグラー3"),
    machineSpec("happy-juggler-v-3", "ハッピージャグラーV III"),
    machineSpec("im-juggler-ex-ae", "アイムジャグラーEX-AE")
  ];

  const emptyDraft = {
    machineId: "my-juggler-v",
    mode: "direct",
    date: todayString(),
    storeName: "",
    machineNumber: "",
    gameCount: 0,
    bigCount: 0,
    regCount: 0,
    grapeCount: "",
    cherryRegCount: 0,
    diffMedals: "",
    investmentYen: "",
    returnYen: "",
    memo: "",
    grapeInputType: "none"
  };

  function todayString() {
    return new Date().toISOString().slice(0, 10);
  }

  function numberValue(value) {
    if (value === "" || value === null || value === undefined) return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function intValue(value, fallback = 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.max(0, Math.floor(parsed)) : fallback;
  }

  function getMachine(id) {
    return machines.find((machine) => machine.id === id) || machines[0];
  }

  function denominator(total, count) {
    if (!total || !count) return null;
    return total / count;
  }

  function formatDenominator(value, digits = 1, empty = "未発生") {
    if (!Number.isFinite(value) || value <= 0) return empty;
    return "1/" + value.toFixed(digits);
  }

  function calcRates(input) {
    const gameCount = intValue(input.gameCount);
    const bigCount = intValue(input.bigCount);
    const regCount = intValue(input.regCount);
    const grape = numberValue(input.grapeCount);
    const bonusCount = bigCount + regCount;
    return {
      big: denominator(gameCount, bigCount),
      reg: denominator(gameCount, regCount),
      combined: denominator(gameCount, bonusCount),
      grape: grape && grape > 0 ? denominator(gameCount, grape) : null,
      bigText: formatDenominator(denominator(gameCount, bigCount)),
      regText: formatDenominator(denominator(gameCount, regCount)),
      combinedText: formatDenominator(denominator(gameCount, bonusCount)),
      grapeText: grape && grape > 0 ? formatDenominator(denominator(gameCount, grape), 2, "未入力") : "未入力"
    };
  }

  function validateInput(input) {
    const errors = [];
    const gameCount = intValue(input.gameCount);
    const bigCount = intValue(input.bigCount);
    const regCount = intValue(input.regCount);
    const grape = numberValue(input.grapeCount);
    if (gameCount < 0) errors.push("総ゲーム数は0以上で入力してください。");
    if (bigCount < 0 || regCount < 0) errors.push("BIG/REG回数は0以上で入力してください。");
    if (grape !== null && grape < 0) errors.push("ブドウ回数は0以上で入力してください。");
    if (bigCount + regCount > gameCount) errors.push("BIG回数 + REG回数 が総ゲーム数を超えています。");
    ["investmentYen", "returnYen"].forEach((key) => {
      const value = numberValue(input[key]);
      if (value !== null && value < 0) errors.push("投資額・回収額は0以上で入力してください。");
    });
    return errors;
  }

  function calcProfit(input) {
    const investment = numberValue(input.investmentYen);
    const returned = numberValue(input.returnYen);
    if (investment === null || returned === null) return null;
    return Math.round(returned - investment);
  }

  function estimateGrapeFromMedals(input, machine) {
    const gameCount = intValue(input.gameCount);
    const bigCount = intValue(input.bigCount);
    const regCount = intValue(input.regCount);
    const diffMedals = numberValue(input.diffMedals);
    if (!gameCount || diffMedals === null) {
      return { ok: false, message: "総ゲーム数と差枚数を入力してください。" };
    }
    if (!machine.bigPayout || !machine.regPayout || !machine.grapePayout) {
      return { ok: false, message: "機種スペックの払い出し枚数が未設定です。" };
    }
    const totalIn = gameCount * machine.betPerGame;
    const bonusPayout = bigCount * machine.bigPayout + regCount * machine.regPayout;
    const estimatedSmallPayout = diffMedals + totalIn - bonusPayout;
    const estimatedGrapeCount = estimatedSmallPayout / machine.grapePayout;
    const estimatedDenominator = gameCount / estimatedGrapeCount;
    if (estimatedSmallPayout <= 0 || estimatedGrapeCount <= 0 || !Number.isFinite(estimatedDenominator)) {
      return { ok: false, message: "入力値からブドウ確率を推定できません。差枚数やボーナス回数を確認してください。" };
    }
    if (estimatedDenominator < 4 || estimatedDenominator > 10) {
      return {
        ok: true,
        warning: "推定ブドウ確率が不自然な範囲です。参考値として慎重に扱ってください。",
        estimatedSmallPayout,
        estimatedGrapeCount,
        estimatedDenominator
      };
    }
    return { ok: true, estimatedSmallPayout, estimatedGrapeCount, estimatedDenominator };
  }

  function logGamma(z) {
    const coeffs = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
    z -= 1;
    let x = 0.9999999999998099;
    for (let i = 0; i < coeffs.length; i += 1) x += coeffs[i] / (z + i + 1);
    const t = z + coeffs.length - 0.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }

  function logPoisson(k, lambda) {
    if (lambda <= 0) return -Infinity;
    return k * Math.log(lambda) - lambda - logGamma(k + 1);
  }

  function logBinomial(k, n, p) {
    if (p <= 0 || p >= 1 || k < 0 || k > n) return -Infinity;
    return logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p);
  }

  function nearestSetting(value, machine, key) {
    if (!value) return "未入力";
    let best = machine.settings[0];
    let distance = Infinity;
    machine.settings.forEach((setting) => {
      if (!setting[key]) return;
      const next = Math.abs(value - setting[key]);
      if (next < distance) {
        best = setting;
        distance = next;
      }
    });
    if (!Number.isFinite(distance)) return "未設定";
    return "設定" + best.settingNo + "寄り";
  }

  function inferSettings(input, machine) {
    const gameCount = intValue(input.gameCount);
    const bigCount = intValue(input.bigCount);
    const regCount = intValue(input.regCount);
    const grapeCount = numberValue(input.grapeCount);
    if (!gameCount) return { ok: false, message: "総ゲーム数が0の場合は設定推測できません。" };
    const grapeWeight = input.grapeInputType === "estimated" ? 0.3 : 1.0;
    const logs = machine.settings.map((setting) => {
      let logLikelihood = 0;
      let used = 0;
      if (setting.bigDenominator) {
        logLikelihood += logPoisson(bigCount, gameCount / setting.bigDenominator);
        used += 1;
      }
      if (setting.regDenominator) {
        logLikelihood += logPoisson(regCount, gameCount / setting.regDenominator);
        used += 1;
      }
      if (setting.combinedDenominator) {
        logLikelihood += logPoisson(bigCount + regCount, gameCount / setting.combinedDenominator) * 0.45;
        used += 1;
      }
      if (grapeCount && setting.grapeDenominator) {
        logLikelihood += logBinomial(Math.round(grapeCount), gameCount, 1 / setting.grapeDenominator) * grapeWeight;
        used += 1;
      }
      return { settingNo: setting.settingNo, logLikelihood: used ? logLikelihood : 0 };
    });
    const maxLog = Math.max(...logs.map((item) => item.logLikelihood));
    const expValues = logs.map((item) => Math.exp(item.logLikelihood - maxLog));
    const total = expValues.reduce((sum, value) => sum + value, 0);
    const probabilities = logs.map((item, index) => ({
      settingNo: item.settingNo,
      percent: total > 0 ? (expValues[index] / total) * 100 : 0
    }));
    const top = probabilities.reduce((best, item) => (item.percent > best.percent ? item : best), probabilities[0]);
    const sorted = probabilities.slice().sort((a, b) => b.percent - a.percent);
    const gap = sorted[0].percent - sorted[1].percent;
    const rates = calcRates(input);
    const stars = confidenceStars(gameCount, gap);
    return {
      ok: true,
      topSetting: top.settingNo,
      topPercent: top.percent,
      probabilities,
      confidence: stars,
      evaluations: {
        big: nearestSetting(rates.big, machine, "bigDenominator"),
        reg: nearestSetting(rates.reg, machine, "regDenominator"),
        combined: nearestSetting(rates.combined, machine, "combinedDenominator"),
        grape: nearestSetting(rates.grape, machine, "grapeDenominator")
      },
      comment: makeComment(gameCount, rates, top.settingNo)
    };
  }

  function confidenceStars(gameCount, gap) {
    let base = 1;
    if (gameCount >= 7000) base = 5;
    else if (gameCount >= 5000) base = 4;
    else if (gameCount >= 3000) base = 3;
    else if (gameCount >= 1000) base = 2;
    if (gap < 8) base = Math.max(1, base - 1);
    if (gap > 30) base = Math.min(5, base + 1);
    return { value: base, text: "★★★★★".slice(0, base) + "☆☆☆☆☆".slice(0, 5 - base) };
  }

  function makeComment(gameCount, rates, topSetting) {
    const comments = ["設定" + topSetting + "が最有力の参考値です。"];
    if (rates.reg && rates.big && rates.reg < rates.big) comments.push("REG確率が相対的に強く、高設定寄りの材料です。");
    if (!rates.grape) comments.push("ブドウが未入力のため、推測材料はボーナス中心です。");
    if (gameCount < 3000) comments.push("ゲーム数が少ないため、断定せず追加データを見てください。");
    comments.push("設定推測は実際の設定を保証するものではありません。");
    return comments.join(" ");
  }

  function aggregateSessions(sessions) {
    const totals = sessions.reduce((acc, session) => {
      acc.gameCount += intValue(session.gameCount);
      acc.bigCount += intValue(session.bigCount);
      acc.regCount += intValue(session.regCount);
      acc.profitYen += numberValue(session.profitYen) || 0;
      acc.investmentYen += numberValue(session.investmentYen) || 0;
      acc.returnYen += numberValue(session.returnYen) || 0;
      return acc;
    }, { gameCount: 0, bigCount: 0, regCount: 0, profitYen: 0, investmentYen: 0, returnYen: 0 });
    totals.combined = denominator(totals.gameCount, totals.bigCount + totals.regCount);
    return totals;
  }

  function aggregateByMachine(sessions) {
    return machines.map((machine) => {
      const machineSessions = sessions.filter((session) => session.machineId === machine.id);
      return {
        machineId: machine.id,
        machineName: machine.name,
        ...aggregateSessions(machineSessions),
        sessionCount: machineSessions.length
      };
    });
  }

  function monthlyReport(sessions, yearMonth) {
    const monthly = sessions.filter((session) => (session.date || "").slice(0, 7) === yearMonth);
    const byDate = {};
    monthly.forEach((session) => {
      byDate[session.date] = byDate[session.date] || [];
      byDate[session.date].push(session);
    });
    const dayProfits = Object.values(byDate).map((items) => items.reduce((sum, item) => sum + (numberValue(item.profitYen) || 0), 0));
    const totals = aggregateSessions(monthly);
    const practiceDays = dayProfits.length;
    const wins = dayProfits.filter((value) => value > 0).length;
    const losses = dayProfits.filter((value) => value < 0).length;
    return {
      ...totals,
      practiceDays,
      wins,
      losses,
      winRate: practiceDays ? wins / practiceDays : 0,
      averageProfit: practiceDays ? totals.profitYen / practiceDays : 0,
      maxProfit: dayProfits.length ? Math.max(...dayProfits) : 0,
      minProfit: dayProfits.length ? Math.min(...dayProfits) : 0
    };
  }

  function premiumRate(machine, achievements) {
    const total = machine.premiums.length;
    const done = machine.premiums.filter((premium) => achievements[premium.id]).length;
    return total ? done / total : 0;
  }

  function titleProgress(totalGames, allPremiumRate) {
    const titles = [
      { threshold: 1000, name: "ジャグラー入門者" },
      { threshold: 10000, name: "ジャグリスト" },
      { threshold: 50000, name: "熟練ジャグリスト" },
      { threshold: 100000, name: "伝説のジャグリスト" },
      { threshold: 500000, name: "GOGOマスター" },
      { threshold: 1000000, name: "ピエロの求道者" }
    ];
    const earned = titles.filter((title) => totalGames >= title.threshold);
    const current = earned.length ? earned[earned.length - 1].name : "見習いジャグラー";
    const next = titles.find((title) => totalGames < title.threshold);
    const premiumTitles = [];
    if (allPremiumRate >= 0.5) premiumTitles.push("プレミアコレクター");
    if (allPremiumRate >= 1) premiumTitles.push("プレミアマスター");
    return { titles, earned, current, next, premiumTitles };
  }

  function yen(value) {
    const number = Math.round(numberValue(value) || 0);
    return (number >= 0 ? "+" : "") + number.toLocaleString("ja-JP") + "円";
  }

  return {
    machines,
    emptyDraft,
    getMachine,
    intValue,
    numberValue,
    formatDenominator,
    calcRates,
    validateInput,
    calcProfit,
    estimateGrapeFromMedals,
    inferSettings,
    aggregateSessions,
    aggregateByMachine,
    monthlyReport,
    premiumRate,
    titleProgress,
    yen,
    todayString
  };
})();

if (typeof module !== "undefined") {
  module.exports = JDL;
}
