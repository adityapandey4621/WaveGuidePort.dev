import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Eye, Compass } from "lucide-react";
import StatusBadge from "../components/common/StatusBadge";

/**
 * Evaluates normalized analytical waveguide field components at normalized coords u = x/a, v = y/b in [0, 1].
 * For TE_mn: Hz = cos(m*pi*u)*cos(n*pi*v), Ex ~ (n/b)*cos*sin, Ey ~ -(m/a)*sin*cos, Ez = 0.
 * For TM_mn: Ez = sin(m*pi*u)*sin(n*pi*v), Ex ~ -(m/a)*cos*sin, Ey ~ -(n/b)*sin*cos, Hz = 0.
 */
function evaluateNormalizedField(type, m, n, aM, bM, u, v) {
  const kx = (m * Math.PI) / aM;
  const ky = (n * Math.PI) / bM;
  const kc2 = kx * kx + ky * ky || 1;

  const cosX = Math.cos(m * Math.PI * u);
  const sinX = Math.sin(m * Math.PI * u);
  const cosY = Math.cos(n * Math.PI * v);
  const sinY = Math.sin(n * Math.PI * v);

  if (type === "TE") {
    const ex = (ky / kc2) * cosX * sinY;
    const ey = -(kx / kc2) * sinX * cosY;
    const hx = (kx / kc2) * sinX * cosY;
    const hy = (ky / kc2) * cosX * sinY;
    const scalar = ey !== 0 ? ey : ex; // Primary transverse component sign
    const mag = Math.sqrt(ex * ex + ey * ey);
    return { ex, ey, hx, hy, scalar, mag };
  }

  // TM mode
  const ex = -(kx / kc2) * cosX * sinY;
  const ey = -(ky / kc2) * sinX * cosY;
  const hx = (ky / kc2) * sinX * cosY;
  const hy = -(kx / kc2) * cosX * sinY;
  const ez = sinX * sinY;
  const mag = Math.sqrt(ex * ex + ey * ey);
  return { ex, ey, hx, hy, scalar: ez, mag };
}

/**
 * Maps a signed normalized value in [-1, 1] or magnitude in [0, 1] to RGB.
 */
function mapFieldColor(value, colorMode) {
  if (colorMode === "magnitude") {
    const t = Math.min(1, Math.max(0, Math.abs(value)));
    const r = Math.round(11 + t * t * 180);
    const g = Math.round(17 + t * 205);
    const b = Math.round(28 + Math.pow(t, 0.7) * 222);
    return [r, g, b];
  }

  const clamped = Math.max(-1, Math.min(1, value));
  const absV = Math.abs(clamped);
  if (clamped >= 0) {
    return [
      Math.round(11 + absV * 23),
      Math.round(17 + absV * 194),
      Math.round(28 + absV * 210)
    ];
  }
  return [
    Math.round(11 + absV * 233),
    Math.round(17 + absV * 46),
    Math.round(28 + absV * 66)
  ];
}

function drawArrow(ctx, x1, y1, dx, dy, color) {
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 1.5) return;

  const x2 = x1 + dx;
  const y2 = y1 + dy;
  const angle = Math.atan2(dy, dx);
  const headLen = Math.min(5, len * 0.4);

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.25;

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
}

