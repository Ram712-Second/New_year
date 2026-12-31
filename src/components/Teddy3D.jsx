import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { rig, rigState, pokeInput } from '../anim/rig';

const SEG = 28;
const SIDES = [1, -1]; // +1 = right of screen, -1 = left

// Sole bean positions (relative to each foot paw sphere).
const FOOT_TOES = [
  [-0.033, 0.062, 0.116],
  [0.033, 0.062, 0.116],
  [-0.08, 0.038, 0.112],
  [0.08, 0.038, 0.112],
];

/** Softly tapered plush limb: rounded ends, gentle bulge. Axis along -Y, top at y = 0. */
function makeLimbGeometry({ length, rTop, rBot, bulge = 0.02, bulgePow = 1.3, radial = 24 }) {
  const pts = [];
  const cap = 7;
  const yStart = -length + rBot; // bottom equator
  const yEnd = -rTop; // top equator
  for (let i = 0; i <= cap; i += 1) {
    const a = (i / cap) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(0.0001, rBot * Math.sin(a)), yStart - rBot * Math.cos(a)));
  }
  const steps = 12;
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const r = rBot + (rTop - rBot) * t + bulge * Math.sin(Math.PI * Math.pow(t, bulgePow));
    pts.push(new THREE.Vector2(r, yStart + (yEnd - yStart) * t));
  }
  for (let i = 0; i <= cap; i += 1) {
    const a = (i / cap) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(0.0001, rTop * Math.cos(a)), yEnd + rTop * Math.sin(a)));
  }
  const geo = new THREE.LatheGeometry(pts, radial);
  geo.computeVertexNormals();
  return geo;
}

function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(20,10,42,0.6)');
  g.addColorStop(0.5, 'rgba(20,10,42,0.3)');
  g.addColorStop(1, 'rgba(20,10,42,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeHeartGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.35);
  s.bezierCurveTo(-0.05, -0.3, -0.5, 0.02, -0.5, 0.22);
  s.bezierCurveTo(-0.5, 0.46, -0.2, 0.52, 0, 0.3);
  s.bezierCurveTo(0.2, 0.52, 0.5, 0.46, 0.5, 0.22);
  s.bezierCurveTo(0.5, 0.02, 0.05, -0.3, 0, -0.35);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 2,
    curveSegments: 14,
  });
  geo.center();
  geo.scale(0.52, 0.52, 0.52);
  return geo;
}

function makeMaterials() {
  return {
    caramel: new THREE.MeshPhysicalMaterial({
      color: '#B87D58',
      roughness: 0.94,
      metalness: 0,
      sheen: 1,
      sheenColor: new THREE.Color('#FFD9C4'),
      sheenRoughness: 0.72,
    }),
    cream: new THREE.MeshPhysicalMaterial({
      color: '#FFEFD9',
      roughness: 0.92,
      metalness: 0,
      sheen: 0.8,
      sheenColor: new THREE.Color('#FFFFFF'),
      sheenRoughness: 0.8,
    }),
    pad: new THREE.MeshStandardMaterial({ color: '#F7D6BE', roughness: 0.92 }),
    pink: new THREE.MeshStandardMaterial({ color: '#F7A6BE', roughness: 0.85 }),
    ribbon: new THREE.MeshStandardMaterial({ color: '#F58FB4', roughness: 0.6 }),
    ribbonDeep: new THREE.MeshStandardMaterial({ color: '#E9789F', roughness: 0.55 }),
    eye: new THREE.MeshPhysicalMaterial({
      color: '#2B1914',
      roughness: 0.14,
      metalness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    }),
    highlight: new THREE.MeshBasicMaterial({ color: '#FFFFFF' }),
    highlightSoft: new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.82 }),
    brow: new THREE.MeshStandardMaterial({ color: '#6E4630', roughness: 0.9 }),
    nose: new THREE.MeshPhysicalMaterial({ color: '#3A211B', roughness: 0.32, clearcoat: 0.7 }),
    mouth: new THREE.MeshStandardMaterial({ color: '#4A2620', roughness: 0.7 }),
    tongue: new THREE.MeshStandardMaterial({ color: '#F58FB0', roughness: 0.7 }),
    teeth: new THREE.MeshStandardMaterial({ color: '#FFF8EE', roughness: 0.5 }),
    blush: new THREE.MeshBasicMaterial({
      color: '#FF8FB0',
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    }),
    heart: new THREE.MeshPhysicalMaterial({
      color: '#FF7FA5',
      roughness: 0.34,
      clearcoat: 0.8,
      clearcoatRoughness: 0.2,
      emissive: new THREE.Color('#FF3D7A'),
      emissiveIntensity: 0.14,
    }),
  };
}

