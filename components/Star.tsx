
import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TREE_CONFIG, COLORS } from '../constants';

export const Star: React.FC<{ progress: number }> = ({ progress }) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const chaosPos = new THREE.Vector3(0, 20, 0);
  const targetPos = new THREE.Vector3(0, TREE_CONFIG.TREE_HEIGHT + 0.5, 0);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    meshRef.current.position.lerpVectors(chaosPos, targetPos, progress);
    meshRef.current.rotation.y = time * 2;
    const s = 0.5 + Math.sin(time * 5) * 0.1;
    meshRef.current.scale.set(s, s, s);
  });

  return (
    <mesh ref={meshRef}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial 
        color={COLORS.GOLD_BRIGHT} 
        emissive={COLORS.GOLD} 
        emissiveIntensity={2} 
        metalness={1}
      />
    </mesh>
  );
};
