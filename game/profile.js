// Sistema: profile. Dependências compartilhadas recebidas explicitamente.

export function installApp(app) {
  app.loadCoins = function loadCoins() {
    const saved = localStorage.getItem(app.COINS_STORAGE_KEY);
    const value = saved === null ? 0 : parseInt(saved, 10);
    return Number.isFinite(value) && value >= 0 ? value : 0;
  };

  app.saveCoins = function saveCoins(amount) {
    localStorage.setItem(app.COINS_STORAGE_KEY, String(amount));
  };

  app.loadFichas = function loadFichas() {
    const saved = localStorage.getItem(app.FICHAS_STORAGE_KEY);
    const value = saved === null ? 0 : parseInt(saved, 10);
    return Number.isFinite(value) && value >= 0 ? value : 0;
  };

  app.saveFichas = function saveFichas(amount) {
    localStorage.setItem(app.FICHAS_STORAGE_KEY, String(amount));
  };

  app.loadPendingCoinMultiplier = function loadPendingCoinMultiplier() {
    const saved = parseInt(
      localStorage.getItem(app.COIN_MULTIPLIER_KEY) || "0",
      10
    );
    if (!Number.isFinite(saved) || saved <= 0) return 0;
    // Migração: formato antigo salvava "3" para uma única carga.
    if (saved === app.COIN_MULTIPLIER_VALUE) return 1;
    return saved;
  };

  app.savePendingCoinMultiplier = function savePendingCoinMultiplier(charges) {
    if (charges > 0) {
      localStorage.setItem(
        app.COIN_MULTIPLIER_KEY,
        String(Math.max(0, charges | 0))
      );
    } else {
      localStorage.removeItem(app.COIN_MULTIPLIER_KEY);
    }
  };

  app.hasPendingCoinMultiplier = function hasPendingCoinMultiplier() {
    return app.loadPendingCoinMultiplier() > 0;
  };

  app.activateCoinMultiplier = function activateCoinMultiplier() {
    app.savePendingCoinMultiplier(app.loadPendingCoinMultiplier() + 1);
  };

  app.loadPendingCalibratedTireCount = function loadPendingCalibratedTireCount() {
    const saved = parseInt(localStorage.getItem(app.CALIBRATED_TIRE_KEY) || "0", 10);
    if (!Number.isFinite(saved) || saved <= 0) return 0;
    // Migração: formato antigo era "1".
    return saved;
  };

  app.hasPendingCalibratedTire = function hasPendingCalibratedTire() {
    return app.loadPendingCalibratedTireCount() > 0;
  };

  app.activateCalibratedTire = function activateCalibratedTire() {
    const next = app.loadPendingCalibratedTireCount() + 1;
    localStorage.setItem(app.CALIBRATED_TIRE_KEY, String(next));
  };

  app.consumeCalibratedTire = function consumeCalibratedTire() {
    const next = app.loadPendingCalibratedTireCount() - 1;
    if (next > 0) {
      localStorage.setItem(app.CALIBRATED_TIRE_KEY, String(next));
    } else {
      localStorage.removeItem(app.CALIBRATED_TIRE_KEY);
    }
  };

  app.rollPriceBetween = function rollPriceBetween(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  };

  app.loadOvalTickets = function loadOvalTickets() {
    const saved = localStorage.getItem(app.OVAL_TICKETS_KEY);
    const value = saved === null ? 0 : parseInt(saved, 10);
    return Number.isFinite(value) && value >= 0 ? value : 0;
  };

  app.saveOvalTickets = function saveOvalTickets(amount) {
    localStorage.setItem(app.OVAL_TICKETS_KEY, String(Math.max(0, amount | 0)));
  };

  app.getOvalTickets = function getOvalTickets() {
    return app.loadOvalTickets();
  };

  app.addOvalTickets = function addOvalTickets(amount) {
    const next = app.loadOvalTickets() + Math.max(0, amount | 0);
    app.saveOvalTickets(next);
    return next;
  };

  app.consumeOvalTickets = function consumeOvalTickets(amount) {
    const cost = Math.max(1, amount | 0);
    const have = app.loadOvalTickets();
    if (have < cost) return false;
    app.saveOvalTickets(have - cost);
    return true;
  };

  app.hasOvalTickets = function hasOvalTickets(amount) {
    return app.loadOvalTickets() >= Math.max(1, amount | 0);
  };

  app.activateOvalTicket = function activateOvalTicket() {
    app.addOvalTickets(1);
  };

  app.getTrackTicketCost = function getTrackTicketCost(trackId) {
    const id = trackId || window.NEON_RUSH_ACTIVE_TRACK;
    const data =
      window.NEON_RUSH_TRACKS && id ? window.NEON_RUSH_TRACKS[id] : null;
    const feats = data && data.features ? data.features : null;
    if (!feats || !feats.requiresTicket) return 0;
    return typeof feats.ticketCost === "number" ? feats.ticketCost : 1;
  };

  app.activeTrackRequiresTicket = function activeTrackRequiresTicket() {
    return app.getTrackTicketCost() > 0;
  };

  app.refreshPlayButton = function refreshPlayButton() {
    const btn = app.btnStartRace;
    if (!btn) return;
    const cost = app.getTrackTicketCost();
    const needsTicket = cost > 0;
    const canPlay = !needsTicket || app.hasOvalTickets(cost);
    btn.classList.toggle("needs-ticket", needsTicket && !canPlay);
    if (needsTicket && !canPlay) {
      btn.textContent = "SEM TICKET";
      btn.title = "Compre um Ticket Oval na Loja para correr aqui";
    } else if (needsTicket) {
      btn.textContent = "JOGAR (−" + cost + ")";
      btn.title = "Gasta " + cost + " ticket para correr no Neon Oval";
    } else {
      btn.textContent = "JOGAR";
      btn.title = "";
    }
  };

  app.getCoinIconHtml = function getCoinIconHtml(className) {
    return (
      '<svg class="' +
      (className || "coin-icon") +
      '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<circle cx="12" cy="12" r="10" fill="#ffd24a" stroke="#c99212" stroke-width="2"/>' +
      '<circle cx="12" cy="12" r="7.25" fill="none" stroke="#ffe79a" stroke-width="1.4"/>' +
      '<text x="12" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#8a6200" font-family="Orbitron, sans-serif">$</text>' +
      "</svg>"
    );
  };

  app.getFichaIconHtml = function getFichaIconHtml(className) {
    return (
      '<svg class="' +
      (className || "ficha-icon") +
      '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<circle cx="12" cy="12" r="10" fill="#e53935" stroke="#8e1512" stroke-width="2"/>' +
      '<circle cx="12" cy="12" r="7.4" fill="none" stroke="#ff8a80" stroke-width="1.2"/>' +
      '<path fill="#b71c1c" d="M12 5.2l1.55 4.05 4.35.18-3.4 2.7 1.15 4.2L12 14.4l-3.65 1.93 1.15-4.2-3.4-2.7 4.35-.18z"/>' +
      "</svg>"
    );
  };

  app.refreshMoneyLabel = function refreshMoneyLabel(displayCoins) {
    if (!app._coinFlyActive || displayCoins != null) {
      const shown = displayCoins != null ? displayCoins : app.coins;
      if (app.moneyLabel) app.moneyLabel.textContent = String(shown);
    }
    if (app.fichaLabel && !app._fichaFlyActive) {
      if (app._fichaFlyHold != null) {
        app.fichaLabel.textContent = String(app._fichaFlyHold);
      } else {
        app.fichaLabel.textContent = String(app.fichas || 0);
      }
    }
    const ticketBadge = document.getElementById("ticketBadge");
    if (ticketBadge) {
      const tickets = app.getOvalTickets();
      ticketBadge.textContent = "Ticket ×" + tickets;
      ticketBadge.hidden = tickets <= 0;
    }
    const multBadge = document.getElementById("multiplierBadge");
    if (multBadge) {
      const charges = app.loadPendingCoinMultiplier();
      multBadge.textContent =
        "×" + app.COIN_MULTIPLIER_VALUE + " próximas (" + charges + ")";
      multBadge.hidden = charges <= 0;
    }
    const tireBadge = document.getElementById("tireBadge");
    if (tireBadge) {
      const charges = app.loadPendingCalibratedTireCount();
      tireBadge.textContent =
        "Pneu +" + app.CALIBRATED_TIRE_BONUS_PCT + "% (" + charges + ")";
      tireBadge.hidden = charges <= 0;
    }
    if (typeof app.refreshPlayButton === "function") {
      app.refreshPlayButton();
    }
    if (typeof app.refreshAccountPanel === "function") {
      app.refreshAccountPanel();
    }
  };

  app.playCurrencyFlyCelebration = function playCurrencyFlyCelebration(opts) {
    const pending = opts && opts.pending;
    const labelEl = opts && opts.labelEl;
    const getIconHtml = opts && opts.getIconHtml;
    const flyClass = (opts && opts.flyClass) || "fly-coin";
    const iconClass = (opts && opts.iconClass) || "coin-icon coin-icon--fly";
    const pulseClass = (opts && opts.pulseClass) || "coin-pulse";
    const activeFlag = (opts && opts.activeFlag) || "_coinFlyActive";
    const onComplete = opts && opts.onComplete;

    if (!pending || !(pending.amount > 0) || !labelEl || typeof getIconHtml !== "function") {
      if (typeof onComplete === "function") onComplete();
      else app.refreshMoneyLabel();
      return;
    }

    const from = pending.from | 0;
    const to = pending.to | 0;
    const amount = pending.amount | 0;

    let layer = document.getElementById("coinFlyLayer");
    if (!layer) {
      layer = document.createElement("div");
      layer.id = "coinFlyLayer";
      layer.setAttribute("aria-hidden", "true");
      document.body.appendChild(layer);
    }
    layer.innerHTML = "";

    const target =
      (opts && opts.targetEl) ||
      document.getElementById("btnAccount") ||
      document.querySelector(".menu-account") ||
      labelEl;
    const targetRect = target.getBoundingClientRect();
    const destX = targetRect.left + targetRect.width * 0.5;
    const destY = targetRect.top + targetRect.height * 0.5;

    const originX = window.innerWidth * 0.5;
    const originY = window.innerHeight * 0.48;
    const pieceCount = Math.min(14, Math.max(6, Math.round(amount / 1.5)));
    const flightMs = 1250;
    const staggerMs = 55;

    app[activeFlag] = true;
    labelEl.textContent = String(from);
    if (target) target.classList.remove(pulseClass);

    for (let i = 0; i < pieceCount; i++) {
      const el = document.createElement("div");
      el.className = flyClass;
      el.innerHTML = getIconHtml(iconClass);
      const sx = originX + (Math.random() - 0.5) * 100;
      const sy = originY + (Math.random() - 0.5) * 70;
      el.style.left = sx + "px";
      el.style.top = sy + "px";
      layer.appendChild(el);

      const dx = destX - sx;
      const dy = destY - sy;
      const delay = i * staggerMs;
      if (typeof el.animate === "function") {
        el.animate(
          [
            {
              transform: "translate(-50%, -50%) scale(0.35)",
              opacity: 0,
            },
            {
              transform: "translate(-50%, -50%) scale(1.2)",
              opacity: 1,
              offset: 0.12,
            },
            {
              transform:
                "translate(calc(-50% + " +
                dx * 0.55 +
                "px), calc(-50% + " +
                (dy * 0.4 - 36) +
                "px)) scale(1)",
              opacity: 1,
              offset: 0.45,
            },
            {
              transform:
                "translate(calc(-50% + " +
                dx +
                "px), calc(-50% + " +
                dy +
                "px)) scale(0.45)",
              opacity: 1,
              offset: 0.88,
            },
            {
              transform:
                "translate(calc(-50% + " +
                dx +
                "px), calc(-50% + " +
                dy +
                "px)) scale(0.15)",
              opacity: 0,
            },
          ],
          {
            duration: flightMs,
            delay: delay,
            easing: "cubic-bezier(0.22, 0.7, 0.2, 1)",
            fill: "forwards",
          }
        );
      }
    }

    const countDelay = 180;
    const countMs = flightMs + (pieceCount - 1) * staggerMs * 0.65;
    const t0 = performance.now();

    function tick(now) {
      const t = Math.min(
        1,
        Math.max(0, (now - t0 - countDelay) / countMs)
      );
      const eased = 1 - Math.pow(1 - t, 3);
      labelEl.textContent = String(Math.round(from + (to - from) * eased));
      if (t < 1) {
        requestAnimationFrame(tick);
        return;
      }
      app[activeFlag] = false;
      layer.innerHTML = "";
      if (target) {
        target.classList.add(pulseClass);
        setTimeout(function () {
          target.classList.remove(pulseClass);
        }, 450);
      }
      if (typeof onComplete === "function") onComplete();
      else app.refreshMoneyLabel();
    }
    requestAnimationFrame(tick);
  };

  app.playCoinFlyCelebration = function playCoinFlyCelebration(pending, onComplete) {
    app.playCurrencyFlyCelebration({
      pending: pending,
      labelEl: app.moneyLabel,
      targetEl:
        document.querySelector(".menu-money-value") ||
        document.getElementById("btnAccount"),
      getIconHtml: app.getCoinIconHtml,
      flyClass: "fly-coin",
      iconClass: "coin-icon coin-icon--fly",
      pulseClass: "coin-pulse",
      activeFlag: "_coinFlyActive",
      onComplete: function () {
        app.refreshMoneyLabel();
        if (typeof onComplete === "function") onComplete();
      },
    });
  };

  app.playFichaFlyCelebration = function playFichaFlyCelebration(pending, onComplete) {
    app._fichaFlyHold = null;
    app.playCurrencyFlyCelebration({
      pending: pending,
      labelEl: app.fichaLabel,
      targetEl:
        document.querySelector(".menu-ficha-value") ||
        document.getElementById("btnAccount"),
      getIconHtml: app.getFichaIconHtml,
      flyClass: "fly-coin fly-ficha",
      iconClass: "ficha-icon ficha-icon--fly",
      pulseClass: "ficha-pulse",
      activeFlag: "_fichaFlyActive",
      onComplete: function () {
        app.refreshMoneyLabel();
        if (typeof onComplete === "function") onComplete();
      },
    });
  };

  app.playPendingRewardCelebrations = function playPendingRewardCelebrations() {
    const coinPending = app.pendingCoinFly;
    const fichaPending = app.pendingFichaFly;
    app.pendingCoinFly = null;
    app.pendingFichaFly = null;

    function playFichas() {
      if (
        fichaPending &&
        fichaPending.amount > 0 &&
        typeof app.playFichaFlyCelebration === "function"
      ) {
        app.playFichaFlyCelebration(fichaPending);
      } else {
        app._fichaFlyHold = null;
        app.refreshMoneyLabel();
      }
    }

    if (
      coinPending &&
      coinPending.amount > 0 &&
      typeof app.playCoinFlyCelebration === "function"
    ) {
      // Mantém o placar de fichas no valor antigo até a vez delas
      if (fichaPending && fichaPending.amount > 0) {
        app._fichaFlyHold = fichaPending.from | 0;
        if (app.fichaLabel) {
          app.fichaLabel.textContent = String(app._fichaFlyHold);
        }
      }
      app.playCoinFlyCelebration(coinPending, playFichas);
    } else {
      playFichas();
    }
  };

  app.getCoinRewardsForActiveTrack = function getCoinRewardsForActiveTrack() {
    try {
      const data =
        typeof app.getActiveTrackData === "function"
          ? app.getActiveTrackData()
          : null;
      const custom =
        data && data.features && data.features.coinRewards
          ? data.features.coinRewards
          : null;
      if (custom && typeof custom === "object") return custom;
    } catch (e) {}
    return app.COIN_REWARDS;
  };

  app.rewardCoinsForPlace = function rewardCoinsForPlace(place) {
    const table = app.getCoinRewardsForActiveTrack();
    const base = table[place] || 0;
    const multCharges = app.loadPendingCoinMultiplier();
    // Só gasta a carga ×3 quando há moedas a multiplicar (ex.: 3º dá 0).
    const multiplier =
      multCharges > 0 && base > 0 ? app.COIN_MULTIPLIER_VALUE : 1;
    const gained = base * multiplier;
    const from = app.coins;
    if (multCharges > 0 && base > 0) {
      app.savePendingCoinMultiplier(multCharges - 1);
    }
    if (gained > 0) {
      app.coins += gained;
      app.saveCoins(app.coins);
      app.pendingCoinFly = {
        from: from,
        to: app.coins,
        amount: gained,
      };
      // Mantém o total antigo no placar até a animação no menu
      app.refreshMoneyLabel(from);
    } else {
      app.pendingCoinFly = null;
      app.refreshMoneyLabel();
    }
    return { gained: gained, multiplier: multiplier, base: base };
  };

  app.isActiveTrackOval = function isActiveTrackOval() {
    try {
      const data =
        typeof app.getActiveTrackData === "function"
          ? app.getActiveTrackData()
          : null;
      return !!(data && data.features && data.features.ovalArena);
    } catch (e) {
      return false;
    }
  };

  app.getFichaRewardForFirst = function getFichaRewardForFirst() {
    return app.isActiveTrackOval()
      ? app.FICHA_REWARD_OVAL
      : app.FICHA_REWARD_NORMAL;
  };

  app.rewardFichasForPlace = function rewardFichasForPlace(place) {
    if (place !== 1) return { gained: 0 };
    const gained = app.getFichaRewardForFirst() || 0;
    const from = app.fichas || 0;
    if (gained > 0) {
      app.fichas = from + gained;
      app.saveFichas(app.fichas);
      app.pendingFichaFly = {
        from: from,
        to: app.fichas,
        amount: gained,
      };
      app._fichaFlyHold = from;
      if (app.fichaLabel) app.fichaLabel.textContent = String(from);
    } else {
      app.pendingFichaFly = null;
      app._fichaFlyHold = null;
    }
    return { gained: gained };
  };

  app.getCarDef = function getCarDef(carId) {
    return (
      (window.NEON_RUSH_CARS && window.NEON_RUSH_CARS[carId]) ||
      window.NEON_RUSH_CARS.starter
    );
  };

  app.loadPurchasedCars = function loadPurchasedCars() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(app.PURCHASED_CARS_KEY)
      );
      if (Array.isArray(saved)) {
        return saved.filter(function (id) {
          return window.NEON_RUSH_CARS && window.NEON_RUSH_CARS[id];
        });
      }
    } catch (e) {}
    return [];
  };

  app.savePurchasedCars = function savePurchasedCars(ids) {
    localStorage.setItem(app.PURCHASED_CARS_KEY, JSON.stringify(ids));
  };

  app.purchaseCar = function purchaseCar(carId) {
    const purchased = app.loadPurchasedCars();
    if (purchased.indexOf(carId) === -1) {
      purchased.push(carId);
      app.savePurchasedCars(purchased);
      app.refreshAccountStats();
    }
  };

  app.shuffleArray = function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  };

  app.loadOwnedCars = function loadOwnedCars() {
    // Só o que vem de graça + o que foi comprado na loja
    const owned = Object.keys(window.NEON_RUSH_CARS || {}).filter(
      function (id) {
        return window.NEON_RUSH_CARS[id].ownedByDefault;
      }
    );
    app.loadPurchasedCars().forEach(function (id) {
      if (owned.indexOf(id) === -1) owned.push(id);
    });
    // Limpa save antigo que liberava carros sem comprar
    localStorage.removeItem("neonRush.ownedCars");
    return owned;
  };

  app.getTotalCarsCount = function getTotalCarsCount() {
    return Object.keys(window.NEON_RUSH_CARS || {}).length;
  };

  app.loadWins = function loadWins() {
    const saved = parseInt(localStorage.getItem(app.WINS_STORAGE_KEY) || "0", 10);
    return Number.isFinite(saved) && saved >= 0 ? saved : 0;
  };

  app.saveWins = function saveWins(amount) {
    localStorage.setItem(app.WINS_STORAGE_KEY, String(amount));
  };

  app.refreshAccountStats = function refreshAccountStats() {
    const carsText =
      app.loadOwnedCars().length + "/" + app.getTotalCarsCount();
    const carsLabel = document.getElementById("carsCollectionLabel");
    const winsLabel = document.getElementById("winsLabel");
    if (carsLabel) carsLabel.textContent = carsText;
    if (winsLabel) winsLabel.textContent = String(app.wins);
    if (typeof app.refreshAccountPanel === "function") {
      app.refreshAccountPanel();
    }
  };

  app.refreshAccountPanel = function refreshAccountPanel() {
    const carsEl = document.getElementById("accountCarsDetail");
    const winsEl = document.getElementById("accountWinsDetail");
    const ticketsEl = document.getElementById("accountTicketsDetail");
    const boostRow = document.getElementById("accountBoostRow");
    const boostEl = document.getElementById("accountBoostDetail");
    if (carsEl) {
      carsEl.textContent =
        app.loadOwnedCars().length + "/" + app.getTotalCarsCount();
    }
    if (winsEl) winsEl.textContent = String(app.wins);
    if (ticketsEl) ticketsEl.textContent = String(app.getOvalTickets());
    if (boostRow && boostEl) {
      const boosts = [];
      const multCharges = app.loadPendingCoinMultiplier();
      if (multCharges > 0) {
        boosts.push("Moedas ×" + app.COIN_MULTIPLIER_VALUE + " (" + multCharges + ")");
      }
      const tireCharges = app.loadPendingCalibratedTireCount();
      if (tireCharges > 0) {
        boosts.push(
          "Pneu +" + app.CALIBRATED_TIRE_BONUS_PCT + "% (" + tireCharges + ")"
        );
      }
      if (boosts.length) {
        boostEl.textContent = boosts.join(" · ");
        boostRow.hidden = false;
      } else {
        boostEl.textContent = "—";
        boostRow.hidden = true;
      }
    }
  };

  app.registerWinIfFirst = function registerWinIfFirst(place) {
    if (place !== 1) return false;
    app.wins += 1;
    app.saveWins(app.wins);
    app.refreshAccountStats();
    return true;
  };

  app.loadEquippedCarId = function loadEquippedCarId() {
    const owned = app.loadOwnedCars();
    const saved = localStorage.getItem(app.EQUIPPED_CAR_KEY);
    if (saved && owned.indexOf(saved) !== -1) return saved;
    const fallback = window.NEON_RUSH_DEFAULT_CAR || "starter";
    localStorage.setItem(app.EQUIPPED_CAR_KEY, fallback);
    return fallback;
  };

  app.saveEquippedCarId = function saveEquippedCarId(carId) {
    localStorage.setItem(app.EQUIPPED_CAR_KEY, carId);
  };

  app.refreshEquippedCarLabel = function refreshEquippedCarLabel() {
    // Nome/raridade do carro equipado não são mais exibidos no menu.
  };
}

