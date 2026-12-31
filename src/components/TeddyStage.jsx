import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import World from './World';

/**
 * The single WebGL canvas for the whole experience.
 * Mobile-friendly: capped DPR, antialias, transparent so the DOM sky shows through.
 */
export default function TeddyStage({ scene, reduced, onReady }) {
  return (
    <div className="stage-canvas absolute inset-0 z-10" aria-hidden="true">
      <Canvas
        flat
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
        }}
        camera={{ fov: 32, position: [0, 0.45, 8.4], near: 0.1, far: 40 }}
        onCreated={({ gl }) => {
          gl.setClearColor(new THREE.Color(0x000000), 0);
          gl.outputColorSpace = THREE.SRGBColorSpace;
        }}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'none' }}
      >
        <Suspense fallback={null}>
          <World scene={scene} reduced={reduced} onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  );
}
