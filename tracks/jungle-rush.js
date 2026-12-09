/**
 * Jungle Rush — bifuração no meio:
 * esquerda = curvas com coqueiros; direita = ponte plana (buraco embaixo).
 */
(function (global) {
  global.NEON_RUSH_TRACKS = global.NEON_RUSH_TRACKS || {};

  global.NEON_RUSH_TRACKS["jungle-rush"] = {
    id: "jungle-rush",
    name: "Jungle Rush",

    controlPoints: [
      // --- Antes da largada ---
      [0, 0, -70],
      [0, 0, -35],

      // --- Largada ---
      [0, 0, 0],

      // --- Aproximação ---
      [0, 0, 55],
      [0, 0, 110],
      [0, 0, 150],
      // Fork compartilhado com a ponte
      [0, 0, 175],

      // --- Ramal curvo (esquerda) ---
      [-28, 0, 205],
      [-52, 0, 250],
      [-64, 0, 300],
      [-50, 0, 348],
      [-26, 0, 392],
      [-8, 0, 428],
      // Merge compartilhado com a ponte
      [0, 0, 460],

      // --- Depois da junção ---
      [0, 0, 515],
      [0, 0, 570],

      // --- Chegada ---
      [0, 0, 620],

      // --- Extra após a linha ---
      [0, 0, 660],
      [0, 0, 700],
    ],

    startPoint: [0, 0, 0],
    finishPoint: [0, 0, 620],

    features: {
      botCount: 2,
      noBuildings: true,
      jungle: true,
      roadWidth: 14,
      branches: {
        forkPoint: [0, 0, 175],
        mergePoint: [0, 0, 460],
        curvySide: -1,
        bridgeSide: 1,
        // Ponte 100% no chão (y=0); o “vão” é visual embaixo.
        bridge: [
          [0, 0, 175],
          [14, 0, 205],
          [28, 0, 250],
          [34, 0, 300],
          [34, 0, 350],
          [26, 0, 400],
          [12, 0, 435],
          [0, 0, 460],
        ],
      },
    },

    theme: {
      edgeColor: [0.35, 0.95, 0.45],
      roadEmissive: [0.08, 0.12, 0.06],
    },
  };
})(window);
