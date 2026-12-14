"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";

/* ------------------------------------------------------------------ *
 *  A 3-tier cake that builds itself from a single number: progress 0 → 1.
 *  Every piece's position/scale is a pure function of progress, so
 *  scrolling backwards plays the whole build in reverse automatically.
 *  progressRef.current is written by the section's ScrollTrigger.
 * ------------------------------------------------------------------ */

const outE = gsap.parseEase("power3.out");
const backE = gsap.parseEase("back.out(2)");
// 0..1 inside the window [a, b] of overall progress
const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));

const C = {
  spongeSide: "#d9a35f",
  spongeTop: "#f0c987",
  cream: "#fff7ec",
  jam: "#d8344f",
  frosting: "#fffaf3",
  pearl: "#fffdf8",
  gold: "#d4a94f",
  berry: "#d3263a",
  leaf: "#3f8a3a",
  blueberry: "#2b2f63",
  candle: "#f29bb5",
};

/* ---------- cake layout (units) ---------- */
const SPONGE_H = 0.26;
const FILL_H = 0.07;
const FROST = 0.035; // frosting thickness
const TIERS = [
  { r: 1.35, layers: 3 },
  { r: 1.0, layers: 2 },
  { r: 0.66, layers: 2 },
];
// each tier: stack of pieces from y=0 inside the tier
TIERS.forEach((t) => {
  t.pieces = [];
  let y = 0;
  for (let i = 0; i < t.layers; i++) {
    if (i > 0) {
      t.pieces.push({ kind: "fill", y });
      y += FILL_H;
    }
    t.pieces.push({ kind: "sponge", y });
    y += SPONGE_H;
  }
  t.h = y;
});
// tier base heights
TIERS[0].base = 0;
TIERS[1].base = TIERS[0].h + FROST;
TIERS[2].base = TIERS[1].base + TIERS[1].h + FROST;
const CAKE_TOP = TIERS[2].base + TIERS[2].h + FROST;

/* ---------- build timeline (overall progress windows) ----------
   Step 1  0.00–0.14  first sponge lands
   Step 2  0.14–0.38  fillings + sponges build the bottom tier
   Step 3  0.38–0.58  middle and top tiers stack on
   Step 4  0.58–0.78  frosting rises up each tier
   Step 5  0.78–1.00  pearls, berries, candle
   (keep STEP_STARTS in HowItsMade.jsx in sync with these)          */

function bottomPieceWindow(i, n) {
  if (i === 0) return [0.02, 0.12];
  const a = 0.14, b = 0.37;
  const w = (b - a) / (n - 1);
  return [a + (i - 1) * w, a + i * w];
}

/* ---------- shared geometries & materials ---------- */
function useKit() {
  return useMemo(() => {
    const spongeMat = [
      new THREE.MeshStandardMaterial({ color: C.spongeSide, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: C.spongeTop, roughness: 0.8 }),
      new THREE.MeshStandardMaterial({ color: C.spongeSide, roughness: 0.85 }),
    ];
    return {
      spongeMat,
      creamMat: new THREE.MeshStandardMaterial({ color: C.cream, roughness: 0.55 }),
      jamMat: new THREE.MeshStandardMaterial({ color: C.jam, roughness: 0.35 }),
      frostMat: new THREE.MeshStandardMaterial({ color: C.frosting, roughness: 0.5, emissive: "#fff1e0", emissiveIntensity: 0.18 }),
      pearlMat: new THREE.MeshStandardMaterial({ color: C.pearl, roughness: 0.25, emissive: "#ffffff", emissiveIntensity: 0.15 }),
      goldMat: new THREE.MeshStandardMaterial({ color: C.gold, roughness: 0.3, metalness: 0.8 }),
      plateMat: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3, emissive: "#ffffff", emissiveIntensity: 0.12 }),
      berryMat: new THREE.MeshStandardMaterial({ color: C.berry, roughness: 0.35 }),
      leafMat: new THREE.MeshStandardMaterial({ color: C.leaf, roughness: 0.6 }),
      blueMat: new THREE.MeshStandardMaterial({ color: C.blueberry, roughness: 0.3 }),
      candleMat: new THREE.MeshStandardMaterial({ color: C.candle, roughness: 0.5 }),
      flameMat: new THREE.MeshBasicMaterial({ color: "#ffc94a" }),
      pearlGeo: new THREE.SphereGeometry(0.045, 12, 12),
      berryGeo: new THREE.SphereGeometry(0.1, 16, 16),
      leafGeo: new THREE.ConeGeometry(0.07, 0.06, 6),
      blueGeo: new THREE.SphereGeometry(0.055, 12, 12),
    };
  }, []);
}

