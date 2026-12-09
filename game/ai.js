// Sistema: ai. Dependências compartilhadas recebidas explicitamente.

export function installScene(app, world) {
  world.getAIInput = function getAIInput(racer, dt) {
    const branches = world.track.branches;
    const onBridge = !!(branches && racer.branchId === "bridge");
    const activePath = onBridge ? branches.bridgePath3D : world.path3D;

    let distNow;
    if (onBridge) {
      distNow =
        racer.branchDist != null
          ? racer.branchDist
          : app.distanceAlongPath(activePath, racer.mesh.position);
    } else if (world.track.totalLaps > 1) {
      distNow =
        racer.pathHint != null ? racer.pathHint : racer.distAlong;
    } else {
      distNow = activePath.getDistanceAt(
        activePath.getClosestPositionTo(racer.mesh.position)
      );
    }

    const pathLen = activePath.length();
    const lookDist = Math.min(pathLen - 1, distNow + racer.lookAhead);
    const sampleNow = app.samplePath(activePath, distNow);
    const sampleLook = app.samplePath(activePath, lookDist);

    const tanNow = sampleNow.tangent;
    const tanAhead = sampleLook.tangent;
    const bend = 1 - BABYLON.Vector3.Dot(tanNow, tanAhead);

    let laneOffset =
      racer.preferredLane +
      Math.sin(world.raceTime * racer.wobbleSpeed + racer.wobblePhase) *
        racer.wobbleAmount;

    // Antes do fork: puxa forte para o lado do ramal preferido.
    if (
      branches &&
      !racer.branchId &&
      !onBridge &&
      racer.distAlong > branches.forkDist - 55 &&
      racer.distAlong < branches.forkDist + 8
    ) {
      const side =
        racer.preferredBranch === "bridge"
          ? branches.bridgeSide
          : branches.curvySide;
      const bias = 3.6 + Math.min(1.2, Math.abs(racer.preferredLane) * 0.15);
      laneOffset = side * bias;
    }

    // Na ponte: faixa mais centrada (deck estreito visualmente).
    if (onBridge) {
      laneOffset *= 0.45;
    }

    const target = sampleLook.position.add(
      sampleLook.binormal.scale(laneOffset)
    );

    const toTarget = target.subtract(racer.mesh.position);
    const desiredYaw = Math.atan2(toTarget.x, toTarget.z);
    let yawError = app.normalizeAngle(desiredYaw - racer.mesh.rotation.y);

    if (!racer.finished) {
      if (racer.mistakeTimer > 0) {
        racer.mistakeTimer -= dt;
        yawError *= -0.35;
      } else if (
        // A chance original é por quadro a 60 FPS; converte para o tempo real.
        Math.random() < 1 - Math.pow(1 - racer.mistakeChance, dt * 60)
      ) {
        racer.mistakeTimer = 0.2 + Math.random() * 0.25;
      }
    }

    const left = yawError < -racer.steerDeadzone;
    const right = yawError > racer.steerDeadzone;

    // Ponte: menos freio (reta); curvy: mantém caution.
    let curveCaution = racer.curveCaution;
    if (onBridge) curveCaution += 0.12;
    else if (racer.branchId === "curvy") curveCaution -= 0.03;

    const sharpCurve = bend > curveCaution;
    const badlyAligned = Math.abs(yawError) > 0.55;
    const almostStopped = Math.abs(racer.speed) < 4;
    // Evita deadlock: parado + desalinhado nunca mais acelerava/virava
    const up =
      !racer.finished &&
      (almostStopped || (!sharpCurve && !badlyAligned));
    const down =
      !racer.finished &&
      !almostStopped &&
      sharpCurve &&
      bend > curveCaution + 0.08;

    return { up, down, left, right };
  };
}
