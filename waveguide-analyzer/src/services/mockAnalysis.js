import { formatModeId } from "../utils/formatters";

/**
 * Static mock preview mode records used ONLY when the Phase-2/3 engine throws "not implemented".
 * All results carry `isMock: true` so the UI displays the persistent mock-data warning banner.
 */

const WR90_MOCK_CATALOG = [
  { type: "TE", m: 1, n: 0, fcGHz: 6.557, sampleProp: { beta: 158.03, vp: 3.976e8, vg: 2.263e8, zTE: 499.7, zTM: 284.3 }, sampleEvan: { alpha: 128.4, zTE: { re: 0, im: 306.8 }, zTM: { re: 0, im: -193.2 } } },
  { type: "TE", m: 2, n: 0, fcGHz: 13.114, sampleProp: { beta: 148.2, vp: 4.98e8, vg: 1.80e8, zTE: 626.1, zTM: 226.9 }, sampleEvan: { alpha: 177.2, zTE: { re: 0, im: 445.8 }, zTM: { re: 0, im: -318.9 } } },
  { type: "TE", m: 0, n: 1, fcGHz: 14.751, sampleProp: { beta: 112.4, vp: 6.12e8, vg: 1.46e8, zTE: 769.4, zTM: 184.5 }, sampleEvan: { alpha: 227.6, zTE: { re: 0, im: 347.1 }, zTM: { re: 0, im: -409.6 } } },
  { type: "TE", m: 1, n: 1, fcGHz: 16.156, sampleProp: { beta: 98.7, vp: 7.45e8, vg: 1.20e8, zTE: 936.5, zTM: 151.7 }, sampleEvan: { alpha: 266.6, zTE: { re: 0, im: 296.3 }, zTM: { re: 0, im: -479.8 } } },
  { type: "TM", m: 1, n: 1, fcGHz: 16.156, sampleProp: { beta: 98.7, vp: 7.45e8, vg: 1.20e8, zTE: 936.5, zTM: 151.7 }, sampleEvan: { alpha: 266.6, zTE: { re: 0, im: 296.3 }, zTM: { re: 0, im: -479.8 } } },
  { type: "TE", m: 3, n: 0, fcGHz: 19.671, sampleProp: { beta: 120.1, vp: 8.12e8, vg: 1.11e8, zTE: 1020.4, zTM: 139.2 }, sampleEvan: { alpha: 356.0, zTE: { re: 0, im: 221.9 }, zTM: { re: 0, im: -640.7 } } },
  { type: "TE", m: 2, n: 1, fcGHz: 19.753, sampleProp: { beta: 118.4, vp: 8.21e8, vg: 1.09e8, zTE: 1031.7, zTM: 137.7 }, sampleEvan: { alpha: 358.1, zTE: { re: 0, im: 220.6 }, zTM: { re: 0, im: -644.5 } } },
  { type: "TM", m: 2, n: 1, fcGHz: 19.753, sampleProp: { beta: 118.4, vp: 8.21e8, vg: 1.09e8, zTE: 1031.7, zTM: 137.7 }, sampleEvan: { alpha: 358.1, zTE: { re: 0, im: 220.6 }, zTM: { re: 0, im: -644.5 } } },
  { type: "TE", m: 3, n: 1, fcGHz: 24.588, sampleProp: { beta: 136.0, vp: 6.42e8, vg: 1.40e8, zTE: 807.1, zTM: 175.9 }, sampleEvan: { alpha: 470.5, zTE: { re: 0, im: 167.9 }, zTM: { re: 0, im: -846.8 } } },
  { type: "TM", m: 3, n: 1, fcGHz: 24.588, sampleProp: { beta: 136.0, vp: 6.42e8, vg: 1.40e8, zTE: 807.1, zTM: 175.9 }, sampleEvan: { alpha: 470.5, zTE: { re: 0, im: 167.9 }, zTM: { re: 0, im: -846.8 } } },
  { type: "TE", m: 0, n: 2, fcGHz: 29.502, sampleProp: { beta: 141.2, vp: 5.88e8, vg: 1.53e8, zTE: 739.2, zTM: 192.1 }, sampleEvan: { alpha: 582.3, zTE: { re: 0, im: 135.7 }, zTM: { re: 0, im: -1048.0 } } },
  { type: "TE", m: 1, n: 2, fcGHz: 30.222, sampleProp: { beta: 145.6, vp: 5.71e8, vg: 1.57e8, zTE: 717.8, zTM: 197.8 }, sampleEvan: { alpha: 598.4, zTE: { re: 0, im: 132.0 }, zTM: { re: 0, im: -1077.0 } } },
  { type: "TM", m: 1, n: 2, fcGHz: 30.222, sampleProp: { beta: 145.6, vp: 5.71e8, vg: 1.57e8, zTE: 717.8, zTM: 197.8 }, sampleEvan: { alpha: 598.4, zTE: { re: 0, im: 132.0 }, zTM: { re: 0, im: -1077.0 } } },
  { type: "TE", m: 2, n: 2, fcGHz: 32.313, sampleProp: { beta: 152.0, vp: 5.44e8, vg: 1.65e8, zTE: 683.9, zTM: 207.6 }, sampleEvan: { alpha: 644.9, zTE: { re: 0, im: 122.5 }, zTM: { re: 0, im: -1160.7 } } },
  { type: "TM", m: 2, n: 2, fcGHz: 32.313, sampleProp: { beta: 152.0, vp: 5.44e8, vg: 1.65e8, zTE: 683.9, zTM: 207.6 }, sampleEvan: { alpha: 644.9, zTE: { re: 0, im: 122.5 }, zTM: { re: 0, im: -1160.7 } } },
  { type: "TE", m: 3, n: 2, fcGHz: 35.534, sampleProp: { beta: 162.4, vp: 5.18e8, vg: 1.73e8, zTE: 651.2, zTM: 218.1 }, sampleEvan: { alpha: 715.8, zTE: { re: 0, im: 110.4 }, zTM: { re: 0, im: -1288.3 } } },
  { type: "TM", m: 3, n: 2, fcGHz: 35.534, sampleProp: { beta: 162.4, vp: 5.18e8, vg: 1.73e8, zTE: 651.2, zTM: 218.1 }, sampleEvan: { alpha: 715.8, zTE: { re: 0, im: 110.4 }, zTM: { re: 0, im: -1288.3 } } },
  { type: "TE", m: 0, n: 3, fcGHz: 44.253, sampleProp: { beta: 175.0, vp: 4.92e8, vg: 1.83e8, zTE: 618.5, zTM: 229.6 }, sampleEvan: { alpha: 906.2, zTE: { re: 0, im: 87.2 }, zTM: { re: 0, im: -1630.9 } } },
  { type: "TE", m: 1, n: 3, fcGHz: 44.736, sampleProp: { beta: 178.1, vp: 4.86e8, vg: 1.85e8, zTE: 611.0, zTM: 232.4 }, sampleEvan: { alpha: 916.7, zTE: { re: 0, im: 86.2 }, zTM: { re: 0, im: -1649.8 } } },
  { type: "TM", m: 1, n: 3, fcGHz: 44.736, sampleProp: { beta: 178.1, vp: 4.86e8, vg: 1.85e8, zTE: 611.0, zTM: 232.4 }, sampleEvan: { alpha: 916.7, zTE: { re: 0, im: 86.2 }, zTM: { re: 0, im: -1649.8 } } },
  { type: "TE", m: 2, n: 3, fcGHz: 46.165, sampleProp: { beta: 184.0, vp: 4.71e8, vg: 1.91e8, zTE: 592.1, zTM: 239.8 }, sampleEvan: { alpha: 947.8, zTE: { re: 0, im: 83.4 }, zTM: { re: 0, im: -1705.8 } } },
  { type: "TM", m: 2, n: 3, fcGHz: 46.165, sampleProp: { beta: 184.0, vp: 4.71e8, vg: 1.91e8, zTE: 592.1, zTM: 239.8 }, sampleEvan: { alpha: 947.8, zTE: { re: 0, im: 83.4 }, zTM: { re: 0, im: -1705.8 } } },
  { type: "TE", m: 3, n: 3, fcGHz: 48.469, sampleProp: { beta: 192.5, vp: 4.55e8, vg: 1.97e8, zTE: 572.0, zTM: 248.2 }, sampleEvan: { alpha: 997.8, zTE: { re: 0, im: 79.2 }, zTM: { re: 0, im: -1795.8 } } },
  { type: "TM", m: 3, n: 3, fcGHz: 48.469, sampleProp: { beta: 192.5, vp: 4.55e8, vg: 1.97e8, zTE: 572.0, zTM: 248.2 }, sampleEvan: { alpha: 997.8, zTE: { re: 0, im: 79.2 }, zTM: { re: 0, im: -1795.8 } } }
];