/* ---------- scene ---------- */
function Cake({ progressRef }) {
  const kit = useKit();
  const cake = useRef();
  const pieceRefs = useRef([]); // bottom tier pieces
  const tierRefs = useRef([]); // middle, top tier groups
  const frostRefs = useRef([]);
  const pearlRefs = useRef([]);
  const berryRefs = useRef([]);
  const candle = useRef();
  const flame = useRef();
  const light = useRef();
  const { camera, size } = useThree();

  // positions for decorations (computed once)
  const deco = useMemo(() => {
    const ring = (r, n, y) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return [Math.cos(a) * r, y, Math.sin(a) * r];
      });
    const pearls = TIERS.flatMap((t, ti) => [
      { y: t.base + 0.045, pts: ring(t.r + FROST + 0.02, Math.round(t.r * 34), 0), win: [0.78 + ti * 0.03, 0.86 + ti * 0.03] },
      { y: t.base + t.h + FROST + 0.03, pts: ring(t.r - 0.02, Math.round(t.r * 30), 0), win: [0.8 + ti * 0.03, 0.88 + ti * 0.03] },
    ]);
    const ledge = (inner, outer, n, y) => ring((inner + outer) / 2 + 0.02, n, y);
    const berries = [
      ...ledge(TIERS[1].r, TIERS[0].r, 9, TIERS[1].base + 0.09).map((p) => ({ p, kind: "berry" })),
      ...ledge(TIERS[2].r, TIERS[1].r, 8, TIERS[2].base + 0.07).map((p) => ({ p, kind: "blue" })),
      ...ring(0.4, 6, CAKE_TOP + 0.09).map((p) => ({ p, kind: "berry" })),
    ];
    return { pearls, berries };
  }, []);

  useFrame(() => {
    const p = progressRef.current;

    // camera: starts close on the first sponge, pulls back as the cake grows
    const aspect = size.width / size.height;
    const fit = Math.max(1, 1.6 / aspect) * (aspect < 1.2 ? 0.62 : 1);
    const dist = THREE.MathUtils.lerp(9.4, 10.6, seg(p, 0.05, 0.6)) * fit;
    const ty = THREE.MathUtils.lerp(0.45, 1.15, seg(p, 0.05, 0.62));
    camera.position.set(0, ty + dist * 0.3, dist);
    camera.lookAt(0, ty, 0);

    // slow turn of the whole cake tied to scroll
    cake.current.rotation.y = -0.5 + p * Math.PI * 1.1;

    // bottom tier: pieces drop in one by one
    const n = TIERS[0].pieces.length;
    pieceRefs.current.forEach((m, i) => {
      const [a, b] = bottomPieceWindow(i, n);
      const e = outE(seg(p, a, b));
      m.visible = e > 0;
      m.position.y = TIERS[0].pieces[i].y + (1 - e) * 3.2;
    });

    // middle + top tiers drop in as whole tiers
    tierRefs.current.forEach((g, i) => {
      const e = outE(seg(p, 0.38 + i * 0.1, 0.48 + i * 0.1));
      g.visible = e > 0;
      g.position.y = TIERS[i + 1].base + (1 - e) * 3.6;
    });

    // frosting rises from the base of each tier
    frostRefs.current.forEach((f, i) => {
      const e = seg(p, 0.58 + i * 0.065, 0.66 + i * 0.065);
      f.visible = e > 0.001;
      f.scale.y = Math.max(0.001, e);
    });

    // pearl borders pop in
    pearlRefs.current.forEach((g, i) => {
      const [a, b] = deco.pearls[i].win;
      const e = backE(seg(p, a, b));
      g.visible = e > 0.001;
      g.scale.setScalar(Math.max(0.001, e));
    });

    // berries drop in, staggered
    const nb = berryRefs.current.length;
    berryRefs.current.forEach((m, i) => {
      const a = 0.84 + (i / nb) * 0.1;
      const e = outE(seg(p, a, a + 0.04));
      m.visible = e > 0;
      m.position.y = deco.berries[i].p[1] + (1 - e) * 1.5;
    });

    // candle + flame
    const ce = outE(seg(p, 0.93, 0.98));
    candle.current.visible = ce > 0;
    candle.current.position.y = CAKE_TOP + (1 - ce) * 1.2;
    const fe = seg(p, 0.975, 1);
    flame.current.scale.setScalar(Math.max(0.001, fe));
    light.current.intensity = fe * 2.2;
  });

  return (
    <group ref={cake}>
      {/* stand */}
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <cylinderGeometry args={[1.85, 1.8, 0.08, 72]} />
        <primitive object={kit.plateMat} attach="material" />
      </mesh>
      <mesh position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.84, 0.03, 12, 96]} />
        <primitive object={kit.goldMat} attach="material" />
      </mesh>
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.22, 0.5, 0.85, 40]} />
        <primitive object={kit.goldMat} attach="material" />
      </mesh>

      {/* bottom tier — built piece by piece */}
      {TIERS[0].pieces.map((pc, i) => (
        <Piece key={i} kind={pc.kind} r={TIERS[0].r} kit={kit} ref={(m) => (pieceRefs.current[i] = m)} />
      ))}

      {/* middle + top tiers — arrive pre-layered */}
      {TIERS.slice(1).map((t, i) => (
        <group key={i} ref={(g) => (tierRefs.current[i] = g)}>
          {t.pieces.map((pc, j) => (
            <Piece key={j} kind={pc.kind} r={t.r} kit={kit} y={pc.y} />
          ))}
        </group>
      ))}

      {/* frosting shells (origin at the base so they grow upwards) */}
      {TIERS.map((t, i) => (
        <group key={i} position={[0, t.base, 0]}>
          <mesh ref={(m) => (frostRefs.current[i] = m)}>
            <FrostGeo r={t.r + FROST} h={t.h + FROST} />
            <primitive object={kit.frostMat} attach="material" />
          </mesh>
        </group>
      ))}

      {/* pearl borders */}
      {deco.pearls.map((ring, i) => (
        <group key={i} ref={(g) => (pearlRefs.current[i] = g)} position={[0, ring.y, 0]}>
          {ring.pts.map((pt, j) => (
            <mesh key={j} position={pt} geometry={kit.pearlGeo} material={kit.pearlMat} />
          ))}
        </group>
      ))}

      {/* strawberries + blueberries */}
      {deco.berries.map((b, i) => (
        <group key={i} ref={(g) => (berryRefs.current[i] = g)} position={b.p}>
          {b.kind === "berry" ? (
            <>
              <mesh geometry={kit.berryGeo} material={kit.berryMat} scale={[1, 1.25, 1]} rotation={[0, 0, Math.PI]} />
              <mesh geometry={kit.leafGeo} material={kit.leafMat} position={[0, 0.12, 0]} rotation={[Math.PI, 0, 0]} />
            </>
          ) : (
            <mesh geometry={kit.blueGeo} material={kit.blueMat} />
          )}
        </group>
      ))}

      {/* candle */}
      <group ref={candle}>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.4, 16]} />
          <primitive object={kit.candleMat} attach="material" />
        </mesh>
        <mesh ref={flame} position={[0, 0.47, 0]} scale={[1, 1, 1]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <primitive object={kit.flameMat} attach="material" />
        </mesh>
        <pointLight ref={light} position={[0, 0.55, 0]} color="#ffb347" distance={3} intensity={0} />
      </group>
    </group>
  );
}

