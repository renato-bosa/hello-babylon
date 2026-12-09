// Sistema: physics. Dependências compartilhadas recebidas explicitamente.

export function installApp(app) {
  app.getRacerMaxSpeed = function getRacerMaxSpeed(racer) {
    return racer.maxSpeed != null ? racer.maxSpeed : app.PHYSICS.maxSpeed;
  };

  app.getActiveLaneLimit = function getActiveLaneLimit() {
    const id = window.NEON_RUSH_ACTIVE_TRACK;
    const data =
      window.NEON_RUSH_TRACKS && id ? window.NEON_RUSH_TRACKS[id] : null;
    const feat = data && data.features;
    if (feat && typeof feat.laneLimit === "number") return feat.laneLimit;
    // Até perto da faixa neon da beira (metade da pista − folga do carro)
    if (feat && typeof feat.roadWidth === "number") {
      return feat.roadWidth * 0.5 - 1;
    }
    return app.PHYSICS.laneLimit;
  };
}

export function installScene(app, world) {
  world.cacheRacerFlashMats = function cacheRacerFlashMats(racer) {
    if (racer.flashMats || !racer.mesh) return;
    const entries = [];
    const meshes = racer.mesh.getChildMeshes
      ? racer.mesh.getChildMeshes(false)
      : [];
    for (let i = 0; i < meshes.length; i++) {
      const mat = meshes[i].material;
      if (!mat) continue;
      const mats = mat.subMaterials || [mat];
      for (let j = 0; j < mats.length; j++) {
        const m = mats[j];
        if (!m || !m.emissiveColor) continue;
        entries.push({
          mat: m,
          emissive: m.emissiveColor.clone(),
          diffuse: m.diffuseColor ? m.diffuseColor.clone() : null,
        });
      }
    }
    racer.flashMats = entries;
  };

  world.resolveRacerBranch = function resolveRacerBranch(racer, lateral) {
    const br = world.track && world.track.branches;
    if (!br) return false;
    let switchedToBridge = false;

    if (racer.branchDone) return false;
    // Ponte sai sozinha no fim do Path3D — não cortar no meio.
    if (racer.branchId === "bridge") return false;

    if (racer.branchId === "curvy" && racer.distAlong >= br.mergeDist - 8) {
      racer.branchId = null;
      racer.branchDist = null;
      racer.branchDone = true;
      return false;
    }
    if (racer.branchId === "curvy") return false;

    // Passou do merge sem ramal ativo: só marca como resolvido.
    if (racer.distAlong >= br.mergeDist - 12) {
      racer.branchDone = true;
      return false;
    }

    const nearFork =
      racer.distAlong > br.forkDist - 32 &&
      racer.distAlong < br.forkDist + 22;
    // Só trava o ramal logo após o fork — nunca de novo no merge.
    const lockWindow =
      racer.distAlong >= br.forkDist + 4 &&
      racer.distAlong < br.forkDist + 36;
    const enterBridge = function () {
      // Só troca o Path3D — sem puxar posição nem “pular” ao longo da ponte.
      racer.branchId = "bridge";
      let along = app.distanceAlongPath(
        br.bridgePath3D,
        racer.mesh.position
      );
      const probe = app.samplePath(br.bridgePath3D, along);
      if (
        BABYLON.Vector3.Distance(racer.mesh.position, probe.position) > 12
      ) {
        along = 0;
      }
      racer.branchDist = along;
      switchedToBridge = true;
    };

    if (nearFork) {
      if (lateral * br.bridgeSide > 1.45) {
        enterBridge();
        return switchedToBridge;
      }
      if (lateral * br.curvySide > 1.45) {
        racer.branchId = "curvy";
        return false;
      }
    }

    if (lockWindow) {
      const preferBridge =
        racer.preferredBranch === "bridge" ||
        (racer.preferredBranch !== "curvy" &&
          (lateral || 0) * br.bridgeSide >= 0);
      if (preferBridge) enterBridge();
      else racer.branchId = "curvy";
    }
    return switchedToBridge;
  };

  world.setRacerCollisionFlash = function setRacerCollisionFlash(racer, on) {
    if (!!racer.collisionFlashOn === !!on) return;
    world.cacheRacerFlashMats(racer);
    const entries = racer.flashMats || [];
    const flashAmount = 0.25; // 25% branco / 75% cor original
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      if (on) {
        entry.mat.emissiveColor.set(
          entry.emissive.r + (1 - entry.emissive.r) * flashAmount,
          entry.emissive.g + (1 - entry.emissive.g) * flashAmount,
          entry.emissive.b + (1 - entry.emissive.b) * flashAmount
        );
        if (entry.diffuse && entry.mat.diffuseColor) {
          entry.mat.diffuseColor.set(
            entry.diffuse.r + (1 - entry.diffuse.r) * flashAmount,
            entry.diffuse.g + (1 - entry.diffuse.g) * flashAmount,
            entry.diffuse.b + (1 - entry.diffuse.b) * flashAmount
          );
        }
      } else {
        entry.mat.emissiveColor.copyFrom(entry.emissive);
        if (entry.diffuse && entry.mat.diffuseColor) {
          entry.mat.diffuseColor.copyFrom(entry.diffuse);
        }
      }
    }
    racer.collisionFlashOn = !!on;
  };

  world.applyDrive = function applyDrive(racer, input, dt) {
    if (racer.wallHitCooldown > 0) {
      racer.wallHitCooldown -= dt;
    }
    // Após cruzar a chegada: não acelera mais, só desacelera e pode virar
    const coasting = racer.finished;
    const throttleUp = !coasting && input.up;
    const throttleDown = !coasting && input.down;

    // Pads: multiplicam o deslocamento (não o teto do motor).
    // Assim segurar acelerador não cancela boost/slow — o padMult é independente.
    if (racer.padMult == null) racer.padMult = 1;
    const padTarget =
      typeof world.getPadSpeedTarget === "function"
        ? world.getPadSpeedTarget(racer.mesh.position)
        : 1;
    const padBlend = app.PHYSICS.padBlend || 4.5;
    racer.padMult +=
      (padTarget - racer.padMult) * Math.min(1, padBlend * dt);
    if (Math.abs(racer.padMult - padTarget) < 0.002) {
      racer.padMult = padTarget;
    }

    if (throttleUp) {
      racer.speed += app.PHYSICS.accel * dt;
    } else if (throttleDown) {
      racer.speed -= app.PHYSICS.brake * dt;
    } else {
      const friction = coasting
        ? app.PHYSICS.friction * 2.4
        : app.PHYSICS.friction;
      if (racer.speed > 0) racer.speed -= friction * dt;
      else if (racer.speed < 0) racer.speed += friction * dt;
      if (Math.abs(racer.speed) < 0.2) racer.speed = 0;
    }

    const speedCap = app.getRacerMaxSpeed(racer);
    racer.speed = Math.max(-12, Math.min(speedCap, racer.speed));

    // Sem velocidade mínima de steer o carro parado nunca realinha
    const steerPower = Math.max(
      racer.finished ? 0 : 0.4,
      Math.min(1, Math.abs(racer.speed) / 10)
    );
    const turningLeft = !!input.left && !input.right;
    const turningRight = !!input.right && !input.left;
    const isTurning = turningLeft || turningRight;

    if (turningLeft) {
      racer.mesh.rotation.y -= app.PHYSICS.turnRate * steerPower * dt;
    }
    if (turningRight) {
      racer.mesh.rotation.y += app.PHYSICS.turnRate * steerPower * dt;
    }

    // Perda de velocidade na curva: proporcional à intensidade do giro e ao tempo.
    // Vale para todos os carros (jogador e bots usam applyDrive).
    // Forma aditiva: a aceleração não "cancela" a curva por completo.
    if (isTurning && Math.abs(racer.speed) > 0.5) {
      const turnNorm = Math.min(1, Math.max(0, steerPower));
      const lossRate =
        app.PHYSICS.cornerDrag * turnNorm * Math.abs(racer.speed);
      // Preserva a perda normal, mas uma pausa longa só pode frear até zero.
      racer.speed -= Math.sign(racer.speed) * Math.min(Math.abs(racer.speed), lossRate * dt);
      if (Math.abs(racer.speed) < 0.2) racer.speed = 0;
    }

    let targetRoll = 0;
    if (turningLeft) targetRoll = 0.18;
    if (turningRight) targetRoll = -0.18;
    racer.mesh.rotation.z +=
      (targetRoll - racer.mesh.rotation.z) * Math.min(1, 8 * dt);

    const forward = new BABYLON.Vector3(
      Math.sin(racer.mesh.rotation.y),
      0,
      Math.cos(racer.mesh.rotation.y)
    );
    // Velocidade efetiva no chão = motor × pad (2× / 0.5×), com blend ao sair.
    racer.mesh.position.addInPlace(
      forward.scale(racer.speed * racer.padMult * dt)
    );

    let sampleOnPath;
    let movingForwardOnLoop = true;
    let crossedLoopForward = false;
    const branches = world.track.branches;

    const projectBridge = function () {
      const bridge = branches.bridgePath3D;
      if (racer.branchDist == null) {
        racer.branchDist = app.distanceAlongPath(bridge, racer.mesh.position);
      } else {
        racer.branchDist = app.distanceAlongPathHinted(
          bridge,
          racer.mesh.position,
          racer.branchDist,
          25,
          90
        );
      }
      const bridgeLen = Math.max(1, bridge.length());
      const frac = Math.max(0, Math.min(1, racer.branchDist / bridgeLen));
      racer.distAlong =
        branches.forkDist + frac * (branches.mergeDist - branches.forkDist);
      racer.pathHint = racer.distAlong;
      sampleOnPath = app.samplePath(bridge, racer.branchDist);
      // Só solta no fim real da ponte — cedo demais o clamp do tronco puxa de lado.
      if (frac >= 0.97) {
        const endSample = app.samplePath(bridge, bridgeLen);
        const nearEnd =
          BABYLON.Vector3.Distance(
            racer.mesh.position,
            endSample.position
          ) < 7;
        if (nearEnd || frac >= 0.995) {
          racer.branchId = null;
          racer.branchDist = null;
          racer.branchDone = true;
          racer.branchExitGrace = 0.6;
          racer.distAlong = app.distanceAlongPathHinted(
            world.path3D,
            racer.mesh.position,
            branches.mergeDist,
            60,
            40
          );
          racer.pathHint = racer.distAlong;
          // Mantém sample da ponte neste frame (evita puxão lateral na troca).
        }
      }
    };

    if (branches && racer.branchId === "bridge") {
      projectBridge();
    } else if (world.track.closedPath3D) {
      const loop = world.track.closedPath3D;
      const loopLength = loop.length();
      const distance = app.distanceAlongPath(loop, racer.mesh.position);
      const previous = racer.closedPathDistance == null ? distance : racer.closedPathDistance;
      let delta = distance - previous;
      racer.lapBacktracks = racer.lapBacktracks || 0;
      if (delta > loopLength / 2) {
        // Cruzou a emenda de trás para a frente do array, na contramão.
        delta -= loopLength;
        racer.lapBacktracks += 1;
        racer.lapArmed = false;
      } else if (delta < -loopLength / 2) {
        delta += loopLength;
        crossedLoopForward = true;
        if (racer.lapBacktracks > 0) racer.lapBacktracks -= 1;
      }
      movingForwardOnLoop = delta > 0;
      racer.closedPathDistance = distance;
      racer.distAlong = world.track.startDist + Math.min(distance, world.track.lapLength);
      racer.pathHint = racer.distAlong;
      sampleOnPath = app.samplePath(loop, distance);
    } else if (world.track.totalLaps > 1) {
      if (racer.pathHint == null) racer.pathHint = world.track.startDist;
      racer.distAlong = app.distanceAlongPathHinted(
        world.path3D,
        racer.mesh.position,
        racer.pathHint,
        35,
        110
      );
      racer.pathHint = racer.distAlong;
    } else {
      racer.distAlong = app.distanceAlongPath(world.path3D, racer.mesh.position);
    }

    sampleOnPath = sampleOnPath || app.samplePath(world.path3D, racer.distAlong);
    let closest = sampleOnPath.position;
    let tan = sampleOnPath.tangent;
    let side = sampleOnPath.binormal;
    let lateral = BABYLON.Vector3.Dot(
      racer.mesh.position.subtract(closest),
      side
    );

    if (
      branches &&
      !world.track.closedPath3D &&
      world.resolveRacerBranch(racer, lateral)
    ) {
      projectBridge();
      closest = sampleOnPath.position;
      tan = sampleOnPath.tangent;
      side = sampleOnPath.binormal;
      lateral = BABYLON.Vector3.Dot(
        racer.mesh.position.subtract(closest),
        side
      );
    }

    if (racer.branchExitGrace > 0) {
      racer.branchExitGrace -= dt;
    }
    // Folga após sair da ponte: não “teleporta” de volta ao centro do tronco.
    const laneLimit =
      app.getActiveLaneLimit() +
      (racer.branchExitGrace > 0 ? 12 : 0);
    const hittingWall = Math.abs(lateral) > laneLimit;
    if (hittingWall) {
      const excess = Math.abs(lateral) - laneLimit;
      racer.mesh.position.addInPlace(
        side.scale(-Math.sign(lateral) * excess)
      );
      // Som só na entrada do contato (evita eco enquanto raspa a lateral)
      const hitSpeed = Math.abs(racer.speed);
      if (
        !racer.againstWall &&
        racer.wallHitCooldown <= 0 &&
        hitSpeed > 6 &&
        excess > 0.02
      ) {
        if (racer.bench) racer.bench.wallHits += 1;
        if (!app.botBench.active) {
          const intensity = Math.min(
            1,
            hitSpeed / app.getRacerMaxSpeed(racer)
          );
          let playHit = racer.isPlayer;
          if (!playHit) {
            const distToPlayer = BABYLON.Vector3.Distance(
              world.player.mesh.position,
              racer.mesh.position
            );
            playHit = distToPlayer < 28;
          }
          if (playHit) {
            GameAudio.playWallHit(intensity, racer.isPlayer);
          }
        }
        racer.wallHitCooldown = 0.28;
      }
      if (racer.bench && hitSpeed > 4) {
        racer.bench.scrapeTime += dt;
      }
      racer.againstWall = true;
      // Mantém a perda original de 3% a cada 1/60s, independente do FPS.
      racer.speed *= Math.pow(0.97, dt * 60);
      racer.collisionBlinkT += dt;
      // Pisca branco ~8×/s enquanto colide
      const blinkOn =
        Math.sin(racer.collisionBlinkT * Math.PI * 16) > 0;
      world.setRacerCollisionFlash(racer, blinkOn);
    } else {
      world.setRacerCollisionFlash(racer, false);
      racer.againstWall = false;
      racer.collisionBlinkT = 0;
    }

    // Arraste: contínuo enquanto raspa a lateral (só jogador)
    if (racer.isPlayer && !app.botBench.active) {
      const scrapeSpeed = Math.abs(racer.speed);
      const scraping = hittingWall && scrapeSpeed > 4;
      GameAudio.setWallScrape(
        scraping,
        scraping
          ? Math.min(1, scrapeSpeed / app.getRacerMaxSpeed(racer))
          : 0
      );
    }

    if (racer.bench && !racer.finished) {
      const absSpeed = Math.abs(racer.speed);
      racer.bench.distTraveled += absSpeed * dt;
      if (absSpeed < 4) racer.bench.stuckTime += dt;
    }

    // Segue o relevo da pista (morro suave) sem física extra
    racer.mesh.position.y = closest.y;
    racer.mesh.rotation.x = app.pitchFromTangent(tan);

    // Chegada / voltas
    const toFinish = racer.mesh.position.subtract(world.finishSample.position);
    const finishSide = BABYLON.Vector3.Dot(toFinish, world.finishSample.tangent);
    const nearFinish = racer.distAlong > world.track.finishDist - 40;
    const crossedPlane =
      nearFinish && racer.prevFinishSide < 0 && finishSide >= 0;
    const pastFinishDist = racer.distAlong >= world.track.finishDist;

    if (world.track.totalLaps > 1) {
      if (
        !racer.lapArmed &&
        !racer.lapBacktracks &&
        movingForwardOnLoop &&
        racer.distAlong > world.track.startDist + world.track.lapLength * 0.4
      ) {
        racer.lapArmed = true;
      }
      if (
        !racer.finished &&
        racer.lapArmed &&
        !racer.lapBacktracks &&
        movingForwardOnLoop &&
        (crossedPlane || pastFinishDist || crossedLoopForward)
      ) {
        racer.lapsCompleted += 1;
        racer.lapArmed = false;
        if (racer.lapsCompleted >= world.track.totalLaps) {
          world.markRacerFinished(racer, world.raceTime);
        } else {
          let playCp = racer.isPlayer;
          if (!playCp) {
            playCp =
              BABYLON.Vector3.Distance(
                world.player.mesh.position,
                racer.mesh.position
              ) < 35;
          }
          if (playCp && !app.botBench.active) {
            GameAudio.playCheckpoint(racer.isPlayer);
          }
          world.wrapRacerToLapStart(racer);
        }
      }
    } else if (!racer.finished && (crossedPlane || pastFinishDist)) {
      world.markRacerFinished(racer, world.raceTime);
    }
    racer.prevFinishSide = finishSide;

    if (!racer.finished) {
      racer.progress =
        world.track.totalLaps > 1
          ? app.raceProgressFromLaps(racer, world.track)
          : app.raceProgressFromDistance(racer.distAlong, world.track);
    } else {
      racer.progress = 1;
    }
  };
}

export function initializePhysics(app) {
  app.PHYSICS = {
    maxSpeed: 70,
    accel: 28,
    brake: 40,
    friction: 10,
    turnRate: 1.2,
    // Fração da velocidade perdida por segundo a pleno giro
    cornerDrag: 0.5,
    laneLimit: 5.5,
    padBoostMult: 2,
    padSlowMult: 0.5,
    // Quão rápido o multiplicador dos pads vai ao alvo / volta ao normal
    padBlend: 4.5,
  };
}
