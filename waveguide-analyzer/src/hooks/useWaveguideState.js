import { useState, useMemo } from "react";
import { analyzeWaveguide } from "../engine/analysisEngine.js";

export default function useWaveguideState() {
  const [values, setValues] = useState({
    a: "22.86",
    b: "10.16",
    f: "10.00",
    mMax: "3",
    nMax: "3"
  });

  const updateValue = (key, value) => setValues((current) => ({ ...current, [key]: value }));

  const analysis = useMemo(() => {
    const aMm = parseFloat(values.a) || 0;
    const bMm = parseFloat(values.b) || 0;
    const fGHz = parseFloat(values.f) || 0;
    const mMax = parseInt(values.mMax, 10) || 0;
    const nMax = parseInt(values.nMax, 10) || 0;

    return analyzeWaveguide({ aMm, bMm, fGHz, mMax, nMax });
  }, [values]);

  return { values, updateValue, analysis };
}

