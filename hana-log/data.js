(function () {
  const settings = (big, reg, bell, bigWatermelon) =>
    big.map((value, index) => ({
      setting: index + 1,
      big: value,
      reg: reg[index],
      bell: bell[index],
      bigWatermelon: bigWatermelon[index]
    }));

  const sideLamp = (machineId, timing = "REG中", bonusType = "REG") => [
    ["青", "odd_even", 1, "odd_weak", null, "奇数設定をやや期待できる示唆。"],
    ["黄", "odd_even", 1, "even_weak", null, "偶数設定をやや期待できる示唆。"],
    ["緑", "odd_even", 1.4, "odd_strong", null, "青より強めの奇数設定示唆。"],
    ["赤", "odd_even", 1.4, "even_strong", null, "黄より強めの偶数設定示唆。"],
    ["虹", "high_setting", 2.8, null, 6, "非常に強い高設定示唆。"]
  ].map(([color, signalType, weight, oddEvenBias, highSettingExpectation, description], index) => ({
    id: `${machineId}_${timing === "BIG中" ? "big" : "reg"}_side_${index}`,
    machineId,
    timing,
    bonusType,
    lampType: "サイドランプ",
    color,
    signalType,
    weight,
    oddEvenBias,
    highSettingExpectation,
    description
  }));

  const highLamp = (machineId, lampType, timing, bonusType, overrides = {}) => [
    ["青", "high_setting", 1, 2],
    ["黄", "high_setting", 1.3, 3],
    ["緑", "high_setting", 1.7, 4],
    ["赤", "high_setting", 2.3, 5],
    ["虹", "high_setting", 3, 6]
  ].map(([color, signalType, weight, highSettingExpectation], index) => ({
    id: `${machineId}_${bonusType.toLowerCase()}_end_${lampType}_${index}`,
    machineId,
    timing,
    bonusType,
    lampType,
    color,
    signalType: timing === "REG終了時" ? "min_setting" : signalType,
    weight: overrides[color]?.weight || weight,
    highSettingExpectation,
    minSetting: timing === "REG終了時" ? highSettingExpectation : null,
    description: timing === "REG終了時"
      ? `${color}は設定${highSettingExpectation}以上確定示唆。`
      : `${color}は高設定期待度が上がる示唆。設定を確定するものではありません。`
  }));

  const minLamp = (machineId, lampType, timing, bonusType) => [
    ["青", 2, 3], ["黄", 3, 3.5], ["緑", 4, 4], ["赤", 5, 5], ["虹", 6, 6]
  ].map(([color, minSetting, weight], index) => ({
    id: `${machineId}_${bonusType.toLowerCase()}_min_${index}`,
    machineId,
    timing,
    bonusType,
    lampType,
    color,
    signalType: "min_setting",
    minSetting,
    weight,
    description: minSetting === 6 ? "設定6示唆として扱う。" : `設定${minSetting}以上示唆として扱う。`
  }));

  const machines = [
    {
      machineId: "king_hanahana_30",
      machineName: "キングハナハナ-30",
      shortName: "キング",
      accent: "#ef3154",
      focus: "REG中サイドランプとBIG・REG終了時フェザーランプ",
      features: { regWatermelon: false },
      specs: settings(
        [292, 280, 268, 257, 244, 232],
        [489, 452, 420, 390, 360, 332],
        [7.70, 7.62, 7.55, 7.46, 7.38, 7.28],
        [55.2, 49.8, 44.5, 39.8, 34.8, 29.4]
      )
    },
    {
      machineId: "star_hanahana_30",
      machineName: "スターハナハナ-30",
      shortName: "スター",
      accent: "#e8ad20",
      focus: "REG確率、フェザーランプ、BIG中スイカ",
      features: { regWatermelon: false },
      specs: settings(
        [270, 262, 252, 240, 229, 218],
        [387, 354, 322, 293, 267, 242],
        [7.75, 7.66, 7.57, 7.47, 7.36, 7.25],
        [50, 45, 41, 37, 34, 31]
      )
    },
    {
      machineId: "dragon_hanahana_senko_30",
      machineName: "ドラゴンハナハナ〜閃光〜-30",
      shortName: "ドラゴン",
      accent: "#287dce",
      focus: "フェザーランプ、REG中サイドランプ、BIG中スイカ",
      features: { regWatermelon: false },
      specs: settings(
        [256, 246, 235, 224, 212, 199],
        [642, 585, 537, 489, 442, 399],
        [7.78, 7.68, 7.58, 7.48, 7.37, 7.26],
        [54, 48, 43, 39, 35, 31]
      )
    },
    {
      machineId: "hanahana_houou_tensho_30",
      machineName: "ハナハナホウオウ〜天翔〜-30",
      shortName: "鳳凰天翔",
      accent: "#9e4ec5",
      focus: "REG中サイドランプとBIG・REG終了時鳳玉ランプ",
      features: { regWatermelon: false },
      // Intermediate settings are interpolated from published setting 1/6 occurrence anchors.
      lampOccurrenceRates: {
        "BIG終了時": [0.125, 0.173, 0.221, 0.269, 0.316, 0.364],
        "REG終了時": [0.005, 0.044, 0.083, 0.122, 0.161, 0.200]
      },
      specs: settings(
        [297, 284, 273, 262, 249, 236],
        [496, 458, 425, 397, 366, 337],
        [7.74, 7.65, 7.56, 7.47, 7.38, 7.29],
        [51, 46, 42, 38, 35, 32]
      )
    },
    {
      machineId: "new_king_hanahana_30",
      machineName: "ニューキングハナハナ-30",
      shortName: "ニューキング",
      accent: "#1f9875",
      focus: "BIG中サイドランプとBIG・REG終了時トップランプ",
      features: { regWatermelon: true },
      specs: settings(
        [303, 293, 281, 268, 255, 234],
        [504, 474, 439, 407, 374, 336],
        [7.48, 7.42, 7.39, 7.31, 7.25, 7.19],
        [54.86, 42.21, 41.74, 37.57, 33.93, 32.14]
      )
    }
  ];

  const lampSignals = [
    ...sideLamp("king_hanahana_30"),
    ...highLamp("king_hanahana_30", "フェザーランプ", "BIG終了時", "BIG"),
    ...highLamp("king_hanahana_30", "フェザーランプ", "REG終了時", "REG"),
    ...sideLamp("star_hanahana_30"),
    ...highLamp("star_hanahana_30", "フェザーランプ", "BIG終了時", "BIG"),
    ...highLamp("star_hanahana_30", "フェザーランプ", "REG終了時", "REG"),
    ...sideLamp("dragon_hanahana_senko_30"),
    ...highLamp("dragon_hanahana_senko_30", "フェザーランプ", "BIG終了時", "BIG"),
    ...highLamp("dragon_hanahana_senko_30", "フェザーランプ", "REG終了時", "REG"),
    ...sideLamp("hanahana_houou_tensho_30"),
    ...highLamp("hanahana_houou_tensho_30", "鳳玉ランプ", "BIG終了時", "BIG", {
      青: { weight: 1.2 }, 黄: { weight: 1.5 }, 緑: { weight: 2 }, 赤: { weight: 2.5 }, 虹: { weight: 3.2 }
    }),
    ...highLamp("hanahana_houou_tensho_30", "鳳玉ランプ", "REG終了時", "REG", {
      青: { weight: 1.2 }, 黄: { weight: 1.5 }, 緑: { weight: 2 }, 赤: { weight: 2.5 }, 虹: { weight: 3.2 }
    }),
    ...sideLamp("new_king_hanahana_30", "BIG中", "BIG"),
    ...highLamp("new_king_hanahana_30", "トップランプ", "BIG終了時", "BIG"),
    ...highLamp("new_king_hanahana_30", "トップランプ", "REG終了時", "REG")
  ];

  const reachEyes = [
    { id: "reach_cherry_next_game", name: "チェリー後次ゲームリーチ目", description: "チェリー成立の次ゲームに出現しやすいボーナス察知用カテゴリ。", occurrenceTiming: "チェリー成立の次ゲーム", isBigLikely: false },
    { id: "reach_hana_eye", name: "ハナハナ目", description: "ボーナス告知前に出現する可能性があるシリーズ特有のリーチ目。", occurrenceTiming: "通常時または次ゲーム告知前", isBigLikely: false },
    { id: "reach_big_likely", name: "BIG期待リーチ目", description: "BIGに期待できる停止形を記録するカテゴリ。", occurrenceTiming: "通常時", isBigLikely: true },
    { id: "reach_custom", name: "ユーザー登録リーチ目", description: "写真やメモで自由に登録するカテゴリ。", occurrenceTiming: "任意", isBigLikely: false }
  ];

  const commonPremium = ["メラメラ点滅", "ビリビリ点滅", "ターンフラッシュ", "ねずみ花火点滅", "UFO点滅", "バサバサ点滅", "フリーズ", "SPプレミアム音"];
  const premiumByMachine = {
    king_hanahana_30: ["くるくるターン", "五月雨フラッシュ", ...commonPremium, "SPテンパイ音", "ピンク7フリーズ", "白7フリーズ", "バウンドストップ", "バックライトフラッシュ", "Vフラッシュ"],
    star_hanahana_30: commonPremium,
    dragon_hanahana_senko_30: ["ストロボフラッシュ", ...commonPremium],
    hanahana_houou_tensho_30: ["プレミアム点滅", "フリーズ", "トップパネル点灯", "鳳玉ランプフラッシュ", "SPプレミアム音"],
    new_king_hanahana_30: commonPremium
  };

  const premiumDetails = {
    "メラメラ点滅": ["点滅系", "炎のようにメラメラと点滅する光り方。"],
    "ビリビリ点滅": ["点滅系", "電気が走るように細かく点滅する光り方。"],
    "ターンフラッシュ": ["回転系", "光が回転するように見える演出。"],
    "ねずみ花火点滅": ["回転系", "ねずみ花火のように光が回る演出。"],
    "UFO点滅": ["点滅系", "光が不規則に移動するように見える演出。"],
    "バサバサ点滅": ["点滅系", "羽ばたくように明暗を繰り返す演出。"],
    "フリーズ": ["フリーズ系", "レバーON時などに操作停止を伴う演出。"],
    "SPプレミアム音": ["サウンド系", "通常とは異なるプレミアムサウンド。"]
  };

  const exported = { machines, lampSignals, reachEyes, premiumByMachine, premiumDetails };
  if (typeof module === "object" && module.exports) module.exports = exported;
  if (typeof window !== "undefined") window.HANA_DATA = exported;
})();
