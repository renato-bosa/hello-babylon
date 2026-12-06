// Sistema: bazar. Cosméticos comprados com fichas (rastros).

export function installApp(app) {
  app.BAZAR_TRAILS_KEY = "neonRush.bazar.trailsOwned";
  app.BAZAR_EQUIPPED_TRAIL_KEY = "neonRush.bazar.trailEquipped";

  app.BAZAR_TRAILS = [
    {
      id: "smoke-gray",
      name: "Fumaça Cinza",
      blurb: "Rastro clássico ao acelerar",
      priceFichas: 20,
      kind: "smoke",
      color: [0.55, 0.55, 0.58],
      emissive: [0.18, 0.18, 0.2],
    },
    {
      id: "smoke-pink",
      name: "Fumaça Rosa Neon",
      blurb: "Rastro rosa ao acelerar",
      priceFichas: 20,
      kind: "smoke",
      color: [1, 0.25, 0.75],
      emissive: [0.85, 0.1, 0.55],
    },
    {
      id: "trophy-trail",
      name: "Rastro Troféu",
      blurb: "Troféus saindo atrás do carro",
      priceFichas: 20,
      kind: "emoji",
      emoji: "🏆",
      color: [1, 0.82, 0.2],
      emissive: [0.9, 0.55, 0.05],
    },
  ];

  app.getTrailDef = function getTrailDef(trailId) {
    return app.BAZAR_TRAILS.find(function (t) {
      return t.id === trailId;
    }) || null;
  };

  app.loadOwnedTrails = function loadOwnedTrails() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(app.BAZAR_TRAILS_KEY) || "[]"
      );
      if (Array.isArray(saved)) {
        return saved.filter(function (id) {
          return !!app.getTrailDef(id);
        });
      }
    } catch (e) {}
    return [];
  };

  app.saveOwnedTrails = function saveOwnedTrails(ids) {
    localStorage.setItem(app.BAZAR_TRAILS_KEY, JSON.stringify(ids || []));
  };

  app.ownsTrail = function ownsTrail(trailId) {
    return app.loadOwnedTrails().indexOf(trailId) !== -1;
  };

  app.loadEquippedTrailId = function loadEquippedTrailId() {
    const saved = localStorage.getItem(app.BAZAR_EQUIPPED_TRAIL_KEY);
    if (saved && app.ownsTrail(saved)) return saved;
    return null;
  };

  app.saveEquippedTrailId = function saveEquippedTrailId(trailId) {
    if (!trailId) {
      localStorage.removeItem(app.BAZAR_EQUIPPED_TRAIL_KEY);
      return;
    }
    localStorage.setItem(app.BAZAR_EQUIPPED_TRAIL_KEY, trailId);
  };

  app.purchaseTrail = function purchaseTrail(trailId) {
    const def = app.getTrailDef(trailId);
    if (!def) return false;
    if (app.ownsTrail(trailId)) return false;
    if ((app.fichas || 0) < def.priceFichas) return false;
    app.fichas -= def.priceFichas;
    app.saveFichas(app.fichas);
    const owned = app.loadOwnedTrails();
    owned.push(trailId);
    app.saveOwnedTrails(owned);
    app.saveEquippedTrailId(trailId);
    app.refreshMoneyLabel();
    return true;
  };
}

