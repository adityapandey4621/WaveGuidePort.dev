import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

function Waveguide3DInner({ aMm, bMm, reducedMotion }) {
  const groupRef = useRef(null);
  const ratioB = Math.max(0.15, Math.min(1, bMm / Math.max(aMm, 1e-6)));
  const width = 2.4;
  const height = width * ratioB;
  const length = 4.2;

  useFrame((_, delta) => {
    if (!reducedMotion && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.16;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.28, -0.52, 0]}>
      <mesh>
        <boxGeometry args={[width, height, length]} />
        <meshStandardMaterial color="#3d6a12" transparent opacity={0.22} roughness={0.4} />
      </mesh>
      <mesh>
        <boxGeometry args={[width, height, length]} />
        <meshBasicMaterial color="#c4dc52" wireframe />
      </mesh>
    </group>
  );
}

export default function Waveguide3D({ aMm = 22.86, bMm = 10.16, modeId = "TE10", reducedMotion = false }) {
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
            Rectangular waveguide {aMm} × {bMm} mm ({modeId}) — use the 2D transverse-field canvas on the left.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-72 w-full overflow-hidden rounded-2xl border border-[var(--wg-line)] bg-[#0b110e]">
      <Canvas camera={{ position: [3.2, 2.1, 4.4], fov: 42 }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[4, 6, 4]} intensity={1.1} />
        <Waveguide3DInner aMm={aMm} bMm={bMm} reducedMotion={reducedMotion} />
        <OrbitControls enablePan={false} />
      </Canvas>
    </div>
  );
}