export default function Teddy3D({ reduced = false }) {
  const M = useMemo(makeMaterials, []);
  const shadowTex = useMemo(makeShadowTexture, []);
  const heartGeo = useMemo(makeHeartGeometry, []);
  const legGeo = useMemo(() => makeLimbGeometry({ length: 0.42, rTop: 0.17, rBot: 0.15, bulge: 0.022 }), []);

  useEffect(
    () => () => {
      Object.values(M).forEach((m) => m.dispose());
      shadowTex.dispose();
      heartGeo.dispose();
      legGeo.dispose();
    },
    [M, shadowTex, heartGeo, legGeo]
  );

  // Breathing (idle) + random blinks. Skipped entirely for reduced motion.
  useEffect(() => {
    if (reduced) return undefined;
    let killed = false;
    let blinkTimer = null;
    let blinkTl = null;

    // gentle chest breathing
    const breathTl = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } });
    if (rig.breath.current) {
      breathTl.to(rig.breath.current.scale, { y: 1.032, x: 1.012, duration: 1.9 }, 0);
      breathTl.to(rig.breath.current.position, { y: 0.012, duration: 1.9 }, 0);
    }

    const scheduleBlink = () => {
      if (killed) return;
      blinkTimer = gsap.delayedCall(1.6 + Math.random() * 3.1, () => {
        if (killed) return;
        const eL = rig.eyeL.current;
        const eR = rig.eyeR.current;
        if (!rigState.eyesOpen || !rigState.awake || !eL || !eR) {
          scheduleBlink();
          return;
        }
        blinkTl = gsap
          .timeline({ onComplete: scheduleBlink })
          .to([eL.scale, eR.scale], { y: 0.1, duration: 0.075, ease: 'power2.in', overwrite: true })
          .to([eL.scale, eR.scale], {
            y: () => (rigState.eyesOpen ? 1 : 0.08),
            duration: 0.14,
            ease: 'power2.out',
            overwrite: true,
          });
      });
    };
    scheduleBlink();

    return () => {
      killed = true;
      breathTl.kill();
      if (blinkTimer) blinkTimer.kill();
      if (blinkTl) blinkTl.kill();
    };
  }, [reduced]);

  // He watches you: teddy's eyes glance toward the pointer / finger, then drift back.
  useEffect(() => {
    if (reduced) return undefined;
    const eL = rig.eyeL.current;
    const eR = rig.eyeR.current;
    if (!eL || !eR) return undefined;

    let idleTimer = null;
    const look = (clientX, clientY) => {
      const nx = Math.max(-1, Math.min(1, (clientX / window.innerWidth - 0.5) * 2.2));
      const ny = Math.max(-1, Math.min(1, (clientY / window.innerHeight - 0.36) * 2.4));
      gsap.to([eL.rotation, eR.rotation], {
        y: nx * 0.22,
        x: ny * 0.15,
        duration: 0.45,
        ease: 'power3.out',
        overwrite: 'auto',
      });
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        gsap.to([eL.rotation, eR.rotation], {
          y: 0,
          x: 0,
          duration: 0.9,
          ease: 'sine.inOut',
          overwrite: 'auto',
        });
      }, 2600);
    };
    const onMove = (e) => look(e.clientX, e.clientY);
    const onDown = (e) => look(e.clientX, e.clientY);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.clearTimeout(idleTimer);
      gsap.killTweensOf([eL.rotation, eR.rotation]);
    };
  }, [reduced]);

  const handlePoke = (e) => {
    e.stopPropagation();
    if (pokeInput.onPoke) pokeInput.onPoke();
  };

  return (
    <group ref={rig.root} name="teddy">
      {/* soft contact shadow */}
      <mesh ref={rig.shadow} rotation-x={-Math.PI / 2} position={[0, -0.93, 0.05]} renderOrder={-2}>
        <planeGeometry args={[2.7, 1.9]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      {/* (2) legs — hip pivots: chubby plush legs with proper paw pads and toe beans */}
      {SIDES.map((s) => (
        <group key={`leg-${s}`} ref={s === 1 ? rig.legR : rig.legL} position={[s * 0.28, -0.6, 0.04]}>
          <group position={[0, -0.02, -0.02]}>
            {/* thigh tucked into the torso */}
            <mesh position={[s * 0.004, 0, -0.015]} material={M.caramel}>
              <sphereGeometry args={[0.19, SEG, 22]} />
            </mesh>
            {/* softly tapered leg pointing forward */}
            <mesh geometry={legGeo} material={M.caramel} rotation-x={-Math.PI / 2} />
            {/* foot paw */}
            <group position={[s * 0.006, -0.03, 0.36]}>
              <mesh scale={[1, 0.92, 0.84]} material={M.caramel}>
                <sphereGeometry args={[0.175, SEG, 22]} />
              </mesh>
              {/* sole pad */}
              <mesh position={[0, -0.05, 0.124]} scale={[0.95, 1.05, 0.34]} material={M.pad}>
                <sphereGeometry args={[0.098, 22, 16]} />
              </mesh>
              {/* toe beans */}
              {FOOT_TOES.map((p, i) => (
                <mesh key={i} position={p} scale={[1, 1.15, 0.5]} material={M.pad}>
                  <sphereGeometry args={[0.032, 16, 12]} />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      ))}

      {/* (3) breathing torso + cream belly */}
      <group ref={rig.breath}>
        <mesh ref={rig.body} position={[0, -0.24, 0]} scale={[0.62, 0.68, 0.55]} material={M.caramel}>
          <sphereGeometry args={[1, 48, 36]} />
        </mesh>
        <mesh position={[0, -0.22, 0.25]} scale={[0.43, 0.48, 0.33]} material={M.cream}>
          <sphereGeometry args={[1, 48, 32]} />
        </mesh>
      </group>

      {/* pink ribbon collar + bow at the neck */}
      <group position={[0, 0.33, 0.03]}>
        <mesh rotation-x={1.46} scale={[1.02, 1, 0.95]} material={M.ribbon}>
          <torusGeometry args={[0.36, 0.05, 10, 28]} />
        </mesh>
      </group>
      <group position={[0, 0.3, 0.4]}>
        <mesh position={[-0.115, 0.01, 0]} rotation-z={0.35} scale={[1.15, 0.72, 0.42]} material={M.ribbon}>
          <sphereGeometry args={[0.1, 20, 14]} />
        </mesh>
        <mesh position={[0.115, 0.01, 0]} rotation-z={-0.35} scale={[1.15, 0.72, 0.42]} material={M.ribbon}>
          <sphereGeometry args={[0.1, 20, 14]} />
        </mesh>
        <mesh position={[0, 0, 0.035]} scale={[1, 1, 0.8]} material={M.ribbonDeep}>
          <sphereGeometry args={[0.06, 18, 12]} />
        </mesh>
        <mesh position={[-0.06, -0.125, 0.005]} rotation-z={0.42} material={M.ribbon}>
          <capsuleGeometry args={[0.034, 0.1, 6, 10]} />
        </mesh>
        <mesh position={[0.06, -0.125, 0.005]} rotation-z={-0.42} material={M.ribbon}>
          <capsuleGeometry args={[0.034, 0.1, 6, 10]} />
        </mesh>
      </group>

      {/* (4) arms — shoulder pivots: the same soft arms, ending in clean mitten paws with one oval pad */}
      {SIDES.map((s) => (
        <group key={`arm-${s}`} ref={s === 1 ? rig.armR : rig.armL} position={[s * 0.5, 0.16, 0.03]}>
          <mesh position={[s * 0.1, -0.22, 0.06]} rotation-z={s * 0.32} material={M.caramel}>
            <capsuleGeometry args={[0.145, 0.26, 8, 16]} />
          </mesh>
          {/* mitten paw */}
          <group position={[s * 0.184, -0.472, 0.06]}>
            <mesh scale={[0.97, 1, 0.95]} material={M.caramel}>
              <sphereGeometry args={[0.146, SEG, 22]} />
            </mesh>
            {/* single soft palm pad */}
            <mesh position={[0, -0.018, 0.122]} scale={[0.78, 1.0, 0.3]} material={M.pad}>
              <sphereGeometry args={[0.08, 22, 16]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* (5) head — neck pivot (child parts are relative to the neck) */}
      <group ref={rig.head} position={[0, 0.42, 0]}>
        <mesh position={[0, 0.36, 0]} scale={[1, 0.93, 0.9]} material={M.caramel}>
          <sphereGeometry args={[0.56, 32, 24]} />
        </mesh>

        {/* ears */}
        <group ref={rig.earL} position={[-0.4, 0.72, 0]}>
          <mesh position={[-0.09, 0.06, 0]} scale={[1, 1, 0.6]} material={M.caramel}>
            <sphereGeometry args={[0.18, 22, 16]} />
          </mesh>
          <mesh position={[-0.09, 0.055, 0.075]} scale={[1, 1, 0.35]} material={M.pink}>
            <sphereGeometry args={[0.11, 18, 12]} />
          </mesh>
        </group>
        <group ref={rig.earR} position={[0.4, 0.72, 0]}>
          <mesh position={[0.09, 0.06, 0]} scale={[1, 1, 0.6]} material={M.caramel}>
            <sphereGeometry args={[0.18, 22, 16]} />
          </mesh>
          <mesh position={[0.09, 0.055, 0.075]} scale={[1, 1, 0.35]} material={M.pink}>
            <sphereGeometry args={[0.11, 18, 12]} />
          </mesh>
        </group>

        {/* eyes */}
        <group ref={rig.eyeL} position={[-0.21, 0.43, 0.452]}>
          <mesh scale={[1, 1.16, 0.6]} material={M.eye}>
            <sphereGeometry args={[0.1, 24, 18]} />
          </mesh>
          <mesh position={[0.032, 0.05, 0.058]} material={M.highlight}>
            <sphereGeometry args={[0.032, 12, 10]} />
          </mesh>
          <mesh position={[-0.03, -0.035, 0.06]} material={M.highlightSoft}>
            <sphereGeometry args={[0.014, 10, 8]} />
          </mesh>
        </group>
        <group ref={rig.eyeR} position={[0.21, 0.43, 0.452]}>
          <mesh scale={[1, 1.16, 0.6]} material={M.eye}>
            <sphereGeometry args={[0.1, 24, 18]} />
          </mesh>
          <mesh position={[0.032, 0.05, 0.058]} material={M.highlight}>
            <sphereGeometry args={[0.032, 12, 10]} />
          </mesh>
          <mesh position={[-0.03, -0.035, 0.06]} material={M.highlightSoft}>
            <sphereGeometry args={[0.014, 10, 8]} />
          </mesh>
        </group>

        {/* eyebrows */}
        <group ref={rig.browL} position={[-0.21, 0.62, 0.405]} rotation-z={0.18}>
          <mesh rotation-z={Math.PI / 2} material={M.brow}>
            <capsuleGeometry args={[0.024, 0.1, 5, 10]} />
          </mesh>
        </group>
        <group ref={rig.browR} position={[0.21, 0.62, 0.405]} rotation-z={-0.18}>
          <mesh rotation-z={Math.PI / 2} material={M.brow}>
            <capsuleGeometry args={[0.024, 0.1, 5, 10]} />
          </mesh>
        </group>

        {/* cream muzzle + nose */}
        <mesh position={[0, 0.26, 0.43]} scale={[0.95, 0.72, 0.68]} material={M.cream}>
          <sphereGeometry args={[0.26, SEG, 20]} />
        </mesh>
        <mesh position={[0, 0.335, 0.585]} scale={[1.18, 0.8, 0.75]} material={M.nose}>
          <sphereGeometry args={[0.072, 18, 14]} />
        </mesh>

        {/* swappable mouths */}
        <group ref={rig.mouthSmile} position={[0, 0.2, 0.6]}>
          <mesh rotation-z={Math.PI} material={M.mouth}>
            <torusGeometry args={[0.078, 0.019, 8, 20, Math.PI]} />
          </mesh>
        </group>
        <group ref={rig.mouthO} position={[0, 0.2, 0.6]} scale={0.001}>
          <mesh scale={[0.95, 1.15, 0.4]} material={M.mouth}>
            <sphereGeometry args={[0.05, 16, 12]} />
          </mesh>
        </group>
        <group ref={rig.mouthYawn} position={[0, 0.185, 0.598]} scale={0.001}>
          <mesh scale={[1, 1.18, 0.38]} material={M.mouth}>
            <sphereGeometry args={[0.095, 20, 14]} />
          </mesh>
          <mesh position={[0, -0.028, 0.026]} scale={[1, 0.62, 0.5]} material={M.tongue}>
            <sphereGeometry args={[0.055, 16, 12]} />
          </mesh>
        </group>
        <group ref={rig.mouthGrin} position={[0, 0.212, 0.598]} scale={0.001}>
          <mesh scale={[1.42, 0.72, 0.36]} material={M.mouth}>
            <sphereGeometry args={[0.1, 20, 14]} />
          </mesh>
          <mesh position={[0, 0.036, 0.03]} material={M.teeth}>
            <boxGeometry args={[0.15, 0.036, 0.02]} />
          </mesh>
        </group>

        {/* blush */}
        <mesh ref={rig.blushL} position={[-0.345, 0.285, 0.37]} rotation-y={-0.6} scale={[1, 0.68, 0.24]} material={M.blush}>
          <sphereGeometry args={[0.1, 16, 12]} />
        </mesh>
        <mesh ref={rig.blushR} position={[0.345, 0.285, 0.37]} rotation-y={0.6} scale={[1, 0.68, 0.24]} material={M.blush}>
          <sphereGeometry args={[0.1, 16, 12]} />
        </mesh>
      </group>

      {/* heart-shaped letter prop, held in front */}
      <group ref={rig.heart} position={[0, -0.02, 0.58]} scale={0}>
        <mesh geometry={heartGeo} material={M.heart} rotation-x={-0.12} />
      </group>

      {/* invisible poke target */}
      <mesh position={[0, 0.2, 0.15]} onPointerDown={handlePoke}>
        <sphereGeometry args={[1.18, 10, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