const SQUARE_40_MOCK_CATALOG = [
  { type: "TE", m: 1, n: 0, fcGHz: 3.747, sampleProp: { beta: 98.2, vp: 3.84e8, vg: 2.34e8, zTE: 482.5, zTM: 294.3 }, sampleEvan: { alpha: 78.5, zTE: { re: 0, im: 320.4 }, zTM: { re: 0, im: -185.1 } } },
  { type: "TE", m: 0, n: 1, fcGHz: 3.747, sampleProp: { beta: 98.2, vp: 3.84e8, vg: 2.34e8, zTE: 482.5, zTM: 294.3 }, sampleEvan: { alpha: 78.5, zTE: { re: 0, im: 320.4 }, zTM: { re: 0, im: -185.1 } } },
  { type: "TE", m: 1, n: 1, fcGHz: 5.300, sampleProp: { beta: 59.0, vp: 6.39e8, vg: 1.40e8, zTE: 803.1, zTM: 176.8 }, sampleEvan: { alpha: 111.1, zTE: { re: 0, im: 226.4 }, zTM: { re: 0, im: -261.9 } } },
  { type: "TM", m: 1, n: 1, fcGHz: 5.300, sampleProp: { beta: 59.0, vp: 6.39e8, vg: 1.40e8, zTE: 803.1, zTM: 176.8 }, sampleEvan: { alpha: 111.1, zTE: { re: 0, im: 226.4 }, zTM: { re: 0, im: -261.9 } } },
  { type: "TE", m: 2, n: 0, fcGHz: 7.495, sampleProp: { beta: 104.0, vp: 4.82e8, vg: 1.86e8, zTE: 605.4, zTM: 234.6 }, sampleEvan: { alpha: 94.1, zTE: { re: 0, im: 499.6 }, zTM: { re: 0, im: -284.2 } } },
  { type: "TE", m: 0, n: 2, fcGHz: 7.495, sampleProp: { beta: 104.0, vp: 4.82e8, vg: 1.86e8, zTE: 605.4, zTM: 234.6 }, sampleEvan: { alpha: 94.1, zTE: { re: 0, im: 499.6 }, zTM: { re: 0, im: -284.2 } } },
  { type: "TE", m: 2, n: 1, fcGHz: 8.380, sampleProp: { beta: 118.2, vp: 5.32e8, vg: 1.69e8, zTE: 668.9, zTM: 212.3 }, sampleEvan: { alpha: 122.7, zTE: { re: 0, im: 383.1 }, zTM: { re: 0, im: -370.5 } } },
  { type: "TM", m: 2, n: 1, fcGHz: 8.380, sampleProp: { beta: 118.2, vp: 5.32e8, vg: 1.69e8, zTE: 668.9, zTM: 212.3 }, sampleEvan: { alpha: 122.7, zTE: { re: 0, im: 383.1 }, zTM: { re: 0, im: -370.5 } } },
  { type: "TE", m: 1, n: 2, fcGHz: 8.380, sampleProp: { beta: 118.2, vp: 5.32e8, vg: 1.69e8, zTE: 668.9, zTM: 212.3 }, sampleEvan: { alpha: 122.7, zTE: { re: 0, im: 383.1 }, zTM: { re: 0, im: -370.5 } } },
  { type: "TM", m: 1, n: 2, fcGHz: 8.380, sampleProp: { beta: 118.2, vp: 5.32e8, vg: 1.69e8, zTE: 668.9, zTM: 212.3 }, sampleEvan: { alpha: 122.7, zTE: { re: 0, im: 383.1 }, zTM: { re: 0, im: -370.5 } } },
  { type: "TE", m: 2, n: 2, fcGHz: 10.599, sampleProp: { beta: 132.4, vp: 5.88e8, vg: 1.53e8, zTE: 738.8, zTM: 192.2 }, sampleEvan: { alpha: 183.1, zTE: { re: 0, im: 256.8 }, zTM: { re: 0, im: -553.0 } } },
  { type: "TM", m: 2, n: 2, fcGHz: 10.599, sampleProp: { beta: 132.4, vp: 5.88e8, vg: 1.53e8, zTE: 738.8, zTM: 192.2 }, sampleEvan: { alpha: 183.1, zTE: { re: 0, im: 256.8 }, zTM: { re: 0, im: -553.0 } } },
  { type: "TE", m: 3, n: 0, fcGHz: 11.242, sampleProp: { beta: 138.0, vp: 5.45e8, vg: 1.65e8, zTE: 685.0, zTM: 207.2 }, sampleEvan: { alpha: 199.4, zTE: { re: 0, im: 235.8 }, zTM: { re: 0, im: -602.2 } } },
  { type: "TE", m: 0, n: 3, fcGHz: 11.242, sampleProp: { beta: 138.0, vp: 5.45e8, vg: 1.65e8, zTE: 685.0, zTM: 207.2 }, sampleEvan: { alpha: 199.4, zTE: { re: 0, im: 235.8 }, zTM: { re: 0, im: -602.2 } } },
  { type: "TE", m: 3, n: 1, fcGHz: 11.850, sampleProp: { beta: 145.1, vp: 5.12e8, vg: 1.75e8, zTE: 643.5, zTM: 220.6 }, sampleEvan: { alpha: 214.0, zTE: { re: 0, im: 219.7 }, zTM: { re: 0, im: -646.3 } } },
  { type: "TM", m: 3, n: 1, fcGHz: 11.850, sampleProp: { beta: 145.1, vp: 5.12e8, vg: 1.75e8, zTE: 643.5, zTM: 220.6 }, sampleEvan: { alpha: 214.0, zTE: { re: 0, im: 219.7 }, zTM: { re: 0, im: -646.3 } } },
  { type: "TE", m: 1, n: 3, fcGHz: 11.850, sampleProp: { beta: 145.1, vp: 5.12e8, vg: 1.75e8, zTE: 643.5, zTM: 220.6 }, sampleEvan: { alpha: 214.0, zTE: { re: 0, im: 219.7 }, zTM: { re: 0, im: -646.3 } } },
  { type: "TM", m: 1, n: 3, fcGHz: 11.850, sampleProp: { beta: 145.1, vp: 5.12e8, vg: 1.75e8, zTE: 643.5, zTM: 220.6 }, sampleEvan: { alpha: 214.0, zTE: { re: 0, im: 219.7 }, zTM: { re: 0, im: -646.3 } } }
];

