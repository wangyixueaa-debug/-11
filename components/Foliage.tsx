
import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TREE_CONFIG, COLORS } from '../constants';

const vertexShader = `
  uniform float uTime;
  uniform float uProgress;
  attribute vec3 chaosPosition;
  attribute vec3 targetPosition;
  attribute float aSize;
  varying vec3 vColor;

  void main() {
    float t = smoothstep(0.0, 1.0, uProgress);
    vec3 pos = mix(chaosPosition, targetPosition, t);
    
    // Subtle organic wind sway
    float wind = sin(uTime * 0.4 + pos.y * 0.5) * (t * 0.15);
    pos.x += wind;
    pos.z += wind;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    // Needle-like scaling: distance based
    gl_PointSize = aSize * (40.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
    
    // Deep emerald base with golden tips/highlights
    vColor = mix(vec3(0.01, 0.15, 0.1), vec3(0.83, 0.68, 0.21), (pos.y / 12.0) * 0.3 + 0.1);
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  void main() {
    // Sharp needle-like point
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;
    
    // Make it look like a needle by stretching/shaping (conceptually via alpha)
    float alpha = 1.0 - pow(r * 2.0, 2.0);
    gl_FragColor = vec4(vColor, alpha * 0.8);
  }
`;

export const Foliage: React.FC<{ progress: number }> = ({ progress }) => {
  const meshRef = useRef<THREE.Points>(null!);
  const count = TREE_CONFIG.FOLIAGE_COUNT;

  const particles = useMemo(() => {
    const chaosPos = new Float32Array(count * 3);
    const targetPos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Chaos: Random sphere
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = TREE_CONFIG.CHAOS_RADIUS * Math.pow(Math.random(), 0.5);
      
      chaosPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      chaosPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) + 4;
      chaosPos[i * 3 + 2] = r * Math.cos(phi);

      // Target: Layered "Spruce" Shape
      const h = Math.random() * TREE_CONFIG.TREE_HEIGHT;
      // Layers: Create steps in the radius to simulate branches
      const layerCount = 6;
      const layer = Math.floor((h / TREE_CONFIG.TREE_HEIGHT) * layerCount);
      const layerEffect = 1.0 + (Math.sin(h * 2.5) * 0.15); // Wave effect for branch clusters
      
      const baseRadius = (1 - h / TREE_CONFIG.TREE_HEIGHT) * TREE_CONFIG.TREE_RADIUS;
      const radiusAtHeight = baseRadius * layerEffect;
      
      const angle = Math.random() * Math.PI * 2;
      // Randomize depth within the "branch"
      const depth = Math.pow(Math.random(), 0.7);
      
      targetPos[i * 3] = Math.cos(angle) * radiusAtHeight * depth;
      targetPos[i * 3 + 1] = h;
      targetPos[i * 3 + 2] = Math.sin(angle) * radiusAtHeight * depth;

      sizes[i] = Math.random() * 1.8 + 0.4;
    }

    return { chaosPos, targetPos, sizes };
  }, [count]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 }
  }), []);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.getElapsedTime();
    uniforms.uProgress.value = THREE.MathUtils.lerp(uniforms.uProgress.value, progress, 0.04);
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={particles.chaosPos} itemSize={3} />
        <bufferAttribute attach="attributes-chaosPosition" count={count} array={particles.chaosPos} itemSize={3} />
        <bufferAttribute attach="attributes-targetPosition" count={count} array={particles.targetPos} itemSize={3} />
        <bufferAttribute attach="attributes-aSize" count={count} array={particles.sizes} itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