export function initializeEconomy(app) {
  app.COIN_REWARDS = { 1: 11, 2: 7, 3: 0 };
  app.COINS_STORAGE_KEY = "neonRush.coins";
  app.FICHAS_STORAGE_KEY = "neonRush.fichas";
  app.FICHA_REWARD_NORMAL = 3;
  app.FICHA_REWARD_OVAL = 5;
  app.COIN_MULTIPLIER_KEY = "neonRush.coinMultiplierNext";
  app.COIN_MULTIPLIER_PRICE = 11;
  app.COIN_MULTIPLIER_VALUE = 3;
  app.CALIBRATED_TIRE_KEY = "neonRush.calibratedTireNext";
  app.CALIBRATED_TIRE_PRICE_MIN = 30;
  app.CALIBRATED_TIRE_PRICE_MAX = 50;
  app.CALIBRATED_TIRE_SPEED_MULT = 1.25;
  app.CALIBRATED_TIRE_BONUS_PCT = Math.round(
    (app.CALIBRATED_TIRE_SPEED_MULT - 1) * 100
  );
  app.OVAL_TICKETS_KEY = "neonRush.ovalTickets";
  app.OVAL_TICKET_PRICE = 20;
  app.ensureCurrencyHudIcons = function ensureCurrencyHudIcons() {
    const moneyWrap = document.querySelector(".menu-money-value");
    if (moneyWrap && !moneyWrap.querySelector(".coin-icon")) {
      moneyWrap.insertAdjacentHTML("afterbegin", app.getCoinIconHtml());
    }
    const fichaWrap = document.querySelector(".menu-ficha-value");
    if (fichaWrap && !fichaWrap.querySelector(".ficha-icon")) {
      fichaWrap.insertAdjacentHTML("afterbegin", app.getFichaIconHtml());
    }
  };

  app.coins = app.loadCoins();
  app.fichas = app.loadFichas();
  app.ensureCurrencyHudIcons();
  app.refreshMoneyLabel();
}

