(function () {
  const isLocalhost = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  const canUseServiceWorker = "serviceWorker" in navigator && (window.isSecureContext || isLocalhost);
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  let deferredInstallPrompt = null;

  finishLaunchAnimation();

  window.addEventListener("load", function () {
    injectAppUi();
    updateNetworkStatus();

    if (canUseServiceWorker) {
      navigator.serviceWorker.register("./service-worker.js").catch(function (error) {
        console.warn("Service worker registration failed:", error);
      });
    }

    if (isIos && !isStandalone) {
      showInstallCard("iOSではSafariの共有ボタンから「ホーム画面に追加」を選ぶと、アプリ風に起動できます。", false);
    }
  });

  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (!isStandalone) {
      showInstallCard("この端末にアプリとして追加できます。", true);
    }
  });

  window.addEventListener("appinstalled", function () {
    deferredInstallPrompt = null;
    hideInstallCard();
    showStatus("ホーム画面に追加しました。", true);
  });

  window.addEventListener("online", updateNetworkStatus);
  window.addEventListener("offline", updateNetworkStatus);

  function finishLaunchAnimation() {
    const launchScreen = document.querySelector("[data-launch-screen]");
    if (!launchScreen) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const delay = reduceMotion ? 180 : 2450;
    window.setTimeout(function () {
      launchScreen.classList.add("is-complete");
      window.setTimeout(function () {
        launchScreen.remove();
      }, reduceMotion ? 160 : 520);
    }, delay);
  }

  function injectAppUi() {
    const shell = document.querySelector(".app-shell");
    const nav = document.querySelector(".tabbar");
    if (!shell || !nav || document.querySelector("[data-install-card]")) return;

    const status = document.createElement("div");
    status.className = "app-status";
    status.setAttribute("aria-live", "polite");
    status.dataset.appStatus = "";
    shell.insertBefore(status, nav.nextSibling);

    const card = document.createElement("section");
    card.className = "install-card";
    card.dataset.installCard = "";
    card.innerHTML = [
      "<h2>スマホアプリとして使う</h2>",
      "<p data-install-message></p>",
      "<div class=\"actions\">",
      "<button class=\"primary\" type=\"button\" data-install-button>インストール</button>",
      "<button class=\"ghost\" type=\"button\" data-install-close>閉じる</button>",
      "</div>"
    ].join("");
    shell.insertBefore(card, nav.nextSibling);

    card.querySelector("[data-install-button]").addEventListener("click", installApp);
    card.querySelector("[data-install-close]").addEventListener("click", hideInstallCard);
  }

  function showInstallCard(message, canInstall) {
    const card = document.querySelector("[data-install-card]");
    if (!card) return;
    card.querySelector("[data-install-message]").textContent = message;
    card.querySelector("[data-install-button]").style.display = canInstall ? "" : "none";
    card.classList.add("show");
  }

  function hideInstallCard() {
    const card = document.querySelector("[data-install-card]");
    if (card) card.classList.remove("show");
  }

  async function installApp() {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    hideInstallCard();
  }

  function updateNetworkStatus() {
    if (!navigator.onLine) {
      showStatus("オフラインです。保存済みデータとキャッシュ済み画面は利用できます。", false);
      return;
    }
    hideStatus();
  }

  function showStatus(message, temporary) {
    const status = document.querySelector("[data-app-status]");
    if (!status) return;
    status.textContent = message;
    status.classList.add("show");
    if (temporary) {
      setTimeout(hideStatus, 3500);
    }
  }

  function hideStatus() {
    const status = document.querySelector("[data-app-status]");
    if (status) status.classList.remove("show");
  }
})();