// one sponge or filling disc
function Piece({ kind, r, kit, y = 0, ref }) {
  if (kind === "sponge") {
    return (
      <mesh ref={ref} position={[0, y, 0]} material={kit.spongeMat}>
        <SpongeGeo r={r} />
      </mesh>
    );
  }
  // filling = cream layer with a thin jam ripple in the middle
  return (
    <group ref={ref} position={[0, y, 0]}>
      <mesh position={[0, FILL_H / 2, 0]} material={kit.creamMat}>
        <cylinderGeometry args={[r + 0.012, r + 0.012, FILL_H, 64]} />
      </mesh>
      <mesh position={[0, FILL_H / 2, 0]} material={kit.jamMat}>
        <cylinderGeometry args={[r + 0.018, r + 0.018, FILL_H * 0.35, 64]} />
      </mesh>
    </group>
  );
}

function SpongeGeo({ r }) {
  const g = useMemo(() => {
    const geo = new THREE.CylinderGeometry(r, r * 0.995, SPONGE_H, 72);
    geo.translate(0, SPONGE_H / 2, 0);
    return geo;
  }, [r]);
  return <primitive object={g} attach="geometry" />;
}

function FrostGeo({ r, h }) {
  const g = useMemo(() => {
    const geo = new THREE.CylinderGeometry(r, r, h, 72);
    geo.translate(0, h / 2, 0); // grow from the base
    return geo;
  }, [r, h]);
  return <primitive object={g} attach="geometry" />;
}

export default function CakeBuild({ progressRef }) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]} // capped: iPhones have 3x screens and run out of memory at full resolution
      camera={{ fov: 35, position: [0, 2, 6] }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
    >
      <hemisphereLight args={["#fff8ee", "#c9a07a", 1.5]} />
      <directionalLight position={[4, 6, 4]} intensity={2.2} />
      <directionalLight position={[-5, 3, -2]} intensity={0.5} color="#ffe2c4" />
      <Cake progressRef={progressRef} />
      <ContactShadows position={[0, -0.93, 0]} opacity={0.35} blur={2.8} scale={7} far={2} resolution={256} />
    </Canvas>
  );
}