const WR62_MOCK_CATALOG = [
  { type: "TE", m: 1, n: 0, fcGHz: 9.488, sampleProp: { beta: 243.5, vp: 3.87e8, vg: 2.32e8, zTE: 486.4, zTM: 291.9 }, sampleEvan: { alpha: 184.0, zTE: { re: 0, im: 315.0 }, zTM: { re: 0, im: -190.2 } } },
  { type: "TE", m: 2, n: 0, fcGHz: 18.975, sampleProp: { beta: 268.0, vp: 4.55e8, vg: 1.97e8, zTE: 572.0, zTM: 248.2 }, sampleEvan: { alpha: 243.2, zTE: { re: 0, im: 486.7 }, zTM: { re: 0, im: -291.7 } } },
  { type: "TE", m: 0, n: 1, fcGHz: 18.977, sampleProp: { beta: 268.0, vp: 4.55e8, vg: 1.97e8, zTE: 572.0, zTM: 248.2 }, sampleEvan: { alpha: 243.3, zTE: { re: 0, im: 486.5 }, zTM: { re: 0, im: -291.8 } } },
  { type: "TE", m: 1, n: 1, fcGHz: 21.217, sampleProp: { beta: 280.1, vp: 4.92e8, vg: 1.83e8, zTE: 618.5, zTM: 229.6 }, sampleEvan: { alpha: 314.8, zTE: { re: 0, im: 376.0 }, zTM: { re: 0, im: -377.5 } } },
  { type: "TM", m: 1, n: 1, fcGHz: 21.217, sampleProp: { beta: 280.1, vp: 4.92e8, vg: 1.83e8, zTE: 618.5, zTM: 229.6 }, sampleEvan: { alpha: 314.8, zTE: { re: 0, im: 376.0 }, zTM: { re: 0, im: -377.5 } } },
  { type: "TE", m: 2, n: 1, fcGHz: 26.836, sampleProp: { beta: 310.4, vp: 4.70e8, vg: 1.91e8, zTE: 590.8, zTM: 240.3 }, sampleEvan: { alpha: 465.2, zTE: { re: 0, im: 254.4 }, zTM: { re: 0, im: -557.9 } } },
  { type: "TM", m: 2, n: 1, fcGHz: 26.836, sampleProp: { beta: 310.4, vp: 4.70e8, vg: 1.91e8, zTE: 590.8, zTM: 240.3 }, sampleEvan: { alpha: 465.2, zTE: { re: 0, im: 254.4 }, zTM: { re: 0, im: -557.9 } } },
  { type: "TE", m: 3, n: 0, fcGHz: 28.463, sampleProp: { beta: 325.0, vp: 4.55e8, vg: 1.97e8, zTE: 572.0, zTM: 248.2 }, sampleEvan: { alpha: 506.4, zTE: { re: 0, im: 233.7 }, zTM: { re: 0, im: -607.3 } } },
  { type: "TE", m: 3, n: 1, fcGHz: 34.209, sampleProp: { beta: 340.0, vp: 4.42e8, vg: 2.03e8, zTE: 555.6, zTM: 255.6 }, sampleEvan: { alpha: 645.7, zTE: { re: 0, im: 183.3 }, zTM: { re: 0, im: -774.4 } } },
  { type: "TM", m: 3, n: 1, fcGHz: 34.209, sampleProp: { beta: 340.0, vp: 4.42e8, vg: 2.03e8, zTE: 555.6, zTM: 255.6 }, sampleEvan: { alpha: 645.7, zTE: { re: 0, im: 183.3 }, zTM: { re: 0, im: -774.4 } } }
];