export function initializeCollection(app) {
  app.EQUIPPED_CAR_KEY = "neonRush.equippedCar";
  app.PURCHASED_CARS_KEY = "neonRush.purchasedCars";
  app.WINS_STORAGE_KEY = "neonRush.wins";
  app.wins = app.loadWins();
  app.refreshAccountStats();
}

export function bindAccountControls(app, world) {
  world.accountOpen = false;

  world.closeAccount = function closeAccount() {
    world.accountOpen = false;
    const panel = document.getElementById("accountPanel");
    if (panel) {
      panel.classList.remove("show");
      panel.setAttribute("aria-hidden", "true");
    }
    const menu = document.getElementById("mainMenu");
    if (menu) menu.classList.remove("account-open");
    if (typeof world.syncMobileControlsVisibility === "function") {
      world.syncMobileControlsVisibility();
    }
  };

  world.openAccount = function openAccount() {
    if (!world.inMenu || app.perfTestRunning) return;
    world.closeGarage({ restoreCar: true });
    world.closeShop({ restoreCar: true });
    if (typeof world.closeBazar === "function") world.closeBazar();
    if (typeof world.closeMissions === "function") world.closeMissions();
    world.accountOpen = true;
    document.getElementById("mainMenu").classList.add("account-open");
    const panel = document.getElementById("accountPanel");
    panel.classList.add("show");
    panel.setAttribute("aria-hidden", "false");
    app.refreshAccountPanel();
    world.syncMobileControlsVisibility();
  };

  world.returnToRaceHub = function returnToRaceHub() {
    if (!world.inMenu || app.perfTestRunning) return;
    world.closeGarage({ restoreCar: true });
    world.closeShop({ restoreCar: true });
    if (typeof world.closeBazar === "function") world.closeBazar();
    if (typeof world.closeMissions === "function") world.closeMissions();
    world.closeAccount();
    world.syncMobileControlsVisibility();
  };

  const btnAccount = document.getElementById("btnAccount");
  if (btnAccount) {
    btnAccount.addEventListener("click", function () {
      if (world.accountOpen) world.closeAccount();
      else world.openAccount();
    });
  }
  const btnRace = document.getElementById("btnRace");
  if (btnRace) {
    btnRace.addEventListener("click", function () {
      world.returnToRaceHub();
    });
  }
}
