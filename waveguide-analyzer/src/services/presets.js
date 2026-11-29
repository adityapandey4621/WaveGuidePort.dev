export const WAVEGUIDE_PRESETS = [
  { id: "wr90", label: "WR-90", band: "X-band", a: "22.86", b: "10.16", f: "10.00", mMax: "3", nMax: "3", recBand: "8.2–12.4 GHz" },
  { id: "wr62", label: "WR-62", band: "Ku-band", a: "15.799", b: "7.899", f: "15.00", mMax: "3", nMax: "3", recBand: "12.4–18.0 GHz" },
  { id: "wr75", label: "WR-75", band: "Ku-band", a: "19.05", b: "9.525", f: "12.00", mMax: "3", nMax: "3", recBand: "10.0–15.0 GHz" },
  { id: "wr112", label: "WR-112", band: "H-band", a: "28.499", b: "12.624", f: "8.50", mMax: "3", nMax: "3", recBand: "7.05–10.0 GHz" },
  { id: "wr137", label: "WR-137", band: "G-band", a: "34.849", b: "15.799", f: "7.00", mMax: "3", nMax: "3", recBand: "5.85–8.20 GHz" },
  { id: "wr42", label: "WR-42", band: "K-band", a: "10.668", b: "4.318", f: "22.00", mMax: "3", nMax: "3", recBand: "18.0–26.5 GHz" },
  { id: "wr28", label: "WR-28", band: "Ka-band", a: "7.112", b: "3.556", f: "32.00", mMax: "3", nMax: "3", recBand: "26.5–40.0 GHz" },
  { id: "square", label: "Square demo", band: "Degenerate", a: "40", b: "40", f: "6.00", mMax: "3", nMax: "3", recBand: null }
];

export function findPresetById(id) {
  if (!id) return null;
  const norm = String(id).trim().toLowerCase();
  return WAVEGUIDE_PRESETS.find((preset) => preset.id === norm) || null;
}

export function detectMatchingPresetId(a, b) {
  const numA = Number(a);
  const numB = Number(b);
  if (!Number.isFinite(numA) || !Number.isFinite(numB)) return "custom";
  const match = WAVEGUIDE_PRESETS.find(
    (p) => Math.abs(Number(p.a) - numA) < 1e-4 && Math.abs(Number(p.b) - numB) < 1e-4
  );
  return match ? match.id : "custom";
}
