var JDL = (function () {
  function settings(values) {
    return [1, 2, 3, 4, 5, 6].map((settingNo, index) => ({
      settingNo,
      bigDenominator: values?.[index]?.bigDenominator ?? null,
      regDenominator: values?.[index]?.regDenominator ?? null,
      combinedDenominator: values?.[index]?.combinedDenominator ?? null,
      grapeDenominator: values?.[index]?.grapeDenominator ?? null,
      standaloneRegDenominator: values?.[index]?.standaloneRegDenominator ?? null,
      cherryRegDenominator: values?.[index]?.cherryRegDenominator ?? null,
      nonBonusCherryDenominator: values?.[index]?.nonBonusCherryDenominator ?? null,
      payoutRate: values?.[index]?.payoutRate ?? null
    }));
  }

  const premiumTypeLabels = {
    lamp: "ランプ系",
    sound: "音系",
    stop: "リール系",
    freeze: "フリーズ系",
    panel: "パネル系",
    hidden: "隠し系",
    timing: "告知タイミング系",
    contradiction: "違和感系",
    character: "キャラ系",
    other: "その他"
  };

  const premiumTypeOptions = [
    { value: "all", label: "すべて" },
    { value: "lamp", label: premiumTypeLabels.lamp },
    { value: "sound", label: premiumTypeLabels.sound },
    { value: "stop", label: premiumTypeLabels.stop },
    { value: "freeze", label: premiumTypeLabels.freeze },
    { value: "panel", label: premiumTypeLabels.panel },
    { value: "hidden", label: premiumTypeLabels.hidden },
    { value: "timing", label: premiumTypeLabels.timing },
    { value: "contradiction", label: premiumTypeLabels.contradiction },
    { value: "character", label: premiumTypeLabels.character }
  ];

  const proofDifficultyLabels = {
    easy: "写真や見た目で判別しやすい",
    normal: "状況によって判別できる",
    hard: "音や一瞬の違和感中心で写真では残しにくい"
  };

  function p(id, name, type, description, occurrenceTiming, identificationPoint, proofDifficulty, isSoundPremium, isPhotoProofPossible, caution) {
    return { id, name, type, description, occurrenceTiming, identificationPoint, proofDifficulty, isSoundPremium, isPhotoProofPossible, caution };
  }

  function premium(machineId, machineName, item) {
    return {
      id: item.id,
      machineId,
      machineName,
      name: item.name,
      type: item.type || "other",
      category: item.type || "other",
      description: item.description || null,
      occurrenceTiming: item.occurrenceTiming || null,
      identificationPoint: item.identificationPoint || null,
      proofDifficulty: item.proofDifficulty || "normal",
      isSoundPremium: Boolean(item.isSoundPremium),
      isPhotoProofPossible: Boolean(item.isPhotoProofPossible),
      caution: item.caution || ""
    };
  }

  function premiumList(machineId, machineName, items) {
    return items.map((item) => premium(machineId, machineName, item));
  }

  function placeholderPremiums(machineId, machineName) {
    return [
      premium(machineId, machineName, p(`${machineId}-lamp-1`, "プレミア演出A（仮）", "lamp", "公式情報確認後に差し替える仮プレミアです。", "未設定", "ランプの変化を確認します。", "normal", false, true, "正確な名称と条件は後から公式情報で差し替えてください。")),
      premium(machineId, machineName, p(`${machineId}-sound-1`, "特殊ボーナス音（仮）", "sound", "公式情報確認後に差し替える仮の音系プレミアです。", "未設定", "通常と異なる音を確認します。", "hard", true, false, "音系のため、発生状況をメモに残してください。"))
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
      judgmentNote: options.judgmentNote || "入力できる公表・調査スペックだけを設定推測に使用します。",
      settings: settings(options.settings),
      premiums: options.premiums || placeholderPremiums(id, name)
    };
  }

  const machines = [
    machineSpec("my-juggler-v", "マイジャグラーV", {
      bigPayout: 240,
      regPayout: 96,
      grapePayout: 8,
      judgmentNote: "単独REGの設定差が大きい機種です。REGの当選契機とブドウを重視して判別します。",
      settings: [
        { bigDenominator: 273.1, regDenominator: 409.6, combinedDenominator: 163.8, grapeDenominator: 5.90, standaloneRegDenominator: 655.360, cherryRegDenominator: 1092.267, nonBonusCherryDenominator: 35.851, payoutRate: 97.0 },
        { bigDenominator: 270.8, regDenominator: 385.5, combinedDenominator: 159.1, grapeDenominator: 5.85, standaloneRegDenominator: 595.782, cherryRegDenominator: 1092.267, nonBonusCherryDenominator: 35.851, payoutRate: 98.0 },
        { bigDenominator: 266.4, regDenominator: 336.1, combinedDenominator: 148.6, grapeDenominator: 5.80, standaloneRegDenominator: 496.485, cherryRegDenominator: 1040.254, nonBonusCherryDenominator: 34.657, payoutRate: 99.9 },
        { bigDenominator: 254.0, regDenominator: 290.0, combinedDenominator: 135.4, grapeDenominator: 5.78, standaloneRegDenominator: 404.543, cherryRegDenominator: 1024.000, nonBonusCherryDenominator: 33.574, payoutRate: 102.8 },
        { bigDenominator: 240.1, regDenominator: 268.6, combinedDenominator: 126.8, grapeDenominator: 5.76, standaloneRegDenominator: 390.095, cherryRegDenominator: 862.316, nonBonusCherryDenominator: 33.352, payoutRate: 105.3 },
        { bigDenominator: 229.1, regDenominator: 229.1, combinedDenominator: 114.6, grapeDenominator: 5.66, standaloneRegDenominator: 327.680, cherryRegDenominator: 762.047, nonBonusCherryDenominator: 33.032, payoutRate: 109.4 }
      ],
      premiums: premiumList("my-juggler-v", "マイジャグラーV", [
        p("my5_crystal_gogo", "クリスタルGOGO!", "lamp", "GOGO!ランプが通常とは異なるクリスタル風の光り方をするプレミア演出。", "ボーナス告知時", "通常のGOGO!ランプとは違い、透明感のある特殊な光り方になる。", "normal", false, true, "店内照明や反射で通常点灯と見間違える可能性がある。"),
        p("my5_neon_gogo", "ネオンGOGO!", "lamp", "GOGO!ランプがネオン風の特殊な見た目で点灯するプレミア演出。", "ボーナス告知時", "通常点灯よりもネオン看板のような光り方に見える。", "normal", false, true, "写真では色味が変わる場合があるため、メモも残すとよい。"),
        p("my5_trappy_touch", "トラっぴタッチ", "character", "トラっぴに関する特殊なタッチ演出が発生するプレミア演出。", "告知時または特定操作時", "通常演出とは異なるトラっぴ関連の反応を確認する。", "hard", false, false, "一瞬の演出になりやすいため、達成登録は自己申告とメモ中心にする。"),
        p("my5_chance_change", "CHANCE変化", "lamp", "GOGO!ランプ内のCHANCE部分が通常とは異なる見た目に変化するプレミア演出。", "ボーナス告知時", "CHANCE文字の色や見た目が通常点灯と異なる。", "normal", false, true, "通常点灯との違いが分かりづらい場合がある。"),
        p("my5_gizagiza_change", "ギザギザ変化", "lamp", "GOGO!ランプ周辺がギザギザした特殊な見た目に変化するプレミア演出。", "ボーナス告知時", "ランプの縁や光り方が通常よりギザギザした見た目になる。", "normal", false, true, "写真の角度によって分かりにくい場合がある。"),
        p("my5_step_up", "ステップアップ", "lamp", "GOGO!ランプが段階的に変化するプレミア演出。", "ボーナス告知時", "一度に点灯するのではなく、段階的な変化を伴う。", "hard", false, false, "動きのある演出なので写真だけでは判別しにくい。"),
        p("my5_nikukyu_mabataki", "肉球瞬き", "lamp", "肉球部分が瞬くように光るプレミア演出。", "ボーナス告知時", "肉球部分が一瞬点滅するような動きを確認する。", "hard", false, false, "一瞬の変化なので見逃しやすい。")
      ])
    }),
    machineSpec("im-juggler-ex", "ネオアイムジャグラーEX", {
      bigPayout: 252,
      regPayout: 96,
      grapePayout: 7,
      judgmentNote: "REG合算を最重視します。BIGの設定差は小さく、ブドウは設定6だけが良い特徴があります。",
      settings: [
        { bigDenominator: 273.1, regDenominator: 439.8, combinedDenominator: 168.5, grapeDenominator: 6.024, standaloneRegDenominator: 636.272, cherryRegDenominator: 1424.696, nonBonusCherryDenominator: 38.036, payoutRate: 97.0 },
        { bigDenominator: 269.7, regDenominator: 399.6, combinedDenominator: 161.0, grapeDenominator: 6.024, standaloneRegDenominator: 569.878, cherryRegDenominator: 1337.469, nonBonusCherryDenominator: 38.102, payoutRate: 98.0 },
        { bigDenominator: 269.7, regDenominator: 331.0, combinedDenominator: 148.6, grapeDenominator: 6.024, standaloneRegDenominator: 471.482, cherryRegDenominator: 1110.780, nonBonusCherryDenominator: 38.325, payoutRate: 99.5 },
        { bigDenominator: 259.0, regDenominator: 315.1, combinedDenominator: 142.2, grapeDenominator: 6.024, standaloneRegDenominator: 445.823, cherryRegDenominator: 1074.361, nonBonusCherryDenominator: 38.483, payoutRate: 101.1 },
        { bigDenominator: 259.0, regDenominator: 255.0, combinedDenominator: 128.5, grapeDenominator: 6.024, standaloneRegDenominator: 362.077, cherryRegDenominator: 862.316, nonBonusCherryDenominator: 38.825, payoutRate: 103.3 },
        { bigDenominator: 255.0, regDenominator: 255.0, combinedDenominator: 127.5, grapeDenominator: 5.848, standaloneRegDenominator: 362.077, cherryRegDenominator: 862.316, nonBonusCherryDenominator: 38.825, payoutRate: 105.5 }
      ],
      premiums: premiumList("im-juggler-ex", "ネオアイムジャグラーEX", [
        p("neoim_chance_rainbow", "CHANCEレインボー点灯", "lamp", "GOGO!ランプ内のCHANCE部分がレインボーに点灯するプレミア演出。", "先告知または後告知時", "CHANCE文字が通常色ではなくレインボーに光る。", "easy", false, true, "レインボーの見え方は写真の写り方で変わる場合がある。"),
        p("neoim_gogo_only", "GOGO!のみ点灯", "lamp", "CHANCE部分が消灯したまま、GOGO!部分のみが点灯するプレミア演出。", "ボーナス告知時", "通常はCHANCEとGOGO!が一体で見えるが、GOGO!だけが光っている。", "easy", false, true, "角度や反射でCHANCE部分が見えにくいだけの場合と区別する。"),
        p("neoim_chance_only", "CHANCEのみ点灯", "lamp", "GOGO!部分ではなくCHANCE部分のみが先に点灯するプレミア演出。", "レバーON時など", "GOGO!ではなくCHANCE側だけが点灯している状態を確認する。", "normal", false, true, "点灯タイミングが短い場合がある。"),
        p("neoim_gogo_delay", "GOGO!遅れ点灯", "timing", "CHANCE部分などが先に点灯し、少し遅れてGOGO!部分が点灯するプレミア演出。", "第3停止後などの告知時", "GOGO!の点灯が通常より一瞬遅れる。", "hard", false, false, "一瞬の違和感なので写真では判別しにくい。"),
        p("neoim_chance_delay", "CHANCE遅れ点灯", "timing", "GOGO!部分が先に点灯し、少し遅れてCHANCE部分が点灯するプレミア演出。", "第3停止後などの告知時", "CHANCEの点灯だけが遅れて見える。", "hard", false, false, "短い違和感演出のため自己申告登録向き。"),
        p("neoim_character_marokichi", "告知キャラプレミアム：まろ吉", "character", "GOGO!ランプ周辺にキャラクターのまろ吉が出現するプレミア演出。", "ボーナス告知時", "ランプ周辺に通常は出ないキャラクターが浮かび上がる。", "normal", false, true, "キャラの位置や光り方を確認して登録する。"),
        p("neoim_character_oppo_chusuke", "告知キャラプレミアム：オっぽ&チュー助", "character", "GOGO!ランプ周辺にオっぽやチュー助などのキャラクターが出現するプレミア演出。", "ボーナス告知時", "ランプ周辺にキャラクターのシルエットや光り方が見える。", "normal", false, true, "通常の反射と見間違えないよう注意する。"),
        p("neoim_delay_gako", "遅れガコッ!", "sound", "GOGO!ランプ点灯後、通常より遅れてガコッ音が鳴るプレミア演出。", "第3停止ボタンを離した後など", "点灯タイミングと告知音のタイミングがズレている。", "hard", true, false, "音系のため写真では証拠を残しにくい。メモ推奨。"),
        p("neoim_timing_gap", "告知タイミングのズレ", "timing", "通常の告知タイミングとは異なるタイミングで点灯や音が発生するプレミア演出。", "レバーON時、第3停止後など", "普段と違うタイミングで告知が発生する。", "hard", false, false, "発生状況をメモに残すとよい。"),
        p("neoim_blink", "瞬き", "lamp", "GOGO!ランプが瞬くように一瞬変化するプレミア演出。", "ボーナス告知時", "点灯後または点灯時にランプが一瞬まばたきする。", "hard", false, false, "一瞬のため見逃しやすい。"),
        p("neoim_fanfare", "レバーONファンファーレ", "sound", "レバーON時に通常とは異なるファンファーレ音が発生するプレミア演出。", "レバーON時", "通常の始動音ではなくファンファーレが鳴る。", "hard", true, false, "音のみのため自己申告とメモ中心で登録する。"),
        p("neoim_tenpai_sound_contradiction", "テンパイ音矛盾", "contradiction", "テンパイ状況とテンパイ音の発生が通常と矛盾するプレミア演出。", "ボーナス図柄テンパイ時または非テンパイ時", "7がテンパイしていないのにテンパイ音が鳴る、またはテンパイしているのに音が鳴らない。", "hard", true, false, "出目と音の両方を覚えてメモに残す。"),
        p("neoim_strong_gako", "強ガコッ!", "sound", "通常より大きい、または強いガコッ音が発生するプレミア演出。", "告知時", "通常のガコッ音より明らかに強い音が鳴る。", "hard", true, false, "ホールの音量環境によって判断が難しい場合がある。"),
        p("neoim_all_silent", "全無音", "sound", "通常発生する音が鳴らず、無音状態になるプレミア演出。", "ゲーム開始時や告知時", "通常なら鳴るはずの音が鳴らない。", "hard", true, false, "周囲の音で分かりにくい場合がある。"),
        p("neoim_hidden_character", "隠れキャラ", "hidden", "通常は見えない隠れキャラが特定条件で出現するプレミア演出。", "ボーナス告知時や特定ゲーム時", "ランプ周辺や筐体の一部に隠れキャラが出現する。", "normal", false, true, "出現位置を確認し、必要ならメモを残す。")
      ])
    }),
    machineSpec("funky-juggler-2", "ファンキージャグラー2", {
      bigPayout: 240,
      regPayout: 96,
      grapePayout: 8,
      judgmentNote: "単独REGの設定差が大きい機種です。単独REGとブドウを中心に、BIGも補助材料として使います。",
      settings: [
        { bigDenominator: 266.4, regDenominator: 439.8, combinedDenominator: 165.9, grapeDenominator: 5.94, standaloneRegDenominator: 630.154, cherryRegDenominator: 1456.356, payoutRate: 97.0 },
        { bigDenominator: 259.0, regDenominator: 407.1, combinedDenominator: 158.3, grapeDenominator: 5.92, standaloneRegDenominator: 585.143, cherryRegDenominator: 1337.469, payoutRate: 98.5 },
        { bigDenominator: 256.0, regDenominator: 366.1, combinedDenominator: 150.7, grapeDenominator: 5.88, standaloneRegDenominator: 512.000, cherryRegDenominator: 1285.020, payoutRate: 99.8 },
        { bigDenominator: 249.2, regDenominator: 322.8, combinedDenominator: 140.6, grapeDenominator: 5.83, standaloneRegDenominator: 448.877, cherryRegDenominator: 1149.754, payoutRate: 102.0 },
        { bigDenominator: 240.1, regDenominator: 299.3, combinedDenominator: 133.2, grapeDenominator: 5.76, standaloneRegDenominator: 404.543, cherryRegDenominator: 1149.754, payoutRate: 104.3 },
        { bigDenominator: 219.9, regDenominator: 262.1, combinedDenominator: 119.6, grapeDenominator: 5.67, standaloneRegDenominator: 352.344, cherryRegDenominator: 1024.000, payoutRate: 109.0 }
      ],
      premiums: premiumList("funky-juggler-2", "ファンキージャグラー2", [
        p("fj2_tenpai_lets_go", "テンパイレッツゴー", "sound", "7テンパイ時に「レッツゴー!!」の音声とともにGOGO!ランプが激しく点滅するプレミア演出。", "7図柄テンパイ時", "テンパイ時に専用音声と激しい点滅が発生する。", "hard", true, false, "音声演出なので写真では判別しにくい。"),
        p("fj2_gako_bazooka", "ガコバズーカ", "sound", "中段チェリー出現時にカウントダウンが始まり、カウント0でガコバズーカが発生するプレミア演出。", "中段チェリー出現時", "リール下のセグなどでカウントダウンが発生する。", "normal", true, false, "演出の流れをメモに残すとよい。"),
        p("fj2_marokichi_machinegun", "まろ吉マシンガン", "character", "GOGO!ランプ点灯後、次ゲーム以降のリプレイ成立時にまろ吉の鳴き声と激しい点滅が発生するプレミア演出。", "GOGO!点灯後のリプレイ成立時", "まろ吉の鳴き声とランプの激しい点滅を確認する。", "hard", true, false, "音と動きの演出なので自己申告登録向き。"),
        p("fj2_sp_drift_stop", "SPドリフトストップ", "stop", "通常とは異なる派手なドリフトストップが発生するプレミア演出。", "リール停止時", "リール停止の挙動が通常より大きく特殊に見える。", "hard", false, false, "動きのある演出なので写真では残しにくい。"),
        p("fj2_gogo_electric_blink", "GOGO!エレキ点滅", "lamp", "GOGO!ランプがエレキ風に点滅するプレミア演出。", "ボーナス告知時", "通常点灯ではなく、電気が走るような点滅をする。", "hard", false, false, "点滅演出のため静止画では判断しにくい。"),
        p("fj2_gako_machinegun", "ガコマシンガン", "sound", "ガコッ音が連続するような特殊告知音のプレミア演出。", "告知時", "通常の単発ガコッではなく、連続的な音が発生する。", "hard", true, false, "音系のためメモを残すこと。"),
        p("fj2_drift_kokuchi", "ドリフト告知", "stop", "ドリフトするようなリール挙動とともに告知が発生するプレミア演出。", "リール停止時または告知時", "リールの止まり方に独特の違和感がある。", "hard", false, false, "動きが中心なので自己申告向き。"),
        p("fj2_drift_stop", "ドリフトストップ", "stop", "リールが通常とは異なるドリフト風の動きで停止するプレミア演出。", "リール停止時", "通常停止とは違う滑るような停止挙動を確認する。", "hard", false, false, "一瞬のリール挙動なので見逃しやすい。"),
        p("fj2_7seg", "7セグ", "lamp", "リール下などの7セグ表示に特殊な演出が発生するプレミア演出。", "告知時または特定役成立時", "通常とは異なる7セグ表示を確認する。", "normal", false, true, "表示の内容をメモに残すとよい。")
      ])
    }),
    machineSpec("ultra-miracle-juggler", "ウルトラミラクルジャグラー", {
      judgmentNote: "REGとBIGの両方に設定差があります。単独REG・チェリー重複REG・非重複チェリーも入力時に判別へ使用します。",
      settings: [
        { bigDenominator: 267.5, regDenominator: 425.6, combinedDenominator: 164.3, grapeDenominator: 5.93, standaloneRegDenominator: 595.782, cherryRegDenominator: 1489.455, nonBonusCherryDenominator: 35.540, payoutRate: 97.0 },
        { bigDenominator: 261.1, regDenominator: 402.1, combinedDenominator: 158.3, grapeDenominator: 5.93, standaloneRegDenominator: 546.133, cherryRegDenominator: 1524.093, nonBonusCherryDenominator: 35.540, payoutRate: 98.1 },
        { bigDenominator: 256.0, regDenominator: 350.5, combinedDenominator: 147.9, grapeDenominator: 5.93, standaloneRegDenominator: 489.075, cherryRegDenominator: 1236.528, nonBonusCherryDenominator: 34.860, payoutRate: 99.8 },
        { bigDenominator: 242.7, regDenominator: 322.8, combinedDenominator: 138.6, grapeDenominator: 5.93, standaloneRegDenominator: 436.907, cherryRegDenominator: 1236.528, nonBonusCherryDenominator: 34.786, payoutRate: 102.1 },
        { bigDenominator: 233.2, regDenominator: 297.9, combinedDenominator: 130.8, grapeDenominator: 5.87, standaloneRegDenominator: 414.785, cherryRegDenominator: 1057.032, nonBonusCherryDenominator: 34.133, payoutRate: 104.5 },
        { bigDenominator: 216.3, regDenominator: 277.7, combinedDenominator: 121.6, grapeDenominator: 5.81, standaloneRegDenominator: 378.821, cherryRegDenominator: 1040.254, nonBonusCherryDenominator: 33.437, payoutRate: 108.1 }
      ],
      premiums: premiumList("ultra-miracle-juggler", "ウルトラミラクルジャグラー", [
        p("umj_aurora", "オーロラ", "lamp", "各停止ボタンごとに、ほうき星ランプがオーロラのように光るプレミア演出。", "各停止ボタン操作時", "ほうき星ランプが通常とは違い、オーロラのような光り方をする。", "normal", false, true, "光の変化を見逃さないよう注意する。"),
        p("umj_broom_star_lamp", "ほうき星ランプ点灯", "lamp", "次ゲームBET時に、ほうき星ランプがレインボーに変化するプレミア演出。", "次ゲームBET時", "BET後にほうき星ランプが虹色に変化する。", "easy", false, true, "次ゲームBET時の変化なので、ボーナス告知後も注目する。"),
        p("umj_shooting_star", "流れ星", "lamp", "ほうき星ランプから流れ星が発生し、GOGO!ランプが点灯するプレミア演出。", "ボーナス告知時", "ほうき星ランプから流れるような光の演出が発生する。", "hard", false, false, "動きのある演出なので写真だけでは分かりにくい。"),
        p("umj_gogo_absorb", "GOGO!ランプ吸収", "lamp", "GOGO!ランプが、ほうき星ランプの光を吸収するように見えるプレミア演出。", "ボーナス告知時", "ほうき星ランプとGOGO!ランプの光が連動するように見える。", "hard", false, false, "光の動きが中心なのでメモも残す。"),
        p("umj_reel_stop_contradiction", "リール停止矛盾", "contradiction", "押した停止ボタンとは異なるリールが停止するプレミア演出。", "停止ボタン操作時", "左停止ボタンを押したのに右リールが止まるなど、操作と停止リールが矛盾する。", "hard", false, false, "一瞬の違和感のため、発生状況をメモする。"),
        p("umj_hidden_lamp", "隠しランプ点灯", "hidden", "GOGO!ランプ点灯の次ゲームで、リール左上の隠しランプが点灯するプレミア演出。", "GOGO!ランプ点灯の次ゲーム", "リール左上の隠しランプが点灯する。", "normal", false, true, "次ゲームの隠しランプを見逃さない。"),
        p("umj_voice_freeze", "音声フリーズ", "freeze", "フリーズ発生時に、タイミングに応じてさまざまなボイスが発生するプレミア演出。", "フリーズ発生時", "リールが止まるようなフリーズとボイスを確認する。", "hard", true, false, "音とフリーズの組み合わせなので自己申告向き。"),
        p("umj_bekotan_freeze", "ベコたんフリーズ", "freeze", "壮大な曲とともにリールが逆回転し、ベコたんの鳴き声が発生するプレミア演出。", "フリーズ発生時", "リール逆回転、楽曲、ベコたんの鳴き声を確認する。", "hard", true, false, "動画でないと証拠を残しにくいため、アプリでは自己申告中心にする。")
      ])
    }),
    machineSpec("mister-juggler", "ミスタージャグラー", {
      judgmentNote: "REGとブドウを中心に判別します。単独REGの内訳は使用せず、非重複チェリーは入力時に補助材料として使用します。",
      settings: [
        { bigDenominator: 268.6, regDenominator: 374.5, combinedDenominator: 156.4, grapeDenominator: 6.29, cherryRegDenominator: 1638.400, nonBonusCherryDenominator: 40.010, payoutRate: 97.0 },
        { bigDenominator: 267.5, regDenominator: 354.2, combinedDenominator: 152.4, grapeDenominator: 6.22, cherryRegDenominator: 1598.439, nonBonusCherryDenominator: 39.503, payoutRate: 98.0 },
        { bigDenominator: 260.1, regDenominator: 331.0, combinedDenominator: 145.6, grapeDenominator: 6.15, cherryRegDenominator: 1560.381, nonBonusCherryDenominator: 39.010, payoutRate: 99.8 },
        { bigDenominator: 249.2, regDenominator: 291.3, combinedDenominator: 134.3, grapeDenominator: 6.09, cherryRegDenominator: 1456.356, nonBonusCherryDenominator: 38.505, payoutRate: 102.7 },
        { bigDenominator: 240.9, regDenominator: 257.0, combinedDenominator: 124.4, grapeDenominator: 6.02, cherryRegDenominator: 1365.333, nonBonusCherryDenominator: 37.992, payoutRate: 105.5 },
        { bigDenominator: 237.4, regDenominator: 237.4, combinedDenominator: 118.7, grapeDenominator: 5.96, cherryRegDenominator: 1337.469, nonBonusCherryDenominator: 37.492, payoutRate: 107.3 }
      ],
      premiums: premiumList("mister-juggler", "ミスタージャグラー", [
        p("mr_lever_on_blackout", "レバーON消灯", "panel", "レバーON時に上下のパネルが消灯するプレミア演出。", "レバーON時", "ゲーム開始時に筐体パネルが消える。", "hard", false, false, "一瞬の消灯なので写真では残しにくい。"),
        p("mr_all_blackout", "全消灯", "panel", "第3停止ボタンを離した瞬間に、パネルが全消灯するプレミア演出。", "第3停止ボタンを離した瞬間", "筐体全体のパネルが消える。", "normal", false, true, "消灯後に写真を撮れる場合もあるが、店舗ルールに従う。"),
        p("mr_lower_panel_blackout", "下パネル消灯", "panel", "第1〜第3停止ボタンのいずれかで下パネルが消灯するプレミア演出。", "停止ボタン操作時", "下パネルだけが消灯する。", "normal", false, true, "全消灯と区別する。"),
        p("mr_juggler_lamp_blackout", "JUGGLERランプ消灯", "lamp", "リール停止ごとにJUGGLERランプが消灯するプレミア演出。", "リール停止時", "停止操作に合わせてJUGGLERランプが消灯する。", "hard", false, false, "動きのある演出なので写真だけでは判別しにくい。"),
        p("mr_flash", "Mr.フラッシュ", "lamp", "第3停止ボタンを離した瞬間に、Mr.フラッシュが発生するプレミア演出。", "第3停止ボタンを離した瞬間", "Mr.に関する専用フラッシュを確認する。", "hard", false, false, "一瞬のフラッシュなので見逃しやすい。"),
        p("mr_strange_tenpai", "違和感テンパイ", "contradiction", "7図柄テンパイ以外の出目でテンパイ音が発生するプレミア演出。", "テンパイ時または非テンパイ時", "出目とテンパイ音が矛盾している。", "hard", true, false, "出目と音をセットでメモに残す。"),
        p("mr_payout_sound_change", "払い出し音変化", "sound", "ピエロまたはチェリーの払い出し音が通常とは異なる音に変化するプレミア演出。", "小役払い出し時", "払い出し音がいつもと違う音になる。", "hard", true, false, "音系のため自己申告とメモ中心で登録する。")
      ])
    }),
    machineSpec("juggler-girls-ss", "ジャグラーガールズSS", {
      judgmentNote: "REG・BIG・ブドウに加え、入力時はREG当選契機と非重複チェリーも判別へ使用します。",
      settings: [
        { bigDenominator: 273.1, regDenominator: 381.0, combinedDenominator: 159.1, grapeDenominator: 5.98, standaloneRegDenominator: 520.127, cherryRegDenominator: 1424.696, nonBonusCherryDenominator: 33.608, payoutRate: 97.0 },
        { bigDenominator: 270.8, regDenominator: 350.5, combinedDenominator: 152.8, grapeDenominator: 5.98, standaloneRegDenominator: 481.882, cherryRegDenominator: 1285.020, nonBonusCherryDenominator: 33.505, payoutRate: 97.9 },
        { bigDenominator: 260.1, regDenominator: 316.6, combinedDenominator: 142.8, grapeDenominator: 5.98, standaloneRegDenominator: 436.907, cherryRegDenominator: 1149.754, nonBonusCherryDenominator: 33.301, payoutRate: 99.9 },
        { bigDenominator: 250.1, regDenominator: 281.3, combinedDenominator: 132.4, grapeDenominator: 5.98, standaloneRegDenominator: 397.188, cherryRegDenominator: 963.765, nonBonusCherryDenominator: 33.200, payoutRate: 102.1 },
        { bigDenominator: 243.6, regDenominator: 270.8, combinedDenominator: 128.3, grapeDenominator: 5.88, standaloneRegDenominator: 383.251, cherryRegDenominator: 923.042, nonBonusCherryDenominator: 33.099, payoutRate: 104.0 },
        { bigDenominator: 226.0, regDenominator: 252.1, combinedDenominator: 119.2, grapeDenominator: 5.83, standaloneRegDenominator: 358.120, cherryRegDenominator: 851.117, nonBonusCherryDenominator: 32.900, payoutRate: 107.5 }
      ],
      premiums: premiumList("juggler-girls-ss", "ジャグラーガールズSS", [
        p("jgss_saki_gako", "先告知ガコッ！", "sound", "通常より早いタイミングでガコッ音が発生するプレミア告知。", "先告知時", "レバーON時など、通常より早い段階でガコッ音が鳴る。", "hard", true, false, "音系なのでメモ登録向き。"),
        p("jgss_ato_hensoku_gako", "後告知変則ガコッ！", "sound", "後告知時に通常とは異なるタイミングやパターンでガコッ音が発生するプレミア演出。", "後告知時", "通常の後告知とは違うタイミングでガコッ音が鳴る。", "hard", true, false, "発生タイミングをメモに残す。"),
        p("jgss_tenpai_spotlight", "テンパイスポットライト", "lamp", "7図柄テンパイ時にスポットライト演出が発生するプレミア演出。", "7図柄テンパイ時", "テンパイ時にスポットライトのような光り方を確認する。", "normal", false, true, "光の演出なので店内照明の影響を受ける。"),
        p("jgss_fake_gako", "フェイクガコッ!", "sound", "告知音だけが先に発生した後、遅れて強ガコッが発生するプレミア演出。", "告知時", "最初のガコッ音のあと、遅れて強いガコッ音が発生する。", "hard", true, false, "音の流れをメモに残す。"),
        p("jgss_reel_bikkun_gako", "リールビックンガコッ!", "stop", "告知音とともに全リールが一瞬同時に停止するようなプレミア演出。", "告知時", "リールがビクッとするような挙動とガコッ音を確認する。", "hard", true, false, "リールの動きと音の複合演出なので自己申告向き。"),
        p("jgss_cherry_gako", "チェリーガコッ!", "sound", "チェリー成立時に払い出し音が告知音に変化するプレミア演出。", "チェリー成立時", "チェリー出現時の払い出し音が通常音ではなくガコッ音になる。", "hard", true, false, "出目と音をセットで記録する。"),
        p("jgss_replay_gako", "リプレイガコッ!", "sound", "リプレイ成立時に通常とは異なるガコッ音が発生するプレミア演出。", "リプレイ成立時", "リプレイ時にガコッ音が発生する。", "hard", true, false, "写真では残せないためメモ登録を推奨する。"),
        p("jgss_double_gako", "ダブルガコッ!", "sound", "告知音が2回連続で発生するプレミア演出。", "告知時", "ガコッ音が1回ではなく2回連続で鳴る。", "hard", true, false, "音系のため自己申告とメモで管理する。"),
        p("jgss_after_gako", "告知後ガコッ!", "sound", "告知発生後、さまざまなタイミングで追加のガコッ音が発生するプレミア演出。", "告知後の次ゲームや停止操作時など", "通常の告知後に追加でガコッ音が発生する。", "hard", true, false, "どのタイミングで鳴ったかをメモする。"),
        p("jgss_strong_gako", "強ガコッ！", "sound", "通常より強いガコッ音が発生するプレミア演出。", "告知時", "通常より明らかに大きい、または強い告知音が鳴る。", "hard", true, false, "ホールの音量設定によって判断しにくい場合がある。")
      ])
    }),
    machineSpec("gogo-juggler-3", "ゴーゴージャグラー3", {
      judgmentNote: "BIGの設定差が小さい機種です。REGとブドウを中心に、当選契機は補助材料として判別します。",
      settings: [
        { bigDenominator: 259.0, regDenominator: 354.2, combinedDenominator: 149.6, grapeDenominator: 6.25, standaloneRegDenominator: 471.482, cherryRegDenominator: 1424.696, nonBonusCherryDenominator: 33.403, payoutRate: 97.2 },
        { bigDenominator: 258.0, regDenominator: 332.7, combinedDenominator: 145.3, grapeDenominator: 6.20, standaloneRegDenominator: 448.877, cherryRegDenominator: 1285.020, nonBonusCherryDenominator: 33.301, payoutRate: 98.2 },
        { bigDenominator: 257.0, regDenominator: 306.2, combinedDenominator: 139.7, grapeDenominator: 6.15, standaloneRegDenominator: 417.427, cherryRegDenominator: 1149.754, nonBonusCherryDenominator: 33.200, payoutRate: 99.4 },
        { bigDenominator: 254.0, regDenominator: 268.6, combinedDenominator: 130.5, grapeDenominator: 6.07, standaloneRegDenominator: 362.077, cherryRegDenominator: 1040.254, nonBonusCherryDenominator: 33.099, payoutRate: 101.6 },
        { bigDenominator: 247.3, regDenominator: 247.3, combinedDenominator: 123.7, grapeDenominator: 6.00, standaloneRegDenominator: 330.990, cherryRegDenominator: 978.149, nonBonusCherryDenominator: 32.900, payoutRate: 103.8 },
        { bigDenominator: 234.9, regDenominator: 234.9, combinedDenominator: 117.4, grapeDenominator: 5.92, standaloneRegDenominator: 316.599, cherryRegDenominator: 910.222, nonBonusCherryDenominator: 32.801, payoutRate: 106.5 }
      ],
      premiums: premiumList("gogo-juggler-3", "ゴーゴージャグラー3", [
        p("gg3_slow_stop", "スローストップ", "stop", "第1停止時にリールがゆっくり停止するプレミア演出。", "第1停止時", "通常よりもリール停止がゆっくりに見える。", "hard", false, false, "リールの動きなので写真では残しにくい。"),
        p("gg3_yurameki", "揺らめき点灯", "lamp", "告知ランプ点灯後、光が揺らめくように見えるプレミア演出。", "告知ランプ点灯後", "ランプ内の光がふわっと揺れるように見える。", "hard", false, false, "通常点灯との違いが小さく、見逃しやすい。"),
        p("gg3_first_stop_sound_double", "第1停止音ダブり", "sound", "第1停止時に停止音が2回発生するプレミア演出。", "第1停止時", "第1停止音が二重に聞こえる。", "hard", true, false, "音系なのでメモを残す。"),
        p("gg3_three_sec_freeze", "3秒フリーズ", "freeze", "第3停止ボタンを離してから3秒間フリーズが発生するプレミア演出。", "第3停止ボタンを離した後", "停止後に操作を受け付けないような3秒間の間が発生する。", "hard", false, false, "時間経過の演出なので自己申告向き。"),
        p("gg3_instant_light", "即点灯", "lamp", "GOGO!ランプがふわっと点くのではなく、一気に点灯するプレミア演出。", "ボーナス告知時", "ランプが通常より鋭く一瞬で点灯する。", "hard", false, false, "点灯の仕方の違いなので判別が難しい場合がある。"),
        p("gg3_mowamowa_blink", "もわもわ点滅", "lamp", "告知ランプ点灯後に、ゆっくりともわもわ点滅するプレミア演出。", "告知ランプ点灯後", "ランプが一定ではなく、ゆっくり点滅する。", "hard", false, false, "静止画では判断しにくい。"),
        p("gg3_start_sound_silent", "スタート音無音", "sound", "リール始動時に通常鳴るスタート音が鳴らないプレミア演出。", "レバーON後のリール始動時", "リールが回り始めても始動音が鳴らない。", "hard", true, false, "周囲の音で分かりにくい場合がある。"),
        p("gg3_reel_slow_rotation", "リールスロー回転", "stop", "レバーON時にリールがゆっくり回転するプレミア演出。", "レバーON時", "通常よりリール始動がゆっくりに見える。", "hard", false, false, "動きのある演出なので自己申告向き。"),
        p("gg3_kirameki", "きらめき点灯", "lamp", "GOGO!ランプが一瞬だけ通常より強く輝くプレミア演出。", "ボーナス告知時", "ランプが一瞬だけ強くきらめく。", "hard", false, false, "一瞬の光なので見逃しやすい。"),
        p("gg3_hidden_tsunocchi", "隠れツノっち", "hidden", "後告知時、テンパイ時、ネジリ時など、さまざまなタイミングで隠れツノっちが出現するプレミア演出。", "後告知時、テンパイ時、ネジリ時など", "筐体やランプ周辺に隠れツノっちが出現する。", "normal", false, true, "出現タイミングが複数あるため、発生状況をメモする。")
      ])
    }),
    machineSpec("happy-juggler-v-3", "ハッピージャグラーV III", {
      judgmentNote: "チェリー重複REGの設定差が大きい機種です。ブドウは設定1〜3と4〜6の段階差も重視します。",
      settings: [
        { bigDenominator: 273.1, regDenominator: 397.2, combinedDenominator: 161.8, grapeDenominator: 6.05, standaloneRegDenominator: 682.667, cherryRegDenominator: 949.797, nonBonusCherryDenominator: 56.545, payoutRate: 97.0 },
        { bigDenominator: 270.8, regDenominator: 362.1, combinedDenominator: 154.9, grapeDenominator: 6.01, standaloneRegDenominator: 612.486, cherryRegDenominator: 885.622, nonBonusCherryDenominator: 56.545, payoutRate: 98.1 },
        { bigDenominator: 263.2, regDenominator: 332.7, combinedDenominator: 146.9, grapeDenominator: 5.98, standaloneRegDenominator: 574.877, cherryRegDenominator: 789.590, nonBonusCherryDenominator: 56.545, payoutRate: 99.9 },
        { bigDenominator: 254.0, regDenominator: 300.6, combinedDenominator: 137.7, grapeDenominator: 5.83, standaloneRegDenominator: 496.485, cherryRegDenominator: 762.047, nonBonusCherryDenominator: 56.545, payoutRate: 102.9 },
        { bigDenominator: 239.2, regDenominator: 273.1, combinedDenominator: 127.5, grapeDenominator: 5.81, standaloneRegDenominator: 455.111, cherryRegDenominator: 682.667, nonBonusCherryDenominator: 56.545, payoutRate: 105.8 },
        { bigDenominator: 226.0, regDenominator: 256.0, combinedDenominator: 120.0, grapeDenominator: 5.79, standaloneRegDenominator: 439.839, cherryRegDenominator: 612.486, nonBonusCherryDenominator: 56.545, payoutRate: 108.4 }
      ],
      premiums: premiumList("happy-juggler-v-3", "ハッピージャグラーV III", [
        p("hjv3_all_blackout", "全消灯", "panel", "GOGO!ランプが点灯し、筐体パネルが消灯するプレミア演出。", "ボーナス告知時", "筐体全体または上下パネルが消灯する。", "normal", false, true, "全消灯SPと区別する。"),
        p("hjv3_all_blackout_sp", "全消灯SP", "panel", "全消灯に加えてHAPPYランプが点灯する上位プレミア演出。", "ボーナス後55G以内などの特定条件時", "全消灯に加え、HAPPYランプの点灯を確認する。", "normal", false, true, "通常の全消灯とは別プレミアとして登録する。"),
        p("hjv3_v_rainbow", "Vレインボー", "lamp", "筐体上部のVランプがレインボーに輝くプレミア演出。", "ボーナス告知時", "上部Vランプが虹色に点灯する。", "easy", false, true, "写真ではレインボーがうまく写らない場合がある。"),
        p("hjv3_v_rainbow_sp", "VレインボーSP", "lamp", "Vレインボーの特別パターンとして発生する上位プレミア演出。", "ボーナス後55G以内などの特定条件時", "通常のVレインボーとは異なるSPパターンとして扱う。", "normal", false, true, "通常のVレインボーとは別プレミアとして管理する。"),
        p("hjv3_v_cherry_flash", "Vチェリーフラッシュ", "lamp", "チェリー関連のタイミングでVランプ周辺が特殊にフラッシュするプレミア演出。", "チェリー成立時または告知時", "Vランプ周辺の特殊なフラッシュを確認する。", "hard", false, false, "一瞬のフラッシュなので見逃しやすい。"),
        p("hjv3_flying_kokuchi", "フライング告知", "timing", "ウェイト中に始動音が発生するなど、通常より早いタイミングで告知が発生するプレミア演出。", "ウェイト中", "通常のゲーム開始タイミングより早く告知音や始動音が発生する。", "hard", true, false, "タイミングと音が中心なのでメモ登録向き。"),
        p("hjv3_reel_flying_kokuchi", "リールフライング告知", "timing", "リールの動きに関係して、通常より早いタイミングで告知が発生するプレミア演出。", "リール始動前後", "リール始動や停止のタイミングに対して告知が早く発生する。", "hard", false, false, "一瞬の違和感なので自己申告中心で登録する。"),
        p("hjv3_saki_gako", "先ガコッ！", "sound", "レバーON時にガコッ音が発生するプレミア演出。", "レバーON時", "通常より早いタイミングでガコッ音が鳴る。", "hard", true, false, "音系なので写真では判別できない。"),
        p("hjv3_hidden_oppo_slow", "隠れオっぽスロー点灯", "hidden", "隠れオっぽがゆっくり点灯するプレミア演出。", "告知時または特定タイミング", "隠れオっぽが通常とは違うスロー点灯をする。", "normal", false, true, "点灯がゆっくりなので、出現場所を確認する。"),
        p("hjv3_hidden_character", "隠れキャラ", "hidden", "特定条件で隠れキャラが出現するプレミア演出。", "告知時または特定ゲーム時", "筐体の一部に隠れキャラが出現する。", "normal", false, true, "出現場所やタイミングをメモに残す。")
      ])
    }),
    machineSpec("im-juggler-ex-ae", "アイムジャグラーEX-AE", {
      judgmentNote: "REG確率を中心に判別します。ブドウは設定6のみ差があるため、入力時は設定6の補助材料として使用します。",
      settings: [
        { bigDenominator: 287.44, regDenominator: 455.11, combinedDenominator: 176.17, grapeDenominator: 6.49, standaloneRegDenominator: 655.360, cherryRegDenominator: 1489.455, nonBonusCherryDenominator: 35.617 },
        { bigDenominator: 282.48, regDenominator: 442.81, combinedDenominator: 172.46, grapeDenominator: 6.49, standaloneRegDenominator: 630.154, cherryRegDenominator: 1489.455, nonBonusCherryDenominator: 35.617 },
        { bigDenominator: 282.48, regDenominator: 348.60, combinedDenominator: 156.04, grapeDenominator: 6.49, standaloneRegDenominator: 496.485, cherryRegDenominator: 1170.286, nonBonusCherryDenominator: 35.617 },
        { bigDenominator: 273.07, regDenominator: 321.25, combinedDenominator: 147.60, grapeDenominator: 6.49, standaloneRegDenominator: 455.111, cherryRegDenominator: 1092.267, nonBonusCherryDenominator: 35.617 },
        { bigDenominator: 273.07, regDenominator: 268.59, combinedDenominator: 135.40, grapeDenominator: 6.49, standaloneRegDenominator: 381.023, cherryRegDenominator: 910.222, nonBonusCherryDenominator: 35.617 },
        { bigDenominator: 268.59, regDenominator: 268.59, combinedDenominator: 134.30, grapeDenominator: 6.18, standaloneRegDenominator: 381.023, cherryRegDenominator: 910.222, nonBonusCherryDenominator: 35.617 }
      ],
      premiums: premiumList("im-juggler-ex-ae", "アイムジャグラーEX-AE", [
        p("ae_hidden_juggly", "隠れジャグリー", "hidden", "レバーON時にリール左上の隠れジャグリーランプが一瞬点滅するプレミア演出。", "レバーON時", "リール左上の隠れジャグリーが一瞬点滅する。", "hard", false, false, "一瞬の点滅なので見逃しやすく、写真では残しにくい。"),
        p("ae_payout_timing_gap", "払い出しタイミングのズレ", "contradiction", "チェリー出現時に第3ボタンをネジってもすぐに払い出しが発生せず、タイミングがズレるプレミア演出。", "チェリー出現時の第3停止時", "通常なら第3停止直後に払い出しが発生するが、ネジっても払い出しがない。", "hard", false, false, "かなり分かりづらい違和感演出なので、発生状況をメモに残す。")
      ])
    })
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
    standaloneRegCount: "",
    nonBonusCherryCount: "",
    diffMedals: "",
    investmentYen: "",
    returnYen: "",
    memo: ""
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
    const standaloneReg = numberValue(input.standaloneRegCount);
    const nonBonusCherry = numberValue(input.nonBonusCherryCount);
    if (gameCount < 0) errors.push("総ゲーム数は0以上で入力してください。");
    if (bigCount < 0 || regCount < 0) errors.push("BIG/REG回数は0以上で入力してください。");
    if (grape !== null && grape < 0) errors.push("ブドウ回数は0以上で入力してください。");
    if ([standaloneReg, nonBonusCherry].some((value) => value !== null && value < 0)) {
      errors.push("単独REG・チェリー回数は0以上で入力してください。");
    }
    if ([standaloneReg, nonBonusCherry].some((value) => value !== null && !Number.isInteger(value))) {
      errors.push("単独REG・チェリー回数は整数で入力してください。");
    }
    if (bigCount + regCount > gameCount) errors.push("BIG回数 + REG回数 が総ゲーム数を超えています。");
    if (standaloneReg !== null && standaloneReg > regCount) {
      errors.push("単独REG回数がREG合計を超えています。");
    }
    if (nonBonusCherry !== null && nonBonusCherry > gameCount) {
      errors.push("チェリー回数が総ゲーム数を超えています。");
    }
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

  function hasCompleteSettingData(machine, key) {
    return machine.settings.every((setting) => Number.isFinite(setting[key]) && setting[key] > 0);
  }

  function inferSettings(input, machine) {
    const gameCount = intValue(input.gameCount);
    const bigCount = intValue(input.bigCount);
    const regCount = intValue(input.regCount);
    const grapeCount = numberValue(input.grapeCount);
    const standaloneRegInput = numberValue(input.standaloneRegCount);
    const nonBonusCherryCount = numberValue(input.nonBonusCherryCount);
    if (!gameCount) return { ok: false, message: "総ゲーム数が0の場合は設定推測できません。" };
    const hasAnySpec = machine.settings.some((setting) => [
      setting.bigDenominator,
      setting.regDenominator,
      setting.grapeDenominator,
      setting.standaloneRegDenominator,
      setting.cherryRegDenominator,
      setting.nonBonusCherryDenominator
    ].some((value) => Number.isFinite(value) && value > 0));
    if (!hasAnySpec) return { ok: false, message: `${machine.name}の設定判別スペックは未登録です。` };

    const hasRegBreakdown = hasCompleteSettingData(machine, "standaloneRegDenominator")
      && hasCompleteSettingData(machine, "cherryRegDenominator");
    const useRegBreakdown = hasRegBreakdown && standaloneRegInput !== null;
    const standaloneRegCount = useRegBreakdown ? standaloneRegInput : null;
    const cherryRegCount = useRegBreakdown ? regCount - standaloneRegInput : null;
    const logs = machine.settings.map((setting) => {
      let logLikelihood = 0;
      let used = 0;
      if (setting.bigDenominator) {
        logLikelihood += logPoisson(bigCount, gameCount / setting.bigDenominator);
        used += 1;
      }
      if (useRegBreakdown) {
        logLikelihood += logPoisson(standaloneRegCount, gameCount / setting.standaloneRegDenominator);
        logLikelihood += logPoisson(cherryRegCount, gameCount / setting.cherryRegDenominator);
        used += 2;
      } else if (setting.regDenominator) {
        logLikelihood += logPoisson(regCount, gameCount / setting.regDenominator);
        used += 1;
      }
      if (!setting.bigDenominator && !setting.regDenominator && setting.combinedDenominator) {
        logLikelihood += logPoisson(bigCount + regCount, gameCount / setting.combinedDenominator) * 0.45;
        used += 1;
      }
      if (grapeCount !== null && setting.grapeDenominator) {
        logLikelihood += logBinomial(Math.round(grapeCount), gameCount, 1 / setting.grapeDenominator);
        used += 1;
      }
      if (nonBonusCherryCount !== null && setting.nonBonusCherryDenominator) {
        logLikelihood += logBinomial(Math.round(nonBonusCherryCount), gameCount, 1 / setting.nonBonusCherryDenominator);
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
    const candidates = credibleSettings(sorted, 70);
    const bands = settingBands(probabilities);
    const rates = calcRates(input);
    const stars = confidenceStars(gameCount, gap, top.percent, candidates.length);
    return {
      ok: true,
      topSetting: top.settingNo,
      topPercent: top.percent,
      probabilities,
      candidates,
      bands,
      confidence: stars,
      evaluations: {
        big: nearestSetting(rates.big, machine, "bigDenominator"),
        reg: nearestSetting(rates.reg, machine, "regDenominator"),
        combined: nearestSetting(rates.combined, machine, "combinedDenominator"),
        grape: nearestSetting(rates.grape, machine, "grapeDenominator"),
        standaloneReg: useRegBreakdown
          ? (standaloneRegCount > 0 ? nearestSetting(denominator(gameCount, standaloneRegCount), machine, "standaloneRegDenominator") : "未発生")
          : null,
        cherryReg: useRegBreakdown
          ? (cherryRegCount > 0 ? nearestSetting(denominator(gameCount, cherryRegCount), machine, "cherryRegDenominator") : "未発生")
          : null,
        nonBonusCherry: nonBonusCherryCount !== null && hasCompleteSettingData(machine, "nonBonusCherryDenominator")
          ? (nonBonusCherryCount > 0 ? nearestSetting(denominator(gameCount, nonBonusCherryCount), machine, "nonBonusCherryDenominator") : "未発生")
          : null
      },
      usedRegBreakdown: useRegBreakdown,
      regBreakdown: useRegBreakdown ? { standaloneRegCount, cherryRegCount } : null,
      comment: makeComment(gameCount, rates, top.settingNo, machine, useRegBreakdown, nonBonusCherryCount !== null)
    };
  }

  function credibleSettings(sortedProbabilities, threshold) {
    let cumulative = 0;
    const settings = [];
    sortedProbabilities.forEach((item) => {
      if (cumulative >= threshold) return;
      settings.push(item.settingNo);
      cumulative += item.percent;
    });
    return settings.sort((a, b) => a - b);
  }

  function settingBands(probabilities) {
    return [
      { id: "low", label: "低設定帯 1-2", settings: [1, 2] },
      { id: "middle", label: "中間設定帯 3-4", settings: [3, 4] },
      { id: "high", label: "高設定帯 5-6", settings: [5, 6] }
    ].map((band) => ({
      ...band,
      percent: probabilities
        .filter((item) => band.settings.includes(item.settingNo))
        .reduce((sum, item) => sum + item.percent, 0)
    }));
  }

  function confidenceStars(gameCount, gap, topPercent, candidateCount) {
    let base = 1;
    if (gameCount >= 7000) base = 4;
    else if (gameCount >= 5000) base = 3;
    else if (gameCount >= 3000) base = 2;
    if (gameCount >= 8000 && topPercent >= 70 && gap >= 40 && candidateCount <= 2) base = 5;
    if (gap < 5 || topPercent < 25 || candidateCount >= 4) base = Math.max(1, base - 1);
    const labels = ["非常に低い", "低い", "参考", "やや高い", "高い"];
    return {
      value: base,
      label: labels[base - 1],
      text: "★★★★★".slice(0, base) + "☆☆☆☆☆".slice(0, 5 - base)
    };
  }

  function makeComment(gameCount, rates, topSetting, machine, usedRegBreakdown, hasNonBonusCherry) {
    const comments = ["設定" + topSetting + "が最有力の参考値です。"];
    comments.push(machine.judgmentNote);
    if (usedRegBreakdown) comments.push("チェリー重複REGは、REG回数から単独REG回数を引いて自動計算しました。");
    if (hasNonBonusCherry && !hasCompleteSettingData(machine, "nonBonusCherryDenominator")) {
      comments.push("チェリー（ボーナス非重複）は、この機種の設定別確率が未登録のため計算から除外しました。");
    }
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
    premiumTypeLabels,
    premiumTypeOptions,
    proofDifficultyLabels,
    emptyDraft,
    getMachine,
    intValue,
    numberValue,
    formatDenominator,
    calcRates,
    validateInput,
    calcProfit,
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
