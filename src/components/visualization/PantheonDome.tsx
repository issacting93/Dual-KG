/**
 * Pantheon Dome Component
 * Inspired by the Roman Pantheon architecture
 * Creates a hemispherical dome with coffers and central oculus
 */

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { perlin3 } from '../../utils/perlinNoise';

interface PantheonDomeProps {
  radius?: number;
  height?: number;
  cofferRows?: number;
  cofferColumns?: number;
  color?: string;
  opacity?: number;
  oculusRadius?: number;
  oculusGlowIntensity?: number;
  oculusColor?: string;
  animationSpeed?: number;
}

export function PantheonDome({
  radius = 20,
  height = 15,
  cofferRows = 5,
  cofferColumns = 12,
  color = '#8b7355',
  opacity = 0.15,
  oculusRadius = 3,
  oculusGlowIntensity = 2,
  oculusColor = '#ffd700',
  animationSpeed = 0.3
}: PantheonDomeProps) {
  const domeRef = useRef<THREE.Group>(null);
  const oculusLightRef = useRef<THREE.PointLight>(null);
  const noiseSeed = useMemo(() => Math.random() * 256, []);

  // Create dome geometry with coffers
  const { domeGeometry, cofferGeometries, oculusGeometry } = useMemo(() => {
    // Main dome shell (hemisphere)
    const dome = new THREE.SphereGeometry(
      radius,
      64,
      32,
      0,
      Math.PI * 2,
      0,
      Math.PI / 2 // Only upper hemisphere
    );

    // Rotate dome to face upward
    dome.rotateX(-Math.PI / 2);

    // Coffers (recessed panels)
    const coffers: THREE.BoxGeometry[] = [];
    const cofferDepth = 0.5;
    const cofferSize = (radius * Math.PI * 2 / cofferColumns) * 0.7;

    for (let row = 0; row < cofferRows; row++) {
      const theta = (row + 0.5) * (Math.PI / 2) / cofferRows; // Latitude angle
      const r = radius * Math.sin(theta); // Ring radius at this latitude
      const y = radius * Math.cos(theta); // Height at this latitude
      const columnsInRow = Math.max(4, Math.floor(cofferColumns * Math.sin(theta)));

      for (let col = 0; col < columnsInRow; col++) {
        const phi = (col / columnsInRow) * Math.PI * 2; // Longitude angle
        const cofferGeom = new THREE.BoxGeometry(
          cofferSize * 0.8,
          cofferDepth,
          cofferSize * 0.8
        );

        // Position coffer on dome surface
        const x = r * Math.cos(phi);
        const z = r * Math.sin(phi);
        cofferGeom.translate(x, y, z);

        // Orient coffer to face center
        const matrix = new THREE.Matrix4();
        matrix.lookAt(
          new THREE.Vector3(x, y, z),
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, 1, 0)
        );
        cofferGeom.applyMatrix4(matrix);

        coffers.push(cofferGeom);
      }
    }

    // Oculus (central opening)
    const oculus = new THREE.RingGeometry(
      oculusRadius,
      oculusRadius + 0.3,
      32
    );
    oculus.rotateX(-Math.PI / 2);
    oculus.translate(0, radius, 0);

    return {
      domeGeometry: dome,
      cofferGeometries: coffers,
      oculusGeometry: oculus
    };
  }, [radius, cofferRows, cofferColumns, oculusRadius]);

  // Animate dome with subtle breathing effect
  useFrame(({ clock }) => {
    if (!domeRef.current) return;

    const elapsed = clock.getElapsedTime() * animationSpeed;
    const noise = perlin3(
      noiseSeed,
      elapsed * 0.1,
      noiseSeed * 0.5
    );

    // Subtle breathing scale
    const breathe = 1 + Math.sin(elapsed * 0.5) * 0.01 * noise;
    domeRef.current.scale.setScalar(breathe);

    // Oculus light pulse
    if (oculusLightRef.current) {
      const pulse = 1 + Math.sin(elapsed * 2) * 0.2;
      oculusLightRef.current.intensity = oculusGlowIntensity * pulse;
    }
  });

  return (
    <group ref={domeRef} position={[0, -height, 0]}>
      {/* Main dome shell */}
      <mesh geometry={domeGeometry}>
        <meshStandardMaterial
          color={color}
          transparent
          opacity={opacity}
          side={THREE.DoubleSide}
          metalness={0.2}
          roughness={0.8}
        />
      </mesh>

      {/* Coffers (recessed panels) */}
      {cofferGeometries.map((cofferGeom, idx) => (
        <mesh key={`coffer-${idx}`} geometry={cofferGeom}>
          <meshStandardMaterial
            color={color}
            transparent
            opacity={opacity * 0.6}
            metalness={0.1}
            roughness={0.9}
          />
        </mesh>
      ))}

      {/* Oculus ring */}
      <mesh geometry={oculusGeometry}>
        <meshStandardMaterial
          color={oculusColor}
          emissive={oculusColor}
          emissiveIntensity={0.5}
          transparent
          opacity={0.8}
        />
      </mesh>

      {/* Oculus light source */}
      <pointLight
        ref={oculusLightRef}
        position={[0, radius + 2, 0]}
        color={oculusColor}
        intensity={oculusGlowIntensity}
        distance={radius * 2}
        decay={2}
      />

      {/* Oculus glow sphere */}
      <mesh position={[0, radius, 0]}>
        <sphereGeometry args={[oculusRadius * 0.8, 16, 16]} />
        <meshStandardMaterial
          color={oculusColor}
          emissive={oculusColor}
          emissiveIntensity={1.5}
          transparent
          opacity={0.3}
        />
      </mesh>
    </group>
  );
}
