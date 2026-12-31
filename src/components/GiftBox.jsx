import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { giftRig, tapGift } from '../anim/rig';
import greeting from '../config/greeting';

function makeTagTexture(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 224;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const draw = () => {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 224);
    // tag body
    const r = 44;
    ctx.beginPath();
    ctx.moveTo(r + 18, 14);
    ctx.lineTo(512 - r, 14);
    ctx.quadraticCurveTo(512 - 14, 14, 512 - 14, 14 + r);
    ctx.lineTo(512 - 14, 224 - 14 - r);
    ctx.quadraticCurveTo(512 - 14, 224 - 14, 512 - 14 - r, 224 - 14);
    ctx.lineTo(r + 18, 224 - 14);
    ctx.quadraticCurveTo(14, 224 - 14, 14, 224 - 14 - r);
    ctx.lineTo(14, 14 + r);
    ctx.quadraticCurveTo(14, 14, r + 18, 14);
    ctx.closePath();
    ctx.fillStyle = '#FFF6E9';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#F8DCE8';
    ctx.stroke();
    // hole
    ctx.beginPath();
    ctx.arc(62, 62, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#F290B4';
    ctx.fill();
    // string
    ctx.beginPath();
    ctx.moveTo(62, 62);
    ctx.quadraticCurveTo(34, 30, 8, 40);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#E7DFFC';
    ctx.stroke();
    // text
    ctx.fillStyle = '#59435F';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 84px Fredoka, Quicksand, system-ui, sans-serif';
    ctx.fillText(text, 285, 128);
    tex.needsUpdate = true;
  };

  draw();
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(draw).catch(() => {});
  }
  return { tex, draw };
}

function makeBoxShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, 'rgba(20,10,42,0.55)');
  g.addColorStop(0.55, 'rgba(20,10,42,0.26)');
  g.addColorStop(1, 'rgba(20,10,42,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export default function GiftBox({ visible = false }) {
  const tagText = greeting.scenes.gift.tag;

  const M = useMemo(
    () => ({
      box: new THREE.MeshStandardMaterial({ color: '#F290B4', roughness: 0.58, metalness: 0 }),
      lid: new THREE.MeshStandardMaterial({ color: '#F7A4C2', roughness: 0.55, metalness: 0 }),
      ribbon: new THREE.MeshStandardMaterial({ color: '#C3ADF7', roughness: 0.5, metalness: 0 }),
      ribbonDeep: new THREE.MeshStandardMaterial({ color: '#A68CEC', roughness: 0.5, metalness: 0 }),
      glow: new THREE.MeshBasicMaterial({
        color: '#FFF4D2',
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        toneMapped: false,
      }),
    }),
    []
  );

  const tag = useMemo(() => makeTagTexture(tagText), [tagText]);
  const shadowTex = useMemo(makeBoxShadowTexture, []);

  useEffect(
    () => () => {
      Object.values(M).forEach((m) => m.dispose());
      tag.tex.dispose();
      shadowTex.dispose();
    },
    [M, tag, shadowTex]
  );

  const handleTap = (e) => {
    e.stopPropagation();
    tapGift();
  };

  const setCursor = (cur) => {
    if (typeof document !== 'undefined') document.body.style.cursor = cur;
  };

  return (
    <group ref={giftRig.root} position={[0.34, -0.55, 0.86]} visible={visible}>
      {/* soft contact shadow */}
      <mesh ref={giftRig.shadow} rotation-x={-Math.PI / 2} position={[0.04, -0.49, 0.04]} renderOrder={-1}>
        <planeGeometry args={[2.25, 2.05]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      {/* base */}
      <mesh material={M.box}>
        <boxGeometry args={[1.3, 0.95, 1.15]} />
      </mesh>

      {/* glowing light hidden inside */}
      <mesh ref={giftRig.glow} position={[0, 0.3, 0]} scale={0.001} material={M.glow}>
        <sphereGeometry args={[0.5, 20, 14]} />
      </mesh>

      {/* ribbon bands on the base */}
      <mesh ref={giftRig.bandV} material={M.ribbon}>
        <boxGeometry args={[0.2, 0.97, 1.17]} />
      </mesh>
      <mesh ref={giftRig.bandH} material={M.ribbon}>
        <boxGeometry args={[1.32, 0.97, 0.2]} />
      </mesh>

      {/* lid — hinged at the back top edge */}
      <group ref={giftRig.lid} position={[0, 0.475, -0.575]}>
        <mesh position={[0, 0.11, 0.635]} material={M.lid}>
          <boxGeometry args={[1.42, 0.22, 1.27]} />
        </mesh>
        <mesh ref={giftRig.lidBandV} position={[0, 0.11, 0.635]} material={M.ribbon}>
          <boxGeometry args={[0.2, 0.24, 1.29]} />
        </mesh>
        <mesh ref={giftRig.lidBandH} position={[0, 0.11, 0.635]} material={M.ribbon}>
          <boxGeometry args={[1.44, 0.24, 0.2]} />
        </mesh>

        {/* lavender bow */}
        <group ref={giftRig.bow} position={[0, 0.24, 0.635]}>
          <mesh
            ref={giftRig.bowL}
            position={[-0.21, 0.09, 0.01]}
            rotation={[0, 0.55, 0.5]}
            scale={[1.12, 0.82, 1]}
            material={M.ribbon}
          >
            <torusGeometry args={[0.15, 0.058, 10, 22]} />
          </mesh>
          <mesh
            ref={giftRig.bowR}
            position={[0.21, 0.09, 0.01]}
            rotation={[0, -0.55, -0.5]}
            scale={[1.12, 0.82, 1]}
            material={M.ribbon}
          >
            <torusGeometry args={[0.15, 0.058, 10, 22]} />
          </mesh>
          <mesh ref={giftRig.knot} position={[0, 0.05, 0.06]} scale={[1, 1, 0.9]} material={M.ribbonDeep}>
            <sphereGeometry args={[0.09, 18, 14]} />
          </mesh>
          <mesh position={[-0.13, -0.19, 0.03]} rotation-z={0.5} material={M.ribbonDeep}>
            <capsuleGeometry args={[0.058, 0.22, 6, 12]} />
          </mesh>
          <mesh position={[0.13, -0.19, 0.03]} rotation-z={-0.5} material={M.ribbonDeep}>
            <capsuleGeometry args={[0.058, 0.22, 6, 12]} />
          </mesh>
        </group>
      </group>

      {/* gift tag */}
      <mesh ref={giftRig.tag} position={[0.3, 0.13, 0.588]} rotation-z={-0.06}>
        <planeGeometry args={[0.64, 0.28]} />
        <meshBasicMaterial map={tag.tex} transparent toneMapped={false} />
      </mesh>

      {/* generous invisible tap target — only raycastable while the box is actually on screen */}
      <mesh
        ref={giftRig.hit}
        position={[0.05, 0.25, 0.2]}
        raycast={visible ? THREE.Mesh.prototype.raycast : () => null}
        onPointerDown={handleTap}
        onPointerOver={(e) => {
          e.stopPropagation();
          setCursor('pointer');
        }}
        onPointerOut={() => setCursor('auto')}
      >
        <sphereGeometry args={[1.05, 10, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
