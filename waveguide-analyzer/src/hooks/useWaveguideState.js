import { useState } from "react";

export default function useWaveguideState() {
  const [values, setValues] = useState({
    a: "22.86",
    b: "10.16",
    f: "10.00",
    mMax: "3",
    nMax: "3"
  });

  const updateValue = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  return { values, updateValue };
}
