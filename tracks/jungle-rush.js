/**
 * Jungle Rush — bifuração no meio:
 * esquerda = curvas com coqueiros; direita = ponte reta elevada.
 * Ponte começa/termina no mesmo ponto do tronco (asfaltos se encostam).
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
      [-24, 0, 210],
      [-50, 0, 255],
      [-62, 0, 305],
      [-48, 0, 350],
      [-24, 0, 395],
      [-6, 0, 430],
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
        // Mesmo início/fim do tronco; sobe no meio e desce de volta.
        bridge: [
          [0, 0, 175],
          [14, 0.6, 205],
          [28, 2.2, 250],
          [34, 3.8, 300],
          [34, 3.8, 350],
          [26, 2.4, 400],
          [12, 0.7, 435],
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
