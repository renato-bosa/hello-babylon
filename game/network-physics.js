// Shared headless physics for the authoritative server and local prediction.
// Neither replay nor prediction may touch the UI, audio or solo economy.
import { installApp as installPath } from "./track-path.js";
import { installApp as installPhysics, installScene as installDrive, initializePhysics } from "./physics.js";
import { installScene as installRace } from "./race.js";

export const NETWORK_PROTOCOL = 5;
export const STEP = 1 / 60;
export const MAX_PENDING = 120;
const fields = ["speed", "padMult", "distAlong", "lapsCompleted", "lapBacktracks", "closedPathDistance",
  "lapArmed", "pathHint", "progress", "finished", "finishTime", "prevFinishSide",
  "againstWall", "wallHitCooldown", "collisionBlinkT", "branchId", "branchDist", "branchDone"];

// Deve bater com o tamanho dos pads visuais em world.js / geometry.js
const PAD_HALF_W = 1.8;
const PAD_HALF_D = 3.75;

export function capturePhysics(racer) {
  const state = Object.fromEntries(fields.map(key => [key, racer[key]]));
  state.position = racer.mesh.position.asArray();
  state.rotation = racer.mesh.rotation.asArray();
  return state;
}

export function restorePhysics(racer, state) {
  for (const key of fields) racer[key] = state[key];
  racer.mesh.position.copyFromFloats(...state.position);
  racer.mesh.rotation.copyFromFloats(...state.rotation);
}

export function sanitizeInput(input = {}) {
  return Object.fromEntries(["up", "down", "left", "right"].map(key => [key, input[key] === true]));
}

export function buildSpeedPadsFromTrack(app, track) {
  const defs = track.data.features && track.data.features.speedPads;
  if (!defs || !defs.length) return [];
  const path = track.closedPath3D || track.path3D;
  const loopLength = path.length();
  const pads = [];
  for (let i = 0; i < defs.length; i++) {
    const def = defs[i];
    if (!def || (def.type !== "boost" && def.type !== "slow")) continue;
    const loopT = Math.max(0, Math.min(0.999, Number(def.loopT) || 0));
    const sample = app.samplePath(path, loopT * loopLength);
    const lateral = Number(def.lateral) || 0;
    const position = sample.position.add(sample.binormal.scale(lateral));
    position.y = sample.position.y;
    pads.push({
      type: def.type,
      position: position,
      yaw: app.yawFromTangent(sample.tangent),
      halfW: PAD_HALF_W,
      halfD: PAD_HALF_D,
    });
  }
  return pads;
}

export function createPhysicsSimulation(data, players) {
  const app = { botBench: { active: true } };
  installPath(app);
  installPhysics(app);
  initializePhysics(app);
  const track = app.buildTrackFromData(data);
  const features = data.features || {};
  app.getActiveLaneLimit = () => features.laneLimit ?? (features.roadWidth ? features.roadWidth / 2 - 1 : app.PHYSICS.laneLimit);
  const world = {
    track, path3D: track.path3D, raceTime: 0,
    finishSample: app.samplePath(track.path3D, track.finishDist),
    finishOrder: [], racers: [],
    speedPads: buildSpeedPadsFromTrack(app, track),
  };
  installDrive(app, world);
  installRace(app, world);
  world.setRacerCollisionFlash = () => {};
  world.getPadSpeedTarget = function getPadSpeedTarget(position) {
    if (!world.speedPads || !world.speedPads.length) return 1;
    let onBoost = false;
    let onSlow = false;
    for (let i = 0; i < world.speedPads.length; i++) {
      const pad = world.speedPads[i];
      const dx = position.x - pad.position.x;
      const dz = position.z - pad.position.z;
      const c = Math.cos(-pad.yaw);
      const s = Math.sin(-pad.yaw);
      const localX = dx * c - dz * s;
      const localZ = dx * s + dz * c;
      if (Math.abs(localX) <= pad.halfW && Math.abs(localZ) <= pad.halfD) {
        if (pad.type === "boost") onBoost = true;
        else onSlow = true;
      }
    }
    if (onBoost) return app.PHYSICS.padBoostMult;
    if (onSlow) return app.PHYSICS.padSlowMult;
    return 1;
  };
  world.markRacerFinished = (racer, time) => {
    if (racer.finished) return;
    racer.finished = true;
    racer.finishTime = time;
    racer.progress = 1;
    world.finishOrder.push(racer.id);
  };
  world.racers = players.map((player, index) => {
    const racer = {
      id: player.id, isPlayer: false,
      mesh: { position: new BABYLON.Vector3(), rotation: new BABYLON.Vector3(), setEnabled() {} },
    };
    const lane = (index - (players.length - 1) / 2) * Math.min(2.4, app.getActiveLaneLimit() * 2 / players.length);
    world.placeRacer(racer, track.startDist, lane);
    return racer;
  });
  world.player = world.racers[0];
  return { app, world };
}
