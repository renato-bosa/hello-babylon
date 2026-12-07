// Sistema: bazar. Cosméticos com fichas (rastros + pins).

export function installApp(app) {
  app.BAZAR_TRAILS_KEY = "neonRush.bazar.trailsOwned";
  app.BAZAR_EQUIPPED_TRAIL_KEY = "neonRush.bazar.trailEquipped";
  app.BAZAR_PINS_KEY = "neonRush.bazar.pinsOwned";
  app.BAZAR_EQUIPPED_PIN_KEY = "neonRush.bazar.pinEquipped";
  app.PIN_COOLDOWN_MS = 2200;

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

  // Pins: comum = estático; épico = pulso de cor; lendário = animação showcase.
  app.BAZAR_PINS = [
    {
      id: "pin-heart",
      name: "Coração Neon",
      blurb: "Comum · sem animação",
      priceFichas: 15,
      kind: "pin",
      rarity: "common",
      art: "heart",
      anim: "none",
      color: [1, 0.28, 0.48],
      colorB: [1, 0.28, 0.48],
    },
    {
      id: "pin-wave",
      name: "Tchau Neon",
      blurb: "Comum · sem animação",
      priceFichas: 15,
      kind: "pin",
      rarity: "common",
      art: "wave",
      anim: "none",
      color: [0.35, 0.9, 1],
      colorB: [0.35, 0.9, 1],
    },
    {
      id: "pin-gg",
      name: "GG",
      blurb: "Comum · sem animação",
      priceFichas: 15,
      kind: "pin",
      rarity: "common",
      art: "gg",
      anim: "none",
      color: [0.55, 1, 0.45],
      colorB: [0.55, 1, 0.45],
    },
    {
      id: "pin-fire",
      name: "Chama Neon",
      blurb: "Épico · muda de cor",
      priceFichas: 35,
      kind: "pin",
      rarity: "epic",
      art: "fire",
      anim: "colorPulse",
      color: [1, 0.45, 0.12],
      colorB: [1, 0.15, 0.55],
    },
    {
      id: "pin-bolt",
      name: "Raio Rush",
      blurb: "Épico · muda de cor",
      priceFichas: 35,
      kind: "pin",
      rarity: "epic",
      art: "bolt",
      anim: "colorPulse",
      color: [0.35, 0.95, 1],
      colorB: [1, 0.92, 0.25],
    },
    {
      id: "pin-crown",
      name: "Coroa Rush",
      blurb: "Lendário · animação especial",
      priceFichas: 70,
      kind: "pin",
      rarity: "legendary",
      art: "crown",
      anim: "showcase",
      color: [1, 0.82, 0.2],
      colorB: [1, 0.45, 0.85],
    },
  ];

  app.getTrailDef = function getTrailDef(trailId) {
    return app.BAZAR_TRAILS.find(function (t) {
      return t.id === trailId;
    }) || null;
  };

  app.getPinDef = function getPinDef(pinId) {
    return app.BAZAR_PINS.find(function (p) {
      return p.id === pinId;
    }) || null;
  };

  app.getBazarCatalog = function getBazarCatalog() {
    return app.BAZAR_TRAILS.concat(app.BAZAR_PINS);
  };

  app.isPinOffer = function isPinOffer(def) {
    return !!(def && def.kind === "pin");
  };

  app.pinRarityLabel = function pinRarityLabel(rarity) {
    if (rarity === "legendary") return "Lendário";
    if (rarity === "epic") return "Épico";
    return "Comum";
  };

  app.pinRarityColor = function pinRarityColor(rarity) {
    if (rarity === "legendary") return "#ffd24a";
    if (rarity === "epic") return "#c77dff";
    return "#cfd3d8";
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

  app.loadOwnedPins = function loadOwnedPins() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(app.BAZAR_PINS_KEY) || "[]"
      );
      if (Array.isArray(saved)) {
        return saved.filter(function (id) {
          return !!app.getPinDef(id);
        });
      }
    } catch (e) {}
    return [];
  };

  app.saveOwnedPins = function saveOwnedPins(ids) {
    localStorage.setItem(app.BAZAR_PINS_KEY, JSON.stringify(ids || []));
  };

  app.ownsPin = function ownsPin(pinId) {
    return app.loadOwnedPins().indexOf(pinId) !== -1;
  };

  app.loadEquippedPinId = function loadEquippedPinId() {
    const saved = localStorage.getItem(app.BAZAR_EQUIPPED_PIN_KEY);
    if (saved && app.ownsPin(saved)) return saved;
    return null;
  };

  app.saveEquippedPinId = function saveEquippedPinId(pinId) {
    if (!pinId) {
      localStorage.removeItem(app.BAZAR_EQUIPPED_PIN_KEY);
      return;
    }
    localStorage.setItem(app.BAZAR_EQUIPPED_PIN_KEY, pinId);
  };

  app.purchasePin = function purchasePin(pinId) {
    const def = app.getPinDef(pinId);
    if (!def) return false;
    if (app.ownsPin(pinId)) return false;
    if ((app.fichas || 0) < def.priceFichas) return false;
    app.fichas -= def.priceFichas;
    app.saveFichas(app.fichas);
    const owned = app.loadOwnedPins();
    owned.push(pinId);
    app.saveOwnedPins(owned);
    app.saveEquippedPinId(pinId);
    app.refreshMoneyLabel();
    return true;
  };

  app.consumePinPress = function consumePinPress() {
    const vc = window.virtualControls;
    const pressed = !!(app._pinJustPressed || (vc && vc.pinJustPressed));
    app._pinJustPressed = false;
    if (vc) vc.pinJustPressed = false;
    return pressed;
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

  world.clearPinFx = function clearPinFx() {
    if (!world.pinFx || !world.pinFx.active) return;
    while (world.pinFx.active.length) {
      const p = world.pinFx.active.pop();
      if (p && p.mesh) p.mesh.dispose();
      if (p && p.ownsMat && p.mat) p.mat.dispose();
      if (p && p.ownsMat && p.tex) p.tex.dispose();
    }
    world.pinFx.demoTimer = 0;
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

  world.ensurePinFx = function ensurePinFx() {
    if (world.pinFx) return world.pinFx;
    world.pinFx = {
      active: [],
      mats: {},
      cooldownUntil: {},
      demoTimer: 0,
    };
    return world.pinFx;
  };

  world.drawPinArt = function drawPinArt(ctx, size, art, rgb) {
    const c = rgb || [1, 1, 1];
    const fill =
      "rgb(" +
      Math.round(c[0] * 255) +
      "," +
      Math.round(c[1] * 255) +
      "," +
      Math.round(c[2] * 255) +
      ")";
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.fillStyle = fill;
    ctx.strokeStyle = fill;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    if (art === "heart") {
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.bezierCurveTo(-38, -8, -34, -40, 0, -22);
      ctx.bezierCurveTo(34, -40, 38, -8, 0, 18);
      ctx.fill();
    } else if (art === "wave") {
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 8, 22, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-8, -6, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-2, 2);
      ctx.quadraticCurveTo(18, -18, 30, -8);
      ctx.quadraticCurveTo(18, 0, 8, 10);
      ctx.fill();
    } else if (art === "gg") {
      ctx.font = "bold 54px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("GG", 0, 4);
    } else if (art === "fire") {
      ctx.beginPath();
      ctx.moveTo(0, 28);
      ctx.bezierCurveTo(-28, 8, -22, -18, -6, -30);
      ctx.quadraticCurveTo(-10, -8, 0, -2);
      ctx.quadraticCurveTo(8, -16, 10, -28);
      ctx.bezierCurveTo(26, -10, 28, 10, 0, 28);
      ctx.fill();
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.quadraticCurveTo(-10, 2, -2, -10);
      ctx.quadraticCurveTo(6, 0, 0, 18);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (art === "bolt") {
      ctx.beginPath();
      ctx.moveTo(-4, -30);
      ctx.lineTo(14, -30);
      ctx.lineTo(2, -4);
      ctx.lineTo(18, -4);
      ctx.lineTo(-10, 32);
      ctx.lineTo(0, 4);
      ctx.lineTo(-18, 4);
      ctx.closePath();
      ctx.fill();
    } else if (art === "crown") {
      ctx.beginPath();
      ctx.moveTo(-30, 12);
      ctx.lineTo(-28, -8);
      ctx.lineTo(-14, 4);
      ctx.lineTo(0, -22);
      ctx.lineTo(14, 4);
      ctx.lineTo(28, -8);
      ctx.lineTo(30, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-28, 12, 56, 12);
      ctx.beginPath();
      ctx.arc(-28, -8, 5, 0, Math.PI * 2);
      ctx.arc(0, -22, 5, 0, Math.PI * 2);
      ctx.arc(28, -8, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  world.buildPinMaterial = function buildPinMaterial(name, tex, rgb) {
    const mat = new BABYLON.StandardMaterial(name, world.scene);
    const c = rgb || [1, 1, 1];
    mat.diffuseTexture = tex;
    mat.emissiveTexture = tex;
    mat.opacityTexture = tex;
    mat.backFaceCulling = false;
    mat.disableLighting = true;
    mat.useAlphaFromDiffuseTexture = true;
    mat.transparencyMode = BABYLON.Material.MATERIAL_ALPHABLEND;
    mat.emissiveColor = new BABYLON.Color3(1, 1, 1);
    mat.diffuseColor = new BABYLON.Color3(c[0], c[1], c[2]);
    return mat;
  };

  world.paintPinTexture = function paintPinTexture(tex, art, rgb) {
    const ctx = tex.getContext();
    world.drawPinArt(ctx, 128, art, rgb);
    tex.update();
  };

  world.getPinMat = function getPinMat(pinId) {
    const fx = world.ensurePinFx();
    if (fx.mats[pinId]) return fx.mats[pinId];
    const def = app.getPinDef(pinId);
    const tex = new BABYLON.DynamicTexture(
      "pinTex_" + pinId,
      { width: 128, height: 128 },
      world.scene,
      false
    );
    tex.hasAlpha = true;
    const c = (def && def.color) || [1, 1, 1];
    world.paintPinTexture(tex, def && def.art, c);
    const mat = world.buildPinMaterial("pinMat_" + pinId, tex, c);
    fx.mats[pinId] = { mat: mat, tex: tex };
    return fx.mats[pinId];
  };

  world.makePinMatInstance = function makePinMatInstance(pinId, name) {
    const def = app.getPinDef(pinId);
    const tex = new BABYLON.DynamicTexture(
      (name || "pinTexLive_" + pinId) + "_tex",
      { width: 128, height: 128 },
      world.scene,
      false
    );
    tex.hasAlpha = true;
    const c = (def && def.color) || [1, 1, 1];
    world.paintPinTexture(tex, def && def.art, c);
    const mat = world.buildPinMaterial(name || "pinMatLive_" + pinId, tex, c);
    return { mat: mat, tex: tex };
  };

  world.spawnPinFx = function spawnPinFx(anchorMesh, pinId, opts) {
    const options = opts || {};
    const def = app.getPinDef(pinId);
    if (!def || !anchorMesh) return false;
    const fx = world.ensurePinFx();
    const ownerId = options.ownerId || "local";
    const now = performance.now();
    if (!options.demo && !options.force) {
      if ((fx.cooldownUntil[ownerId] || 0) > now) return false;
      fx.cooldownUntil[ownerId] = now + app.PIN_COOLDOWN_MS;
    }
    for (let i = fx.active.length - 1; i >= 0; i--) {
      if (fx.active[i].ownerId === ownerId) {
        const old = fx.active[i];
        if (old.mesh) old.mesh.dispose();
        if (old.ownsMat && old.mat) old.mat.dispose();
        if (old.ownsMat && old.tex) old.tex.dispose();
        fx.active.splice(i, 1);
      }
    }
    const mesh = BABYLON.MeshBuilder.CreatePlane(
      "pinFx_" + ownerId + "_" + fx.active.length,
      { width: 1.35, height: 1.35 },
      world.scene
    );
    mesh.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
    const animated = !!(def.anim && def.anim !== "none");
    let mat;
    let tex = null;
    if (animated) {
      const live = world.makePinMatInstance(
        pinId,
        "pinMatLive_" + ownerId + "_" + Date.now()
      );
      mat = live.mat;
      tex = live.tex;
    } else {
      mat = world.getPinMat(pinId).mat;
    }
    mesh.material = mat;
    mesh.position.copyFrom(anchorMesh.position);
    mesh.position.y += 2.4;
    const life =
      def.rarity === "legendary" ? 2.05 : def.rarity === "epic" ? 1.65 : 1.35;
    fx.active.push({
      mesh: mesh,
      mat: mat,
      tex: tex,
      ownsMat: animated,
      anchor: anchorMesh,
      ownerId: ownerId,
      pinId: pinId,
      def: def,
      age: 0,
      life: life,
      baseY: 2.4,
      demo: !!options.demo,
      lastPaintKey: "",
    });
    return true;
  };

  world.tryFireEquippedPin = function tryFireEquippedPin(opts) {
    const options = opts || {};
    const pinId =
      options.pinId ||
      (typeof app.loadEquippedPinId === "function"
        ? app.loadEquippedPinId()
        : null);
    if (!pinId || !app.getPinDef(pinId)) return false;
    const mesh = options.mesh || (world.player && world.player.mesh);
    if (!mesh) return false;
    const ownerId = options.ownerId || "player";
    return world.spawnPinFx(mesh, pinId, {
      ownerId: ownerId,
      demo: !!options.demo,
      force: !!options.force,
    });
  };

  world.updatePinFx = function updatePinFx(dt) {
    const fx = world.ensurePinFx();
    for (let i = fx.active.length - 1; i >= 0; i--) {
      const p = fx.active[i];
      p.age += dt;
      if (!p.mesh || p.age >= p.life) {
        if (p.mesh) p.mesh.dispose();
        if (p.ownsMat && p.mat) p.mat.dispose();
        if (p.ownsMat && p.tex) p.tex.dispose();
        fx.active.splice(i, 1);
        continue;
      }
      if (p.anchor && p.anchor.position) {
        p.mesh.position.x = p.anchor.position.x;
        p.mesh.position.z = p.anchor.position.z;
      }
      const t = p.age / p.life;
      const pop = t < 0.12 ? t / 0.12 : 1;
      let scale = (0.55 + pop * 0.55) * (1 - t * 0.25);
      let yOff = p.baseY + t * 0.85;
      if (p.def.anim === "showcase") {
        yOff += Math.sin(p.age * 8) * 0.12;
        scale *= 1 + Math.sin(p.age * 10) * 0.08;
        p.mesh.rotation.z = Math.sin(p.age * 6) * 0.25;
      } else {
        p.mesh.rotation.z = 0;
      }
      p.mesh.position.y = (p.anchor && p.anchor.position ? p.anchor.position.y : 0) + yOff;
      p.mesh.scaling.setAll(scale);
      p.mesh.visibility = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;

      if (
        p.tex &&
        (p.def.anim === "colorPulse" || p.def.anim === "showcase")
      ) {
        const a = p.def.color || [1, 1, 1];
        const b = p.def.colorB || a;
        const u =
          0.5 + 0.5 * Math.sin(p.age * (p.def.anim === "showcase" ? 7 : 9));
        const rgb = [
          a[0] + (b[0] - a[0]) * u,
          a[1] + (b[1] - a[1]) * u,
          a[2] + (b[2] - a[2]) * u,
        ];
        // Quantiza pra não redesenhar 60×/s sem mudança perceptível.
        const key =
          Math.round(rgb[0] * 24) +
          ":" +
          Math.round(rgb[1] * 24) +
          ":" +
          Math.round(rgb[2] * 24);
        if (key !== p.lastPaintKey) {
          p.lastPaintKey = key;
          world.paintPinTexture(p.tex, p.def.art, rgb);
        }
      }
    }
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
    const catalog = app.getBazarCatalog();
    if (!nameEl || !catalog.length) return;

    world.bazarIndex = Math.max(
      0,
      Math.min(catalog.length - 1, world.bazarIndex | 0)
    );
    const def = catalog[world.bazarIndex];
    const isPin = app.isPinOffer(def);
    const owned = isPin ? app.ownsPin(def.id) : app.ownsTrail(def.id);
    const equipped = isPin
      ? app.loadEquippedPinId() === def.id
      : app.loadEquippedTrailId() === def.id;
    const canAfford = (app.fichas || 0) >= def.priceFichas;

    nameEl.textContent = def.name;
    blurbEl.textContent = def.blurb;
    if (owned) {
      blurbEl.style.color = "#39ff9f";
    } else if (isPin) {
      blurbEl.style.color = app.pinRarityColor(def.rarity);
    } else if (def.kind === "emoji") {
      blurbEl.style.color = "#ffd24a";
    } else if (def.id === "smoke-pink") {
      blurbEl.style.color = "#ff4fd8";
    } else {
      blurbEl.style.color = "#cfd3d8";
    }

    if (dots) {
      dots.innerHTML = "";
      catalog.forEach(function (_t, i) {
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
        "Item " + (world.bazarIndex + 1) + " / " + catalog.length;
    }
    if (prevBtn) prevBtn.style.visibility = catalog.length > 1 ? "visible" : "hidden";
    if (nextBtn) nextBtn.style.visibility = catalog.length > 1 ? "visible" : "hidden";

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
    const catalog = app.getBazarCatalog();
    if (!catalog.length) return;
    world.bazarIndex =
      ((index % catalog.length) + catalog.length) % catalog.length;
    world.updateBazarHud();
    const fx = world.ensurePinFx();
    fx.demoTimer = 0;
    if (app.isPinOffer(catalog[world.bazarIndex])) {
      world.clearPinFx();
      world.spawnPinFx(world.player.mesh, catalog[world.bazarIndex].id, {
        ownerId: "demo",
        demo: true,
        force: true,
      });
    } else {
      world.clearPinFx();
    }
  };

  world.stepBazar = function stepBazar(delta) {
    if (!world.bazarOpen || app.getBazarCatalog().length < 2) return;
    world.showBazarOfferAt(world.bazarIndex + delta);
  };

  world.buyBazarOffer = function buyBazarOffer() {
    if (!world.bazarOpen || !world.inMenu || app.perfTestRunning) return;
    const def = app.getBazarCatalog()[world.bazarIndex];
    if (!def) return;
    if (app.isPinOffer(def)) {
      if (app.ownsPin(def.id)) {
        if (app.loadEquippedPinId() === def.id) return;
        app.saveEquippedPinId(def.id);
        world.updateBazarHud();
        return;
      }
      if (!app.purchasePin(def.id)) return;
      world.updateBazarHud();
      return;
    }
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
    world.clearPinFx();
    world.syncMobileControlsVisibility();
  };

  world.syncPinMobileButton = function syncPinMobileButton() {
    const btn = document.getElementById("btn-pin");
    if (!btn) return;
    const hasPin = !!app.loadEquippedPinId();
    const racing = !world.inMenu && !app.botBench.active;
    btn.hidden = !hasPin || !racing;
  };
}

export function initializeBazar(app, world) {
  world.bazarOpen = false;
  world.bazarIndex = 0;
  world.ensureTrailFx();
  world.ensurePinFx();
  app._pinJustPressed = false;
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

  window.addEventListener("keydown", function (e) {
    if (e.repeat || e.code !== "KeyE") return;
    if (world.inMenu) return;
    if (document.getElementById("mpDialog")?.open) return;
    if (world.countdownActive) return;
    if (world.raceOver) return;
    app._pinJustPressed = true;
  });
}
