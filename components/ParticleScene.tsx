import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { ShapeType } from '../types';
import { generateParticles } from '../utils/shapes';

// Fix for missing types in JSX.IntrinsicElements for React Three Fiber
declare global {
  namespace JSX {
    interface IntrinsicElements {
      points: any;
      bufferGeometry: any;
      bufferAttribute: any;
      pointsMaterial: any;
      ambientLight: any;
    }
  }
}

interface ParticleSceneProps {
  shape: ShapeType;
  color: string;
  gestureValue: number; // 0 (closed) to 1 (open/exploded)
}

const PARTICLE_COUNT = 8000;

const Particles = ({ shape, color, gestureValue }: ParticleSceneProps) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Store target positions for the current shape
  const targetPositions = useMemo(() => {
    return generateParticles(shape, PARTICLE_COUNT);
  }, [shape]);

  // Store current positions to allow interpolation
  const currentPositions = useMemo(() => {
    return new Float32Array(targetPositions); // Start with initial shape
  }, []); // Only init once

  // Random offsets for the explosion effect
  const explosionDirections = useMemo(() => {
    const dirs = new Float32Array(PARTICLE_COUNT * 3);
    for(let i=0; i<PARTICLE_COUNT * 3; i++) {
      dirs[i] = (Math.random() - 0.5) * 2; // Normalized direction vector roughly
    }
    return dirs;
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;

    const geometry = pointsRef.current.geometry;
    const positionAttribute = geometry.attributes.position as THREE.BufferAttribute;
    
    // Rotation: Spin faster when "excited" (open hand)
    // Only rotate on Y axis (horizontal/turntable rotation)
    const rotationSpeed = 0.003 + (gestureValue * 0.02);
    pointsRef.current.rotation.y += rotationSpeed;
    
    // Reset X and Z rotation to ensure it stays upright if it was previously rotated
    pointsRef.current.rotation.x = 0;
    pointsRef.current.rotation.z = 0;

    // Animate particles
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      
      // 1. Get Target Position (Shape)
      const tx = targetPositions[i3];
      const ty = targetPositions[i3 + 1];
      const tz = targetPositions[i3 + 2];

      // 2. Interpolate current position towards target (Morphing effect)
      // Lerp factor 0.1 for faster shape morphing
      currentPositions[i3] += (tx - currentPositions[i3]) * 0.1;
      currentPositions[i3 + 1] += (ty - currentPositions[i3 + 1]) * 0.1;
      currentPositions[i3 + 2] += (tz - currentPositions[i3 + 2]) * 0.1;

      // 3. Apply Gesture Influence (Explosion/Expansion)
      // Exponential curve: 0 stays 0, 1 becomes large.
      // We add a breathing scale to the base shape too for better "Contract" feel.
      
      const explosionStrength = Math.pow(gestureValue, 2.5) * 8.0; 
      
      // When gestureValue is 0, we want pure shape.
      const finalX = currentPositions[i3] + (explosionDirections[i3] * explosionStrength);
      const finalY = currentPositions[i3 + 1] + (explosionDirections[i3 + 1] * explosionStrength);
      const finalZ = currentPositions[i3 + 2] + (explosionDirections[i3 + 2] * explosionStrength);

      // Apply to ThreeJS attribute
      positionAttribute.setXYZ(i, finalX, finalY, finalZ);
    }

    positionAttribute.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={currentPositions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        color={color}
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export const ParticleScene: React.FC<ParticleSceneProps> = (props) => {
  return (
    <div className="w-full h-full bg-black">
      <Canvas dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={60} />
        <ambientLight intensity={0.5} />
        <Particles {...props} />
        <OrbitControls enableDamping autoRotate={false} enableZoom={true} />
      </Canvas>
    </div>
  );
};