export function installScene(app, world) {
  world.clearTrailFx = function clearTrailFx() {
    if (!world.trailFx || !world.trailFx.particles) return;
    while (world.trailFx.particles.length) {
      const p = world.trailFx.particles.pop();
      if (p && p.mesh) p.mesh.dispose();
    }
    world.trailFx.emitAccByKey = {};
  };

  world.ensureTrailFx = function ensureTrailFx() {
    if (world.trailFx) return world.trailFx;
    world.trailFx = {
      particles: [],
      emitAccByKey: {},
      smokeMats: {},
      emojiMats: {},
    };
    return world.trailFx;
  };

  world.getTrailSmokeMat = function getTrailSmokeMat(trailId) {
    const fx = world.ensureTrailFx();
    if (fx.smokeMats[trailId]) return fx.smokeMats[trailId];
    const def = app.getTrailDef(trailId);
    const mat = new BABYLON.StandardMaterial(
      "trailSmoke_" + trailId,
      world.scene
    );
    const c = def && def.color ? def.color : [0.5, 0.5, 0.5];
    const e = def && def.emissive ? def.emissive : c;
    mat.diffuseColor = new BABYLON.Color3(c[0], c[1], c[2]);
    mat.emissiveColor = new BABYLON.Color3(e[0], e[1], e[2]);
    mat.alpha = 0.55;
    mat.transparencyMode = BABYLON.Material.MATERIAL_ALPHABLEND;
    mat.backFaceCulling = false;
    mat.disableLighting = true;
    fx.smokeMats[trailId] = mat;
    return mat;
  };

  world.getTrailEmojiMat = function getTrailEmojiMat(trailId) {
    const fx = world.ensureTrailFx();
    if (fx.emojiMats[trailId]) return fx.emojiMats[trailId];
    const def = app.getTrailDef(trailId);
    const emoji = (def && def.emoji) || "🏆";
    const tex = new BABYLON.DynamicTexture(
      "trailEmojiTex_" + trailId,
      { width: 128, height: 128 },
      world.scene,
      false
    );
    tex.hasAlpha = true;
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, 128, 128);
    ctx.font = "90px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji, 64, 70);
    tex.update();
    const mat = new BABYLON.StandardMaterial(
      "trailEmojiMat_" + trailId,
      world.scene
    );
    mat.diffuseTexture = tex;
    mat.emissiveTexture = tex;
    mat.opacityTexture = tex;
    mat.backFaceCulling = false;
    mat.disableLighting = true;
    mat.useAlphaFromDiffuseTexture = true;
    fx.emojiMats[trailId] = mat;
    return mat;
  };

  world.spawnTrailParticle = function spawnTrailParticle(trailId, origin, back) {
    const def = app.getTrailDef(trailId);
    if (!def) return;
    const fx = world.ensureTrailFx();
    if (fx.particles.length > 72) {
      const old = fx.particles.shift();
      if (old && old.mesh) old.mesh.dispose();
    }

    let mesh;
    if (def.kind === "emoji") {
      mesh = BABYLON.MeshBuilder.CreatePlane(
        "trailEmoji_" + fx.particles.length,
        { width: 0.7, height: 0.7 },
        world.scene
      );
      mesh.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
      mesh.material = world.getTrailEmojiMat(trailId);
    } else {
      mesh = BABYLON.MeshBuilder.CreateSphere(
        "trailSmoke_" + fx.particles.length,
        { diameter: 0.55, segments: 6 },
        world.scene
      );
      mesh.material = world.getTrailSmokeMat(trailId);
    }

    const sideJitter = (Math.random() - 0.5) * 0.55;
    const right = new BABYLON.Vector3(-back.z, 0, back.x);
    mesh.position.copyFrom(origin);
    mesh.position.addInPlace(back.scale(1.35 + Math.random() * 0.35));
    mesh.position.addInPlace(right.scale(sideJitter));
    mesh.position.y += 0.25 + Math.random() * 0.2;

    fx.particles.push({
      mesh: mesh,
      age: 0,
      life: def.kind === "emoji" ? 0.85 + Math.random() * 0.35 : 0.55 + Math.random() * 0.35,
      drift: back
        .scale(1.8 + Math.random() * 1.4)
        .add(right.scale((Math.random() - 0.5) * 0.8))
        .add(new BABYLON.Vector3(0, 0.6 + Math.random() * 0.7, 0)),
      kind: def.kind,
      spin: (Math.random() - 0.5) * 4,
    });
  };

  // emitters: [{ trailId, mesh, emitting, demo?, emitKey? }]
  world.updateTrailFx = function updateTrailFx(dt, opts) {
    const options = opts || {};
    const fx = world.ensureTrailFx();
    let emitters = options.emitters;
    if (!emitters) {
      const trailId =
        options.trailId != null
          ? options.trailId
          : app.loadEquippedTrailId();
      emitters = [
        {
          trailId: trailId,
          mesh: world.player && world.player.mesh,
          emitting: !!options.emitting,
          demo: !!options.demo,
          emitKey: "player",
        },
      ];
    }
    if (!fx.emitAccByKey) fx.emitAccByKey = {};

    const activeKeys = {};
    for (let i = 0; i < emitters.length; i++) {
      const emitter = emitters[i];
      const trailId = emitter.trailId;
      const mesh = emitter.mesh;
      const key = emitter.emitKey || trailId || "default";
      activeKeys[key] = true;
      const canEmit =
        !!emitter.emitting &&
        !!trailId &&
        !!app.getTrailDef(trailId) &&
        !!mesh;
      if (!canEmit) {
        fx.emitAccByKey[key] = 0;
        continue;
      }
      const rate = emitter.demo ? 14 : 22;
      fx.emitAccByKey[key] = (fx.emitAccByKey[key] || 0) + dt * rate;
      const yaw = mesh.rotation.y;
      const back = new BABYLON.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
      while (fx.emitAccByKey[key] >= 1) {
        fx.emitAccByKey[key] -= 1;
        world.spawnTrailParticle(trailId, mesh.position, back);
      }
    }
    Object.keys(fx.emitAccByKey).forEach(function (key) {
      if (!activeKeys[key]) delete fx.emitAccByKey[key];
    });

    for (let i = fx.particles.length - 1; i >= 0; i--) {
      const p = fx.particles[i];
      p.age += dt;
      if (!p.mesh || p.age >= p.life) {
        if (p.mesh) p.mesh.dispose();
        fx.particles.splice(i, 1);
        continue;
      }
      const t = p.age / p.life;
      p.mesh.position.addInPlace(p.drift.scale(dt));
      if (p.kind === "emoji") {
        p.mesh.scaling.setAll(0.85 + (1 - t) * 0.35);
        p.mesh.visibility = 1 - t * 0.85;
        p.mesh.rotation.z += p.spin * dt;
      } else {
        const s = 0.7 + t * 1.6;
        p.mesh.scaling.setAll(s);
        p.mesh.visibility = 1 - t;
      }
    }
  };

  world.updateBazarHud = function updateBazarHud() {
    const nameEl = document.getElementById("bazarItemName");
    const blurbEl = document.getElementById("bazarItemBlurb");
    const priceEl = document.getElementById("bazarItemPrice");
    const indexEl = document.getElementById("bazarOfferIndex");
    const buyBtn = document.getElementById("btnBazarBuy");
    const prevBtn = document.getElementById("btnBazarPrev");
    const nextBtn = document.getElementById("btnBazarNext");
    const dots = document.getElementById("bazarOfferDots");
    const trails = app.BAZAR_TRAILS;
    if (!nameEl || !trails.length) return;

    world.bazarIndex = Math.max(
      0,
      Math.min(trails.length - 1, world.bazarIndex | 0)
    );
    const def = trails[world.bazarIndex];
    const owned = app.ownsTrail(def.id);
    const equipped = app.loadEquippedTrailId() === def.id;
    const canAfford = (app.fichas || 0) >= def.priceFichas;

    nameEl.textContent = def.name;
    blurbEl.textContent = def.blurb;
    blurbEl.style.color = owned
      ? "#39ff9f"
      : def.kind === "emoji"
        ? "#ffd24a"
        : def.id === "smoke-pink"
          ? "#ff4fd8"
          : "#cfd3d8";

    if (dots) {
      dots.innerHTML = "";
      trails.forEach(function (_t, i) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className =
          "shop-offer-dot" + (i === world.bazarIndex ? " active" : "");
        dot.addEventListener("click", function () {
          world.showBazarOfferAt(i);
        });
        dots.appendChild(dot);
      });
    }

    if (indexEl) {
      indexEl.textContent =
        "Item " + (world.bazarIndex + 1) + " / " + trails.length;
    }
    if (prevBtn) prevBtn.style.visibility = trails.length > 1 ? "visible" : "hidden";
    if (nextBtn) nextBtn.style.visibility = trails.length > 1 ? "visible" : "hidden";

    if (!priceEl || !buyBtn) return;
    if (equipped) {
      priceEl.textContent = "Equipado";
      priceEl.classList.remove("cant-afford");
      buyBtn.textContent = "Equipado";
      buyBtn.disabled = true;
    } else if (owned) {
      priceEl.textContent = "Já na coleção";
      priceEl.classList.remove("cant-afford");
      buyBtn.textContent = "Equipar";
      buyBtn.disabled = false;
    } else {
      priceEl.textContent = def.priceFichas + " fichas";
      priceEl.classList.toggle("cant-afford", !canAfford);
      buyBtn.textContent = "Comprar";
      buyBtn.disabled = !canAfford;
    }
  };

  world.showBazarOfferAt = function showBazarOfferAt(index) {
    if (!world.bazarOpen || !world.inMenu) return;
    const trails = app.BAZAR_TRAILS;
    if (!trails.length) return;
    world.bazarIndex =
      ((index % trails.length) + trails.length) % trails.length;
    world.updateBazarHud();
  };

  world.stepBazar = function stepBazar(delta) {
    if (!world.bazarOpen || app.BAZAR_TRAILS.length < 2) return;
    world.showBazarOfferAt(world.bazarIndex + delta);
  };

  world.buyBazarOffer = function buyBazarOffer() {
    if (!world.bazarOpen || !world.inMenu || app.perfTestRunning) return;
    const def = app.BAZAR_TRAILS[world.bazarIndex];
    if (!def) return;
    if (app.ownsTrail(def.id)) {
      if (app.loadEquippedTrailId() === def.id) return;
      app.saveEquippedTrailId(def.id);
      world.updateBazarHud();
      return;
    }
    if (!app.purchaseTrail(def.id)) return;
    world.updateBazarHud();
  };

  world.openBazar = function openBazar() {
    if (!world.inMenu || app.perfTestRunning) return;
    if (typeof world.closeMissions === "function") world.closeMissions();
    if (typeof world.closeAccount === "function") world.closeAccount();
    world.closeGarage({ restoreCar: false });
    world.closeShop({ restoreCar: false });
    world.bazarOpen = true;
    document.getElementById("mainMenu").classList.add("bazar-open");
    const panel = document.getElementById("bazarPanel");
    panel.classList.add("show");
    panel.setAttribute("aria-hidden", "false");
    if (world.player && world.player.mesh) {
      world.player.mesh.setEnabled(true);
    }
    if (typeof world.hideShopItemPreview === "function") {
      world.hideShopItemPreview();
    }
    world.showBazarOfferAt(world.bazarIndex || 0);
    world.syncMobileControlsVisibility();
  };

  world.closeBazar = function closeBazar() {
    const panel = document.getElementById("bazarPanel");
    world.bazarOpen = false;
    if (panel) {
      panel.classList.remove("show");
      panel.setAttribute("aria-hidden", "true");
    }
    const menu = document.getElementById("mainMenu");
    if (menu) menu.classList.remove("bazar-open");
    world.clearTrailFx();
    world.syncMobileControlsVisibility();
  };
}

export function initializeBazar(app, world) {
  world.bazarOpen = false;
  world.bazarIndex = 0;
  world.ensureTrailFx();
}

export function bindBazarControls(app, world) {
  const btn = document.getElementById("btnBazar");
  if (btn) {
    btn.addEventListener("click", function () {
      world.openBazar();
    });
  }
  const prev = document.getElementById("btnBazarPrev");
  if (prev) {
    prev.addEventListener("click", function () {
      world.stepBazar(-1);
    });
  }
  const next = document.getElementById("btnBazarNext");
  if (next) {
    next.addEventListener("click", function () {
      world.stepBazar(1);
    });
  }
  const buy = document.getElementById("btnBazarBuy");
  if (buy) {
    buy.addEventListener("click", function () {
      world.buyBazarOffer();
    });
  }
}