export default function FieldPattern({ mode, inputs }) {
  const crossCanvasRef = useRef(null);
  const longCanvasRef = useRef(null);
  const phaseRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1.0);
  const [colorMode, setColorMode] = useState("signed");
  const [showE, setShowE] = useState(true);
  const [showH, setShowH] = useState(false);

  const aM = inputs?.aM || 0.02286;
  const bM = inputs?.bM || 0.01016;
  const aspect = aM / bM;

  const spatialCache = useMemo(() => {
    if (!mode) return null;

    const gridW = 140;
    const gridH = Math.max(48, Math.round(gridW / Math.max(1.1, Math.min(4, aspect))));
    const scalars = new Float32Array(gridW * gridH);
    const mags = new Float32Array(gridW * gridH);

    let maxMag = 1e-12;
    let maxScalar = 1e-12;

    for (let j = 0; j < gridH; j++) {
      const v = 1 - (j + 0.5) / gridH;
      for (let i = 0; i < gridW; i++) {
        const u = (i + 0.5) / gridW;
        const f = evaluateNormalizedField(mode.type, mode.m, mode.n, aM, bM, u, v);
        const idx = j * gridW + i;
        scalars[idx] = f.scalar;
        mags[idx] = f.mag;
        if (Math.abs(f.scalar) > maxScalar) maxScalar = Math.abs(f.scalar);
        if (f.mag > maxMag) maxMag = f.mag;
      }
    }

    for (let k = 0; k < scalars.length; k++) {
      scalars[k] /= maxScalar;
      mags[k] /= maxMag;
    }

    const vecCols = 14;
    const vecRows = Math.max(5, Math.round(vecCols / Math.max(1.1, Math.min(3.5, aspect))));
    const vectors = [];
    let maxVec = 1e-12;

    for (let r = 0; r < vecRows; r++) {
      const v = 1 - (r + 0.5) / vecRows;
      for (let c = 0; c < vecCols; c++) {
        const u = (c + 0.5) / vecCols;
        const f = evaluateNormalizedField(mode.type, mode.m, mode.n, aM, bM, u, v);
        const eLen = Math.sqrt(f.ex * f.ex + f.ey * f.ey);
        if (eLen > maxVec) maxVec = eLen;
        vectors.push({ u, v: (r + 0.5) / vecRows, ...f });
      }
    }

    vectors.forEach((vec) => {
      vec.ex /= maxVec;
      vec.ey /= maxVec;
      vec.hx /= maxVec;
      vec.hy /= maxVec;
    });

    const longW = 200;
    const longH = 80;
    const xProfile = new Float32Array(longH);
    const vSlice = mode.n > 0 && mode.n % 2 === 0 ? 0.25 : 0.5;
    let maxProf = 1e-12;
    for (let j = 0; j < longH; j++) {
      const u = (j + 0.5) / longH;
      const f = evaluateNormalizedField(mode.type, mode.m, mode.n, aM, bM, u, vSlice);
      const val = f.scalar !== 0 ? f.scalar : f.mag;
      xProfile[j] = val;
      if (Math.abs(val) > maxProf) maxProf = Math.abs(val);
    }
    for (let j = 0; j < longH; j++) {
      xProfile[j] /= maxProf;
    }

    return { gridW, gridH, scalars, mags, vectors, longW, longH, xProfile };
  }, [mode, aM, bM, aspect]);

  useEffect(() => {
    if (!mode || !spatialCache) return;

    let animId;
    let lastTime = performance.now();

    const crossOff = document.createElement("canvas");
    crossOff.width = spatialCache.gridW;
    crossOff.height = spatialCache.gridH;
    const crossOffCtx = crossOff.getContext("2d");
    const crossImg = crossOffCtx.createImageData(spatialCache.gridW, spatialCache.gridH);

    const longOff = document.createElement("canvas");
    longOff.width = spatialCache.longW;
    longOff.height = spatialCache.longH;
    const longOffCtx = longOff.getContext("2d");
    const longImg = longOffCtx.createImageData(spatialCache.longW, spatialCache.longH);

    const lambdaG = mode.beta && mode.beta > 0 ? (2 * Math.PI) / mode.beta : null;
    const guideLengthM = lambdaG
      ? Math.min(0.35, Math.max(2.5 * lambdaG, 2 * aM))
      : mode.alpha && mode.alpha > 0
      ? Math.min(0.25, Math.max(3.5 / mode.alpha, 2 * aM))
      : 3 * aM;

    const renderFrame = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (isPlaying) {
        phaseRef.current = (phaseRef.current + dt * 3.2 * speed) % (Math.PI * 200);
      }

      const omegaT = phaseRef.current;
      const timeOsc = Math.cos(omegaT);

      const crossCanvas = crossCanvasRef.current;
      if (crossCanvas) {
        const ctx = crossCanvas.getContext("2d");
        const { width, height } = crossCanvas;
        const { gridW, gridH, scalars, mags, vectors } = spatialCache;

        const data = crossImg.data;
        for (let idx = 0; idx < gridW * gridH; idx++) {
          const val = colorMode === "magnitude" ? mags[idx] * Math.abs(timeOsc) : scalars[idx] * timeOsc;
          const [r, g, b] = mapFieldColor(val, colorMode);
          const p = idx * 4;
          data[p] = r;
          data[p + 1] = g;
          data[p + 2] = b;
          data[p + 3] = 255;
        }
        crossOffCtx.putImageData(crossImg, 0, 0);

        ctx.clearRect(0, 0, width, height);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(crossOff, 0, 0, width, height);

        if (showE || showH) {
          for (const vec of vectors) {
            const px = vec.u * width;
            const py = vec.v * height;
            const scale = Math.min(width, height) * 0.085;

            if (showE) {
              drawArrow(ctx, px, py, vec.ex * timeOsc * scale, -vec.ey * timeOsc * scale, "#67e8f9");
            }
            if (showH) {
              const hOsc = mode.status === "Evanescent" ? Math.sin(omegaT) : timeOsc;
              drawArrow(ctx, px, py, vec.hx * hOsc * scale, -vec.hy * hOsc * scale, "#fbbf24");
            }
          }
        }
      }

      const longCanvas = longCanvasRef.current;
      if (longCanvas) {
        const ctx = longCanvas.getContext("2d");
        const { width, height } = longCanvas;
        const { longW, longH, xProfile } = spatialCache;

        const data = longImg.data;
        for (let j = 0; j < longH; j++) {
          const prof = xProfile[j];
          for (let i = 0; i < longW; i++) {
            const z = (i / longW) * guideLengthM;
            let zFactor;

            if (mode.status === "Propagating" && mode.beta) {
              zFactor = Math.cos(omegaT - mode.beta * z);
            } else if (mode.status === "Evanescent" && mode.alpha) {
              zFactor = Math.exp(-mode.alpha * z) * timeOsc;
            } else {
              zFactor = timeOsc;
            }

            const val = prof * zFactor;
            const [r, g, b] = mapFieldColor(colorMode === "magnitude" ? Math.abs(val) : val, colorMode);
            const p = (j * longW + i) * 4;
            data[p] = r;
            data[p + 1] = g;
            data[p + 2] = b;
            data[p + 3] = 255;
          }
        }
        longOffCtx.putImageData(longImg, 0, 0);

        ctx.clearRect(0, 0, width, height);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(longOff, 0, 0, width, height);

        ctx.fillStyle = "rgba(11, 17, 26, 0.76)";
        ctx.fillRect(8, 8, lambdaG ? 185 : 165, 22);
        ctx.font = "11px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillStyle = mode.status === "Propagating" ? "#34d399" : mode.status === "Evanescent" ? "#fbbf24" : "#f43f5e";
        const overlayText =
          mode.status === "Propagating" && lambdaG
            ? `→ Propagating (λg = ${(lambdaG * 1000).toFixed(1)} mm)`
            : mode.status === "Evanescent"
            ? `↘ Decay (α = ${mode.alpha?.toFixed(1)} Np/m)`
            : "‖ Standing Cutoff (β = 0)";
        ctx.fillText(overlayText, 14, 23);
      }

      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [mode, spatialCache, isPlaying, speed, colorMode, showE, showH, aM]);

  if (!mode) {
    return <div className="grid h-64 place-items-center text-sm text-slate-500">Select or generate a valid mode to visualize.</div>;
  }

  const lambdaG = mode.beta && mode.beta > 0 ? (2 * Math.PI) / mode.beta : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-hairline bg-slate-900/50 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying((p) => !p)}
            className="flex items-center gap-1.5 rounded border border-cyan/40 bg-cyan/10 px-2.5 py-1 text-xs font-medium text-cyan hover:bg-cyan/20 transition"
          >
            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            <span>{isPlaying ? "Pause" : "Animate"}</span>
          </button>
          <button
            onClick={() => { phaseRef.current = 0; }}
            title="Reset phase"
            className="rounded border border-hairline p-1.5 text-slate-400 hover:text-slate-200 transition"
          >
            <RotateCcw size={13} />
          </button>
          <label className="ml-2 flex items-center gap-2 text-xs text-slate-400">
            <span>Speed</span>
            <input
              type="range"
              min="0.25"
              max="2.5"
              step="0.25"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-20 accent-cyan"
            />
            <span className="font-mono text-[11px] text-slate-300">{speed.toFixed(2)}×</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={() => setColorMode((m) => (m === "signed" ? "magnitude" : "signed"))}
            className="flex items-center gap-1 rounded border border-hairline px-2 py-1 text-slate-300 hover:bg-slate-800"
          >
            <Eye size={13} className="text-cyan" />
            <span>{colorMode === "signed" ? "Signed Polarity" : "Intensity |E|"}</span>
          </button>
          <button
            onClick={() => setShowE((v) => !v)}
            className={`flex items-center gap-1 rounded border px-2 py-1 transition ${
              showE ? "border-cyan/40 bg-cyan/10 text-cyan" : "border-hairline text-slate-500"
            }`}
          >
            <Compass size={13} />
            <span>E-Vectors</span>
          </button>
          <button
            onClick={() => setShowH((v) => !v)}
            className={`flex items-center gap-1 rounded border px-2 py-1 transition ${
              showH ? "border-amber/40 bg-amber/10 text-amber" : "border-hairline text-slate-500"
            }`}
          >
            <Compass size={13} />
            <span>H-Vectors</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-md border border-hairline bg-slate-950/60 p-3">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200">
              Cross-Section (x–y plane) · {mode.type}<sub>{mode.m}{mode.n}</sub>
            </span>
            <span className="font-mono text-slate-400">
              {(aM * 1000).toFixed(2)} × {(bM * 1000).toFixed(2)} mm
            </span>
          </div>
          <div className="flex items-center justify-center rounded border border-hairline/80 bg-[#0b111a] p-2">
            <canvas
              ref={crossCanvasRef}
              width={360}
              height={Math.max(130, Math.round(360 / Math.max(1.2, Math.min(3.5, aspect))))}
              className="max-h-56 w-full rounded-sm object-contain"
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
            <span>0 ≤ x ≤ a (Broad wall)</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-cyan" /> +Phase</span>
              <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-rose-500" /> −Phase</span>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-hairline bg-slate-950/60 p-3">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200">Longitudinal Propagation (x–z axis)</span>
            <StatusBadge status={mode.status} />
          </div>
          <div className="flex items-center justify-center rounded border border-hairline/80 bg-[#0b111a] p-2">
            <canvas
              ref={longCanvasRef}
              width={400}
              height={170}
              className="max-h-56 w-full rounded-sm object-contain"
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
            <span>z = 0 (Source) → z = L</span>
            <span className="font-mono text-slate-400">
              {mode.status === "Propagating"
                ? `β = ${mode.beta?.toFixed(2)} rad/m`
                : mode.status === "Evanescent"
                ? `α = ${mode.alpha?.toFixed(2)} Np/m`
                : "Cutoff (β = 0)"}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-md border border-hairline bg-slate-900/40 p-3 text-xs sm:grid-cols-5">
        <div>
          <div className="text-[11px] text-slate-500">Cutoff (fc)</div>
          <div className="font-mono text-slate-200">{mode.fcGHz.toFixed(3)} GHz</div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500">Guide λg</div>
          <div className="font-mono text-cyan">{lambdaG ? `${(lambdaG * 1000).toFixed(2)} mm` : "N/A"}</div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500">Phase Vel (vp)</div>
          <div className="font-mono text-slate-200">{mode.vp && mode.vp !== Infinity ? `${mode.vp.toExponential(2)} m/s` : mode.vp === Infinity ? "∞" : "N/A"}</div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500">Group Vel (vg)</div>
          <div className="font-mono text-slate-200">{mode.vg !== null ? `${mode.vg.toExponential(2)} m/s` : "N/A"}</div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500">Wave Impedance</div>
          <div className="font-mono text-emerald">
            {typeof mode.waveImpedance === "number"
              ? mode.waveImpedance === Infinity
                ? "∞"
                : `${mode.waveImpedance.toFixed(1)} Ω`
              : mode.waveImpedance || "N/A"}
          </div>
        </div>
      </div>
    </div>
  );
}

