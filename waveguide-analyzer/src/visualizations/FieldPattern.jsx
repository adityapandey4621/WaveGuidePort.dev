import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Eye, Compass, Zap } from "lucide-react";
import StatusBadge from "../components/common/StatusBadge";
import { PHYSICS_CONSTANTS } from "../engine/constants";

/**
 * Evaluates normalized analytical waveguide field components at normalized coords u = x/a, v = y/b in [0, 1].
 */
export function evaluateNormalizedField(type, m, n, aM, bM, u, v) {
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
    const scalar = ey !== 0 ? ey : ex;
    const mag = Math.sqrt(ex * ex + ey * ey);
    return { ex, ey, hx, hy, scalar, mag };
  }

  const ex = -(kx / kc2) * cosX * sinY;
  const ey = -(ky / kc2) * sinX * cosY;
  const hx = (ky / kc2) * sinX * cosY;
  const hy = -(kx / kc2) * cosX * sinY;
  const ez = sinX * sinY;
  const mag = Math.sqrt(ex * ex + ey * ey);
  return { ex, ey, hx, hy, scalar: ez, mag };
}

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

function drawArrow(ctx, x1, y1, dx, dy, color, width = 1.3) {
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 1.5) return;

  const x2 = x1 + dx;
  const y2 = y1 + dy;
  const angle = Math.atan2(dy, dx);
  const headLen = Math.min(5.5, len * 0.42);

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;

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

function drawMetallicBar(ctx, x, y, w, h, vertical = false) {
  const grad = vertical
    ? ctx.createLinearGradient(x, y, x + w, y)
    : ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, "#475569");
  grad.addColorStop(0.35, "#94a3b8");
  grad.addColorStop(0.65, "#64748b");
  grad.addColorStop(1, "#334155");
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
}

function drawBolt(ctx, cx, cy, r = 3.2) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "#0f172a";
  ctx.fill();
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawDimensionLine(ctx, x1, y1, x2, y2, label, color = "#94a3b8") {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  const angle = Math.atan2(y2 - y1, x2 - x1);
  const tick = 4.5;
  for (const [px, py, dir] of [[x1, y1, 1], [x2, y2, -1]]) {
    const a = angle + (dir === 1 ? 0 : Math.PI);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + tick * Math.cos(a - Math.PI / 7), py + tick * Math.sin(a - Math.PI / 7));
    ctx.moveTo(px, py);
    ctx.lineTo(px + tick * Math.cos(a + Math.PI / 7), py + tick * Math.sin(a + Math.PI / 7));
    ctx.stroke();
  }

  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
  const textW = ctx.measureText(label).width;
  ctx.fillStyle = "#0b111a";
  ctx.fillRect(mx - textW / 2 - 4, my - 7, textW + 8, 14);
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, mx, my);
  ctx.restore();
}

