import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import Teddy3D from './Teddy3D';
import GiftBox from './GiftBox';
import { getStageScale } from '../utils/stage';

function CloudBed({ visible }) {
  const group = useRef();
  const mats = useMemo(
    () => ({
      cloud: new THREE.MeshStandardMaterial({
        color: '#EFE6FF',
        roughness: 1,
        emissive: new THREE.Color('#6A58A8'),
        emissiveIntensity: 0.22,
      }),
      blush: new THREE.MeshStandardMaterial({
        color: '#FBE3EE',
        roughness: 1,
        emissive: new THREE.Color('#7C5A96'),
        emissiveIntensity: 0.2,
      }),
    }),
    []
  );
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    group.current.position.y = -1.05 + Math.sin(t * 0.9) * 0.025;
  });

  const puffs = [
    [-0.86, 0.02, 0.08, 0.42, 'cloud'],
    [-0.4, -0.08, 0.24, 0.5, 'blush'],
    [0.1, -0.05, 0.32, 0.56, 'cloud'],
    [0.62, -0.08, 0.2, 0.48, 'blush'],
    [1.0, 0.02, 0.02, 0.36, 'cloud'],
    [-0.52, -0.26, 0.46, 0.32, 'cloud'],
    [0.0, -0.3, 0.52, 0.38, 'blush'],
    [0.54, -0.26, 0.44, 0.32, 'cloud'],
    [-0.28, 0.24, -0.28, 0.36, 'cloud'],
    [0.34, 0.22, -0.28, 0.34, 'blush'],
  ];

  return (
    <group ref={group} position={[0, -1.05, 0.15]} visible={visible}>
      {puffs.map(([x, y, z, r, m], i) => (
        <mesh key={i} position={[x, y, z]} material={mats[m]} scale={[1.08, 0.86, 0.95]}>
          <sphereGeometry args={[r, 20, 14]} />
        </mesh>
      ))}
    </group>
  );
}

function SceneContent({ scene, reduced, onReady }) {
  const { size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const stage = getStageScale(aspect);

  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        if (onReady) onReady();
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [onReady]);

  return (
    <>
      <ambientLight intensity={1.05} color="#FFF1E6" />
      <directionalLight position={[3.2, 5, 4.6]} intensity={2.1} color="#FFF0DE" />
      <directionalLight position={[-3.6, 2.4, 2.4]} intensity={0.65} color="#E7DFFC" />
      {/* pink rim lights from behind */}
      <pointLight position={[-2.7, 1.8, -1.4]} intensity={16} distance={10} decay={2} color="#FF8FBF" />
      <pointLight position={[2.6, 0.8, -1.6]} intensity={12} distance={10} decay={2} color="#FFB0D0" />

      <group scale={stage}>
        <CloudBed visible={scene === 0 || scene === 1} />
        <Teddy3D reduced={reduced} />
        <GiftBox visible={scene === 2 || scene === 3} />
      </group>
    </>
  );
}

export default function World(props) {
  return <SceneContent {...props} />;
}
