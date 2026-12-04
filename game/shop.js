// Sistema: shop. Dependências compartilhadas recebidas explicitamente.

export function installScene(app, world) {
  world.disposeShopItemPreview = function disposeShopItemPreview() {
    if (world.shopItemPreview) {
      world.shopItemPreview.dispose();
      world.shopItemPreview = null;
    }
    world.shopItemPreviewId = null;
  };

  world.hideShopItemPreview = function hideShopItemPreview() {
    world.disposeShopItemPreview();
    if (world.player && world.player.mesh) world.player.mesh.setEnabled(true);
  };

  world.placeShopItemPreview = function placeShopItemPreview() {
    if (!world.shopItemPreview || !world.player || !world.player.mesh) return;
    world.shopItemPreview.position.copyFrom(world.player.mesh.position);
    world.shopItemPreview.position.y += 0.02;
  };

  world.showShopItemPreview = function showShopItemPreview(itemId) {
    try {
      if (world.shopItemPreviewId !== itemId || !world.shopItemPreview) {
        world.disposeShopItemPreview();
        world.shopItemPreview = app.createShopItemPreview(world.scene, itemId);
        world.shopItemPreviewId = itemId;
      }
      world.placeShopItemPreview();
    } catch (err) {
      console.error("Falha na prévia do item:", itemId, err);
      world.disposeShopItemPreview();
    }
    // Sempre esconde o carro na oferta de item
    if (world.player && world.player.mesh) world.player.mesh.setEnabled(false);
  };

  world.getUnownedCarIds = function getUnownedCarIds(excludeIds) {
    const owned = app.loadOwnedCars();
    const blocked = excludeIds || [];
    return Object.keys(window.NEON_RUSH_CARS || {}).filter(function (id) {
      return owned.indexOf(id) === -1 && blocked.indexOf(id) === -1;
    });
  };

  world.makeCarOffer = function makeCarOffer(carId) {
    return {
      kind: "car",
      carId: carId,
      price: window.neonRushRollCarPrice
        ? window.neonRushRollCarPrice(carId)
        : 100,
    };
  };

  world.makeItemOffer = function makeItemOffer(itemId) {
    const item = world.SHOP_FILLER_ITEMS[itemId];
    return {
      kind: "item",
      itemId: itemId,
      price: item.rollPrice(),
    };
  };

  world.getOfferableFillerIds = function getOfferableFillerIds() {
    return Object.keys(world.SHOP_FILLER_ITEMS).filter(function (id) {
      return world.SHOP_FILLER_ITEMS[id].canOffer();
    });
  };

  world.pickRandomFillerOffer = function pickRandomFillerOffer() {
    const ids = world.getOfferableFillerIds();
    if (!ids.length) return null;
    const itemId = ids[Math.floor(Math.random() * ids.length)];
    return world.makeItemOffer(itemId);
  };

  world.padShopOffersWithItems = function padShopOffersWithItems() {
    while (world.shopOffers.length < world.SHOP_OFFER_COUNT) {
      const offer = world.pickRandomFillerOffer();
      if (!offer) break;
      world.shopOffers.push(offer);
    }
  };

  world.ensureOvalTicketOffer = function ensureOvalTicketOffer() {
    const hasTicket = world.shopOffers.some(function (o) {
      return o.kind === "item" && o.itemId === "oval-ticket";
    });
    if (hasTicket) return;
    const ticket = world.makeItemOffer("oval-ticket");
    if (world.shopOffers.length < world.SHOP_OFFER_COUNT) {
      world.shopOffers.push(ticket);
    } else if (world.shopOffers.length) {
      // Garante ticket na vitrine mesmo com a loja cheia de carros
      world.shopOffers[world.shopOffers.length - 1] = ticket;
    } else {
      world.shopOffers.push(ticket);
    }
  };

  world.rollShopOffers = function rollShopOffers() {
    world.shopOffers = [];
    world.ensureDailyFreeOffer();
    world.padShopOffersWithItems();
    world.ensureOvalTicketOffer();
    world.shopIndex = 0;
  };

  world.pickReplacementOffer = function pickReplacementOffer() {
    return world.pickRandomFillerOffer();
  };

  world.stripItemOffersOfType = function stripItemOffersOfType(itemId) {
    world.shopOffers = world.shopOffers.filter(function (o) {
      return !(o.kind === "item" && o.itemId === itemId);
    });
    if (world.shopIndex >= world.shopOffers.length) {
      world.shopIndex = Math.max(0, world.shopOffers.length - 1);
    }
  };

  world.isItemOffer = function isItemOffer(offer) {
    return offer && offer.kind === "item";
  };

  world.updateShopHud = function updateShopHud() {
    const nameEl = document.getElementById("shopCarName");
    const rarityEl = document.getElementById("shopCarRarity");
    const priceEl = document.getElementById("shopCarPrice");
    const indexEl = document.getElementById("shopOfferIndex");
    const emptyEl = document.getElementById("shopEmptyMsg");
    const buyBtn = document.getElementById("btnShopBuy");
    const prevBtn = document.getElementById("btnShopPrev");
    const nextBtn = document.getElementById("btnShopNext");
    const dots = document.getElementById("shopOfferDots");

    dots.innerHTML = "";

    if (!world.shopOffers.length) {
      nameEl.textContent = "Loja";
      rarityEl.textContent = "";
      priceEl.textContent = "";
      priceEl.classList.remove("cant-afford");
      indexEl.textContent = "";
      emptyEl.hidden = false;
      emptyEl.textContent =
        app.hasPendingCoinMultiplier() || app.hasPendingCalibratedTire()
          ? "Sem ofertas — use seus itens na próxima corrida!"
          : "Sem ofertas agora — volte amanhã para o prêmio grátis!";
      buyBtn.disabled = true;
      buyBtn.textContent = "Comprar";
      prevBtn.style.visibility = "hidden";
      nextBtn.style.visibility = "hidden";
      world.refreshShopRailBadge();
      return;
    }

    emptyEl.hidden = true;
    prevBtn.style.visibility = world.shopOffers.length > 1 ? "visible" : "hidden";
    nextBtn.style.visibility = world.shopOffers.length > 1 ? "visible" : "hidden";

    const offer = world.shopOffers[world.shopIndex];
    const canAfford = app.coins >= offer.price;
    const isDailyFree = offer.kind === "daily-free";

    if (isDailyFree) {
      const canClaimDaily = world.canClaimDailyReward();
      nameEl.textContent = offer.name;
      rarityEl.textContent = canClaimDaily
        ? "1 por dia"
        : "Você já resgatou seu prêmio hoje";
      rarityEl.style.color = canClaimDaily ? offer.color : "#b8f3ff";
    } else if (world.isItemOffer(offer)) {
      const item = world.SHOP_FILLER_ITEMS[offer.itemId];
      nameEl.textContent = item.name;
      rarityEl.textContent = item.blurb;
      rarityEl.style.color = item.color;
    } else {
      const def = app.getCarDef(offer.carId);
      const rarity =
        window.NEON_RUSH_RARITIES &&
        window.NEON_RUSH_RARITIES[def.rarity];
      nameEl.textContent = def.name;
      rarityEl.textContent = rarity ? rarity.name : "";
      rarityEl.style.color = rarity ? rarity.color : "#b8f3ff";
    }

    if (isDailyFree) {
      const canClaimDaily = world.canClaimDailyReward();
      priceEl.textContent = "Grátis";
      priceEl.classList.remove("cant-afford");
      buyBtn.disabled = !canClaimDaily;
      buyBtn.textContent = canClaimDaily ? "Resgatar" : "Resgatado hoje";
    } else {
      priceEl.textContent = offer.price + " moedas";
      priceEl.classList.toggle("cant-afford", !canAfford);
      buyBtn.disabled = !canAfford;
      buyBtn.textContent = canAfford ? "Comprar" : "Sem moedas";
    }
    indexEl.textContent =
      "Oferta " + (world.shopIndex + 1) + " / " + world.shopOffers.length;

    world.shopOffers.forEach(function (_offer, i) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className =
        "shop-offer-dot" + (i === world.shopIndex ? " active" : "");
      dot.setAttribute("aria-label", "Oferta " + (i + 1));
      dot.addEventListener("click", function () {
        world.showShopOfferAt(i);
      });
      dots.appendChild(dot);
    });
    world.refreshShopRailBadge();
  };

  world.showShopOfferAt = function showShopOfferAt(index, options) {
    if (!world.shopOpen || !world.inMenu || app.perfTestRunning) return;
    const opts = options || {};
    const spinY = world.getHubSpinY();
    if (!world.shopOffers.length) {
      world.shopPreviewId = null;
      world.hideShopItemPreview();
      world.rebuildPlayerCar(world.equippedCarId, { saveEquip: true });
      world.refreshMenuDisplay({
        resetView: !!opts.resetView,
        spinY: spinY,
      });
      world.updateShopHud();
      return;
    }
    world.shopIndex =
      ((index % world.shopOffers.length) + world.shopOffers.length) %
      world.shopOffers.length;
    const offer = world.shopOffers[world.shopIndex];

    if (offer.kind === "daily-free") {
      world.shopPreviewId = null;
      if (world.player.carModelId !== world.equippedCarId) {
        world.rebuildPlayerCar(world.equippedCarId, { saveEquip: true });
      }
      world.showShopItemPreview("daily-free");
    } else if (world.isItemOffer(offer)) {
      world.shopPreviewId = null;
      if (world.player.carModelId !== world.equippedCarId) {
        world.rebuildPlayerCar(world.equippedCarId, { saveEquip: true });
      }
      world.showShopItemPreview(offer.itemId);
    } else {
      world.hideShopItemPreview();
      world.shopPreviewId = offer.carId;
      world.rebuildPlayerCar(offer.carId, { saveEquip: false });
    }

    world.refreshMenuDisplay({
      resetView: !!opts.resetView,
      spinY: spinY,
    });
    world.updateShopHud();
  };

  world.stepShop = function stepShop(delta) {
    if (!world.shopOpen || world.shopOffers.length < 2) return;
    world.showShopOfferAt(world.shopIndex + delta);
  };

  world.buyShopOffer = function buyShopOffer() {
    if (!world.shopOpen || !world.inMenu || app.perfTestRunning) return;
    const offer = world.shopOffers[world.shopIndex];
    if (!offer) return;
    if (offer.kind === "daily-free") {
      if (!world.canClaimDailyReward()) {
        world.showShopRewardToast("Você já resgatou seu prêmio de hoje.");
        return;
      }
      world.claimDailyReward();
      world.showShopOfferAt(world.shopIndex);
      return;
    }
    if (app.coins < offer.price) return;

    let postPurchase = null;
    if (world.isItemOffer(offer)) {
      const item = world.SHOP_FILLER_ITEMS[offer.itemId];
      if (!item || !item.canOffer()) return;
      app.coins -= offer.price;
      app.saveCoins(app.coins);
      postPurchase = item.activate();
      app.refreshMoneyLabel();
    } else {
      // Carros não são mais vendidos diretamente na loja.
      return;
    }

    const boughtItemId = world.isItemOffer(offer) ? offer.itemId : null;

    const replacement = world.pickReplacementOffer();
    if (replacement) {
      world.shopOffers[world.shopIndex] = replacement;
    } else {
      world.shopOffers.splice(world.shopIndex, 1);
      if (world.shopIndex >= world.shopOffers.length) {
        world.shopIndex = Math.max(0, world.shopOffers.length - 1);
      }
    }

    // Item ativado: remove cópias iguais (exceto stackable, ex.: tickets)
    if (boughtItemId) {
      const boughtItem = world.SHOP_FILLER_ITEMS[boughtItemId];
      if (!boughtItem || !boughtItem.stackable) {
        world.stripItemOffersOfType(boughtItemId);
      }
    }

    world.ensureOvalTicketOffer();
    if (postPurchase && typeof postPurchase.then === "function") {
      postPurchase.then(function () {
        world.showShopOfferAt(world.shopIndex);
      });
      return;
    }
    world.showShopOfferAt(world.shopIndex);
  };

  world.openShop = function openShop() {
    if (!world.inMenu || app.perfTestRunning) return;
    if (typeof world.closeMissions === "function") world.closeMissions();
    if (typeof world.closeAccount === "function") world.closeAccount();
    if (typeof world.closeBazar === "function") world.closeBazar();
    world.closeGarage({ restoreCar: false });
    world.rollShopOffers();
    world.shopOpen = true;
    document.getElementById("mainMenu").classList.add("shop-open");
    const panel = document.getElementById("shopPanel");
    panel.classList.add("show");
    panel.setAttribute("aria-hidden", "false");
    world.showShopOfferAt(0, { resetView: false });
    world.syncMobileControlsVisibility();
  };

  world.resolveDailyReward = function resolveDailyReward() {
    const options = [
      {
        apply: function () {
          app.fichas += 10;
          app.saveFichas(app.fichas);
          return "+10 fichas";
        },
      },
      {
        apply: function () {
          app.coins += 50;
          app.saveCoins(app.coins);
          return "+50 moedas";
        },
      },
      {
        apply: function () {
          app.fichas += 5;
          app.saveFichas(app.fichas);
          return "+5 fichas";
        },
      },
      {
        apply: function () {
          app.coins += 15;
          app.saveCoins(app.coins);
          return "+15 moedas";
        },
      },
      {
        apply: function () {
          app.activateCalibratedTire();
          return "Pneu calibrado";
        },
      },
    ];
    return options[Math.floor(Math.random() * options.length)];
  };

  world.getDailyStamp = function getDailyStamp() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  };

  world.canClaimDailyReward = function canClaimDailyReward() {
    return (
      localStorage.getItem(world.SHOP_DAILY_REWARD_CLAIM_KEY) !==
      world.getDailyStamp()
    );
  };

  world.refreshShopRailBadge = function refreshShopRailBadge() {
    const btn = document.getElementById("btnShop");
    if (!btn) return;
    btn.classList.toggle("has-claim", world.canClaimDailyReward());
  };

  world.ensureDailyFreeOffer = function ensureDailyFreeOffer() {
    const alreadyPresent = world.shopOffers.some(function (offer) {
      return offer.kind === "daily-free";
    });
    if (alreadyPresent) return;
    world.shopOffers.unshift({
      kind: "daily-free",
      name: "Prêmio grátis",
      blurb: "1 por dia",
      color: "#ffd24a",
      price: 0,
    });
  };

  world.claimDailyReward = function claimDailyReward() {
    const reward = world.resolveDailyReward();
    const rewardLabel = reward.apply();
    localStorage.setItem(
      world.SHOP_DAILY_REWARD_CLAIM_KEY,
      world.getDailyStamp()
    );
    app.refreshMoneyLabel();
    world.refreshShopRailBadge();
    world.showShopRewardToast("Prêmio grátis recebido: " + rewardLabel);
  };

  world.pickLootBoxCarReward = function pickLootBoxCarReward(rarity) {
    const owned = app.loadOwnedCars();
    const pool = Object.keys(window.NEON_RUSH_CARS || {}).filter(function (
      carId
    ) {
      const car = window.NEON_RUSH_CARS[carId];
      return car && car.rarity === rarity && owned.indexOf(carId) === -1;
    });
    if (!pool.length) return null;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return { type: "car-" + rarity, carId: picked, rarity: rarity };
  };

  world.pickNeonBoxCarReward = function pickNeonBoxCarReward() {
    return world.pickLootBoxCarReward("common");
  };

  world.rollNeonBoxReward = function rollNeonBoxReward() {
    const roll = Math.random() * 100;
    if (roll < 3) {
      const carReward = world.pickNeonBoxCarReward();
      if (carReward) return carReward;
      return { type: "coins", amount: 100 };
    }
    if (roll < 18) return { type: "oval-ticket", amount: 1 };
    if (roll < 35) return { type: "coins", amount: 50 };
    if (roll < 60) return { type: "fichas", amount: 10 };
    if (roll < 85) return { type: "coins", amount: 100 };
    return { type: "coins", amount: 100 };
  };

  world.getLootBoxCarRarityLabel = function getLootBoxCarRarityLabel(rarity) {
    const def =
      window.NEON_RUSH_RARITIES && window.NEON_RUSH_RARITIES[rarity];
    return def ? def.name : "Carro";
  };

  world.getLootBoxRewardLabel = function getLootBoxRewardLabel(reward) {
    if (!reward) return "Prêmio misterioso";
    if (reward.type && reward.type.indexOf("car-") === 0) {
      const def = app.getCarDef(reward.carId);
      const rarityName = world.getLootBoxCarRarityLabel(
        reward.rarity || reward.type.replace("car-", "")
      );
      return "Carro " + rarityName.toLowerCase() + ": " + def.name;
    }
    if (reward.type === "oval-ticket") return "Ticket Neon Oval";
    if (reward.type === "fichas") return "+" + reward.amount + " fichas";
    if (reward.type === "coins") return "+" + reward.amount + " moedas";
    return "Prêmio misterioso";
  };

  world.getNeonBoxRewardLabel = function getNeonBoxRewardLabel(reward) {
    return world.getLootBoxRewardLabel(reward);
  };

  world.applyLootBoxReward = function applyLootBoxReward(reward) {
    if (!reward) return;
    if (reward.type && reward.type.indexOf("car-") === 0) {
      app.purchaseCar(reward.carId);
      return;
    }
    if (reward.type === "oval-ticket") {
      app.activateOvalTicket();
      return;
    }
    if (reward.type === "fichas") {
      app.fichas += reward.amount;
      app.saveFichas(app.fichas);
      return;
    }
    if (reward.type === "coins") {
      app.coins += reward.amount;
      app.saveCoins(app.coins);
    }
  };

  world.applyNeonBoxReward = function applyNeonBoxReward(reward) {
    world.applyLootBoxReward(reward);
  };

  world.rollRareBoxNonCarReward = function rollRareBoxNonCarReward() {
    // Proporção original: 15 moedas / 5 fichas
    return Math.random() * 20 < 15
      ? { type: "coins", amount: 120 }
      : { type: "fichas", amount: 20 };
  };

  world.rollRareBoxReward = function rollRareBoxReward() {
    const roll = Math.random() * 100;
    if (roll < 15) return { type: "coins", amount: 120 };
    if (roll < 20) return { type: "fichas", amount: 20 };
    if (roll < 60) {
      const common = world.pickLootBoxCarReward("common");
      return common || world.rollRareBoxNonCarReward();
    }
    if (roll < 95) {
      const epic = world.pickLootBoxCarReward("epic");
      return epic || world.rollRareBoxNonCarReward();
    }
    const legendary = world.pickLootBoxCarReward("legendary");
    return legendary || world.rollRareBoxNonCarReward();
  };

  world.getRareBoxRewardLabel = function getRareBoxRewardLabel(reward) {
    return world.getLootBoxRewardLabel(reward);
  };

  world.applyRareBoxReward = function applyRareBoxReward(reward) {
    world.applyLootBoxReward(reward);
  };

  world.ensureNeonBoxOverlay = function ensureNeonBoxOverlay() {
    let overlay = document.getElementById("neonBoxOverlay");
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.id = "neonBoxOverlay";
    overlay.innerHTML =
      '<div class="neon-box-panel">' +
      '<div class="neon-box-title">CAIXA NEON</div>' +
      '<div class="neon-box-visual">' +
      '<div class="nb-box"></div>' +
      '<div class="nb-glow"></div>' +
      "</div>" +
      '<div class="neon-box-reward" id="neonBoxRewardText">Clique na caixa para abrir</div>' +
      "</div>";
    document.body.appendChild(overlay);
    return overlay;
  };

  world.playNeonBoxOpening = function playNeonBoxOpening(reward) {
    return new Promise(function (resolve) {
      const overlay = world.ensureNeonBoxOverlay();
      const rewardEl = document.getElementById("neonBoxRewardText");
      const boxEl = overlay ? overlay.querySelector(".nb-box") : null;
      if (!overlay || !rewardEl) {
        world.applyNeonBoxReward(reward);
        app.refreshMoneyLabel();
        app.refreshAccountStats();
        resolve();
        return;
      }
      overlay.classList.remove("reveal");
      overlay.classList.add("waiting-open");
      overlay.classList.add("show");
      rewardEl.textContent = "Clique na caixa para abrir";

      let opened = false;
      function openNow() {
        if (opened) return;
        opened = true;
        overlay.classList.remove("waiting-open");
        rewardEl.textContent = "Abrindo...";
        if (boxEl) boxEl.removeEventListener("click", openNow);

        setTimeout(function () {
          world.applyNeonBoxReward(reward);
          app.refreshMoneyLabel();
          app.refreshAccountStats();
          rewardEl.textContent = world.getNeonBoxRewardLabel(reward);
          overlay.classList.add("reveal");
        }, 900);

        setTimeout(function () {
          overlay.classList.remove("show", "reveal", "waiting-open");
          resolve();
        }, 4300);
      }

      if (boxEl) {
        boxEl.addEventListener("click", openNow);
      } else {
        openNow();
      }
      /* safety: keep flow moving if click listener fails on some environment */
      setTimeout(function () {
        if (!opened) openNow();
      }, 12000);
    });
  };

  app.openNeonBoxReward = function openNeonBoxReward() {
    const reward = world.rollNeonBoxReward();
    return world.playNeonBoxOpening(reward);
  };

  world.ensureRareBoxOverlay = function ensureRareBoxOverlay() {
    let overlay = document.getElementById("rareBoxOverlay");
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.id = "rareBoxOverlay";
    overlay.innerHTML =
      '<div class="rare-box-panel">' +
      '<div class="rare-box-title">CAIXA RARA</div>' +
      '<div class="rare-box-visual">' +
      '<div class="rb-box"></div>' +
      '<div class="rb-glow"></div>' +
      "</div>" +
      '<div class="rare-box-reward" id="rareBoxRewardText">Clique na caixa para abrir</div>' +
      "</div>";
    document.body.appendChild(overlay);
    return overlay;
  };

  world.playRareBoxOpening = function playRareBoxOpening(reward) {
    return new Promise(function (resolve) {
      const overlay = world.ensureRareBoxOverlay();
      const rewardEl = document.getElementById("rareBoxRewardText");
      const boxEl = overlay ? overlay.querySelector(".rb-box") : null;
      if (!overlay || !rewardEl) {
        world.applyRareBoxReward(reward);
        app.refreshMoneyLabel();
        app.refreshAccountStats();
        resolve();
        return;
      }
      overlay.classList.remove("reveal");
      overlay.classList.add("waiting-open");
      overlay.classList.add("show");
      rewardEl.textContent = "Clique na caixa para abrir";

      let opened = false;
      function openNow() {
        if (opened) return;
        opened = true;
        overlay.classList.remove("waiting-open");
        rewardEl.textContent = "Abrindo...";
        if (boxEl) boxEl.removeEventListener("click", openNow);

        setTimeout(function () {
          world.applyRareBoxReward(reward);
          app.refreshMoneyLabel();
          app.refreshAccountStats();
          rewardEl.textContent = world.getRareBoxRewardLabel(reward);
          overlay.classList.add("reveal");
        }, 900);

        setTimeout(function () {
          overlay.classList.remove("show", "reveal", "waiting-open");
          resolve();
        }, 4300);
      }

      if (boxEl) {
        boxEl.addEventListener("click", openNow);
      } else {
        openNow();
      }
      setTimeout(function () {
        if (!opened) openNow();
      }, 12000);
    });
  };

  app.openRareBoxReward = function openRareBoxReward() {
    const reward = world.rollRareBoxReward();
    return world.playRareBoxOpening(reward);
  };

  world.showShopRewardToast = function showShopRewardToast(text) {
    let toast = document.getElementById("shopRewardToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "shopRewardToast";
      toast.className = "shop-reward-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.classList.add("show");
    if (world.shopRewardToastTimer) {
      clearTimeout(world.shopRewardToastTimer);
    }
    world.shopRewardToastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 5000);
  };

  world.closeShop = function closeShop(options) {
    const opts = options || {};
    const restoreCar = opts.restoreCar !== false;
    const panel = document.getElementById("shopPanel");
    const hadItemPreview = !!world.shopItemPreview;
    world.hideShopItemPreview();
    if (restoreCar && (world.shopPreviewId || world.shopOpen || hadItemPreview)) {
      world.rebuildPlayerCar(world.equippedCarId, { saveEquip: true });
      world.placeGrid();
      world.enterMenuCamera();
    }
    world.shopPreviewId = null;
    world.shopOpen = false;
    world.shopOffers = [];
    panel.classList.remove("show");
    panel.setAttribute("aria-hidden", "true");
    document.getElementById("mainMenu").classList.remove("shop-open");
    if (restoreCar) app.refreshEquippedCarLabel();
    world.syncMobileControlsVisibility();
  };
}