const FieldPattern = React.memo(function FieldPattern({ mode, inputs, aMm, bMm, fGHz, reducedMotion = false }) {
  const crossCanvasRef = useRef(null);
  const longCanvasRef = useRef(null);
  const phaseRef = useRef(0);

  const [systemReduced, setSystemReduced] = useState(() =>
    typeof window !== "undefined" ? Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) : false
  );
  const effectiveReducedMotion = Boolean(reducedMotion || systemReduced);

  const [isPlaying, setIsPlaying] = useState(() => !effectiveReducedMotion);
  const [speed, setSpeed] = useState(1.0);
  const [colorMode, setColorMode] = useState("signed");
  const [showE, setShowE] = useState(true);
  const [showH, setShowH] = useState(false);
  const [showPoynting, setShowPoynting] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return undefined;
    const sync = () => setSystemReduced(Boolean(mq.matches));
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  useEffect(() => {
    if (effectiveReducedMotion) setIsPlaying(false);
  }, [effectiveReducedMotion]);

  const aM = inputs?.aM || (aMm ? aMm / 1000 : 0.02286);
  const bM = inputs?.bM || (bMm ? bMm / 1000 : 0.01016);
  const fHz = inputs?.fHz || (fGHz ? fGHz * 1e9 : 10e9);
  const aspect = aM / bM;

  const spatialCache = useMemo(() => {
    if (!mode) return null;

    const gridW = 150;
    const gridH = Math.max(52, Math.round(gridW / Math.max(1.0, Math.min(4, aspect))));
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
    const vecRows = Math.max(5, Math.round(vecCols / Math.max(1.0, Math.min(3.5, aspect))));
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

    const longW = 220;
    const longH = 88;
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

  const lambdaG = mode?.beta && mode.beta > 0 ? (2 * Math.PI) / mode.beta : null;
  const lambda0 = PHYSICS_CONSTANTS.c / fHz;
  const guideLengthM = lambdaG
    ? Math.min(0.32, Math.max(2.5 * lambdaG, 2.2 * aM))
    : mode?.alpha && mode.alpha > 0
    ? Math.min(0.22, Math.max(3.5 / mode.alpha, 2.2 * aM))
    : 3 * aM;

  const s21Db =
    mode?.status === "Propagating"
      ? 0.0
      : mode?.status === "Evanescent" && mode.alpha
      ? -8.6858896 * mode.alpha * guideLengthM
      : -60.0;

  useEffect(() => {
    if (!mode || !spatialCache) return undefined;

    let animId;
    let lastTime = performance.now();

    const crossOff = document.createElement("canvas");
    crossOff.width = spatialCache.gridW;
    crossOff.height = spatialCache.gridH;
    const crossOffCtx = crossOff.getContext("2d");

    const longOff = document.createElement("canvas");
    longOff.width = spatialCache.longW;
    longOff.height = spatialCache.longH;
    const longOffCtx = longOff.getContext("2d");

    if (!crossOffCtx || !longOffCtx) return undefined;

    const crossImg = crossOffCtx.createImageData(spatialCache.gridW, spatialCache.gridH);
    const longImg = longOffCtx.createImageData(spatialCache.longW, spatialCache.longH);

    const renderFrame = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (isPlaying) {
        phaseRef.current = (phaseRef.current + dt * 3.4 * speed) % (Math.PI * 200);
      }

      const omegaT = phaseRef.current;
      const timeOsc = Math.cos(omegaT);

      const crossCanvas = crossCanvasRef.current;
      if (crossCanvas) {
        const ctx = crossCanvas.getContext("2d");
        if (ctx) {
          const { width, height } = crossCanvas;
          ctx.clearRect(0, 0, width, height);

          const padLeft = 46;
          const padRight = 22;
          const padTop = 32;
          const padBottom = 28;
          const maxCavW = width - padLeft - padRight;
          const maxCavH = height - padTop - padBottom;

          let cavW = maxCavW;
          let cavH = cavW / aspect;
          if (cavH > maxCavH) {
            cavH = maxCavH;
            cavW = cavH * aspect;
          }
          const cavX = padLeft + (maxCavW - cavW) / 2;
          const cavY = padTop + (maxCavH - cavH) / 2;

          const flangePad = 12;
          drawMetallicBar(ctx, cavX - flangePad, cavY - flangePad, cavW + flangePad * 2, cavH + flangePad * 2);
          drawBolt(ctx, cavX - flangePad + 6, cavY - flangePad + 6);
          drawBolt(ctx, cavX + cavW + flangePad - 6, cavY - flangePad + 6);
          drawBolt(ctx, cavX - flangePad + 6, cavY + cavH + flangePad - 6);
          drawBolt(ctx, cavX + cavW + flangePad - 6, cavY + cavH + flangePad - 6);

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

          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(crossOff, cavX, cavY, cavW, cavH);

          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(cavX, cavY, cavW, cavH);

          if (showE || showH) {
            for (const vec of vectors) {
              const px = cavX + vec.u * cavW;
              const py = cavY + vec.v * cavH;
              const scale = Math.min(cavW, cavH) * 0.1;

              if (showE) {
                drawArrow(ctx, px, py, vec.ex * timeOsc * scale, -vec.ey * timeOsc * scale, "#67e8f9");
              }
              if (showH) {
                const hOsc = mode.status === "Evanescent" ? Math.sin(omegaT) : timeOsc;
                drawArrow(ctx, px, py, vec.hx * hOsc * scale, -vec.hy * hOsc * scale, "#fbbf24");
              }
            }
          }

          drawDimensionLine(ctx, cavX, cavY - flangePad - 10, cavX + cavW, cavY - flangePad - 10, `a = ${(aM * 1000).toFixed(2)} mm`, "#38bdf8");
          drawDimensionLine(ctx, cavX - flangePad - 14, cavY, cavX - flangePad - 14, cavY + cavH, `b=${(bM * 1000).toFixed(1)}`, "#94a3b8");

          ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.fillStyle = "#94a3b8";
          ctx.textAlign = "center";
          ctx.fillText(
            `PORT APERTURE · ${mode.id} (${mode.type === "TE" ? "Ez = 0" : "Hz = 0"} · E_tan = 0 on walls)`,
            cavX + cavW / 2,
            cavY + cavH + flangePad + 11
          );
        }
      }

      const longCanvas = longCanvasRef.current;
      if (longCanvas) {
        const ctx = longCanvas.getContext("2d");
        if (ctx) {
          const { width, height } = longCanvas;
          ctx.clearRect(0, 0, width, height);

          const portW = 24;
          const wallH = 8;
          const leftMargin = 48;
          const rightMargin = 48;
          const topMargin = 34;
          const bottomMargin = 34;

          const chX = leftMargin + portW;
          const chW = width - leftMargin - rightMargin - portW * 2;
          const chY = topMargin + wallH;
          const chH = height - topMargin - bottomMargin - wallH * 2;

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

          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(longOff, chX, chY, chW, chH);

          drawMetallicBar(ctx, chX, topMargin, chW, wallH);
          drawMetallicBar(ctx, chX, chY + chH, chW, wallH);

          drawMetallicBar(ctx, leftMargin, topMargin - 10, portW, chH + wallH * 2 + 20, true);
          drawBolt(ctx, leftMargin + portW / 2, topMargin - 3, 2.8);
          drawBolt(ctx, leftMargin + portW / 2, chY + chH + wallH + 3, 2.8);

          const port2X = chX + chW;
          drawMetallicBar(ctx, port2X, topMargin - 10, portW, chH + wallH * 2 + 20, true);
          drawBolt(ctx, port2X + portW / 2, topMargin - 3, 2.8);
          drawBolt(ctx, port2X + portW / 2, chY + chH + wallH + 3, 2.8);

          drawArrow(ctx, 8, chY + chH / 2, leftMargin - 12, 0, "#22d3ee", 2);
          ctx.font = "bold 10px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.fillStyle = "#22d3ee";
          ctx.textAlign = "center";
          ctx.fillText("PORT 1", leftMargin + portW / 2, topMargin - 18);
          ctx.font = "9px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.fillStyle = "#94a3b8";
          ctx.fillText("TX IN", leftMargin + portW / 2, chY + chH + wallH + 20);

          const port2OutColor = mode.status === "Propagating" ? "#34d399" : "#f59e0b";
          drawArrow(ctx, port2X + portW + 4, chY + chH / 2, rightMargin - 12, 0, port2OutColor, mode.status === "Propagating" ? 2 : 1);
          ctx.font = "bold 10px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.fillStyle = port2OutColor;
          ctx.textAlign = "center";
          ctx.fillText("PORT 2", port2X + portW / 2, topMargin - 18);
          ctx.font = "9px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.fillText(`${s21Db.toFixed(1)} dB`, port2X + portW / 2, chY + chH + wallH + 20);

          if (showPoynting) {
            const centerY = chY + chH / 2;
            if (mode.status === "Propagating") {
              const vgRatio = mode.vg ? mode.vg / PHYSICS_CONSTANTS.c : 0.7;
              const travelOffset = (omegaT * vgRatio * 18) % 44;
              for (let xPos = chX + 12 + travelOffset; xPos < chX + chW - 18; xPos += 44) {
                drawArrow(ctx, xPos, centerY, 16, 0, "rgba(255, 255, 255, 0.85)", 1.6);
              }
            } else if (mode.status === "Evanescent") {
              const pulse = 0.4 + 0.5 * Math.abs(Math.sin(omegaT));
              ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
              ctx.fillStyle = `rgba(251, 191, 36, ${pulse.toFixed(2)})`;
              ctx.textAlign = "left";
              ctx.fillText("Reactive / Reflected at Port 1", chX + 10, centerY + 3);
            }
          }

          if (mode.status === "Propagating" && lambdaG) {
            const lambdaPx = Math.min(chW * 0.75, (lambdaG / guideLengthM) * chW);
            drawDimensionLine(ctx, chX + 16, topMargin - 14, chX + 16 + lambdaPx, topMargin - 14, `λg = ${(lambdaG * 1000).toFixed(1)} mm`, "#34d399");
          } else if (mode.status === "Evanescent" && mode.alpha) {
            const skinM = 1 / mode.alpha;
            const skinPx = Math.min(chW * 0.75, Math.max(54, (skinM / guideLengthM) * chW));
            drawDimensionLine(ctx, chX + 8, topMargin - 14, chX + 8 + skinPx, topMargin - 14, `δ = 1/α = ${(skinM * 1000).toFixed(1)} mm`, "#fbbf24");
          } else {
            drawDimensionLine(ctx, chX + 16, topMargin - 14, chX + chW - 16, topMargin - 14, "Cutoff Boundary (λg → ∞)", "#f43f5e");
          }

          drawDimensionLine(
            ctx,
            chX,
            chY + chH + wallH + 20,
            chX + chW,
            chY + chH + wallH + 20,
            `L = ${(guideLengthM * 1000).toFixed(1)} mm (Port 1 → Port 2)`,
            "#94a3b8"
          );
        }
      }

      if (isPlaying) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [mode, spatialCache, isPlaying, speed, colorMode, showE, showH, showPoynting, aM, bM, aspect, guideLengthM, lambdaG, s21Db]);

  if (!mode) {
    return <div className="grid h-64 place-items-center text-sm text-[var(--wg-ink2)]">Select or generate a valid mode to visualize.</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="wg-pill border border-[var(--wg-line)] px-2.5 py-0.5 text-xs font-medium text-[var(--wg-ink)]">
            Illustrative shape
          </span>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="wg-pill inline-flex items-center gap-1.5 border border-[var(--wg-line)] bg-[var(--wg-card)] px-3 py-1 text-xs font-medium text-[var(--wg-ink)] hover:border-[var(--wg-ink)]"
          >
            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            <span>{isPlaying ? "Pause" : "Animate"}</span>
          </button>
          <button
            type="button"
            onClick={() => { phaseRef.current = 0; }}
            title="Reset phase"
            aria-label="Reset animation phase"
            className="wg-pill border border-[var(--wg-line)] p-1.5 text-[var(--wg-ink2)] hover:text-[var(--wg-ink)]"
          >
            <RotateCcw size={13} />
          </button>
          <label className="ml-1 flex items-center gap-2 text-xs text-[var(--wg-ink2)]">
            <span>Speed</span>
            <input
              type="range"
              min="0.25"
              max="2.5"
              step="0.25"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-20 accent-[var(--wg-accent)]"
            />
            <span className="font-mono text-[11px]">{speed.toFixed(2)}×</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setColorMode((m) => (m === "signed" ? "magnitude" : "signed"))}
            className="wg-pill inline-flex items-center gap-1 border border-[var(--wg-line)] px-2.5 py-1 text-[var(--wg-ink)]"
          >
            <Eye size={13} />
            <span>{colorMode === "signed" ? "Signed Polarity" : "Intensity |E|"}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowE((v) => !v)}
            className={`wg-pill inline-flex items-center gap-1 border px-2.5 py-1 ${
              showE ? "border-transparent bg-[var(--wg-ink)] text-[var(--wg-paper)]" : "border-[var(--wg-line)] text-[var(--wg-ink2)]"
            }`}
          >
            <Compass size={13} />
            <span>E-Vectors</span>
          </button>
          <button
            type="button"
            onClick={() => setShowH((v) => !v)}
            className={`wg-pill inline-flex items-center gap-1 border px-2.5 py-1 ${
              showH ? "border-transparent bg-[var(--wg-ink)] text-[var(--wg-paper)]" : "border-[var(--wg-line)] text-[var(--wg-ink2)]"
            }`}
          >
            <Compass size={13} />
            <span>H-Vectors</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPoynting((v) => !v)}
            className={`wg-pill inline-flex items-center gap-1 border px-2.5 py-1 ${
              showPoynting ? "border-transparent bg-[var(--wg-ink)] text-[var(--wg-paper)]" : "border-[var(--wg-line)] text-[var(--wg-ink2)]"
            }`}
          >
            <Zap size={13} />
            <span>Power Flow (S)</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_1.45fr]">
        <div className="rounded-2xl border border-[var(--wg-line)] bg-[#0b111a] p-3 text-slate-200">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold">
              Port Aperture (x–y) · {mode.type}<sub>{mode.m}{mode.n}</sub>
            </span>
            <span className="font-mono text-slate-400">
              {mode.type === "TE" ? "Ez = 0" : "Hz = 0"}
            </span>
          </div>
          <div className="flex items-center justify-center rounded-xl border border-slate-800 bg-[#0b111a] p-2">
            <canvas
              ref={crossCanvasRef}
              width={400}
              height={240}
              className="w-full rounded-sm object-contain"
              aria-label={`Transverse field aperture for ${mode.id}`}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Metallic Flange &amp; Conducting Walls</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-[#38bdf8]" /> +E/H</span>
              <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-[#ef4444]" /> −E/H</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--wg-line)] bg-[#0b111a] p-3 text-slate-200">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold">Port-to-Port Cutaway (Port 1 → Port 2, z-axis)</span>
            <StatusBadge status={mode.status} />
          </div>
          <div className="flex items-center justify-center rounded-xl border border-slate-800 bg-[#0b111a] p-2">
            <canvas
              ref={longCanvasRef}
              width={580}
              height={240}
              className="w-full rounded-sm object-contain"
              aria-label={`Longitudinal cutaway propagation for ${mode.id}`}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>f = {(fHz / 1e9).toFixed(2)} GHz · λ₀ = {(lambda0 * 1000).toFixed(1)} mm</span>
            <span className="font-mono">
              {mode.status === "Propagating"
                ? `β = ${mode.beta?.toFixed(2)} rad/m · S21 = 0.0 dB`
                : mode.status === "Evanescent"
                ? `α = ${mode.alpha?.toFixed(2)} Np/m · S21 = ${s21Db.toFixed(1)} dB`
                : "Cutoff (β = 0)"}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-3.5 text-xs sm:grid-cols-6">
        <div>
          <div className="text-[11px] text-[var(--wg-ink2)]">Cutoff (fc)</div>
          <div className="font-mono font-semibold">{mode.fcGHz.toFixed(3)} GHz</div>
        </div>
        <div>
          <div className="text-[11px] text-[var(--wg-ink2)]">Guide λg</div>
          <div className="font-mono font-semibold text-[var(--wg-accent-fg)]">{lambdaG ? `${(lambdaG * 1000).toFixed(2)} mm` : "N/A"}</div>
        </div>
        <div>
          <div className="text-[11px] text-[var(--wg-ink2)]">Phase Vel (vp)</div>
          <div className="font-mono font-semibold">{mode.vp && mode.vp !== Infinity ? `${mode.vp.toExponential(2)} m/s` : mode.vp === Infinity ? "∞" : "N/A"}</div>
        </div>
        <div>
          <div className="text-[11px] text-[var(--wg-ink2)]">Group Vel (vg)</div>
          <div className="font-mono font-semibold">{mode.vg !== null && mode.vg !== undefined ? `${(mode.vg / PHYSICS_CONSTANTS.c).toFixed(3)}c` : "N/A"}</div>
        </div>
        <div>
          <div className="text-[11px] text-[var(--wg-ink2)]">Wave Impedance</div>
          <div className="font-mono font-semibold text-[var(--wg-prop-fg)]">
            {typeof mode.waveImpedance === "number"
              ? mode.waveImpedance === Infinity
                ? "∞"
                : `${mode.waveImpedance.toFixed(1)} Ω`
              : mode.waveImpedance || "N/A"}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-[var(--wg-ink2)]">Port 2 |S21|</div>
          <div className={`font-mono font-semibold ${mode.status === "Propagating" ? "text-[var(--wg-prop-fg)]" : "text-[var(--wg-cutoff-fg)]"}`}>
            {s21Db.toFixed(1)} dB
          </div>
        </div>
      </div>
    </div>
  );
});

export default FieldPattern;
