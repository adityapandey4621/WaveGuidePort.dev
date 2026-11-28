import React, { useEffect, useRef } from "react";

/**
 * 2D transverse-field canvas for TE/TM rectangular waveguide modes.
 * Renders normalized |E| magnitude shading and electric-field direction arrows.
 */
export default function FieldPattern({ mode, aMm = 22.86, bMm = 10.16 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !mode) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const a = Math.max(1e-6, aMm);
    const b = Math.max(1e-6, bMm);
    const W = 420;
    const H = Math.max(150, Math.round(W * (b / a)));
    canvas.width = W;
    canvas.height = H;

    const m = mode.m;
    const n = mode.n;
    const isTE = mode.type === "TE";

    const evalE = (nx, ny) => {
      const mx = m * Math.PI * nx;
      const nyAng = n * Math.PI * ny;
      if (isTE) {
        const ex = (n / b) * Math.cos(mx) * Math.sin(nyAng);
        const ey = -(m / a) * Math.sin(mx) * Math.cos(nyAng);
        return [ex, ey];
      }
      const ex = (m / a) * Math.cos(mx) * Math.sin(nyAng);
      const ey = (n / b) * Math.sin(mx) * Math.cos(nyAng);
      return [ex, ey];
    };

    // Determine peak magnitude for normalization
    let maxMag = 1e-9;
    const step = 4;
    for (let py = 0; py < H; py += step) {
      const ny = (py + 0.5) / H;
      for (let px = 0; px < W; px += step) {
        const nx = (px + 0.5) / W;
        const [ex, ey] = evalE(nx, ny);
        const mag = Math.hypot(ex, ey);
        if (mag > maxMag) maxMag = mag;
      }
    }

    // Paint intensity grid
    for (let py = 0; py < H; py += step) {
      const ny = (py + 0.5) / H;
      for (let px = 0; px < W; px += step) {
        const nx = (px + 0.5) / W;
        const [ex, ey] = evalE(nx, ny);
        const norm = Math.min(1, Math.hypot(ex, ey) / maxMag);
        const r = Math.round(16 + norm * 180);
        const g = Math.round(35 + norm * 185);
        const bl = Math.round(24 + norm * 58);
        ctx.fillStyle = `rgb(${r},${g},${bl})`;
        ctx.fillRect(px, py, step, step);
      }
    }

    // Draw vector arrows
    const cols = 14;
    const rows = Math.max(6, Math.round(cols * (b / a)));
    ctx.strokeStyle = "rgba(255, 255, 255, 0.86)";
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.lineWidth = 1.25;

    for (let r = 0; r < rows; r += 1) {
      const ny = (r + 0.5) / rows;
      for (let c = 0; c < cols; c += 1) {
        const nx = (c + 0.5) / cols;
        const [ex, ey] = evalE(nx, ny);
        const mag = Math.hypot(ex, ey);
        if (mag < maxMag * 0.08) continue;
        const len = 6 + (mag / maxMag) * 10;
        const ux = ex / mag;
        const uy = -ey / mag; // canvas y points down
        const cx = nx * W;
        const cy = (1 - ny) * H;
        const x1 = cx - ux * len * 0.5;
        const y1 = cy - uy * len * 0.5;
        const x2 = cx + ux * len * 0.5;
        const y2 = cy + uy * len * 0.5;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        const ang = Math.atan2(y2 - y1, x2 - x1);
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - 4 * Math.cos(ang - 0.5), y2 - 4 * Math.sin(ang - 0.5));
        ctx.lineTo(x2 - 4 * Math.cos(ang + 0.5), y2 - 4 * Math.sin(ang + 0.5));
        ctx.closePath();
        ctx.fill();
      }
    }
  }, [mode, aMm, bMm]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--wg-ink2)]">
        <span className="wg-pill border border-[var(--wg-line)] px-2.5 py-0.5 font-medium text-[var(--wg-ink)]">
          Illustrative shape
        </span>
        <span className="font-mono">
          {mode ? `${mode.id} · a=${aMm} mm, b=${bMm} mm` : "Select a mode"}
        </span>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[var(--wg-line)] bg-[#102318] p-3">
        <canvas
          ref={canvasRef}
          className="mx-auto block w-full max-w-[420px] rounded-lg"
          aria-label={mode ? `Transverse E-field illustrative shape for ${mode.id}` : "Transverse E-field canvas"}
        />
      </div>
    </div>
  );
}