export function initializeShop(app, world) {
  world.SHOP_DAILY_REWARD_CLAIM_KEY = "neonRush.shop.dailyClaim";
  world.SHOP_OFFER_COUNT = 5;
  world.shopOffers = [];
  world.shopIndex = 0;
  world.shopPreviewId = null;
  world.shopItemPreview = null;
  world.shopItemPreviewId = null;
  world.shopRewardToastTimer = null;
  world.refreshShopRailBadge();
  world.SHOP_FILLER_ITEMS = {
    multiplier: {
      id: "multiplier",
      name: "Multiplicador ×3",
      color: "#39ff9f",
      blurb: "Próxima corrida: moedas ×3",
      stackable: true,
      rollPrice: function () {
        return app.COIN_MULTIPLIER_PRICE;
      },
      canOffer: function () {
        return true;
      },
      activate: app.activateCoinMultiplier,
    },
    "calibrated-tire": {
      id: "calibrated-tire",
      name: "Pneu calibrado",
      color: "#7ec8ff",
      blurb:
        "Próxima corrida: vel. máx. +" + app.CALIBRATED_TIRE_BONUS_PCT + "%",
      stackable: true,
      rollPrice: function () {
        return app.rollPriceBetween(
          app.CALIBRATED_TIRE_PRICE_MIN,
          app.CALIBRATED_TIRE_PRICE_MAX
        );
      },
      canOffer: function () {
        return true;
      },
      activate: app.activateCalibratedTire,
    },
    "oval-ticket": {
      id: "oval-ticket",
      name: "Ticket Oval",
      color: "#ffb347",
      blurb: "1 entrada no Neon Oval",
      stackable: true,
      rollPrice: function () {
        return app.OVAL_TICKET_PRICE;
      },
      canOffer: function () {
        return true;
      },
      activate: function () {
        app.activateOvalTicket();
        app.refreshMoneyLabel();
        if (typeof app.refreshTrackLabel === "function") {
          app.refreshTrackLabel();
        }
      },
    },
    "neon-box": {
      id: "neon-box",
      name: "Caixa Neon",
      color: "#7ec8ff",
      blurb: "Abra para 1 prêmio",
      rollPrice: function () {
        return 70;
      },
      canOffer: function () {
        return true;
      },
      activate: function () {
        const reward = world.rollNeonBoxReward();
        return world.playNeonBoxOpening(reward);
      },
    },
  };
}
