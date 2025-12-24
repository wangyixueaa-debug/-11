
import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TREE_CONFIG, COLORS } from '../constants';

interface OrnamentProps {
  progress: number;
}

export const Ornaments: React.FC<OrnamentProps> = ({ progress }) => {
  const sphereRef = useRef<THREE.InstancedMesh>(null!);
  const boxRef = useRef<THREE.InstancedMesh>(null!);
  const lightRef = useRef<THREE.InstancedMesh>(null!);

  const { ORNAMENT_COUNT: sphereCount, GIFT_COUNT: boxCount, LIGHT_COUNT: lightCount } = TREE_CONFIG;

  const getTreePos = (heightOffset = 0.9, radiusMult = 1.0) => {
    const h = Math.random() * TREE_CONFIG.TREE_HEIGHT * heightOffset;
    const r = (1 - h / TREE_CONFIG.TREE_HEIGHT) * TREE_CONFIG.TREE_RADIUS * radiusMult;
    const a = Math.random() * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * r, h, Math.sin(a) * r);
  };

  const getRandomChaosPos = (radius = TREE_CONFIG.CHAOS_RADIUS) => {
    return new THREE.Vector3().setFromSphericalCoords(
      radius * (0.6 + Math.random() * 0.4),
      Math.random() * Math.PI,
      Math.random() * Math.PI * 2
    );
  };

  const sphereData = useMemo(() => Array.from({ length: sphereCount }).map(() => ({
    chaos: getRandomChaosPos(TREE_CONFIG.CHAOS_RADIUS * 0.85),
    target: getTreePos(0.92, 0.98),
    scale: Math.random() * 0.18 + 0.12,
    rotation: new THREE.Euler(Math.random(), Math.random(), Math.random())
  })), [sphereCount]);

  const boxData = useMemo(() => Array.from({ length: boxCount }).map((_, i) => ({
    chaos: i < 30 ? new THREE.Vector3((Math.random() - 0.5) * 18, 0.5, (Math.random() - 0.5) * 18) : getRandomChaosPos(),
    target: i < 30 
      ? new THREE.Vector3((Math.random() - 0.5) * 7, 0.45, (Math.random() - 0.5) * 7) // Base gifts
      : getTreePos(0.85, 0.9), // Hanging gifts
    scale: i < 30 ? Math.random() * 0.45 + 0.35 : Math.random() * 0.2 + 0.15,
    rotation: new THREE.Euler(0, Math.random() * Math.PI, 0)
  })), [boxCount]);

  const lightData = useMemo(() => Array.from({ length: lightCount }).map(() => ({
    chaos: getRandomChaosPos(TREE_CONFIG.CHAOS_RADIUS * 1.3),
    target: getTreePos(1.0, 1.1),
    scale: 0.06
  })), [lightCount]);

  const tempMatrix = new THREE.Matrix4();
  const tempPos = new THREE.Vector3();
  const tempQuat = new THREE.Quaternion();
  const tempScale = new THREE.Vector3();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    sphereData.forEach((d, i) => {
      tempPos.lerpVectors(d.chaos, d.target, progress);
      tempQuat.setFromEuler(d.rotation);
      tempScale.setScalar(d.scale);
      tempMatrix.compose(tempPos, tempQuat, tempScale);
      sphereRef.current.setMatrixAt(i, tempMatrix);
    });
    sphereRef.current.instanceMatrix.needsUpdate = true;

    boxData.forEach((d, i) => {
      tempPos.lerpVectors(d.chaos, d.target, progress);
      tempQuat.setFromEuler(d.rotation);
      tempScale.setScalar(d.scale);
      tempMatrix.compose(tempPos, tempQuat, tempScale);
      boxRef.current.setMatrixAt(i, tempMatrix);
    });
    boxRef.current.instanceMatrix.needsUpdate = true;

    lightData.forEach((d, i) => {
      tempPos.lerpVectors(d.chaos, d.target, progress);
      const hover = Math.sin(time * 3 + i) * 0.04;
      tempPos.addScalar(hover);
      tempScale.setScalar(d.scale);
      tempMatrix.compose(tempPos, new THREE.Quaternion(), tempScale);
      lightRef.current.setMatrixAt(i, tempMatrix);
    });
    lightRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={sphereRef} args={[undefined, undefined, sphereCount]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color={COLORS.GOLD} metalness={1} roughness={0.1} />
      </instancedMesh>

      <instancedMesh ref={boxRef} args={[undefined, undefined, boxCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={COLORS.EMERALD} metalness={0.8} roughness={0.2} />
      </instancedMesh>

      <instancedMesh ref={lightRef} args={[undefined, undefined, lightCount]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color={COLORS.GOLD_BRIGHT} />
      </instancedMesh>
    </group>
  );
};
