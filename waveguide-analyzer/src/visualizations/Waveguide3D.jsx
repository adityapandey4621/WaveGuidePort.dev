import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

const NX = 28;
const NZ = 56;

function transverseProfile(mode, u, aM, bM) {
  if (!mode) return Math.sin(Math.PI * u);
  const { type, m, n } = mode;
  const vSlice = n > 0 && n % 2 === 0 ? 0.25 : 0.5;
  const kx = (m * Math.PI) / aM;
  const ky = (n * Math.PI) / bM;
  const kc2 = kx * kx + ky * ky || 1;
  if (type === "TE") {
    const ex = (ky / kc2) * Math.cos(m * Math.PI * u) * Math.sin(n * Math.PI * vSlice);
    const ey = -(kx / kc2) * Math.sin(m * Math.PI * u) * Math.cos(n * Math.PI * vSlice);
    return ey !== 0 ? ey : ex;
  }
  return Math.sin(m * Math.PI * u) * Math.sin(n * Math.PI * vSlice);
}

function Waveguide3DInner({ aMm, bMm, mode, reducedMotion }) {
  const groupRef = useRef(null);
  const phaseRef = useRef(0);
  const ratioB = Math.max(0.15, Math.min(1, bMm / Math.max(aMm, 1e-6)));
  const width = 2.4;
  const height = width * ratioB;
  const length = 4.4;

  const aM = Math.max(aMm / 1000, 1e-4);
  const bM = Math.max(bMm / 1000, 1e-4);

  const lambdaG =
    mode?.status === "Propagating" && typeof mode?.beta === "number" && mode.beta > 0
      ? (2 * Math.PI) / mode.beta
      : null;

  const guideLengthM = lambdaG
    ? Math.min(0.32, Math.max(2.5 * lambdaG, 2.2 * aM))
    : mode?.alpha && mode.alpha > 0
      ? Math.min(0.22, Math.max(3.5 / mode.alpha, 2.2 * aM))
      : 3 * aM;

  const { geometry, xNormProfile } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array((NX + 1) * (NZ + 1) * 3);
    const colors = new Float32Array((NX + 1) * (NZ + 1) * 3);
    const prof = new Float32Array(NX + 1);
    let maxAbs = 1e-12;
    for (let ix = 0; ix <= NX; ix += 1) {
      const u = ix / NX;
      const val = transverseProfile(mode, u, aM, bM);
      prof[ix] = val;
      if (Math.abs(val) > maxAbs) maxAbs = Math.abs(val);
    }
    for (let ix = 0; ix <= NX; ix += 1) {
      prof[ix] /= maxAbs;
      for (let iz = 0; iz <= NZ; iz += 1) {
        const idx = (iz * (NX + 1) + ix) * 3;
        positions[idx] = (ix / NX - 0.5) * width;
        positions[idx + 1] = 0;
        positions[idx + 2] = (iz / NZ - 0.5) * length;
        colors[idx] = 0.24;
        colors[idx + 1] = 0.42;
        colors[idx + 2] = 0.07;
      }
    }
    const indices = [];
    for (let iz = 0; iz < NZ; iz += 1) {
      for (let ix = 0; ix < NX; ix += 1) {
        const a = iz * (NX + 1) + ix;
        const b = a + 1;
        const c = a + (NX + 1);
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    geo.setIndex(indices);
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return { geometry: geo, xNormProfile: prof };
  }, [mode, aM, bM, width, length]);

  const updateFieldVertices = (omegaT) => {
    const posAttr = geometry.getAttribute("position");
    const colAttr = geometry.getAttribute("color");
    const amp = height * 0.36;
    const isProp = mode?.status === "Propagating" && lambdaG;
    const isEvan = mode?.status === "Evanescent" && mode?.alpha > 0;

    for (let iz = 0; iz <= NZ; iz += 1) {
      const zPhys = (iz / NZ) * guideLengthM;
      let zFactor;
      if (isProp) {
        zFactor = Math.cos(omegaT - ((2 * Math.PI) / lambdaG) * zPhys);
      } else if (isEvan) {
        zFactor = Math.exp(-mode.alpha * zPhys) * Math.cos(omegaT);
      } else {
        zFactor = Math.cos(omegaT);
      }

      for (let ix = 0; ix <= NX; ix += 1) {
        const vIdx = iz * (NX + 1) + ix;
        const field = xNormProfile[ix] * zFactor;
        posAttr.setY(vIdx, field * amp);
        if (field >= 0) {
          colAttr.setXYZ(vIdx, 0.22 + 0.55 * field, 0.55 + 0.35 * field, 0.2 + 0.15 * field);
        } else {
          const neg = -field;
          colAttr.setXYZ(vIdx, 0.4 + 0.53 * neg, 0.25 + 0.05 * neg, 0.18 + 0.08 * neg);
        }
      }
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  };

  useMemo(() => {
    updateFieldVertices(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geometry]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    phaseRef.current = (phaseRef.current + delta * 3.2) % (Math.PI * 200);
    updateFieldVertices(phaseRef.current);
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.28, -0.52, 0]}>
      <mesh>
        <boxGeometry args={[width, height, length]} />
        <meshStandardMaterial color="#3d6a12" transparent opacity={0.14} roughness={0.45} />
      </mesh>
      <mesh>
        <boxGeometry args={[width, height, length]} />
        <meshBasicMaterial color="#c4dc52" wireframe />
      </mesh>
      <mesh geometry={geometry}>
        <meshBasicMaterial vertexColors side={THREE.DoubleSide} wireframe />
      </mesh>
    </group>
  );
}

const Waveguide3D = React.memo(function Waveguide3D({
  aMm = 22.86,
  bMm = 10.16,
  modeId = "TE10",
  mode = null,
  reducedMotion = false
}) {
  const [systemReduced, setSystemReduced] = useState(() =>
    typeof window !== "undefined" ? Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) : false
  );
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return undefined;
    const sync = () => setSystemReduced(Boolean(mq.matches));
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);
  const effectiveReduced = Boolean(reducedMotion || systemReduced);

  const webglSupported = useMemo(() => {
    try {
      const canvas = document.createElement("canvas");
      return Boolean(
        window.WebGLRenderingContext &&
          (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
      );
    } catch {
      return false;
    }
  }, []);

  if (!webglSupported) {
    return (
      <div className="grid h-72 place-items-center rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-6 text-center text-xs text-[var(--wg-ink2)]">
        <div>
          <p className="font-semibold text-[var(--wg-ink)]">WebGL unavailable in this environment</p>
          <p className="mt-1">
            Rectangular waveguide {aMm} × {bMm} mm ({mode?.id || modeId}) — use the 2D field &amp; propagation animator
            above.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="h-72 w-full overflow-hidden rounded-2xl border border-[var(--wg-line)] bg-[#0b110e]"
      role="img"
      aria-label={`Interactive 3D waveguide propagation envelope for ${mode?.id || modeId}`}
    >
      <Canvas camera={{ position: [3.2, 2.1, 4.4], fov: 42 }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[4, 6, 4]} intensity={1.1} />
        <Waveguide3DInner aMm={aMm} bMm={bMm} mode={mode} reducedMotion={effectiveReduced} />
        <OrbitControls enablePan={false} />
      </Canvas>
    </div>
  );
});

export default Waveguide3D;
