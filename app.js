(function () {
  const storageKey = "juggler-data-lab-v1";
  const app = document.getElementById("app");
  const nav = document.querySelector(".tabbar");
  let view = "home";
  let selectedDate = JDL.todayString();
  let calendarMonth = selectedDate.slice(0, 7);
  let lastResult = null;

  const state = loadState();

  function loadState() {
    const fallback = {
      draft: { ...JDL.emptyDraft },
      sessions: seedSessions(),
      events: seedEvents(),
      achievements: {},
      premiumMachineId: JDL.emptyDraft.machineId,
      premiumTypeFilter: "all",
      selectedPremiumId: null
    };
    try {
      const loaded = { ...fallback, ...(JSON.parse(localStorage.getItem(storageKey)) || {}) };
      const previousDraft = loaded.draft || {};
      loaded.draft = { ...JDL.emptyDraft, ...previousDraft };
      if (previousDraft.bonusDetailTracked === undefined) {
        loaded.draft.standaloneRegCount = "";
        loaded.draft.cherryRegCount = "";
        loaded.draft.nonBonusCherryCount = "";
        loaded.draft.bonusDetailTracked = false;
      }
      loaded.premiumMachineId = JDL.getMachine(loaded.premiumMachineId || loaded.draft.machineId).id;
      loaded.premiumTypeFilter = loaded.premiumTypeFilter || "all";
      loaded.selectedPremiumId = loaded.selectedPremiumId || null;
      return loaded;
    } catch (error) {
      return fallback;
    }
  }

  function saveState() {
    localStorage.setItem(storageKey, JSON.stringify(state));
  }

  function seedSessions() {
    const machine = JDL.getMachine("my-juggler-v");
    return [
      makeSession({ date: "2026-07-01", storeName: "サンプル店", machineId: machine.id, machineName: machine.name, machineNumber: "123", gameCount: 3500, bigCount: 14, regCount: 12, grapeCount: 578, diffMedals: 800, investmentYen: 10000, returnYen: 18000, memo: "REGが強め。プレミア1回確認。" }),
      makeSession({ date: "2026-07-02", storeName: "駅前ホール", machineId: "im-juggler-ex", machineName: "ネオアイムジャグラーEX", machineNumber: "88", gameCount: 1800, bigCount: 5, regCount: 4, diffMedals: -350, investmentYen: 15000, returnYen: 10000, memo: "短時間の確認。" })
    ];
  }

  function seedEvents() {
    return [
      { id: cryptoId(), date: "2026-07-07", startTime: "09:00", title: "周年日", storeName: "サンプル店", category: "anniversary", memo: "抽選時間確認", notifyEnabled: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      { id: cryptoId(), date: "2026-07-15", startTime: "10:00", title: "旧イベ日", storeName: "駅前ホール", category: "old_event", memo: "", notifyEnabled: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    ];
  }

  function cryptoId() {
    return "id-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[char]));
  }

  function makeSession(values) {
    const now = new Date().toISOString();
    const machine = JDL.getMachine(values.machineId);
    const input = { ...values, machineId: machine.id };
    const result = JDL.inferSettings(input, machine);
    return {
      id: values.id || cryptoId(),
      date: values.date || JDL.todayString(),
      storeName: values.storeName || "",
      machineId: machine.id,
      machineName: values.machineName || machine.name,
      machineNumber: values.machineNumber || "",
      gameCount: JDL.intValue(values.gameCount),
      bigCount: JDL.intValue(values.bigCount),
      regCount: JDL.intValue(values.regCount),
      grapeCount: values.grapeCount === "" || values.grapeCount == null ? null : Number(values.grapeCount),
      standaloneRegCount: values.standaloneRegCount === "" || values.standaloneRegCount == null ? null : Number(values.standaloneRegCount),
      cherryRegCount: values.cherryRegCount === "" || values.cherryRegCount == null ? null : Number(values.cherryRegCount),
      nonBonusCherryCount: values.nonBonusCherryCount === "" || values.nonBonusCherryCount == null ? null : Number(values.nonBonusCherryCount),
      bonusDetailTracked: Boolean(values.bonusDetailTracked),
      diffMedals: values.diffMedals === "" || values.diffMedals == null ? null : Number(values.diffMedals),
      investmentYen: values.investmentYen === "" || values.investmentYen == null ? null : Number(values.investmentYen),
      returnYen: values.returnYen === "" || values.returnYen == null ? null : Number(values.returnYen),
      profitYen: values.profitYen ?? JDL.calcProfit(values),
      estimatedSetting: result.ok ? result.topSetting : null,
      settingProbabilities: result.ok ? result.probabilities : [],
      memo: values.memo || "",
      scheduleEventId: values.scheduleEventId || null,
      createdAt: values.createdAt || now,
      updatedAt: now
    };
  }

  function setView(next) {
    view = next;
    nav.querySelectorAll("button").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  nav.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-view]");
    if (button) setView(button.dataset.view);
  });

  app.addEventListener("input", (event) => {
    if (event.target.dataset.premiumMachine !== undefined) {
      state.premiumMachineId = JDL.getMachine(event.target.value).id;
      state.premiumTypeFilter = "all";
      state.selectedPremiumId = null;
      saveState();
      render();
      return;
    }
    const field = event.target.dataset.field;
    if (!field) return;
    state.draft[field] = event.target.value;
    if (["standaloneRegCount", "cherryRegCount"].includes(field)) state.draft.bonusDetailTracked = true;
    if (field === "investmentYen" || field === "returnYen") {
      const profit = JDL.calcProfit(state.draft);
      const profitBox = document.querySelector("[data-profit-preview]");
      if (profitBox) profitBox.textContent = profit === null ? "未計算" : JDL.yen(profit);
    }
    saveState();
    if (field === "machineId") {
      render();
      return;
    }
    if (["gameCount", "bigCount", "regCount", "grapeCount"].includes(field)) renderRatesOnly();
  });

  app.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action;
    if (!action) return;
    const data = event.target.closest("[data-action]").dataset;
    if (action === "goto") setView(data.target);
    if (action === "mode") updateDraft({ mode: data.mode });
    if (action === "counter") counter(data.field, Number(data.delta));
    if (action === "undo") undoCounter();
    if (action === "reset") resetDraft();
    if (action === "infer") showInference();
    if (action === "save-session") saveSession();
    if (action === "select-day") {
      selectedDate = data.date;
      render();
    }
    if (action === "prev-month") shiftMonth(-1);
    if (action === "next-month") shiftMonth(1);
    if (action === "save-event") saveEvent();
    if (action === "delete-event") deleteEvent(data.id);
    if (action === "premium-filter") {
      state.premiumTypeFilter = data.type || "all";
      state.selectedPremiumId = null;
      saveState();
      render();
    }
    if (action === "premium-detail") {
      state.selectedPremiumId = data.id;
      saveState();
      render();
    }
    if (action === "premium-close-detail") {
      state.selectedPremiumId = null;
      saveState();
      render();
    }
    if (action === "premium") setPremium(data.id, data.proof);
    if (action === "delete-session") deleteSession(data.id);
  });

  function updateDraft(patch) {
    Object.assign(state.draft, patch);
    saveState();
    render();
  }

  function counter(field, delta) {
    const previous = JDL.intValue(state.draft[field]);
    state.draft.undoStack = state.draft.undoStack || [];
    state.draft.undoStack.push({ field, previous });
    state.draft[field] = Math.max(0, previous + delta);
    if (["standaloneRegCount", "cherryRegCount"].includes(field)) state.draft.bonusDetailTracked = true;
    saveState();
    render();
  }

  function undoCounter() {
    const item = (state.draft.undoStack || []).pop();
    if (!item) return;
    state.draft[item.field] = item.previous;
    saveState();
    render();
  }

  function resetDraft() {
    if (!confirm("入力データをリセットしますか？")) return;
    const machineId = state.draft.machineId;
    state.draft = { ...JDL.emptyDraft, machineId, date: JDL.todayString() };
    lastResult = null;
    saveState();
    render();
  }

  function showInference() {
    const errors = JDL.validateInput(state.draft);
    const machine = JDL.getMachine(state.draft.machineId);
    if (errors.length) {
      lastResult = { error: errors.join(" ") };
    } else {
      lastResult = JDL.inferSettings(state.draft, machine);
    }
    render();
  }

  function saveSession() {
    const errors = JDL.validateInput(state.draft);
    if (!JDL.intValue(state.draft.gameCount)) errors.push("総ゲーム数が0の実戦は保存できません。");
    if (errors.length) {
      lastResult = { error: errors.join(" ") };
      render();
      return;
    }
    state.sessions.unshift(makeSession(state.draft));
    state.draft = { ...JDL.emptyDraft, machineId: state.draft.machineId, date: JDL.todayString() };
    lastResult = { saved: true };
    saveState();
    setView("history");
  }

  function deleteSession(id) {
    if (!confirm("この実戦記録を削除しますか？")) return;
    state.sessions = state.sessions.filter((session) => session.id !== id);
    saveState();
    render();
  }

  function saveEvent() {
    const form = document.querySelector("[data-event-form]");
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.date || !data.title) return;
    state.events.unshift({
      id: cryptoId(),
      date: data.date,
      startTime: data.startTime || "",
      title: data.title,
      storeName: data.storeName || "",
      category: data.category || "memo",
      memo: data.memo || "",
      notifyEnabled: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    selectedDate = data.date;
    calendarMonth = data.date.slice(0, 7);
    saveState();
    render();
  }

  function deleteEvent(id) {
    state.events = state.events.filter((item) => item.id !== id);
    saveState();
    render();
  }

  function setPremium(id, proof) {
    const premium = JDL.machines.flatMap((machine) => machine.premiums).find((item) => item.id === id);
    if (proof === "none") delete state.achievements[id];
    else {
      state.achievements[id] = {
        premiumId: id,
        machineId: premium?.machineId || state.premiumMachineId,
        achievedAt: new Date().toISOString(),
        proofType: proof,
        memo: proof === "photo" ? "証拠あり" : "自己申告"
      };
    }
    saveState();
    render();
  }

  function shiftMonth(delta) {
    const [year, month] = calendarMonth.split("-").map(Number);
    const date = new Date(year, month - 1 + delta, 1);
    calendarMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    if (!selectedDate.startsWith(calendarMonth)) selectedDate = `${calendarMonth}-01`;
    render();
  }

  function render() {
    if (view === "home") renderHome();
    if (view === "input") renderInput();
    if (view === "history") renderHistory();
    if (view === "calendar") renderCalendar();
    if (view === "schedule") renderSchedule();
    if (view === "premium") renderPremium();
    if (view === "missions") renderMissions();
    if (view === "titles") renderTitles();
  }

  function renderHome() {
    const totals = JDL.aggregateSessions(state.sessions);
    const month = JDL.monthlyReport(state.sessions, calendarMonth);
    const allPremiumTotal = JDL.machines.reduce((sum, machine) => sum + machine.premiums.length, 0);
    const allPremiumDone = JDL.machines.reduce((sum, machine) => sum + machine.premiums.filter((premium) => state.achievements[premium.id]).length, 0);
    const title = JDL.titleProgress(totals.gameCount, allPremiumTotal ? allPremiumDone / allPremiumTotal : 0);
    app.innerHTML = `
      <section class="grid">
        <div class="panel">
          <div class="section-title"><h2>ホーム</h2><span class="muted">ローカル保存</span></div>
          <div class="grid three">
            <div class="card stat"><span>今月の収支</span><strong class="${month.profitYen >= 0 ? "positive" : "negative"}">${JDL.yen(month.profitYen)}</strong></div>
            <div class="card stat"><span>累計ゲーム数</span><strong>${totals.gameCount.toLocaleString("ja-JP")}G</strong></div>
            <div class="card stat"><span>現在の称号</span><strong>${escapeHtml(title.current)}</strong></div>
            <div class="card stat"><span>プレミア達成率</span><strong>${allPremiumTotal ? Math.round(allPremiumDone / allPremiumTotal * 100) : 0}%</strong></div>
            <div class="card stat"><span>実戦記録</span><strong>${state.sessions.length}件</strong></div>
            <div class="card stat"><span>次の称号</span><strong>${title.next ? escapeHtml(title.next.name) : "到達済み"}</strong></div>
          </div>
        </div>
        <div class="panel">
          <div class="section-title"><h3>開始</h3></div>
          <div class="actions">
            <button class="primary" data-action="goto" data-target="input">設定推測を開始</button>
            <button class="secondary" data-action="goto" data-target="input">実戦カウンター</button>
            <button class="secondary" data-action="goto" data-target="calendar">収支カレンダー</button>
            <button class="ghost" data-action="goto" data-target="premium">プレミア図鑑</button>
            <button class="ghost" data-action="goto" data-target="missions">ミッション</button>
            <button class="ghost" data-action="goto" data-target="titles">称号</button>
          </div>
        </div>
        <p class="notice">本アプリの設定推測は、入力データと機種スペックをもとにした統計的な参考値です。実際の設定を保証するものではありません。</p>
      </section>
    `;
  }

  function machineOptions(selected) {
    return JDL.machines.map((machine) => `<option value="${machine.id}" ${machine.id === selected ? "selected" : ""}>${escapeHtml(machine.name)}</option>`).join("");
  }

  function renderInput() {
    const draft = state.draft;
    const machine = JDL.getMachine(draft.machineId);
    const rates = JDL.calcRates(draft);
    app.innerHTML = `
      <section class="grid">
        <div class="panel">
          <div class="section-title">
            <h2>データ入力</h2>
            <div class="segmented">
              <button class="${draft.mode === "direct" ? "active" : ""}" data-action="mode" data-mode="direct">直接入力</button>
              <button class="${draft.mode === "counter" ? "active" : ""}" data-action="mode" data-mode="counter">カウンター</button>
            </div>
          </div>
          <div class="field-grid">
            <label>機種<select data-field="machineId">${machineOptions(draft.machineId)}</select></label>
            <label>日付<input type="date" data-field="date" value="${escapeHtml(draft.date)}"></label>
          </div>
          <p class="notice">${escapeHtml(machine.judgmentNote)}</p>
        </div>
        ${draft.mode === "direct" ? directForm(draft) : counterForm(draft)}
        ${rateStrip(rates)}
        ${resultPanel(lastResult)}
        <div class="panel">
          <div class="actions">
            <button class="primary" data-action="infer">設定推測を見る</button>
            <button class="secondary" data-action="save-session">実戦記録として保存</button>
            <button class="danger" data-action="reset">リセット</button>
          </div>
        </div>
      </section>
    `;
  }

  function directForm(draft) {
    return `
      <div class="panel">
        <div class="section-title"><h3>直接入力</h3><span class="muted">入力値はカウンターと共通です</span></div>
        <div class="field-grid">
          ${numberField("総ゲーム数", "gameCount", draft.gameCount)}
          ${numberField("BIG回数", "bigCount", draft.bigCount)}
          ${numberField("REG回数", "regCount", draft.regCount)}
          ${numberField("単独REG回数", "standaloneRegCount", draft.standaloneRegCount)}
          ${numberField("チェリー重複REG回数", "cherryRegCount", draft.cherryRegCount)}
          ${numberField("ブドウ回数", "grapeCount", draft.grapeCount)}
          ${numberField("単独チェリー回数（ボーナス非重複）", "nonBonusCherryCount", draft.nonBonusCherryCount)}
          ${numberField("差枚数", "diffMedals", draft.diffMedals)}
          ${numberField("投資額", "investmentYen", draft.investmentYen)}
          ${numberField("回収額", "returnYen", draft.returnYen)}
          <div class="card stat"><span>収支</span><strong data-profit-preview>${JDL.calcProfit(draft) === null ? "未計算" : JDL.yen(JDL.calcProfit(draft))}</strong></div>
          <label>店舗名<input data-field="storeName" value="${escapeHtml(draft.storeName)}"></label>
          <label>台番号<input data-field="machineNumber" value="${escapeHtml(draft.machineNumber)}"></label>
          <label class="wide">メモ<textarea data-field="memo">${escapeHtml(draft.memo)}</textarea></label>
        </div>
      </div>
    `;
  }

  function numberField(label, field, value) {
    return `<label>${label}<input type="number" inputmode="numeric" data-field="${field}" value="${escapeHtml(value)}"></label>`;
  }

  function counterForm(draft) {
    const rows = [
      ["総ゲーム数", "gameCount"],
      ["BIG", "bigCount"],
      ["REG", "regCount"],
      ["単独REG", "standaloneRegCount"],
      ["チェリー重複REG", "cherryRegCount"],
      ["ブドウ", "grapeCount"],
      ["単独チェリー（ボーナス非重複）", "nonBonusCherryCount"]
    ].map(([label, field]) => counterRow(label, field, draft[field]));
    return `
      <div class="panel">
        <div class="section-title"><h3>実戦カウンター</h3><span class="muted">0未満にはなりません</span></div>
        ${rows.join("")}
        <div class="actions">
          <button class="secondary" data-action="undo">直前の操作を取り消す</button>
        </div>
      </div>
    `;
  }

  function counterRow(label, field, value) {
    return `
      <div class="counter-row">
        <strong>${label}</strong>
        <button class="icon-button" title="${label}を1減らす" data-action="counter" data-field="${field}" data-delta="-1">-</button>
        <span class="counter-value">${escapeHtml(value || 0)}</span>
        <button class="icon-button" title="${label}を1増やす" data-action="counter" data-field="${field}" data-delta="1">+</button>
      </div>
    `;
  }

  function rateStrip(rates) {
    return `
      <div class="panel" data-rate-strip>
        <div class="section-title"><h3>現在の確率</h3></div>
        <div class="rate-strip">
          <div class="rate-box">BIG<b>${rates.bigText}</b></div>
          <div class="rate-box">REG<b>${rates.regText}</b></div>
          <div class="rate-box">合算<b>${rates.combinedText}</b></div>
          <div class="rate-box">ブドウ<b>${rates.grapeText}</b></div>
        </div>
      </div>
    `;
  }

  function renderRatesOnly() {
    const strip = document.querySelector("[data-rate-strip]");
    if (!strip) return;
    const wrapper = document.createElement("div");
    wrapper.innerHTML = rateStrip(JDL.calcRates(state.draft));
    strip.replaceWith(wrapper.firstElementChild);
  }

  function resultPanel(result) {
    if (!result) return "";
    if (result.error) return `<div class="error">${escapeHtml(result.error)}</div>`;
    if (result.saved) return `<div class="notice">実戦記録を保存しました。</div>`;
    if (!result.ok) return result.message ? `<div class="error">${escapeHtml(result.message)}</div>` : "";
    const detailedEvaluations = [
      result.evaluations.standaloneReg ? `<div class="card">単独REG：${escapeHtml(result.evaluations.standaloneReg)}</div>` : "",
      result.evaluations.cherryReg ? `<div class="card">チェリー重複REG：${escapeHtml(result.evaluations.cherryReg)}</div>` : "",
      result.evaluations.nonBonusCherry ? `<div class="card">単独チェリー：${escapeHtml(result.evaluations.nonBonusCherry)}</div>` : ""
    ].join("");
    return `
      <div class="panel">
        <div class="section-title"><h3>総合判定</h3><strong>設定${result.topSetting}が最有力 ${result.topPercent.toFixed(1)}%</strong></div>
        <p>信頼度：${result.confidence.text}</p>
        <h4>設定別可能性</h4>
        ${probabilityBars(result.probabilities)}
        <div class="grid two">
          <div class="card">BIG：${escapeHtml(result.evaluations.big)}</div>
          <div class="card">REG：${escapeHtml(result.evaluations.reg)}</div>
          <div class="card">合算：${escapeHtml(result.evaluations.combined)}</div>
          <div class="card">ブドウ：${escapeHtml(result.evaluations.grape)}</div>
          ${detailedEvaluations}
        </div>
        <p class="notice">${escapeHtml(result.comment)}</p>
      </div>
    `;
  }

  function probabilityBars(probabilities) {
    return `<div class="bars">${probabilities.map((item) => `
      <div class="bar-row">
        <b>設定${item.settingNo}</b>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, item.percent)}%"></div></div>
        <span>${item.percent.toFixed(1)}%</span>
      </div>
    `).join("")}</div>`;
  }

  function renderHistory() {
    const list = state.sessions.map((session) => {
      const rates = JDL.calcRates(session);
      return `
        <div class="list-item">
          <div>
            <b>${escapeHtml(session.date)} ${escapeHtml(displayMachineName(session))}</b>
            <div class="muted">${escapeHtml(session.storeName || "店舗未入力")} / ${session.gameCount.toLocaleString("ja-JP")}G / 合算 ${rates.combinedText}</div>
            <div class="${session.profitYen >= 0 ? "positive" : "negative"}">${JDL.yen(session.profitYen)} / 推測 設定${session.estimatedSetting || "-"}</div>
            ${session.memo ? `<p>${escapeHtml(session.memo)}</p>` : ""}
          </div>
          <button class="danger" data-action="delete-session" data-id="${session.id}">削除</button>
        </div>
      `;
    }).join("");
    app.innerHTML = `
      <section class="panel">
        <div class="section-title"><h2>実戦履歴</h2><button class="primary" data-action="goto" data-target="input">追加</button></div>
        <div class="list">${list || "<p class='muted'>まだ実戦記録がありません。</p>"}</div>
      </section>
    `;
  }

  function renderCalendar() {
    const report = JDL.monthlyReport(state.sessions, calendarMonth);
    const monthlyMachineStats = JDL.aggregateByMachine(state.sessions.filter((session) => (session.date || "").slice(0, 7) === calendarMonth));
    app.innerHTML = `
      <section class="grid">
        <div class="panel">
          <div class="calendar-head">
            <button class="ghost" data-action="prev-month">前月</button>
            <h2>${calendarMonth.replace("-", "年")}月</h2>
            <button class="ghost" data-action="next-month">翌月</button>
          </div>
          <div class="grid three">
            <div class="card stat"><span>月間収支</span><strong class="${report.profitYen >= 0 ? "positive" : "negative"}">${JDL.yen(report.profitYen)}</strong></div>
            <div class="card stat"><span>実戦日数</span><strong>${report.practiceDays}日</strong></div>
            <div class="card stat"><span>勝率</span><strong>${Math.round(report.winRate * 100)}%</strong></div>
          </div>
          ${calendarGrid()}
        </div>
        <div class="panel">
          <div class="section-title"><h3>機種別月間集計</h3></div>
          <div class="list">
            ${monthlyMachineStats.filter((item) => item.sessionCount > 0).map((item) => `
              <div class="card">
                <b>${escapeHtml(item.machineName)}</b>
                <div class="muted">${item.gameCount.toLocaleString("ja-JP")}G / ${item.sessionCount}件</div>
                <strong class="${item.profitYen >= 0 ? "positive" : "negative"}">${JDL.yen(item.profitYen)}</strong>
              </div>
            `).join("") || "<p class='muted'>この月の機種別データはありません。</p>"}
          </div>
        </div>
        ${dayDetail()}
      </section>
    `;
  }

  function calendarGrid() {
    const names = ["日", "月", "火", "水", "木", "金", "土"].map((name) => `<div class="day-name">${name}</div>`).join("");
    const first = new Date(calendarMonth + "-01T00:00:00");
    const startOffset = first.getDay();
    const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    let cells = "";
    for (let i = 0; i < startOffset; i += 1) cells += "<div></div>";
    for (let day = 1; day <= lastDay; day += 1) {
      const date = calendarMonth + "-" + String(day).padStart(2, "0");
      const sessions = state.sessions.filter((session) => session.date === date);
      const events = state.events.filter((event) => event.date === date);
      const profit = sessions.reduce((sum, session) => sum + (JDL.numberValue(session.profitYen) || 0), 0);
      cells += `
        <button class="day-cell ${selectedDate === date ? "selected" : ""}" data-action="select-day" data-date="${date}">
          <span class="day-number">${day}</span>
          ${sessions.length ? `<div class="day-profit ${profit >= 0 ? "positive" : "negative"}">${JDL.yen(profit)}</div>` : ""}
          ${events.slice(0, 2).map((event) => `<span class="chip event">${escapeHtml(eventLabel(event))}</span>`).join("")}
        </button>
      `;
    }
    return `<div class="calendar-grid">${names}${cells}</div>`;
  }

  function eventLabel(event) {
    const labels = { anniversary: "周年日", old_event: "旧イベ日", guest: "来店", new_machine: "新台", memo: "メモ", plan: "実戦予定", other: "その他" };
    return (event.storeName ? event.storeName + " " : "") + (labels[event.category] || event.title);
  }

  function dayDetail() {
    const sessions = state.sessions.filter((session) => session.date === selectedDate);
    const events = state.events.filter((event) => event.date === selectedDate);
    return `
      <div class="panel">
        <div class="section-title"><h3>${selectedDate} の詳細</h3><button class="primary" data-action="goto" data-target="schedule">予定を追加</button></div>
        <h4>実戦記録</h4>
        <div class="list">${sessions.map((session) => `<div class="card"><b>${escapeHtml(displayMachineName(session))}</b><div>${escapeHtml(session.storeName || "")} ${JDL.yen(session.profitYen)}</div></div>`).join("") || "<p class='muted'>記録なし</p>"}</div>
        <h4>予定</h4>
        <div class="list">${events.map((event) => `<div class="list-item"><div><b>${escapeHtml(event.title)}</b><div class="muted">${escapeHtml(event.storeName || "")} ${escapeHtml(event.startTime || "")}</div><p>${escapeHtml(event.memo || "")}</p></div><button class="danger" data-action="delete-event" data-id="${event.id}">削除</button></div>`).join("") || "<p class='muted'>予定なし</p>"}</div>
      </div>
    `;
  }

  function renderSchedule() {
    app.innerHTML = `
      <section class="grid two">
        <div class="panel">
          <div class="section-title"><h2>スケジュール登録</h2></div>
          <form data-event-form class="field-grid">
            <label>日付<input name="date" type="date" value="${escapeHtml(selectedDate)}"></label>
            <label>時刻<input name="startTime" type="time"></label>
            <label>店舗名<input name="storeName" placeholder="例：○○店"></label>
            <label>予定タイトル<input name="title" required placeholder="例：周年日"></label>
            <label>カテゴリ<select name="category">
              <option value="anniversary">周年日</option>
              <option value="old_event">旧イベ日</option>
              <option value="guest">来店</option>
              <option value="new_machine">新台入替</option>
              <option value="memo">個人メモ</option>
              <option value="plan">実戦予定</option>
              <option value="other">その他</option>
            </select></label>
            <label class="wide">メモ<textarea name="memo"></textarea></label>
          </form>
          <p class="notice">登録した予定はユーザーの個人メモです。本アプリは特定日の出玉や勝敗を保証するものではありません。</p>
          <button class="primary" data-action="save-event">保存</button>
        </div>
        <div class="panel">
          <div class="section-title"><h3>登録済み予定</h3></div>
          <div class="list">${state.events.map((event) => `<div class="list-item"><div><b>${escapeHtml(event.date)} ${escapeHtml(event.title)}</b><div class="muted">${escapeHtml(eventLabel(event))}</div></div><button class="danger" data-action="delete-event" data-id="${event.id}">削除</button></div>`).join("")}</div>
        </div>
      </section>
    `;
  }

  function renderPremium() {
    const selected = state.premiumMachineId || state.draft.machineId;
    const machine = JDL.getMachine(selected);
    state.premiumMachineId = machine.id;
    const rate = JDL.premiumRate(machine, state.achievements);
    const filter = state.premiumTypeFilter || "all";
    const machinePremiums = machine.premiums.filter((premium) => premium.machineId === machine.id);
    const filteredPremiums = filter === "all" ? machinePremiums : machinePremiums.filter((premium) => premium.type === filter);
    const selectedPremium = machinePremiums.find((premium) => premium.id === state.selectedPremiumId);
    const typeFilters = JDL.premiumTypeOptions
      .filter((option) => option.value === "all" || machinePremiums.some((premium) => premium.type === option.value))
      .map((option) => `<button class="${filter === option.value ? "active" : ""}" data-action="premium-filter" data-type="${option.value}">${escapeHtml(option.label)}</button>`)
      .join("");
    app.innerHTML = `
      <section class="grid">
        <div class="panel">
          <div class="section-title"><h2>プレミア図鑑</h2><strong>${Math.round(rate * 100)}%</strong></div>
          <label>機種<select data-premium-machine>${machineOptions(machine.id)}</select></label>
          <div class="progress"><span style="width:${rate * 100}%"></span></div>
          <p class="muted">${escapeHtml(machine.name)} プレミア達成率：${Math.round(rate * 100)}%</p>
          <div class="segmented premium-filter">${typeFilters}</div>
        </div>
        ${selectedPremium ? premiumDetail(selectedPremium) : ""}
        <div class="grid three">
          ${filteredPremiums.map((premium) => premiumCard(premium)).join("") || "<p class='muted'>この条件のプレミアはありません。</p>"}
        </div>
        <p class="notice">プレミアは機種ごとのマスターデータから表示しています。新機種はMachineSpecとPremiumを追加すると図鑑にも反映されます。</p>
      </section>
    `;
  }

  function missionList() {
    const totals = JDL.aggregateSessions(state.sessions);
    const byMachine = JDL.aggregateByMachine(state.sessions);
    const allPremiumTotal = JDL.machines.reduce((sum, machine) => sum + machine.premiums.length, 0);
    const allPremiumDone = JDL.machines.reduce((sum, machine) => sum + machine.premiums.filter((premium) => state.achievements[premium.id]).length, 0);
    const memoCount = state.sessions.filter((session) => session.memo).length;
    const scheduleCount = state.events.length;
    const profitRecordCount = state.sessions.filter((session) => JDL.numberValue(session.profitYen) !== null).length;
    const premiumRate = allPremiumTotal ? Math.round((allPremiumDone / allPremiumTotal) * 100) : 0;
    const baseMissions = [
      { type: "記録", title: "初めて実戦記録を保存する", current: state.sessions.length, target: 1 },
      { type: "記録", title: "累計1,000Gを記録", current: totals.gameCount, target: 1000 },
      { type: "記録", title: "累計10,000Gを記録", current: totals.gameCount, target: 10000 },
      { type: "記録", title: "累計50,000Gを記録", current: totals.gameCount, target: 50000 },
      { type: "分析", title: "BIG累計100回", current: totals.bigCount, target: 100 },
      { type: "分析", title: "REG累計100回", current: totals.regCount, target: 100 },
      { type: "分析", title: "実戦メモを10件保存する", current: memoCount, target: 10 },
      { type: "収支", title: "初めて収支を記録する", current: profitRecordCount, target: 1 },
      { type: "予定", title: "初めて予定を登録する", current: scheduleCount, target: 1 },
      { type: "予定", title: "店舗イベント予定を5件登録する", current: scheduleCount, target: 5 },
      { type: "プレミア", title: "初めてプレミアを登録する", current: allPremiumDone, target: 1 },
      { type: "プレミア", title: "プレミア達成率50%", current: premiumRate, target: 50, suffix: "%" }
    ];
    const machineMissions = byMachine.flatMap((item) => {
      const machine = JDL.getMachine(item.machineId);
      const machinePremiumRate = Math.round(JDL.premiumRate(machine, state.achievements) * 100);
      return [
        { type: "機種別", title: `${item.machineName}で10,000G達成`, current: item.gameCount, target: 10000 },
        { type: "機種別", title: `${item.machineName}で50,000G達成`, current: item.gameCount, target: 50000 },
        { type: "機種別プレミア", title: `${item.machineName}のプレミア100%達成`, current: machinePremiumRate, target: 100, suffix: "%" }
      ];
    });
    return baseMissions.concat(machineMissions);
  }

  function renderMissions() {
    const missions = missionList();
    const completed = missions.filter((mission) => mission.current >= mission.target).length;
    app.innerHTML = `
      <section class="grid">
        <div class="panel">
          <div class="section-title"><h2>ミッション</h2><strong>${completed}/${missions.length}</strong></div>
          <p class="notice">勝ち負けではなく、記録を継続したことや分析したことを評価するミッションです。</p>
        </div>
        <div class="grid two">
          ${missions.map((mission) => {
            const ratio = Math.min(100, (mission.current / mission.target) * 100);
            const done = mission.current >= mission.target;
            return `
              <div class="card">
                <div class="section-title"><h3>${escapeHtml(mission.title)}</h3><span class="chip">${escapeHtml(mission.type)}</span></div>
                <div class="progress"><span style="width:${ratio}%"></span></div>
                <p><b>${done ? "達成済み" : "進行中"}</b> ${Math.min(mission.current, mission.target).toLocaleString("ja-JP")}${mission.suffix || ""} / ${mission.target.toLocaleString("ja-JP")}${mission.suffix || ""}</p>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  function premiumCard(premium) {
    const achievement = state.achievements[premium.id];
    const status = achievement ? (achievement.proofType === "photo" ? "証拠あり" : "達成済み") : "未達成";
    return `
      <div class="card premium-card ${achievement ? "done" : ""}">
        <div>
          <b>${escapeHtml(premium.name)}</b>
          <div class="muted">${escapeHtml(typeLabel(premium.type))} / ${status}</div>
          <p>${escapeHtml(premium.description || "")}</p>
        </div>
        <div class="actions">
          <button class="secondary" data-action="premium-detail" data-id="${premium.id}">詳細</button>
          <button class="secondary" data-action="premium" data-id="${premium.id}" data-proof="self">達成</button>
          <button class="secondary" data-action="premium" data-id="${premium.id}" data-proof="photo">証拠あり</button>
          <button class="ghost" data-action="premium" data-id="${premium.id}" data-proof="none">未達成</button>
        </div>
      </div>
    `;
  }

  function premiumDetail(premium) {
    const achievement = state.achievements[premium.id];
    const fields = [
      ["対応機種", premium.machineName],
      ["種類", typeLabel(premium.type)],
      ["説明", premium.description],
      ["発生タイミング", premium.occurrenceTiming],
      ["判別ポイント", premium.identificationPoint],
      ["写真で判別しやすいか", proofLabel(premium.proofDifficulty)],
      ["音系プレミアかどうか", premium.isSoundPremium ? "はい" : "いいえ"],
      ["注意点", premium.caution]
    ];
    return `
      <div class="panel">
        <div class="section-title">
          <h3>${escapeHtml(premium.name)}</h3>
          <button class="ghost" data-action="premium-close-detail">閉じる</button>
        </div>
        <div class="list">
          ${fields.map(([label, value]) => `<div class="card"><b>${escapeHtml(label)}</b><div>${escapeHtml(value || "未設定")}</div></div>`).join("")}
        </div>
        <p class="notice">${escapeHtml(premiumNotice(premium))}</p>
        <div class="actions">
          <button class="primary" data-action="premium" data-id="${premium.id}" data-proof="self">達成登録</button>
          <button class="secondary" data-action="premium" data-id="${premium.id}" data-proof="photo">証拠ありで登録</button>
          ${achievement ? `<button class="ghost" data-action="premium" data-id="${premium.id}" data-proof="none">達成を取り消す</button>` : ""}
        </div>
      </div>
    `;
  }

  function typeLabel(type) {
    return JDL.premiumTypeLabels[type] || JDL.premiumTypeLabels.other;
  }

  function proofLabel(value) {
    return JDL.proofDifficultyLabels[value] || JDL.proofDifficultyLabels.normal;
  }

  function premiumNotice(premium) {
    if (["sound", "contradiction", "stop", "timing", "freeze"].includes(premium.type)) {
      return "このプレミアは写真だけでは判別しにくい演出です。達成登録する場合は、発生タイミングや状況をメモに残してください。";
    }
    if (["lamp", "panel", "hidden"].includes(premium.type)) {
      return "店舗のルールに従い、撮影が禁止されている場合は写真を撮影しないでください。";
    }
    return "発生状況をメモに残して、後から確認できるようにしてください。";
  }

  function renderTitles() {
    const totals = JDL.aggregateSessions(state.sessions);
    const byMachine = JDL.aggregateByMachine(state.sessions);
    const allPremiumTotal = JDL.machines.reduce((sum, machine) => sum + machine.premiums.length, 0);
    const allPremiumDone = JDL.machines.reduce((sum, machine) => sum + machine.premiums.filter((premium) => state.achievements[premium.id]).length, 0);
    const rate = allPremiumTotal ? allPremiumDone / allPremiumTotal : 0;
    const progress = JDL.titleProgress(totals.gameCount, rate);
    const nextPercent = progress.next ? Math.min(100, totals.gameCount / progress.next.threshold * 100) : 100;
    app.innerHTML = `
      <section class="grid">
        <div class="panel">
          <div class="section-title"><h2>称号</h2><strong>${escapeHtml(progress.current)}</strong></div>
          <div class="grid two">
            <div class="card stat"><span>累計ゲーム数</span><strong>${totals.gameCount.toLocaleString("ja-JP")}G</strong></div>
            <div class="card stat"><span>プレミア達成</span><strong>${Math.round(rate * 100)}%</strong></div>
          </div>
          <h3>次の称号</h3>
          <p>${progress.next ? `${escapeHtml(progress.next.name)} まであと ${(progress.next.threshold - totals.gameCount).toLocaleString("ja-JP")}G` : "ゲーム数称号はすべて到達済みです。"}</p>
          <div class="progress"><span style="width:${nextPercent}%"></span></div>
        </div>
        <div class="panel">
          <div class="section-title"><h3>獲得済み称号</h3></div>
          <div class="list">
            ${progress.earned.map((title) => `<div class="card"><b>${escapeHtml(title.name)}</b><div class="muted">${title.threshold.toLocaleString("ja-JP")}G 達成</div></div>`).join("") || "<p class='muted'>まだ称号はありません。</p>"}
            ${progress.premiumTitles.map((name) => `<div class="card"><b>${escapeHtml(name)}</b><div class="muted">プレミア達成率</div></div>`).join("")}
          </div>
        </div>
        <div class="panel">
          <div class="section-title"><h3>未獲得称号</h3></div>
          <div class="list">${progress.titles.filter((title) => totals.gameCount < title.threshold).map((title) => `<div class="card"><b>${escapeHtml(title.name)}</b><div class="muted">${title.threshold.toLocaleString("ja-JP")}G</div></div>`).join("")}</div>
        </div>
        <div class="panel">
          <div class="section-title"><h3>機種別称号</h3></div>
          <div class="list">
            ${byMachine.map((item) => {
              const apprentice = item.gameCount >= 10000;
              const artisan = item.gameCount >= 50000;
              const machine = JDL.getMachine(item.machineId);
              const machinePremiumRate = Math.round(JDL.premiumRate(machine, state.achievements) * 100);
              const nameBase = shortMachineName(item.machineName);
              return `
                <div class="card">
                  <b>${escapeHtml(item.machineName)}</b>
                  <div class="muted">${item.gameCount.toLocaleString("ja-JP")}G / 収支 ${JDL.yen(item.profitYen)} / プレミア ${machinePremiumRate}%</div>
                  <p>${apprentice ? `${escapeHtml(nameBase)}見習い` : `${(10000 - item.gameCount).toLocaleString("ja-JP")}Gで見習い`} / ${artisan ? `${escapeHtml(nameBase)}職人` : `${Math.max(0, 50000 - item.gameCount).toLocaleString("ja-JP")}Gで職人`} / ${machinePremiumRate >= 100 ? `${escapeHtml(nameBase)}プレミアマスター` : `プレミア100%まであと${100 - machinePremiumRate}%`}</p>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </section>
    `;
  }

  function shortMachineName(name) {
    return name
      .replace("ジャグラー", "ジャグ")
      .replace("マイジャグラー", "マイジャグ")
      .replace("ゴーゴージャグラー", "ゴージャグ")
      .replace("ハッピージャグラー", "ハッピー");
  }

  function displayMachineName(session) {
    return JDL.getMachine(session.machineId)?.name || session.machineName || "";
  }

  render();
})();
