// Sistema: shop-previews. Dependências compartilhadas recebidas explicitamente.

export function installApp(app) {
  app.createNeonBoxItemPreview = function createNeonBoxItemPreview(scene, id) {
    const root = new BABYLON.TransformNode("shopItem_" + id, scene);

    const boxMat = new BABYLON.StandardMaterial("neonBoxMat_" + id, scene);
    boxMat.diffuseColor = new BABYLON.Color3(0.15, 0.45, 1);
    boxMat.emissiveColor = new BABYLON.Color3(0.08, 0.24, 0.65);
    boxMat.specularColor = new BABYLON.Color3(0.65, 0.82, 1);

    const trimMat = app.makeNeonMaterial(
      "neonBoxTrim_" + id,
      scene,
      new BABYLON.Color3(0.15, 0.9, 1),
      1.05
    );

    const darkMat = new BABYLON.StandardMaterial("neonBoxDark_" + id, scene);
    darkMat.diffuseColor = new BABYLON.Color3(0.05, 0.08, 0.14);
    darkMat.emissiveColor = new BABYLON.Color3(0.02, 0.04, 0.08);

    const pedestal = BABYLON.MeshBuilder.CreateCylinder(
      "neonBoxPed_" + id,
      { diameter: 2.25, height: 0.16, tessellation: 32 },
      scene
    );
    pedestal.position.y = 0.08;
    pedestal.material = darkMat;
    pedestal.parent = root;

    const ring = BABYLON.MeshBuilder.CreateTorus(
      "neonBoxRing_" + id,
      { diameter: 2.1, thickness: 0.08, tessellation: 38 },
      scene
    );
    ring.position.y = 0.17;
    ring.material = trimMat;
    ring.parent = root;

    const box = BABYLON.MeshBuilder.CreateBox(
      "neonBox_" + id,
      { width: 1.35, height: 1.1, depth: 1.35 },
      scene
    );
    box.position.y = 0.75;
    box.material = boxMat;
    box.parent = root;

    const lid = BABYLON.MeshBuilder.CreateBox(
      "neonBoxLid_" + id,
      { width: 1.45, height: 0.18, depth: 1.45 },
      scene
    );
    lid.position.y = 1.37;
    lid.material = trimMat;
    lid.parent = root;

    const stripeV = BABYLON.MeshBuilder.CreateBox(
      "neonBoxStripeV_" + id,
      { width: 0.15, height: 1.0, depth: 0.12 },
      scene
    );
    stripeV.position.set(0, 0.75, 0.68);
    stripeV.material = trimMat;
    stripeV.parent = root;

    const stripeH = BABYLON.MeshBuilder.CreateBox(
      "neonBoxStripeH_" + id,
      { width: 1.0, height: 0.12, depth: 0.12 },
      scene
    );
    stripeH.position.set(0, 0.75, 0.68);
    stripeH.material = trimMat;
    stripeH.parent = root;

    const badge = BABYLON.MeshBuilder.CreatePlane(
      "neonBoxBadge_" + id,
      { width: 1.65, height: 0.68 },
      scene
    );
    badge.position.y = 2.05;
    badge.billboardMode = BABYLON.Mesh.BILLBOARDMODE_Y;
    const badgeMat = new BABYLON.StandardMaterial("neonBoxBadgeMat_" + id, scene);
    const badgeTex = new BABYLON.DynamicTexture(
      "neonBoxBadgeTex_" + id,
      { width: 320, height: 130 },
      scene,
      false
    );
    badgeTex.hasAlpha = true;
    const ctx = badgeTex.getContext();
    ctx.clearRect(0, 0, 320, 130);
    ctx.fillStyle = "rgba(6, 14, 30, 0.92)";
    ctx.strokeStyle = "#4fd8ff";
    ctx.lineWidth = 10;
    ctx.fillRect(10, 10, 300, 110);
    ctx.strokeRect(10, 10, 300, 110);
    badgeTex.drawText(
      "CAIXA NEON",
      null,
      84,
      "bold 34px sans-serif",
      "#b8f3ff",
      null,
      true,
      true
    );
    badgeMat.diffuseTexture = badgeTex;
    badgeMat.emissiveTexture = badgeTex;
    badgeMat.opacityTexture = badgeTex;
    badgeMat.backFaceCulling = false;
    badgeMat.disableLighting = true;
    badge.material = badgeMat;
    badge.parent = root;

    return root;
  };

  app.createRareBoxItemPreview = function createRareBoxItemPreview(scene, id) {
    const root = new BABYLON.TransformNode("shopItem_" + id, scene);

    const boxMat = new BABYLON.StandardMaterial("rareBoxMat_" + id, scene);
    boxMat.diffuseColor = new BABYLON.Color3(0.55, 0.12, 0.9);
    boxMat.emissiveColor = new BABYLON.Color3(0.28, 0.05, 0.48);
    boxMat.specularColor = new BABYLON.Color3(0.9, 0.55, 1);

    const trimMat = app.makeNeonMaterial(
      "rareBoxTrim_" + id,
      scene,
      new BABYLON.Color3(1, 0.78, 0.2),
      1.05
    );

    const darkMat = new BABYLON.StandardMaterial("rareBoxDark_" + id, scene);
    darkMat.diffuseColor = new BABYLON.Color3(0.1, 0.04, 0.16);
    darkMat.emissiveColor = new BABYLON.Color3(0.05, 0.02, 0.08);

    const pedestal = BABYLON.MeshBuilder.CreateCylinder(
      "rareBoxPed_" + id,
      { diameter: 2.25, height: 0.16, tessellation: 32 },
      scene
    );
    pedestal.position.y = 0.08;
    pedestal.material = darkMat;
    pedestal.parent = root;

    const ring = BABYLON.MeshBuilder.CreateTorus(
      "rareBoxRing_" + id,
      { diameter: 2.1, thickness: 0.08, tessellation: 38 },
      scene
    );
    ring.position.y = 0.17;
    ring.material = trimMat;
    ring.parent = root;

    const box = BABYLON.MeshBuilder.CreateBox(
      "rareBox_" + id,
      { width: 1.35, height: 1.1, depth: 1.35 },
      scene
    );
    box.position.y = 0.75;
    box.material = boxMat;
    box.parent = root;

    const lid = BABYLON.MeshBuilder.CreateBox(
      "rareBoxLid_" + id,
      { width: 1.45, height: 0.18, depth: 1.45 },
      scene
    );
    lid.position.y = 1.37;
    lid.material = trimMat;
    lid.parent = root;

    const stripeV = BABYLON.MeshBuilder.CreateBox(
      "rareBoxStripeV_" + id,
      { width: 0.15, height: 1.0, depth: 0.12 },
      scene
    );
    stripeV.position.set(0, 0.75, 0.68);
    stripeV.material = trimMat;
    stripeV.parent = root;

    const stripeH = BABYLON.MeshBuilder.CreateBox(
      "rareBoxStripeH_" + id,
      { width: 1.0, height: 0.12, depth: 0.12 },
      scene
    );
    stripeH.position.set(0, 0.75, 0.68);
    stripeH.material = trimMat;
    stripeH.parent = root;

    const badge = BABYLON.MeshBuilder.CreatePlane(
      "rareBoxBadge_" + id,
      { width: 1.65, height: 0.68 },
      scene
    );
    badge.position.y = 2.05;
    badge.billboardMode = BABYLON.Mesh.BILLBOARDMODE_Y;
    const badgeMat = new BABYLON.StandardMaterial("rareBoxBadgeMat_" + id, scene);
    const badgeTex = new BABYLON.DynamicTexture(
      "rareBoxBadgeTex_" + id,
      { width: 320, height: 130 },
      scene,
      false
    );
    badgeTex.hasAlpha = true;
    const ctx = badgeTex.getContext();
    ctx.clearRect(0, 0, 320, 130);
    ctx.fillStyle = "rgba(28, 8, 42, 0.94)";
    ctx.strokeStyle = "#c44dff";
    ctx.lineWidth = 10;
    ctx.fillRect(10, 10, 300, 110);
    ctx.strokeRect(10, 10, 300, 110);
    badgeTex.drawText(
      "CAIXA RARA",
      null,
      84,
      "bold 34px sans-serif",
      "#ffd24a",
      null,
      true,
      true
    );
    badgeMat.diffuseTexture = badgeTex;
    badgeMat.emissiveTexture = badgeTex;
    badgeMat.opacityTexture = badgeTex;
    badgeMat.backFaceCulling = false;
    badgeMat.disableLighting = true;
    badge.material = badgeMat;
    badge.parent = root;

    return root;
  };

  app.createDailyRewardItemPreview = function createDailyRewardItemPreview(scene, id) {
    const root = new BABYLON.TransformNode("shopItem_" + id, scene);

    const baseMat = new BABYLON.StandardMaterial("dailyBase_" + id, scene);
    baseMat.diffuseColor = new BABYLON.Color3(0.08, 0.08, 0.12);
    baseMat.emissiveColor = new BABYLON.Color3(0.03, 0.03, 0.05);

    const ringMat = app.makeNeonMaterial(
      "dailyRing_" + id,
      scene,
      new BABYLON.Color3(1, 0.35, 0.2),
      0.95
    );
    const redMat = new BABYLON.StandardMaterial("dailyRed_" + id, scene);
    redMat.diffuseColor = new BABYLON.Color3(0.8, 0.15, 0.12);
    redMat.emissiveColor = new BABYLON.Color3(0.35, 0.07, 0.06);

    const goldMat = new BABYLON.StandardMaterial("dailyGold_" + id, scene);
    goldMat.diffuseColor = new BABYLON.Color3(0.95, 0.75, 0.2);
    goldMat.emissiveColor = new BABYLON.Color3(0.35, 0.22, 0.05);

    const base = BABYLON.MeshBuilder.CreateCylinder(
      "dailyBaseMesh_" + id,
      { diameter: 2.5, height: 0.2, tessellation: 40 },
      scene
    );
    base.position.y = 0.1;
    base.material = baseMat;
    base.parent = root;

    const wheel = new BABYLON.TransformNode("dailyWheel_" + id, scene);
    wheel.position.y = 0.34;
    wheel.parent = root;

    const disk = BABYLON.MeshBuilder.CreateCylinder(
      "dailyDisk_" + id,
      { diameter: 2.0, height: 0.16, tessellation: 40 },
      scene
    );
    disk.material = redMat;
    disk.parent = wheel;

    const ring = BABYLON.MeshBuilder.CreateTorus(
      "dailyRingMesh_" + id,
      { diameter: 2.08, thickness: 0.09, tessellation: 42 },
      scene
    );
    ring.material = ringMat;
    ring.parent = wheel;

    for (let i = 0; i < 8; i++) {
      const spoke = BABYLON.MeshBuilder.CreateBox(
        "dailySpoke_" + id + "_" + i,
        { width: 0.06, height: 0.09, depth: 0.82 },
        scene
      );
      spoke.position.y = 0.08;
      spoke.rotation.y = (i * Math.PI) / 4;
      spoke.material = goldMat;
      spoke.parent = wheel;
    }

    const pointer = BABYLON.MeshBuilder.CreateBox(
      "dailyPointer_" + id,
      { width: 0.22, height: 0.18, depth: 0.5 },
      scene
    );
    pointer.position.set(0, 0.68, 1.2);
    pointer.material = goldMat;
    pointer.parent = root;

    const center = BABYLON.MeshBuilder.CreateCylinder(
      "dailyCenter_" + id,
      { diameter: 0.34, height: 0.2, tessellation: 18 },
      scene
    );
    center.position.y = 0.08;
    center.material = goldMat;
    center.parent = wheel;

    const badge = BABYLON.MeshBuilder.CreatePlane(
      "dailyBadge_" + id,
      { width: 1.9, height: 0.78 },
      scene
    );
    badge.position.y = 1.9;
    badge.billboardMode = BABYLON.Mesh.BILLBOARDMODE_Y;
    const badgeMat = new BABYLON.StandardMaterial("dailyBadgeMat_" + id, scene);
    const badgeTex = new BABYLON.DynamicTexture(
      "dailyBadgeTex_" + id,
      { width: 320, height: 132 },
      scene,
      false
    );
    badgeTex.hasAlpha = true;
    const ctx = badgeTex.getContext();
    ctx.clearRect(0, 0, 320, 132);
    ctx.fillStyle = "rgba(24, 6, 6, 0.92)";
    ctx.strokeStyle = "#ff8a80";
    ctx.lineWidth = 10;
    ctx.fillRect(10, 10, 300, 112);
    ctx.strokeRect(10, 10, 300, 112);
    badgeTex.drawText(
      "PREMIO GRATIS",
      null,
      84,
      "bold 36px sans-serif",
      "#ffd2cf",
      null,
      true,
      true
    );
    badgeMat.diffuseTexture = badgeTex;
    badgeMat.emissiveTexture = badgeTex;
    badgeMat.opacityTexture = badgeTex;
    badgeMat.backFaceCulling = false;
    badgeMat.disableLighting = true;
    badge.material = badgeMat;
    badge.parent = root;

    return root;
  };

  app.createMultiplierItemPreview = function createMultiplierItemPreview(scene, id) {
    const root = new BABYLON.TransformNode("shopItem_" + id, scene);

    const goldMat = new BABYLON.StandardMaterial("multGold_" + id, scene);
    goldMat.diffuseColor = new BABYLON.Color3(1, 0.78, 0.2);
    goldMat.emissiveColor = new BABYLON.Color3(0.55, 0.32, 0.05);
    goldMat.specularColor = new BABYLON.Color3(1, 0.9, 0.4);

    const neonMat = app.makeNeonMaterial(
      "multNeon_" + id,
      scene,
      new BABYLON.Color3(0.22, 1, 0.62),
      1
    );
    const darkMat = new BABYLON.StandardMaterial("multDark_" + id, scene);
    darkMat.diffuseColor = new BABYLON.Color3(0.07, 0.1, 0.12);
    darkMat.emissiveColor = new BABYLON.Color3(0.02, 0.05, 0.04);

    const pedestal = BABYLON.MeshBuilder.CreateCylinder(
      "multPed_" + id,
      { diameter: 2.1, height: 0.16, tessellation: 28 },
      scene
    );
    pedestal.position.y = 0.08;
    pedestal.material = darkMat;
    pedestal.parent = root;

    const ring = BABYLON.MeshBuilder.CreateTorus(
      "multRing_" + id,
      { diameter: 2.0, thickness: 0.09, tessellation: 40 },
      scene
    );
    ring.position.y = 0.16;
    ring.material = neonMat;
    ring.parent = root;

    for (let i = 0; i < 3; i++) {
      const coin = BABYLON.MeshBuilder.CreateCylinder(
        "multCoin_" + id + "_" + i,
        { diameter: 1.5 - i * 0.06, height: 0.18, tessellation: 36 },
        scene
      );
      coin.position.y = 0.35 + i * 0.22;
      coin.material = goldMat;
      coin.parent = root;

      const edge = BABYLON.MeshBuilder.CreateTorus(
        "multEdge_" + id + "_" + i,
        { diameter: 1.5 - i * 0.06, thickness: 0.06, tessellation: 36 },
        scene
      );
      edge.position.y = coin.position.y;
      edge.material = neonMat;
      edge.parent = root;
    }

    // Placa ×3 com texto (evita geometria espelhada ao girar)
    const badge = BABYLON.MeshBuilder.CreatePlane(
      "multBadge_" + id,
      { width: 1.5, height: 0.85 },
      scene
    );
    badge.position.y = 1.85;
    badge.billboardMode = BABYLON.Mesh.BILLBOARDMODE_Y;
    const badgeMat = new BABYLON.StandardMaterial("multBadgeMat_" + id, scene);
    const badgeTex = new BABYLON.DynamicTexture(
      "multBadgeTex_" + id,
      { width: 256, height: 160 },
      scene,
      false
    );
    badgeTex.hasAlpha = true;
    const ctx = badgeTex.getContext();
    ctx.clearRect(0, 0, 256, 160);
    ctx.fillStyle = "rgba(6, 18, 14, 0.92)";
    ctx.strokeStyle = "#39ff9f";
    ctx.lineWidth = 10;
    ctx.fillRect(8, 8, 240, 144);
    ctx.strokeRect(8, 8, 240, 144);
    badgeTex.drawText(
      "×3",
      null,
      108,
      "bold 96px sans-serif",
      "#9dffc9",
      null,
      true,
      true
    );
    badgeMat.diffuseTexture = badgeTex;
    badgeMat.emissiveTexture = badgeTex;
    badgeMat.opacityTexture = badgeTex;
    badgeMat.backFaceCulling = false;
    badgeMat.disableLighting = true;
    badge.material = badgeMat;
    badge.parent = root;

    return root;
  };

  app.createCalibratedTireItemPreview = function createCalibratedTireItemPreview(scene, id) {
    const root = new BABYLON.TransformNode("shopItem_" + id, scene);

    const rubberMat = new BABYLON.StandardMaterial("tireRub_" + id, scene);
    rubberMat.diffuseColor = new BABYLON.Color3(0.16, 0.18, 0.22);
    rubberMat.emissiveColor = new BABYLON.Color3(0.05, 0.07, 0.1);
    rubberMat.specularColor = new BABYLON.Color3(0.25, 0.25, 0.3);

    const rimMat = new BABYLON.StandardMaterial("tireRim_" + id, scene);
    rimMat.diffuseColor = new BABYLON.Color3(0.7, 0.75, 0.85);
    rimMat.emissiveColor = new BABYLON.Color3(0.18, 0.22, 0.3);
    rimMat.specularColor = new BABYLON.Color3(0.85, 0.9, 1);

    const neonMat = app.makeNeonMaterial(
      "tireNeon_" + id,
      scene,
      new BABYLON.Color3(0.45, 0.82, 1),
      1
    );
    const darkMat = new BABYLON.StandardMaterial("tireDark_" + id, scene);
    darkMat.diffuseColor = new BABYLON.Color3(0.07, 0.09, 0.12);
    darkMat.emissiveColor = new BABYLON.Color3(0.02, 0.03, 0.05);

    const pedestal = BABYLON.MeshBuilder.CreateCylinder(
      "tirePed_" + id,
      { diameter: 2.0, height: 0.16, tessellation: 28 },
      scene
    );
    pedestal.position.y = 0.08;
    pedestal.material = darkMat;
    pedestal.parent = root;

    const padRing = BABYLON.MeshBuilder.CreateTorus(
      "tirePadRing_" + id,
      { diameter: 1.9, thickness: 0.09, tessellation: 40 },
      scene
    );
    padRing.position.y = 0.16;
    padRing.material = neonMat;
    padRing.parent = root;

    // Monta no eixo Y (torus padrão do Babylon fica deitado) e
    // depois levanta o conjunto inteiro — assim pneu e aro não dessincronizam
    const wheel = new BABYLON.TransformNode("tireWheel_" + id, scene);
    wheel.position.y = 1.15;
    wheel.rotation.x = Math.PI / 2;
    wheel.parent = root;

    const tire = BABYLON.MeshBuilder.CreateTorus(
      "tireBody_" + id,
      { diameter: 1.55, thickness: 0.48, tessellation: 36 },
      scene
    );
    tire.material = rubberMat;
    tire.parent = wheel;

    const rim = BABYLON.MeshBuilder.CreateCylinder(
      "tireRim_" + id,
      { diameter: 1.05, height: 0.28, tessellation: 28 },
      scene
    );
    rim.position.y = 0.06;
    rim.material = rimMat;
    rim.parent = wheel;

    const hub = BABYLON.MeshBuilder.CreateCylinder(
      "tireHub_" + id,
      { diameter: 0.38, height: 0.34, tessellation: 16 },
      scene
    );
    hub.position.y = 0.1;
    hub.material = neonMat;
    hub.parent = wheel;

    for (let i = 0; i < 6; i++) {
      const spoke = BABYLON.MeshBuilder.CreateBox(
        "tireSpoke_" + id + "_" + i,
        { width: 0.85, height: 0.1, depth: 0.11 },
        scene
      );
      spoke.rotation.y = (i * Math.PI) / 6;
      spoke.position.y = 0.08;
      spoke.material = rimMat;
      spoke.parent = wheel;
    }

    // Placa de bônus relativo à vel. máx.
    const badge = BABYLON.MeshBuilder.CreatePlane(
      "tireBadge_" + id,
      { width: 1.15, height: 0.7 },
      scene
    );
    badge.position.set(0, 2.4, 0);
    badge.billboardMode = BABYLON.Mesh.BILLBOARDMODE_Y;
    const badgeMat = new BABYLON.StandardMaterial("tireBadgeMat_" + id, scene);
    const badgeTex = new BABYLON.DynamicTexture(
      "tireBadgeTex_" + id,
      { width: 256, height: 160 },
      scene,
      false
    );
    badgeTex.hasAlpha = true;
    const ctx = badgeTex.getContext();
    ctx.clearRect(0, 0, 256, 160);
    ctx.fillStyle = "rgba(6, 14, 22, 0.92)";
    ctx.strokeStyle = "#74d2ff";
    ctx.lineWidth = 10;
    ctx.fillRect(8, 8, 240, 144);
    ctx.strokeRect(8, 8, 240, 144);
    badgeTex.drawText(
      "+" + app.CALIBRATED_TIRE_BONUS_PCT + "%",
      null,
      108,
      "bold 72px sans-serif",
      "#9fe3ff",
      null,
      true,
      true
    );
    badgeMat.diffuseTexture = badgeTex;
    badgeMat.emissiveTexture = badgeTex;
    badgeMat.opacityTexture = badgeTex;
    badgeMat.backFaceCulling = false;
    badgeMat.disableLighting = true;
    badge.material = badgeMat;
    badge.parent = root;

    return root;
  };

  app.createOvalTicketItemPreview = function createOvalTicketItemPreview(
    scene,
    id
  ) {
    const root = new BABYLON.TransformNode("shopItem_" + id, scene);

    const cardMat = new BABYLON.StandardMaterial("ticketCard_" + id, scene);
    cardMat.diffuseColor = new BABYLON.Color3(0.95, 0.55, 0.15);
    cardMat.emissiveColor = new BABYLON.Color3(0.45, 0.22, 0.05);
    cardMat.specularColor = new BABYLON.Color3(1, 0.8, 0.4);

    const neonMat = app.makeNeonMaterial(
      "ticketNeon_" + id,
      scene,
      new BABYLON.Color3(1, 0.7, 0.25),
      1
    );
    const darkMat = new BABYLON.StandardMaterial("ticketDark_" + id, scene);
    darkMat.diffuseColor = new BABYLON.Color3(0.08, 0.05, 0.02);
    darkMat.emissiveColor = new BABYLON.Color3(0.03, 0.02, 0.01);

    const pedestal = BABYLON.MeshBuilder.CreateCylinder(
      "ticketPed_" + id,
      { diameter: 2.1, height: 0.16, tessellation: 28 },
      scene
    );
    pedestal.position.y = 0.08;
    pedestal.material = darkMat;
    pedestal.parent = root;

    const ring = BABYLON.MeshBuilder.CreateTorus(
      "ticketRing_" + id,
      { diameter: 2.0, thickness: 0.09, tessellation: 40 },
      scene
    );
    ring.position.y = 0.16;
    ring.material = neonMat;
    ring.parent = root;

    const card = BABYLON.MeshBuilder.CreateBox(
      "ticketCardMesh_" + id,
      { width: 1.7, height: 1.05, depth: 0.08 },
      scene
    );
    card.position.y = 0.85;
    card.rotation.x = -0.15;
    card.material = cardMat;
    card.parent = root;

    const stripe = BABYLON.MeshBuilder.CreateBox(
      "ticketStripe_" + id,
      { width: 0.18, height: 1.05, depth: 0.09 },
      scene
    );
    stripe.position.set(-0.55, 0.85, 0);
    stripe.rotation.x = -0.15;
    stripe.material = neonMat;
    stripe.parent = root;

    const badge = BABYLON.MeshBuilder.CreatePlane(
      "ticketBadge_" + id,
      { width: 1.6, height: 0.7 },
      scene
    );
    badge.position.y = 1.75;
    badge.billboardMode = BABYLON.Mesh.BILLBOARDMODE_Y;
    const badgeMat = new BABYLON.StandardMaterial("ticketBadgeMat_" + id, scene);
    const badgeTex = new BABYLON.DynamicTexture(
      "ticketBadgeTex_" + id,
      { width: 256, height: 128 },
      scene,
      false
    );
    badgeTex.hasAlpha = true;
    const ctx = badgeTex.getContext();
    ctx.clearRect(0, 0, 256, 128);
    ctx.fillStyle = "rgba(20, 10, 2, 0.92)";
    ctx.strokeStyle = "#ffb347";
    ctx.lineWidth = 8;
    ctx.fillRect(16, 16, 224, 96);
    ctx.strokeRect(16, 16, 224, 96);
    ctx.fillStyle = "#ffb347";
    ctx.font = "bold 42px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TICKET", 128, 64);
    badgeTex.update();
    badgeMat.diffuseTexture = badgeTex;
    badgeMat.emissiveTexture = badgeTex;
    badgeMat.opacityTexture = badgeTex;
    badgeMat.backFaceCulling = false;
    badgeMat.disableLighting = true;
    badge.material = badgeMat;
    badge.parent = root;

    return root;
  };

  app.createShopItemPreview = function createShopItemPreview(scene, itemId) {
    if (itemId === "daily-free") {
      return app.createDailyRewardItemPreview(scene, itemId);
    }
    if (itemId === "neon-box") {
      return app.createNeonBoxItemPreview(scene, itemId);
    }
    if (itemId === "rare-box") {
      return app.createRareBoxItemPreview(scene, itemId);
    }
    if (itemId === "calibrated-tire") {
      return app.createCalibratedTireItemPreview(scene, itemId);
    }
    if (itemId === "oval-ticket") {
      return app.createOvalTicketItemPreview(scene, itemId);
    }
    return app.createMultiplierItemPreview(scene, itemId || "multiplier");
  };
}

export function initializeCarFactory(app) {
  app.createCarByModel = window.NeonRushCarModels.createFactory(app.makeNeonMaterial);
}
