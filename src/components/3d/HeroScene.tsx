"use client";

import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, MeshDistortMaterial, Sphere, Box, Icosahedron } from '@react-three/drei';
import { useReducedMotion } from 'framer-motion';
import { useTheme } from 'next-themes';

import * as THREE from 'three';

function FloatingGeometry({ theme, reducedMotion }: { theme: string, reducedMotion: boolean | null }) {
  const meshRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.1;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.15;
    }
  });

  const materialColor = theme === 'dark' ? '#3b82f6' : '#2563eb';

  return (
    <group ref={meshRef}>
      <Float speed={reducedMotion ? 0 : 1.5} rotationIntensity={reducedMotion ? 0 : 1.5} floatIntensity={reducedMotion ? 0 : 2}>
        <Icosahedron args={[1.5, 0]} position={[-2, 0, 0]}>
          <meshStandardMaterial color={materialColor} wireframe={true} />
        </Icosahedron>
      </Float>

      <Float speed={reducedMotion ? 0 : 2} rotationIntensity={reducedMotion ? 0 : 2} floatIntensity={reducedMotion ? 0 : 1.5}>
        <Box args={[1.2, 1.2, 1.2]} position={[2, 1, -1]}>
          <meshStandardMaterial color="#ec4899" emissive="#be185d" emissiveIntensity={0.5} wireframe={true} />
        </Box>
      </Float>

      <Float speed={reducedMotion ? 0 : 1.2} rotationIntensity={reducedMotion ? 0 : 1} floatIntensity={reducedMotion ? 0 : 1}>
        <Sphere args={[1, 32, 32]} position={[0, -1.5, 1]}>
          <MeshDistortMaterial 
            color={theme === 'dark' ? '#8b5cf6' : '#6d28d9'}
            emissive={theme === 'dark' ? '#5b21b6' : '#4c1d95'}
            emissiveIntensity={0.4}
            distort={reducedMotion ? 0 : 0.4}
            speed={reducedMotion ? 0 : 2}
            roughness={0.2}
          />
        </Sphere>
      </Float>
    </group>
  );
}

export function HeroScene() {
  const { resolvedTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const [isMounted, setIsMounted] = useState(false);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  return (
    <div className="absolute inset-0 z-0 pointer-events-none opacity-50 dark:opacity-40">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <FloatingGeometry theme={resolvedTheme || 'light'} reducedMotion={shouldReduceMotion} />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
