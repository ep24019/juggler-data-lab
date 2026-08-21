(function () {
  "use strict";

  const DATA = window.HANA_DATA;
  const ESTIMATOR = window.HanaEstimatorCore;
  const STORAGE_KEY = "hanaLogState.v1";
  const ENTRY_FIELDS = ["games", "big", "reg", "bell", "bigWatermelon", "regWatermelon", "playDate", "store", "machineNumber", "coins", "investment", "returnAmount", "memo"];
  const COUNTERS = [
    ["games", "総ゲーム数", "G", 10],
    ["big", "BIG", "回", 1],
    ["reg", "REG", "回", 1],
    ["bell", "ベル", "回", 1],
    ["bigWatermelon", "BIG中スイカ", "回", 1],
    ["regWatermelon", "REG中スイカ", "回", 1]
  ];
  const LAMP_TIMINGS = ["BIG中", "REG中", "BIG終了時", "REG終了時", "ボーナス終了時", "リセット後初回ボーナス終了時", "通常時告知時", "その他"];
  const BONUS_TYPES = ["BIG", "REG", "共通", "不明"];
  const LAMP_TYPES = ["サイドランプ", "フェザーランプ", "鳳玉ランプ", "トップランプ", "ハイビスカスランプ", "パネルランプ", "その他"];
  const LAMP_COLORS = ["なし", "青", "黄", "緑", "赤", "虹", "紫", "その他"];
  const COLOR_MAP = { "なし": "#cbd4d2", "白": "#f3f4f2", "青": "#3882c9", "黄": "#edbd36", "緑": "#23956c", "赤": "#ec3555", "虹": "linear-gradient(#ed4866,#f2c83d,#36a878,#457ed0,#9e5eb5)", "紫": "#925bb0", "その他": "#77858a" };

  const blankEntry = () => ({
    games: 0, big: 0, reg: 0, bell: 0, bigWatermelon: 0, regWatermelon: 0,
    playDate: new Date().toISOString().slice(0, 10), store: "", machineNumber: "",
    coins: 0, investment: 0, returnAmount: 0, memo: ""
  });

  const loadState = () => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (stored && stored.version === 1) {
        return {
          ...stored,
          entry: { ...blankEntry(), ...stored.entry },
          lamps: (stored.lamps || []).filter(item => item.color !== "白"),
          sessions: (stored.sessions || []).map(session => ({
            ...session,
            lamps: (session.lamps || []).filter(item => item.color !== "白")
          })),
          reachRecords: stored.reachRecords || [], premiumRecords: stored.premiumRecords || []
        };
      }
    } catch (error) {
      console.warn("保存データを読み込めませんでした", error);
    }
    return {
      version: 1,
      machineId: DATA.machines[0].machineId,
      entry: blankEntry(), lamps: [], sessions: [], reachRecords: [], premiumRecords: []
    };
  };

  let state = loadState();
  let currentView = "input";
  let currentMode = "direct";
  let currentLibrary = "reach";
  let lastEstimate = null;
  let undoStack = [];
  let calendarDate = new Date();
  let toastTimer = null;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const machine = () => DATA.machines.find(item => item.machineId === state.machineId) || DATA.machines[0];
  const machineName = id => DATA.machines.find(item => item.machineId === id)?.machineName || id;
  const number = value => Math.max(0, Number(value) || 0);
  const signed = value => `${value > 0 ? "+" : ""}${new Intl.NumberFormat("ja-JP").format(value)}`;
  const formatMoney = value => `${signed(value)}円`;
  const formatCoins = value => `${signed(value)}枚`;
  const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const uid = prefix => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const escapeHtml = value => String(value ?? "").replace(/[&<>"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));

  function probabilityText(opportunities, hits) {
    if (!opportunities || !hits) return "--";
    return `1/${(opportunities / hits).toFixed(1)}`;
  }

  function hasStrongHighNumeric(entry, machineSpec) {
    return ESTIMATOR.hasStrongHighNumeric(entry, machineSpec, window.HANA_CALIBRATED_WEIGHTS);
  }

  function estimate(machineSpec, entry, lamps) {
    const coreResult = ESTIMATOR.estimate(
      machineSpec,
      entry,
      lamps,
      DATA.lampSignals,
      window.HANA_CALIBRATED_WEIGHTS
    );
    const { probabilities, top } = coreResult;
    const evidence = buildEvidence(entry, lamps, machineSpec);
    const games = number(entry.games);
    const confidenceScore = Math.min(5, 1
      + (games >= 3000 ? 1 : 0)
      + (games >= 7000 ? 1 : 0)
      + (top.probability >= 45 ? 1 : 0)
      + (top.probability >= 70 ? 1 : 0));
    return { ...coreResult, evidence, confidenceScore, comment: buildComment(entry, lamps, top, machineSpec) };
  }

  function findLampMaster(lamp, machineId = state.machineId) {
    const pool = DATA.lampSignals.filter(item => item.machineId === machineId);
    return pool.find(item => item.timing === lamp.timing && item.lampType === lamp.lampType && item.color === lamp.color)
      || pool.find(item => item.lampType === lamp.lampType && item.color === lamp.color)
      || null;
  }

  function buildEvidence(entry, lamps, machineSpec) {
    const evidence = [];
    lamps.forEach(lamp => {
      const master = findLampMaster(lamp, machineSpec.machineId);
      const strong = master && (master.signalType === "min_setting" || master.color === "虹");
      evidence.push({
        rank: strong ? "強" : "灯",
        title: `${lamp.timing} ${lamp.lampType} ${lamp.color} ×${lamp.count}`,
        detail: master?.description || "機種マスターに詳細がないため、記録のみ反映しています。",
        strong: Boolean(strong), weight: master?.weight || 0
      });
    });
    if (number(entry.big) > 0 && number(entry.bigWatermelon) > 0) {
      const rate = number(entry.big) * 20 / number(entry.bigWatermelon);
      evidence.push({ rank: "瓜", title: `BIG中スイカ 1/${rate.toFixed(1)}`, detail: "BIG1回を20Gとして算出した参考値です。", strong: rate <= 36, weight: 1.2 });
    }
    if (number(entry.games) > 0 && number(entry.reg) > 0) {
      const rate = number(entry.games) / number(entry.reg);
      evidence.push({ rank: "R", title: `REG 1/${rate.toFixed(1)}`, detail: "設定差を比較する主要なボーナス指標です。", strong: rate <= machineSpec.specs[4].reg, weight: 1 });
    }
    if (number(entry.games) > 0 && number(entry.bell) > 0) {
      const rate = number(entry.games) / number(entry.bell);
      evidence.push({ rank: "鈴", title: `ベル 1/${rate.toFixed(2)}`, detail: "試行ゲーム数が多いほど判断材料として安定します。", strong: rate <= machineSpec.specs[4].bell, weight: .7 });
    }
    if (machineSpec.lampOccurrenceRates && lamps.some(lamp => number(lamp.count) > 0)) {
      const strongHighNumeric = hasStrongHighNumeric(entry, machineSpec);
      Object.keys(machineSpec.lampOccurrenceRates).forEach(timing => {
        const opportunities = timing.startsWith("BIG") ? number(entry.big) : number(entry.reg);
        if (!opportunities) return;
        const observed = lamps.filter(lamp => lamp.timing === timing).reduce((sum, lamp) => sum + number(lamp.count), 0);
        if (strongHighNumeric && timing === "REG終了時" && observed === 0) return;
        evidence.push({ rank: "率", title: `${timing}ランプ ${observed}/${opportunities}回`, detail: "点灯色だけでなく、点灯しなかったボーナス回数も含めて評価しています。", strong: false, weight: 1.4 });
      });
    }
    return evidence.sort((a, b) => Number(b.strong) - Number(a.strong) || b.weight - a.weight).slice(0, 8);
  }

  function buildComment(entry, lamps, top, machineSpec) {
    const masters = lamps.map(lamp => ({ lamp, master: findLampMaster(lamp, machineSpec.machineId) })).filter(item => item.master);
    const minimum = masters.filter(item => item.master.signalType === "min_setting").sort((a, b) => (b.master.minSetting || 0) - (a.master.minSetting || 0))[0];
    const strong = masters.filter(item => item.lamp.color === "虹" || (item.master.signalType === "high_setting" && (item.master.weight || 0) >= 2))[0];
    const parts = [];
    if (minimum) {
      parts.push(`${minimum.lamp.timing}の${minimum.lamp.lampType}${minimum.lamp.color}は、設定${minimum.master.minSetting}以上確定示唆として扱いました。`);
    }
    if (machineSpec.lampOccurrenceRates && lamps.some(lamp => number(lamp.count) > 0)) {
      const strongHighNumeric = hasStrongHighNumeric(entry, machineSpec);
      const rates = Object.keys(machineSpec.lampOccurrenceRates).map(timing => {
        const opportunities = timing.startsWith("BIG") ? number(entry.big) : number(entry.reg);
        const observed = lamps.filter(lamp => lamp.timing === timing).reduce((sum, lamp) => sum + number(lamp.count), 0);
        if (strongHighNumeric && timing === "REG終了時" && observed === 0) return null;
        return `${timing}${observed}/${opportunities}回`;
      }).filter(Boolean);
      parts.push(`終了時ランプは${rates.join("・")}として、色だけでなく非点灯回数も含めて評価しました。`);
      if (strongHighNumeric && number(entry.reg) > 0 && !lamps.some(lamp => lamp.timing === "REG終了時" && number(lamp.count) > 0)) {
        parts.push("複数の実戦値が高設定域にあるため、REG終了時ランプの非点灯は減点していません。");
      }
    } else if (!minimum && strong) parts.push(`${strong.lamp.color}の${strong.lamp.lampType}が出現しているため、高設定寄りの材料を強く反映しました。`);
    else if (!minimum && lamps.length) parts.push("サイドランプは青・緑を奇数示唆、黄・赤を偶数示唆として比率で評価し、色だけで設定を決めない計算にしています。");
    else if (!minimum) parts.push("強いランプ示唆は未入力のため、現在はボーナスと小役の実戦値が判断の中心です。");
    if (number(entry.games) < 2000) parts.push("総ゲーム数が少ないため、数値は大きく変動しやすい段階です。");
    else parts.push(`現時点では設定${top.setting}が最有力ですが、追加サンプルで分布が変わる可能性があります。`);
    parts.push("推測結果は参考値であり、実際の設定を保証するものではありません。");
    return parts.join("");
  }

  function init() {
    populateMachineSelect();
    populateLampDialog();
    bindEvents();
    syncEntryToForm();
    renderAll();
    const hashView = location.hash.replace("#", "");
    if (["input", "result", "history", "library", "achievements"].includes(hashView)) switchView(hashView);
  }

  function populateMachineSelect() {
    $("#machineSelect").innerHTML = DATA.machines.map(item => `<option value="${item.machineId}">${item.machineName}</option>`).join("");
    $("#machineSelect").value = state.machineId;
  }

  function populateLampDialog() {
    const fill = (selector, values) => { $(selector).innerHTML = values.map(value => `<option>${value}</option>`).join(""); };
    fill("#lampTiming", LAMP_TIMINGS);
    fill("#lampBonus", BONUS_TYPES);
    fill("#lampType", LAMP_TYPES);
    fill("#lampColor", LAMP_COLORS);
  }

  function bindEvents() {
    $$(".nav-button").forEach(button => button.addEventListener("click", () => switchView(button.dataset.view)));
    $$('[data-go]').forEach(button => button.addEventListener("click", () => switchView(button.dataset.go)));
    $$("[data-mode]").forEach(button => button.addEventListener("click", () => switchMode(button.dataset.mode)));
    $$("[data-library]").forEach(button => button.addEventListener("click", () => switchLibrary(button.dataset.library)));

    $("#machineSelect").addEventListener("change", event => {
      state.machineId = event.target.value;
      if (!machine().features?.regWatermelon) state.entry.regWatermelon = 0;
      state.lamps = [];
      lastEstimate = null;
      save();
      renderAll();
      showToast(`${machine().machineName}へ切り替えました`);
    });

    $$('[data-entry]').forEach(input => {
      input.addEventListener("input", event => {
        const id = event.target.id;
        state.entry[id] = event.target.type === "number" ? Number(event.target.value) || 0 : event.target.value;
        save();
        renderLiveRates();
        renderCounter();
        renderStickySummary();
      });
    });

    $("#resetButton").addEventListener("click", resetCurrent);
    $("#fillSample").addEventListener("click", fillSample);
    $("#estimateButton").addEventListener("click", runEstimate);
    $("#openLampDialog").addEventListener("click", openLampDialog);
    $("#counterLamp").addEventListener("click", openLampDialog);
    $("#counterReach").addEventListener("click", () => openCollectionDialog("reach"));
    $("#counterPremium").addEventListener("click", () => openCollectionDialog("premium"));
    $("#undoButton").addEventListener("click", undoCounter);
    $("#saveSession").addEventListener("click", saveSession);
    $("#exportButton").addEventListener("click", exportBackup);
    $("#prevMonth").addEventListener("click", () => { calendarDate.setMonth(calendarDate.getMonth() - 1); renderHistory(); });
    $("#nextMonth").addEventListener("click", () => { calendarDate.setMonth(calendarDate.getMonth() + 1); renderHistory(); });
    $("#addReachButton").addEventListener("click", () => openCollectionDialog("reach"));
    $("#addPremiumButton").addEventListener("click", () => openCollectionDialog("premium"));

    ["#lampQuickInput", "#counterLampQuickInput"].forEach(selector => {
      $(selector).addEventListener("input", event => {
        const input = event.target.closest("input[data-lamp-master]");
        if (!input) return;
        const master = DATA.lampSignals.find(item => item.id === input.dataset.lampMaster);
        if (master) {
          const count = number(input.value);
          setLampCount(master, count, false);
          $$(`input[data-lamp-master="${master.id}"]`).forEach(peer => {
            if (peer !== input) peer.value = Math.floor(count);
          });
        }
      });
    });
    $("#lampList").addEventListener("click", event => {
      const button = event.target.closest("[data-remove-lamp]");
      if (!button) return;
      state.lamps = state.lamps.filter(item => item.id !== button.dataset.removeLamp);
      save(); renderLampQuickInput(); renderLampList(); renderStickySummary();
    });
    $("#counterGrid").addEventListener("click", event => {
      const button = event.target.closest("[data-counter]");
      if (!button) return;
      updateCounter(button.dataset.counter, Number(button.dataset.delta));
    });
    ["#lampTiming", "#lampType", "#lampColor"].forEach(selector => $(selector).addEventListener("change", renderLampMatch));
    $("#lampForm").addEventListener("submit", handleLampSubmit);
    $("#collectionForm").addEventListener("submit", handleCollectionSubmit);
    $("#historyList").addEventListener("click", event => {
      const button = event.target.closest("[data-delete-session]");
      if (!button) return;
      state.sessions = state.sessions.filter(item => item.id !== button.dataset.deleteSession);
      save(); renderHistory(); renderAchievements(); showToast("実戦履歴を削除しました");
    });
    window.addEventListener("hashchange", () => {
      const view = location.hash.replace("#", "");
      if (view && view !== currentView) switchView(view, false);
    });
  }

  function switchView(view, updateHash = true) {
    currentView = view;
    $$("[data-view-panel]").forEach(panel => panel.classList.toggle("active", panel.dataset.viewPanel === view));
    $$(".nav-button").forEach(button => button.classList.toggle("active", button.dataset.view === view));
    if (updateHash) history.replaceState(null, "", `#${view}`);
    if (view === "result") renderResult();
    if (view === "history") renderHistory();
    if (view === "library") renderLibrary();
    if (view === "achievements") renderAchievements();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function switchMode(mode) {
    currentMode = mode;
    $$("[data-mode]").forEach(button => button.classList.toggle("active", button.dataset.mode === mode));
    $("#directMode").classList.toggle("active", mode === "direct");
    $("#counterMode").classList.toggle("active", mode === "counter");
  }

  function switchLibrary(kind) {
    currentLibrary = kind;
    $$("[data-library]").forEach(button => button.classList.toggle("active", button.dataset.library === kind));
    $("#reachLibrary").classList.toggle("active", kind === "reach");
    $("#premiumLibrary").classList.toggle("active", kind === "premium");
  }

  function syncEntryToForm() {
    ENTRY_FIELDS.forEach(id => {
      const input = $(`#${id}`);
      if (input) input.value = state.entry[id] ?? "";
    });
  }

  function renderAll() {
    $("#machineSelect").value = state.machineId;
    $("#machineFocus").textContent = `${machine().machineName}：${machine().focus}を重点評価`;
    renderMachineFeatures();
    renderLiveRates();
    renderLampQuickInput();
    renderLampList();
    renderCounter();
    renderStickySummary();
    renderSpecTable();
    renderLibrary();
    renderHistory();
    renderAchievements();
    if (lastEstimate) renderResult();
  }

  function renderMachineFeatures() {
    const enabled = Boolean(machine().features?.regWatermelon);
    $$('[data-machine-feature="regWatermelon"]').forEach(element => {
      element.hidden = !enabled;
    });
  }

  function renderLiveRates() {
    const entry = state.entry;
    const games = number(entry.games);
    const big = number(entry.big);
    const reg = number(entry.reg);
    const combined = big + reg;
    const items = [
      ["BIG", probabilityText(games, big)],
      ["REG", probabilityText(games, reg)],
      ["合算", probabilityText(games, combined)],
      ["ベル", probabilityText(games, number(entry.bell))],
      ["BIG中スイカ", probabilityText(big * 20, number(entry.bigWatermelon))]
    ];
    $("#liveRates").innerHTML = items.map(([label, value]) => `<div class="rate-item"><span>${label}</span><strong>${value}</strong></div>`).join("");
  }

  function renderLampQuickInput() {
    const masters = DATA.lampSignals.filter(item => item.machineId === state.machineId);
    const groups = new Map();
    masters.forEach(item => {
      const key = `${item.timing}|${item.lampType}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    });
    const markup = [...groups.entries()].map(([key, items]) => {
      const [timing, lampType] = key.split("|");
      return `<div class="lamp-group"><div class="lamp-group-header"><strong>${timing} ${lampType}</strong><small>回数を入力</small></div><div class="color-swatches">${items.map(item => {
        const current = state.lamps
          .filter(lamp => lamp.timing === item.timing && lamp.lampType === item.lampType && lamp.color === item.color)
          .reduce((sum, lamp) => sum + number(lamp.count), 0);
        return `<label class="color-swatch" data-color="${item.color}" title="${escapeHtml(item.description)}"><span>${item.color}</span><input class="lamp-count-input" data-lamp-master="${item.id}" type="number" min="0" inputmode="numeric" value="${current}" aria-label="${item.timing} ${item.lampType} ${item.color}の回数"></label>`;
      }).join("")}</div></div>`;
    }).join("");
    $("#lampQuickInput").innerHTML = markup;
    $("#counterLampQuickInput").innerHTML = markup;
  }

  function renderLampList() {
    const list = $("#lampList");
    if (!state.lamps.length) {
      list.innerHTML = '<p class="panel-note">記録済みのランプ示唆はありません。</p>';
      return;
    }
    list.innerHTML = state.lamps.map(item => `<div class="signal-item"><span class="signal-color" style="--signal-color:${COLOR_MAP[item.color] || COLOR_MAP["その他"]}"></span><div><strong>${escapeHtml(item.timing)} ${escapeHtml(item.lampType)} ${escapeHtml(item.color)} ×${item.count}</strong><small>${escapeHtml(findLampMaster(item)?.description || item.memo || "詳細不明として記録")}</small></div><button class="remove-button" data-remove-lamp="${item.id}" aria-label="削除" type="button"><svg viewBox="0 0 24 24"><path d="M5 7h14M9 7V4h6v3m-8 0 1 13h8l1-13M10 11v5m4-5v5"/></svg></button></div>`).join("");
  }

  function renderCounter() {
    $("#counterGrid").innerHTML = COUNTERS
      .filter(([key]) => key !== "regWatermelon" || machine().features?.regWatermelon)
      .map(([key, label, unit, step]) => `<div class="counter-card"><span>${label}</span><strong>${number(state.entry[key]).toLocaleString("ja-JP")}</strong><div class="counter-controls"><button data-counter="${key}" data-delta="-${step}" aria-label="${label}を減らす" type="button">−</button><small>${unit}</small><button data-counter="${key}" data-delta="${step}" aria-label="${label}を増やす" type="button">＋</button></div></div>`).join("");
  }

  function renderStickySummary() {
    const entry = state.entry;
    const totalBonus = number(entry.big) + number(entry.reg);
    $("#stickySummary").textContent = number(entry.games)
      ? `${number(entry.games).toLocaleString("ja-JP")}G・合算 ${probabilityText(number(entry.games), totalBonus)}・ランプ${state.lamps.reduce((sum, item) => sum + number(item.count), 0)}件`
      : "データを入力してください";
  }

  function renderSpecTable() {
    $("#specTable").innerHTML = machine().specs.map(spec => {
      const combined = 1 / (1 / spec.big + 1 / spec.reg);
      return `<tr><td>設定${spec.setting}</td><td>1/${spec.big}</td><td>1/${spec.reg}</td><td>1/${combined.toFixed(1)}</td><td>1/${spec.bell}</td><td>1/${spec.bigWatermelon}</td></tr>`;
    }).join("");
  }

  function openLampDialog() {
    const first = DATA.lampSignals.find(item => item.machineId === state.machineId);
    if (first) {
      $("#lampTiming").value = first.timing;
      $("#lampBonus").value = first.bonusType || "共通";
      $("#lampType").value = first.lampType;
      $("#lampColor").value = first.color;
    }
    $("#lampCount").value = 1;
    $("#lampMemo").value = "";
    renderLampMatch();
    $("#lampDialog").showModal();
  }

  function renderLampMatch() {
    const lamp = { timing: $("#lampTiming").value, lampType: $("#lampType").value, color: $("#lampColor").value };
    const master = findLampMaster(lamp);
    $("#lampMatchInfo").innerHTML = master
      ? `<strong>機種マスターに一致</strong><br>${escapeHtml(master.description)}`
      : "この組み合わせは詳細不明として記録します。色やタイミングが不明な場合は、メモを添えてください。";
  }

  function handleLampSubmit(event) {
    if (event.submitter?.value === "cancel") return;
    event.preventDefault();
    addLamp({
      timing: $("#lampTiming").value, bonusType: $("#lampBonus").value,
      lampType: $("#lampType").value, color: $("#lampColor").value,
      count: Math.max(1, number($("#lampCount").value)), memo: $("#lampMemo").value.trim()
    });
    $("#lampDialog").close();
  }

  function addLamp(lamp) {
    const existing = state.lamps.find(item => item.timing === lamp.timing && item.lampType === lamp.lampType && item.color === lamp.color && item.memo === lamp.memo);
    if (existing) existing.count += lamp.count;
    else state.lamps.push({ id: uid("lamp"), ...lamp });
    save(); renderLampQuickInput(); renderLampList(); renderStickySummary(); showToast(`${lamp.color} ${lamp.lampType}を記録しました`);
  }

  function setLampCount(master, count, renderQuick = true) {
    const matches = state.lamps.filter(item => item.timing === master.timing && item.lampType === master.lampType && item.color === master.color);
    state.lamps = state.lamps.filter(item => !matches.includes(item));
    if (count > 0) {
      state.lamps.push({
        id: matches[0]?.id || uid("lamp"), timing: master.timing, bonusType: master.bonusType,
        lampType: master.lampType, color: master.color, count: Math.floor(count), memo: ""
      });
    }
    save();
    if (renderQuick) renderLampQuickInput();
    renderLampList(); renderStickySummary();
  }

  function updateCounter(key, delta) {
    undoStack.push({ key, previous: number(state.entry[key]) });
    if (undoStack.length > 30) undoStack.shift();
    state.entry[key] = Math.max(0, number(state.entry[key]) + delta);
    const input = $(`#${key}`);
    if (input) input.value = state.entry[key];
    save(); renderCounter(); renderLiveRates(); renderStickySummary();
  }

  function undoCounter() {
    const action = undoStack.pop();
    if (!action) return showToast("取り消せる操作がありません");
    state.entry[action.key] = action.previous;
    const input = $(`#${action.key}`);
    if (input) input.value = action.previous;
    save(); renderCounter(); renderLiveRates(); renderStickySummary(); showToast("直前の操作を取り消しました");
  }

  function runEstimate() {
    if (!number(state.entry.games) && !state.lamps.length) {
      showToast("総ゲーム数またはランプ示唆を入力してください");
      return;
    }
    lastEstimate = estimate(machine(), state.entry, state.lamps);
    renderResult();
    switchView("result");
  }

  function renderResult() {
    const hasResult = Boolean(lastEstimate);
    $("#resultEmpty").hidden = hasResult;
    $("#resultContent").hidden = !hasResult;
    if (!hasResult) return;
    const result = lastEstimate;
    const rounded = Math.round(result.top.probability);
    $("#verdictTitle").textContent = `設定${result.top.setting}が最有力`;
    $("#topProbability").textContent = rounded;
    $("#confidence").innerHTML = `${"★".repeat(result.confidenceScore)}${"☆".repeat(5 - result.confidenceScore)} <small>信頼度</small>`;
    $("#verdictNote").textContent = result.comment;
    $("#sampleQuality").textContent = number(state.entry.games) >= 3000 ? "サンプル充足" : "サンプル蓄積中";
    $("#evidenceCount").textContent = `${result.evidence.length}件`;
    const max = Math.max(...result.probabilities.map(item => item.probability));
    $("#probabilityChart").innerHTML = result.probabilities.map(item => `<div class="probability-column ${item.setting === result.top.setting ? "top" : ""}"><span class="probability-value">${item.probability.toFixed(1)}%</span><div class="probability-bar-track"><span class="probability-bar" style="height:${Math.max(2, item.probability / max * 100)}%"></span></div><span class="probability-label">設定${item.setting}</span></div>`).join("");
    $("#evidenceList").innerHTML = result.evidence.length
      ? `<div class="evidence-list">${result.evidence.map(item => `<div class="evidence-item ${item.strong ? "strong" : ""}"><span class="evidence-rank">${item.rank}</span><div><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.detail)}</p></div></div>`).join("")}</div>`
      : '<p class="panel-note">判断材料が不足しています。</p>';
    $("#resultComment").textContent = result.comment;
  }

  function saveSession() {
    if (!lastEstimate) return showToast("先に設定推測を実行してください");
    const session = {
      id: uid("play"), savedAt: new Date().toISOString(), machineId: state.machineId,
      entry: { ...state.entry }, lamps: state.lamps.map(item => ({ ...item })),
      estimate: { topSetting: lastEstimate.top.setting, topProbability: lastEstimate.top.probability, probabilities: lastEstimate.probabilities.map(item => item.probability) }
    };
    state.sessions.unshift(session);
    save(); renderHistory(); renderAchievements(); showToast("実戦履歴に保存しました");
  }

  function renderHistory() {
    const sessions = state.sessions;
    const totalGames = sessions.reduce((sum, item) => sum + number(item.entry.games), 0);
    const totalCoins = sessions.reduce((sum, item) => sum + (Number(item.entry.coins) || 0), 0);
    const balance = sessions.reduce((sum, item) => sum + (number(item.entry.returnAmount) - number(item.entry.investment)), 0);
    const wins = sessions.filter(item => (number(item.entry.returnAmount) - number(item.entry.investment)) > 0).length;
    $("#historySummary").innerHTML = [
      ["実戦回数", `${sessions.length}回`, ""], ["累計ゲーム", `${totalGames.toLocaleString("ja-JP")}G`, ""],
      ["累計差枚", formatCoins(totalCoins), totalCoins >= 0 ? "positive" : "negative"],
      ["収支", formatMoney(balance), balance >= 0 ? "positive" : "negative"]
    ].map(([label, value, klass]) => `<div class="summary-item"><span>${label}</span><strong class="${klass}">${value}</strong></div>`).join("");

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    $("#calendarTitle").textContent = `${year}年 ${month + 1}月`;
    const firstDay = new Date(year, month, 1).getDay();
    const days = new Date(year, month + 1, 0).getDate();
    const cells = Array.from({ length: firstDay }, () => '<div class="calendar-cell blank"></div>');
    for (let day = 1; day <= days; day += 1) {
      const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const daySessions = sessions.filter(item => item.entry.playDate === dateKey);
      const profit = daySessions.reduce((sum, item) => sum + (number(item.entry.returnAmount) - number(item.entry.investment)), 0);
      cells.push(`<div class="calendar-cell ${daySessions.length ? "has-play" : ""}">${day}${daySessions.length ? `<span class="calendar-dot ${profit < 0 ? "loss" : ""}"></span><span class="day-profit ${profit >= 0 ? "positive" : "negative"}">${signed(profit)}</span>` : ""}</div>`);
    }
    $("#calendarGrid").innerHTML = cells.join("");

    const months = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const date = new Date(year, month - offset, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const value = sessions.filter(item => item.entry.playDate?.startsWith(key)).reduce((sum, item) => sum + (number(item.entry.returnAmount) - number(item.entry.investment)), 0);
      months.push({ label: `${date.getMonth() + 1}月`, value });
    }
    const maxAbs = Math.max(1, ...months.map(item => Math.abs(item.value)));
    $("#monthBars").innerHTML = months.map(item => `<div class="month-bar" title="${item.label} ${formatMoney(item.value)}"><span class="${item.value >= 0 ? "win" : "loss"}" style="height:${Math.max(item.value ? 3 : 0, Math.abs(item.value) / maxAbs * 45)}px"></span><small>${item.label}</small></div>`).join("");

    $("#historyCount").textContent = `${sessions.length}件`;
    $("#historyList").innerHTML = sessions.length ? sessions.map(item => {
      const date = new Date(`${item.entry.playDate || item.savedAt.slice(0, 10)}T00:00:00`);
      const profit = number(item.entry.returnAmount) - number(item.entry.investment);
      return `<article class="history-item"><div class="history-date"><strong>${date.getDate()}</strong><small>${date.getMonth() + 1}月</small></div><div class="history-copy"><strong>${escapeHtml(machineName(item.machineId))}</strong><small>${number(item.entry.games).toLocaleString("ja-JP")}G・設定${item.estimate.topSetting} ${Math.round(item.estimate.topProbability)}%・${escapeHtml(item.entry.store || "店舗未入力")}</small></div><div class="history-profit ${profit >= 0 ? "positive" : "negative"}">${formatMoney(profit)}<button data-delete-session="${item.id}" type="button">削除</button></div></article>`;
    }).join("") : '<div class="empty-state"><h2>保存した実戦はありません</h2><p>推測結果から実戦履歴へ保存できます。</p></div>';
  }

  function openCollectionDialog(kind) {
    const isReach = kind === "reach";
    $("#collectionKind").value = kind;
    $("#collectionDialogTitle").textContent = isReach ? "リーチ目を登録" : "プレミア光り方を登録";
    const items = isReach ? DATA.reachEyes.map(item => item.name) : DATA.premiumByMachine[state.machineId];
    $("#collectionItem").innerHTML = items.map(item => `<option>${escapeHtml(item)}</option>`).join("");
    $("#collectionGame").value = "";
    $("#collectionResult").value = "BIG";
    $("#collectionPhoto").value = "";
    $("#collectionMemo").value = "";
    $("#collectionDialog").showModal();
  }

  async function handleCollectionSubmit(event) {
    if (event.submitter?.value === "cancel") return;
    event.preventDefault();
    const kind = $("#collectionKind").value;
    const file = $("#collectionPhoto").files[0];
    if (file && file.size > 1024 * 1024) return showToast("写真は1MB以下にしてください");
    let photo = "";
    if (file) photo = await readFile(file);
    const record = {
      id: uid(kind), machineId: state.machineId, name: $("#collectionItem").value,
      game: number($("#collectionGame").value), result: $("#collectionResult").value,
      memo: $("#collectionMemo").value.trim(), photo, createdAt: new Date().toISOString()
    };
    if (kind === "reach") state.reachRecords.push(record);
    else state.premiumRecords.push(record);
    save(); $("#collectionDialog").close(); renderLibrary(); renderAchievements(); showToast("図鑑に達成登録しました");
  }

  function readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderLibrary() {
    const reachCompleted = new Set(state.reachRecords.filter(item => item.machineId === state.machineId).map(item => item.name));
    const premiums = DATA.premiumByMachine[state.machineId] || [];
    const premiumCompleted = new Set(state.premiumRecords.filter(item => item.machineId === state.machineId).map(item => item.name));
    $("#libraryStats").innerHTML = [
      ["リーチ目", reachCompleted.size, DATA.reachEyes.length], ["プレミア光り方", premiumCompleted.size, premiums.length]
    ].map(([label, done, total]) => `<div class="progress-block"><div><span>${label}</span><strong>${done} / ${total}</strong></div><div class="progress-track"><span style="width:${total ? done / total * 100 : 0}%"></span></div></div>`).join("");
    $("#reachGrid").innerHTML = DATA.reachEyes.map(item => collectionCard(item.name, item.description, item.occurrenceTiming, reachCompleted.has(item.name), "reach")).join("");
    $("#premiumGrid").innerHTML = premiums.map(name => {
      const detail = DATA.premiumDetails[name] || ["機種別演出", "機種固有のプレミア演出。発生時の特徴をメモで残せます。"];
      return collectionCard(name, detail[1], detail[0], premiumCompleted.has(name), "premium");
    }).join("");
  }

  function collectionCard(name, description, meta, completed, kind) {
    return `<article class="collection-card ${completed ? "completed" : ""}"><div class="collection-card-top"><span class="collection-icon"><svg viewBox="0 0 24 24"><path d="${completed ? "m5 12 4 4L19 6" : "M12 5v14m-7-7h14"}"/></svg></span><span class="completion-mark">${completed ? "達成済み" : "未達成"}</span></div><div><h3>${escapeHtml(name)}</h3><p>${escapeHtml(description)}</p></div><div class="collection-card-footer"><small>${escapeHtml(meta)}</small><button type="button" onclick="document.getElementById('${kind === "reach" ? "addReachButton" : "addPremiumButton"}').click()">達成登録</button></div></article>`;
  }

  function renderAchievements() {
    const sessions = state.sessions;
    const totalGames = sessions.reduce((sum, item) => sum + number(item.entry.games), 0);
    const lampRecords = [...new Map(sessions.flatMap(item => item.lamps || []).concat(state.lamps).map(item => [item.id, item])).values()];
    const premiumKinds = new Set(state.premiumRecords.map(item => item.name)).size;
    const titleTiers = [
      [1000000, "伝説の華師"], [500000, "ハイビスカスマスター"], [100000, "華職人"],
      [50000, "熟練ハナリスト"], [10000, "ハナリスト"], [1000, "ハナハナ入門者"], [0, "見習いプレイヤー"]
    ];
    const currentTitle = titleTiers.find(([threshold]) => totalGames >= threshold);
    const nextTitle = [...titleTiers].reverse().find(([threshold]) => threshold > totalGames) || currentTitle;
    const progress = nextTitle[0] ? Math.min(100, totalGames / nextTitle[0] * 100) : 100;
    $("#titleHero").innerHTML = `<div><p class="eyebrow light">CURRENT TITLE</p><h2>${currentTitle[1]}</h2><p>累計 ${totalGames.toLocaleString("ja-JP")}G・${sessions.length}実戦</p></div><div class="title-meter"><strong>${Math.round(progress)}%</strong><div class="progress-track"><span style="width:${progress}%"></span></div><p>次：${nextTitle[1]} ${nextTitle[0].toLocaleString("ja-JP")}G</p></div>`;

    const countLamp = (predicate) => lampRecords.reduce((sum, item) => sum + (predicate(item) ? number(item.count) : 0), 0);
    const achievements = [
      ["最初のサイドランプ", "REG中サイドランプを初めて記録", countLamp(item => item.timing === "REG中" && item.lampType === "サイドランプ") >= 1],
      ["虹の目撃者", "虹ランプを初めて記録", countLamp(item => item.color === "虹") >= 1],
      ["赤の手応え", "赤ランプを3回記録", countLamp(item => item.color === "赤") >= 3],
      ["羽根を読む", "フェザーランプを10回記録", countLamp(item => item.lampType === "フェザーランプ") >= 10],
      ["鳳玉の記録", "鳳玉ランプを記録", countLamp(item => item.lampType === "鳳玉ランプ") >= 1],
      ["光の収集家", "プレミア光り方を5種類達成", premiumKinds >= 5],
      ["出目の探究者", "リーチ目を10件登録", state.reachRecords.length >= 10],
      ...DATA.machines.map(item => [`${item.shortName}見習い`, `${item.machineName}で累計10,000G`, sessions.filter(session => session.machineId === item.machineId).reduce((sum, session) => sum + number(session.entry.games), 0) >= 10000])
    ];
    $("#achievementGrid").innerHTML = achievements.map(([title, description, unlocked]) => `<article class="achievement-card ${unlocked ? "" : "locked"}"><span class="achievement-badge"><svg viewBox="0 0 24 24"><path d="${unlocked ? "M8 3h8v5a4 4 0 0 1-8 0zM6 5H3v2a4 4 0 0 0 4 4m11-6h3v2a4 4 0 0 1-4 4m-5 1v5m-4 4h8" : "M7 10h10v10H7zM9 10V7a3 3 0 0 1 6 0v3"}"/></svg></span><div><strong>${title}</strong><p>${description}</p></div></article>`).join("");
  }

  function resetCurrent() {
    if (number(state.entry.games) || state.lamps.length) {
      const accepted = window.confirm("現在の入力とランプ記録をリセットしますか？保存済み履歴は残ります。");
      if (!accepted) return;
    }
    state.entry = blankEntry();
    state.lamps = [];
    lastEstimate = null;
    undoStack = [];
    save(); syncEntryToForm(); renderAll(); switchView("input"); showToast("現在の入力をリセットしました");
  }

  function fillSample() {
    state.entry = { ...state.entry, games: 4280, big: 18, reg: 13, bell: 574, bigWatermelon: 5, regWatermelon: machine().features?.regWatermelon ? 9 : 0, coins: 1240, investment: 18000, returnAmount: 43000, store: "サンプルホール", machineNumber: "128", memo: "動作確認用サンプル" };
    state.lamps = [];
    const masters = DATA.lampSignals.filter(item => item.machineId === state.machineId);
    const green = masters.find(item => item.color === "緑");
    const red = masters.find(item => item.color === "赤" && item.lampType !== green?.lampType) || masters.find(item => item.color === "赤");
    [green, red].filter(Boolean).forEach((master, index) => state.lamps.push({ id: uid("lamp"), timing: master.timing, bonusType: master.bonusType, lampType: master.lampType, color: master.color, count: index + 1, memo: "サンプル" }));
    save(); syncEntryToForm(); renderAll(); showToast("動作確認用サンプルを入力しました");
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), app: "HANA LOG", data: state }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hana-log-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("バックアップを書き出しました");
  }

  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  window.HanaEstimator = { estimate, findLampMaster, probabilityText };
  init();
})();