function selectMockCatalog(input) {
  if (Math.abs(input.aMm - 40) < 0.05 && Math.abs(input.bMm - 40) < 0.05) {
    return SQUARE_40_MOCK_CATALOG;
  }
  if (Math.abs(input.aMm - 15.799) < 0.05 && Math.abs(input.bMm - 7.899) < 0.05) {
    return WR62_MOCK_CATALOG;
  }
  return WR90_MOCK_CATALOG;
}

/**
 * Build a complete mock analysis result following the exact adapter output contract.
 * @param {{aMm:number,bMm:number,fGHz:number,mMax:number,nMax:number}} input
 */
export function buildMockAnalysis(input) {
  const catalog = selectMockCatalog(input);
  const filtered = catalog.filter((entry) => entry.m <= input.mMax && entry.n <= input.nMax);

  const degeneracyGroups = [];
  const groupByFc = new Map();
  let groupCounter = 0;

  const modes = filtered.map((entry) => {
    const id = formatModeId(entry.type, entry.m, entry.n);
    const fcKey = entry.fcGHz.toFixed(3);
    let groupInfo = groupByFc.get(fcKey);
    if (!groupInfo) {
      groupCounter += 1;
      groupInfo = { id: `D${groupCounter}`, fcGHz: entry.fcGHz, modeIds: [] };
      groupByFc.set(fcKey, groupInfo);
      degeneracyGroups.push(groupInfo);
    }
    groupInfo.modeIds.push(id);

    let status = "Evanescent";
    let beta = null;
    let alpha = entry.sampleEvan.alpha;
    let vp = null;
    let vg = null;
    let zTE = entry.sampleEvan.zTE;
    let zTM = entry.sampleEvan.zTM;

    if (Math.abs(input.fGHz - entry.fcGHz) <= 1e-4) {
      status = "At Cutoff";
      beta = 0;
      alpha = 0;
      vp = Infinity;
      vg = 0;
      zTE = Infinity;
      zTM = 0;
    } else if (input.fGHz > entry.fcGHz) {
      status = "Propagating";
      beta = entry.sampleProp.beta;
      alpha = null;
      vp = entry.sampleProp.vp;
      vg = entry.sampleProp.vg;
      zTE = entry.sampleProp.zTE;
      zTM = entry.sampleProp.zTM;
    }

    return {
      id,
      type: entry.type,
      m: entry.m,
      n: entry.n,
      fcGHz: entry.fcGHz,
      fcHz: entry.fcGHz * 1e9,
      status,
      beta,
      alpha,
      vp,
      vg,
      zTE,
      zTM,
      isDominant: false,
      degeneracyGroupId: groupInfo.id
    };
  });

  const dominantFc = modes.length > 0 ? modes[0].fcGHz : null;
  const dominant = [];
  for (let i = 0; i < modes.length; i += 1) {
    if (dominantFc !== null && Math.abs(modes[i].fcGHz - dominantFc) <= 1e-4) {
      modes[i].isDominant = true;
      dominant.push(modes[i].id);
    }
  }

  const realDegeneracies = degeneracyGroups.filter((g) => g.modeIds.length > 1);
  const topFive = modes.slice(0, 5).map((m) => m.id);

  let propagating = 0;
  let atCutoff = 0;
  let evanescent = 0;
  let maxVp = -Infinity;
  let minVg = Infinity;
  let highestVp = [];
  let lowestVg = [];

  for (let i = 0; i < modes.length; i += 1) {
    const mode = modes[i];
    if (mode.status === "Propagating") {
      propagating += 1;
      if (typeof mode.vp === "number" && Number.isFinite(mode.vp)) {
        if (mode.vp > maxVp + 1e-6) {
          maxVp = mode.vp;
          highestVp = [mode.id];
        } else if (Math.abs(mode.vp - maxVp) <= 1e-6) {
          highestVp.push(mode.id);
        }
      }
      if (typeof mode.vg === "number" && Number.isFinite(mode.vg)) {
        if (mode.vg < minVg - 1e-6) {
          minVg = mode.vg;
          lowestVg = [mode.id];
        } else if (Math.abs(mode.vg - minVg) <= 1e-6) {
          lowestVg.push(mode.id);
        }
      }
    } else if (mode.status === "At Cutoff") {
      atCutoff += 1;
    } else {
      evanescent += 1;
    }
  }

  let secondDistinctFc = dominantFc;
  if (dominantFc !== null) {
    for (let i = 0; i < modes.length; i += 1) {
      if (modes[i].fcGHz > dominantFc + 1e-4) {
        secondDistinctFc = modes[i].fcGHz;
        break;
      }
    }
  }

  const singleModeBand =
    dominantFc !== null
      ? {
          lowGHz: dominantFc,
          highGHz: dominant.length > 1 ? dominantFc : secondDistinctFc
        }
      : { lowGHz: null, highGHz: null };

  return {
    isMock: true,
    input: { ...input },
    modes,
    dominant,
    topFive,
    degeneracyGroups: realDegeneracies,
    counts: {
      propagating,
      atCutoff,
      evanescent,
      total: modes.length
    },
    extrema: {
      highestVp,
      lowestVg
    },
    singleModeBand
  };
}
