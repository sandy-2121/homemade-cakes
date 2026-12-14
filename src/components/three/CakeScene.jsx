"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, ContactShadows, Environment } from "@react-three/drei";
import { gsap, useGSAP } from "@/lib/gsap";

// Simple placeholder 3D cake built from primitives.
// Later we can swap this for a real .glb cake model (public/models/cake.glb).
function Cake({ scrollRef }) {
  const group = useRef();

  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.25;
    // scroll progress (0 → 1 across the hero) tilts and lifts the cake
    const p = scrollRef.current;
    group.current.rotation.x = p * 0.6;
    group.current.position.y = -0.3 - p * 1.2;
  });

  const sprinkleColors = ["#f6a5c0", "#ffd166", "#7bdff2", "#b8f2a6", "#ffffff"];

  return (
    <group ref={group} position={[0, -0.3, 0]}>
      {/* plate */}
      <mesh position={[0, -0.95, 0]}>
        <cylinderGeometry args={[1.9, 1.8, 0.08, 64]} />
        <meshStandardMaterial color="#fffaf3" roughness={0.3} />
      </mesh>
      {/* bottom tier */}
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[1.4, 1.4, 0.85, 64]} />
        <meshStandardMaterial color="#f7d9c4" roughness={0.6} />
      </mesh>
      {/* cream band */}
      <mesh position={[0, -0.08, 0]}>
        <torusGeometry args={[1.38, 0.08, 16, 80]} />
        <meshStandardMaterial color="#fff6ee" roughness={0.4} />
      </mesh>
      {/* top tier */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.95, 0.95, 0.75, 64]} />
        <meshStandardMaterial color="#f2b5c4" roughness={0.55} />
      </mesh>
      {/* cherry */}
      <mesh position={[0, 0.9, 0]}>
        <sphereGeometry args={[0.18, 32, 32]} />
        <meshStandardMaterial color="#c8102e" roughness={0.2} />
      </mesh>
      {/* sprinkles */}
      {Array.from({ length: 40 }).map((_, i) => {
        const a = (i / 40) * Math.PI * 2 * 3.1;
        const r = 0.2 + ((i * 37) % 70) / 100;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * r, 0.74, Math.sin(a) * r]}
            rotation={[Math.PI / 2, 0, a]}
          >
            <capsuleGeometry args={[0.02, 0.08, 4, 8]} />
            <meshStandardMaterial color={sprinkleColors[i % sprinkleColors.length]} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function CakeScene() {
  const scrollRef = useRef(0);

  useGSAP(() => {
    gsap.to(scrollRef, {
      current: 1,
      ease: "none",
      scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
    });
  });

  return (
    <Canvas camera={{ position: [0, 1.4, 5], fov: 40 }} dpr={[1, 2]}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 3]} intensity={1.4} />
      <Environment preset="apartment" />
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.6}>
        <Cake scrollRef={scrollRef} />
      </Float>
      <ContactShadows position={[0, -1.4, 0]} opacity={0.35} blur={2.5} scale={6} />
    </Canvas>
  );
}
