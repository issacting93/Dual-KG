/**
 * Parametric Ring Component
 * Advanced parametric linkage system with pivot joints and sophisticated animation
 * Based on the Pantheon visualization system
 */

import { useMemo, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { perlin3 } from '../../utils/perlinNoise';
import {
  PARAMETRIC_RING_CONFIG,
  DEFAULT_RING_COLORS,
} from '../../config/parametricRing';

/**
 * Visual adjustment settings for parametric ring
 */
export interface ParametricRingVisualSettings {
  scale: number;
  colorIntensity: number;
  animationSpeed: number;
}

/**
 * Core parametric ring settings
 */
export interface ParametricRingSettings {
  segments: number;
  pivotAngle?: number; // degrees
  rodLength?: number;
  kinkAngle?: number; // degrees
  innerRadius: number;
  rotation?: [number, number, number];
  innerLoopColor?: THREE.ColorRepresentation;
  outerLoopColor?: THREE.ColorRepresentation;
  strutColorA?: THREE.ColorRepresentation;
  strutColorB?: THREE.ColorRepresentation;
  jointRadius?: number;
}

interface ParametricRingProps extends ParametricRingSettings {
  visualSettings?: ParametricRingVisualSettings;
  height?: number; // For compatibility with existing code
  opacity?: number; // For compatibility
  animationSpeed?: number; // For compatibility
  noiseAmount?: number; // For compatibility
  outerRadius?: number; // For compatibility - calculates rodLength automatically
  color?: THREE.ColorRepresentation; // For compatibility - applies to all colors
}

export function ParametricRing({
  segments,
  pivotAngle: providedPivotAngle,
  rodLength: providedRodLength,
  kinkAngle = 30,
  innerRadius,
  rotation: providedRotation,
  innerLoopColor: providedInnerLoopColor,
  outerLoopColor: providedOuterLoopColor,
  strutColorA: providedStrutColorA,
  strutColorB: providedStrutColorB,
  jointRadius = PARAMETRIC_RING_CONFIG.visual.defaultJointRadius,
  visualSettings = {
    scale: 1.0,
    colorIntensity: 1.0,
    animationSpeed: 1.0,
  },
  height = 0,
  opacity = 0.8,
  animationSpeed = 1.0,
  noiseAmount = 1.0,
  outerRadius,
  color,
}: ParametricRingProps) {
  // Calculate rodLength from outerRadius if provided (backward compatibility)
  const calculatedRodLength = useMemo(() => {
    if (providedRodLength !== undefined) {
      return providedRodLength;
    }
    if (outerRadius !== undefined) {
      // Reverse the calculation: outerRadius = innerRadius + rodLength * factor
      // Simplified assumption: factor ≈ 0.5 for typical angles
      return (outerRadius - innerRadius) * 2;
    }
    return 2; // default
  }, [providedRodLength, outerRadius, innerRadius]);

  const pivotAngle = providedPivotAngle ?? 45;
  const rodLength = calculatedRodLength;

  // Calculate rotation from height if needed (backward compatibility)
  const rotation = useMemo<[number, number, number]>(() => {
    if (providedRotation !== undefined) {
      return providedRotation;
    }
    // If height is provided, create a rotation that positions the ring at that height
    // We'll use the height by applying a Y position offset in the group instead
    return [0, 0, 0];
  }, [providedRotation]);

  // Apply color to all colors if provided (backward compatibility)
  const innerLoopColor = providedInnerLoopColor ?? color ?? DEFAULT_RING_COLORS.innerLoop;
  const outerLoopColor = providedOuterLoopColor ?? color ?? DEFAULT_RING_COLORS.outerLoop;
  const strutColorA = providedStrutColorA ?? color ?? DEFAULT_RING_COLORS.strutA;
  const strutColorB = providedStrutColorB ?? color ?? DEFAULT_RING_COLORS.strutB;
  // Refs for InstancedMesh
  const innerJointsRef = useRef<THREE.InstancedMesh>(null);
  const outerJointsRef = useRef<THREE.InstancedMesh>(null);
  const pivotJointsRef = useRef<THREE.InstancedMesh>(null);

  // Merge compatibility parameters into visualSettings
  const effectiveSettings = useMemo(() => ({
    scale: visualSettings.scale,
    colorIntensity: visualSettings.colorIntensity,
    animationSpeed: visualSettings.animationSpeed * animationSpeed,
  }), [visualSettings, animationSpeed]);

  // Memoized materials for performance
  const innerJointMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: innerLoopColor,
        emissive: innerLoopColor,
        emissiveIntensity: PARAMETRIC_RING_CONFIG.visual.emissiveIntensity.inner * effectiveSettings.colorIntensity,
      }),
    [innerLoopColor, effectiveSettings.colorIntensity]
  );

  const outerJointMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: outerLoopColor,
        emissive: outerLoopColor,
        emissiveIntensity: PARAMETRIC_RING_CONFIG.visual.emissiveIntensity.outer * effectiveSettings.colorIntensity,
      }),
    [outerLoopColor, effectiveSettings.colorIntensity]
  );

  const pivotJointMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: strutColorB,
        emissive: strutColorB,
        emissiveIntensity: PARAMETRIC_RING_CONFIG.visual.emissiveIntensity.pivot,
      }),
    [strutColorB]
  );

  const data = useMemo(() => {
    const theta = THREE.MathUtils.degToRad(pivotAngle);
    const n = Math.max(3, Math.floor(segments));
    const alpha = (Math.PI * 2) / n;
    const kinkRad = THREE.MathUtils.degToRad(kinkAngle);

    const baseInnerVectors: THREE.Vector3[] = [];
    const animatedInnerVectors: THREE.Vector3[] = [];
    const baseOuterVectors: THREE.Vector3[] = [];
    const animatedOuterVectors: THREE.Vector3[] = [];
    const basePivotVectors: THREE.Vector3[] = [];
    const animatedPivotVectors: THREE.Vector3[] = [];

    const computedInnerRadius = innerRadius;
    const computedOuterRadius = computedInnerRadius + rodLength * Math.cos(kinkRad / 2) * Math.sin(theta / 2);

    for (let i = 0; i < n; i++) {
      const angle = i * alpha;
      const innerBase = new THREE.Vector3(
        computedInnerRadius * Math.cos(angle),
        0,
        computedInnerRadius * Math.sin(angle)
      );
      const outerBase = new THREE.Vector3(
        computedOuterRadius * Math.cos(angle),
        0,
        computedOuterRadius * Math.sin(angle)
      );
      const pivotRadius = (computedInnerRadius + computedOuterRadius) / 2;
      const pivotBase = new THREE.Vector3(
        pivotRadius * Math.cos(angle + alpha / 2),
        0,
        pivotRadius * Math.sin(angle + alpha / 2)
      );

      baseInnerVectors.push(innerBase);
      baseOuterVectors.push(outerBase);
      basePivotVectors.push(pivotBase);
      animatedInnerVectors.push(innerBase.clone());
      animatedOuterVectors.push(outerBase.clone());
      animatedPivotVectors.push(pivotBase.clone());
    }

    const strutSegments: Array<[THREE.Vector3, THREE.Vector3]> = [];

    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;

      strutSegments.push([animatedInnerVectors[i], animatedPivotVectors[i]]);
      strutSegments.push([animatedPivotVectors[i], animatedOuterVectors[i]]);
      strutSegments.push([animatedInnerVectors[next], animatedPivotVectors[i]]);
      strutSegments.push([animatedPivotVectors[i], animatedOuterVectors[next]]);
    }

    const strutPositions = new Float32Array(strutSegments.length * 6);

    for (let i = 0; i < strutSegments.length; i++) {
      const [start, end] = strutSegments[i];
      const idx = i * 6;
      strutPositions[idx] = start.x;
      strutPositions[idx + 1] = start.y;
      strutPositions[idx + 2] = start.z;
      strutPositions[idx + 3] = end.x;
      strutPositions[idx + 4] = end.y;
      strutPositions[idx + 5] = end.z;
    }

    const strutGeometry = new THREE.BufferGeometry();
    const strutAttribute = new THREE.BufferAttribute(strutPositions, 3);
    strutAttribute.setUsage(THREE.DynamicDrawUsage);
    strutGeometry.setAttribute('position', strutAttribute);

    const innerPositions = new Float32Array((n + 1) * 3);
    const outerPositions = new Float32Array((n + 1) * 3);

    for (let i = 0; i < n; i++) {
      const inner = animatedInnerVectors[i];
      const outer = animatedOuterVectors[i];

      innerPositions[i * 3] = inner.x;
      innerPositions[i * 3 + 1] = inner.y;
      innerPositions[i * 3 + 2] = inner.z;

      outerPositions[i * 3] = outer.x;
      outerPositions[i * 3 + 1] = outer.y;
      outerPositions[i * 3 + 2] = outer.z;
    }

    innerPositions[n * 3] = animatedInnerVectors[0].x;
    innerPositions[n * 3 + 1] = animatedInnerVectors[0].y;
    innerPositions[n * 3 + 2] = animatedInnerVectors[0].z;
    outerPositions[n * 3] = animatedOuterVectors[0].x;
    outerPositions[n * 3 + 1] = animatedOuterVectors[0].y;
    outerPositions[n * 3 + 2] = animatedOuterVectors[0].z;

    const innerLoopGeometry = new THREE.BufferGeometry();
    const innerAttribute = new THREE.BufferAttribute(innerPositions, 3);
    innerAttribute.setUsage(THREE.DynamicDrawUsage);
    innerLoopGeometry.setAttribute('position', innerAttribute);

    const outerLoopGeometry = new THREE.BufferGeometry();
    const outerAttribute = new THREE.BufferAttribute(outerPositions, 3);
    outerAttribute.setUsage(THREE.DynamicDrawUsage);
    outerLoopGeometry.setAttribute('position', outerAttribute);

    return {
      n,
      strutGeometry,
      innerLoopGeometry,
      outerLoopGeometry,
      strutAttribute,
      innerAttribute,
      outerAttribute,
      strutSegments,
      baseInnerVectors,
      baseOuterVectors,
      basePivotVectors,
      animatedInnerVectors,
      animatedOuterVectors,
      animatedPivotVectors,
    };
  }, [segments, pivotAngle, rodLength, kinkAngle, innerRadius]);

  const {
    n,
    strutGeometry,
    innerLoopGeometry,
    outerLoopGeometry,
    strutAttribute,
    innerAttribute,
    outerAttribute,
    strutSegments,
    baseInnerVectors,
    baseOuterVectors,
    basePivotVectors,
    animatedInnerVectors,
    animatedOuterVectors,
    animatedPivotVectors,
  } = data;

  const jointGeometry = useMemo(
    () =>
      new THREE.SphereGeometry(
        jointRadius,
        PARAMETRIC_RING_CONFIG.visual.jointSphereDetail,
        PARAMETRIC_RING_CONFIG.visual.jointSphereDetail
      ),
    [jointRadius]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Dispose geometries
      strutGeometry.dispose();
      innerLoopGeometry.dispose();
      outerLoopGeometry.dispose();
      jointGeometry.dispose();

      // Dispose materials
      innerJointMaterial.dispose();
      outerJointMaterial.dispose();
      pivotJointMaterial.dispose();
    };
  }, [
    strutGeometry,
    innerLoopGeometry,
    outerLoopGeometry,
    jointGeometry,
    innerJointMaterial,
    outerJointMaterial,
    pivotJointMaterial,
  ]);

  const noiseSeeds = useMemo(
    () => ({
      inner: Math.random() * 256,
      outer: Math.random() * 256,
      pivot: Math.random() * 256,
    }),
    []
  );

  const radialDirection = new THREE.Vector3();
  const tempMatrix = new THREE.Matrix4();

  const applyLoopingOffset = (
    base: THREE.Vector3,
    target: THREE.Vector3,
    angle: number,
    radialScale: number,
    verticalScale: number,
    noiseSeed: number,
    noiseFrequencyScale: number = 1
  ) => {
    radialDirection.set(base.x, 0, base.z);
    const radialLength = radialDirection.length();

    if (radialLength > 1e-5) {
      radialDirection.multiplyScalar(1 / radialLength);
    } else {
      radialDirection.set(0, 1, 0);
    }

    const effectiveNoiseFreq = PARAMETRIC_RING_CONFIG.animation.noiseFrequency * noiseFrequencyScale;

    const noise = perlin3(
      base.x * effectiveNoiseFreq + noiseSeed,
      base.y * effectiveNoiseFreq,
      base.z * effectiveNoiseFreq
    );

    const phase = angle + noise * Math.PI;
    const radialOffset = Math.sin(phase) * radialScale;
    const verticalOffset = Math.sin(phase * 0.5 + noise) * verticalScale;

    target.copy(base).addScaledVector(radialDirection, radialOffset);
    target.y += verticalOffset;
  };

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();

    // Apply animation speed
    const speedScale = effectiveSettings.animationSpeed;
    const adjustedElapsed = elapsed * speedScale;

    const loopT = (adjustedElapsed % PARAMETRIC_RING_CONFIG.animation.loopDuration) / PARAMETRIC_RING_CONFIG.animation.loopDuration;
    const baseAngle = loopT * Math.PI * 2;

    // Calculate amplitude scaling (includes noiseAmount for compatibility)
    const amplitudeScale = noiseAmount;

    for (let i = 0; i < n; i++) {
      applyLoopingOffset(
        baseInnerVectors[i],
        animatedInnerVectors[i],
        baseAngle,
        PARAMETRIC_RING_CONFIG.amplitude.innerRadial * amplitudeScale,
        PARAMETRIC_RING_CONFIG.amplitude.vertical * PARAMETRIC_RING_CONFIG.amplitude.verticalScale.inner * amplitudeScale,
        noiseSeeds.inner,
        1
      );

      applyLoopingOffset(
        baseOuterVectors[i],
        animatedOuterVectors[i],
        baseAngle,
        PARAMETRIC_RING_CONFIG.amplitude.outerRadial * amplitudeScale,
        PARAMETRIC_RING_CONFIG.amplitude.vertical * PARAMETRIC_RING_CONFIG.amplitude.verticalScale.outer * amplitudeScale,
        noiseSeeds.outer,
        1
      );

      applyLoopingOffset(
        basePivotVectors[i],
        animatedPivotVectors[i],
        baseAngle,
        PARAMETRIC_RING_CONFIG.amplitude.pivotRadial * amplitudeScale,
        PARAMETRIC_RING_CONFIG.amplitude.vertical * PARAMETRIC_RING_CONFIG.amplitude.verticalScale.pivot * amplitudeScale,
        noiseSeeds.pivot,
        1
      );
    }

    for (let i = 0; i < n; i++) {
      const inner = animatedInnerVectors[i];
      const outer = animatedOuterVectors[i];

      innerAttribute.array[i * 3] = inner.x;
      innerAttribute.array[i * 3 + 1] = inner.y;
      innerAttribute.array[i * 3 + 2] = inner.z;

      outerAttribute.array[i * 3] = outer.x;
      outerAttribute.array[i * 3 + 1] = outer.y;
      outerAttribute.array[i * 3 + 2] = outer.z;
    }

    innerAttribute.array[n * 3] = animatedInnerVectors[0].x;
    innerAttribute.array[n * 3 + 1] = animatedInnerVectors[0].y;
    innerAttribute.array[n * 3 + 2] = animatedInnerVectors[0].z;
    outerAttribute.array[n * 3] = animatedOuterVectors[0].x;
    outerAttribute.array[n * 3 + 1] = animatedOuterVectors[0].y;
    outerAttribute.array[n * 3 + 2] = animatedOuterVectors[0].z;

    for (let i = 0; i < strutSegments.length; i++) {
      const [start, end] = strutSegments[i];
      const idx = i * 6;
      strutAttribute.array[idx] = start.x;
      strutAttribute.array[idx + 1] = start.y;
      strutAttribute.array[idx + 2] = start.z;
      strutAttribute.array[idx + 3] = end.x;
      strutAttribute.array[idx + 4] = end.y;
      strutAttribute.array[idx + 5] = end.z;
    }

    innerAttribute.needsUpdate = true;
    outerAttribute.needsUpdate = true;
    strutAttribute.needsUpdate = true;

    // Update InstancedMesh matrices for joints
    if (innerJointsRef.current && outerJointsRef.current && pivotJointsRef.current) {
      for (let i = 0; i < n; i++) {
        // Inner joints
        tempMatrix.setPosition(animatedInnerVectors[i]);
        innerJointsRef.current.setMatrixAt(i, tempMatrix);

        // Outer joints
        tempMatrix.setPosition(animatedOuterVectors[i]);
        outerJointsRef.current.setMatrixAt(i, tempMatrix);

        // Pivot joints
        tempMatrix.setPosition(animatedPivotVectors[i]);
        pivotJointsRef.current.setMatrixAt(i, tempMatrix);
      }

      innerJointsRef.current.instanceMatrix.needsUpdate = true;
      outerJointsRef.current.instanceMatrix.needsUpdate = true;
      pivotJointsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  // Apply scale
  const effectiveScale = effectiveSettings.scale;

  return (
    <group position={[0, height, 0]} rotation={rotation} scale={[effectiveScale, effectiveScale, effectiveScale]}>
      {/* Struts */}
      <lineSegments geometry={strutGeometry}>
        <lineBasicMaterial
          color={strutColorA}
          transparent
          opacity={PARAMETRIC_RING_CONFIG.visual.opacity.struts * opacity}
        />
      </lineSegments>

      {/* Inner loop */}
      <lineLoop geometry={innerLoopGeometry}>
        <lineBasicMaterial
          color={innerLoopColor}
          transparent
          opacity={PARAMETRIC_RING_CONFIG.visual.opacity.loops * opacity}
        />
      </lineLoop>

      {/* Outer loop */}
      <lineLoop geometry={outerLoopGeometry}>
        <lineBasicMaterial
          color={outerLoopColor}
          transparent
          opacity={PARAMETRIC_RING_CONFIG.visual.opacity.loops * opacity}
        />
      </lineLoop>

      {/* InstancedMesh for inner joints - single draw call for all */}
      <instancedMesh
        ref={innerJointsRef}
        args={[jointGeometry, innerJointMaterial, n]}
        frustumCulled={false}
      />

      {/* InstancedMesh for outer joints - single draw call for all */}
      <instancedMesh
        ref={outerJointsRef}
        args={[jointGeometry, outerJointMaterial, n]}
        frustumCulled={false}
      />

      {/* InstancedMesh for pivot joints - single draw call for all */}
      <instancedMesh
        ref={pivotJointsRef}
        args={[jointGeometry, pivotJointMaterial, n]}
        frustumCulled={false}
      />
    </group>
  );
}
