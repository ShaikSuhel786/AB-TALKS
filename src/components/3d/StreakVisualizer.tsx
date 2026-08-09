"use client";

import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, MeshWobbleMaterial, Cone } from '@react-three/drei';
import { useReducedMotion } from 'framer-motion';

import * as THREE from 'three';

function FlameGeometry({ streakCount, reducedMotion }: { streakCount: number, reducedMotion: boolean | null }) {
  const meshRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    }
  });

  // Calculate flame intensity based on streak count (caps at 30 for max visual effect)
  const intensity = Math.min(streakCount / 30, 1);
  
  // Base color is a warm orange, becomes brighter/hotter as streak increases
  const r = 1;
  const g = 0.4 + (intensity * 0.4); // goes from orange to yellow
  const b = 0.1;

  if (streakCount === 0) {
    return (
      <group ref={meshRef}>
        <Cone args={[0.5, 1.5, 4]} position={[0, 0, 0]} rotation={[Math.PI, 0, 0]}>
          <meshStandardMaterial color="#3f3f46" wireframe={true} />
        </Cone>
      </group>
    );
  }

  return (
    <group ref={meshRef}>
      <Float speed={reducedMotion ? 0 : 3} rotationIntensity={reducedMotion ? 0 : 0.5} floatIntensity={reducedMotion ? 0 : 0.5}>
        <Cone args={[0.8 + (intensity * 0.4), 2 + (intensity * 1), 32]} position={[0, intensity * 0.5, 0]}>
          <MeshWobbleMaterial 
            color={`rgb(${Math.round(r*255)}, ${Math.round(g*255)}, ${Math.round(b*255)})`}
            emissive={`rgb(${Math.round(r*255)}, ${Math.round(g*150)}, ${Math.round(b*150)})`}
            emissiveIntensity={1 + (intensity * 2)}
            factor={reducedMotion ? 0 : 0.8 + (intensity * 0.4)} // Wobble factor
            speed={reducedMotion ? 0 : 2 + (intensity * 2)} // Wobble speed
            roughness={0.2}
            metalness={0.1}
          />
        </Cone>
      </Float>
      {/* Inner core for higher streaks */}
      {streakCount > 5 && (
        <Cone args={[0.4, 1.2 + (intensity * 0.5), 16]} position={[0, (intensity * 0.5) - 0.2, 0]}>
          <meshBasicMaterial color="#ffffff" />
        </Cone>
      )}
    </group>
  );
}

export function StreakVisualizer({ streak }: { streak: number }) {
  const shouldReduceMotion = useReducedMotion();
  const [isMounted, setIsMounted] = useState(false);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true);
  }, []);

  if (!isMounted) return <div className="w-full h-full bg-neutral-100/10 dark:bg-neutral-800/20 rounded-full animate-pulse" />;

  return (
    <div className="w-full h-full relative cursor-pointer" title={`Current streak: ${streak}`}>
      <Canvas camera={{ position: [0, 0, 5], fov: 40 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.5} />
        <pointLight position={[0, 2, 2]} intensity={2} color="#f97316" />
        <FlameGeometry streakCount={streak} reducedMotion={shouldReduceMotion} />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
