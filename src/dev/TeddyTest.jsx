import React, { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { Eye, Hand, Laugh, RotateCcw } from 'lucide-react';
import Teddy3D from '../components/Teddy3D';
import { resetTeddy, tickle, wave } from '../anim/TeddyAnimations';
import { rig, rigState, pokeInput, speech } from '../anim/rig';
import { PillButton, SpeechBubble } from '../components/UI';
import sound from '../audio/sound';
import greeting from '../config/greeting';

/**
 * Dev-only test screen for the 3D teddy himself: /?test=teddy
 * Check blink, wave, giggle and the idle breathing before trusting the scenes.
 */
export default function TeddyTest() {
  const busy = useRef(false);
  const tweens = useRef([]);
  const [mood, setMood] = useState('idle');

  useEffect(() => {
    let cancelled = false;
    let poll = 0;
    let tlRef = null;

    const poke = () => {
      if (busy.current) return;
      busy.current = true;
      setMood('tickle');
      sound.play('giggle');
      if (speech.say) speech.say(greeting.tickle.line, 'low');
      const tl = gsap.timeline({
        onComplete: () => {
          busy.current = false;
          setMood('idle');
        },
      });
      tickle(tl, 0);
      tl.call(() => sound.play('giggle'), null, 0.74);
      tweens.current.push(tl);
    };

    // The R3F root mounts asynchronously — wait until the refs exist.
    const init = () => {
      if (cancelled) return;
      if (!rig.root.current) {
        poll = window.setTimeout(init, 80);
        return;
      }
      rigState.awake = true;
      rigState.eyesOpen = true;
      resetTeddy();
      pokeInput.onPoke = poke;
      setMood('idle');
    };
    init();

    return () => {
      cancelled = true;
      window.clearTimeout(poll);
      pokeInput.onPoke = null;
      if (tlRef) tlRef.kill();
      tweens.current.forEach((t) => t.kill());
      tweens.current = [];
    };
  }, []);

  const run = (build, label) => {
    if (busy.current) return;
    busy.current = true;
    setMood(label);
    const tl = gsap.timeline({
      onComplete: () => {
        busy.current = false;
        setMood('idle');
      },
    });
    build(tl);
    tweens.current.push(tl);
  };

  const doWave = () => run((tl) => wave(tl, 0, 'R', { cycles: 3, dur: 1.2 }), 'wave');
  const doBlink = () =>
    run((tl) => {
      const eL = rig.eyeL.current;
      const eR = rig.eyeR.current;
      tl.to([eL.scale, eR.scale], { y: 0.08, duration: 0.09, ease: 'power2.in' }, 0.05);
      tl.to([eL.scale, eR.scale], { y: 1, duration: 0.16, ease: 'power2.out' }, 0.16);
    }, 'blink');
  const doTickle = () => {
    if (busy.current) return;
    sound.play('giggle');
    if (speech.say) speech.say(greeting.tickle.line, 'low');
    run((tl) => {
      tickle(tl, 0.05);
      tl.call(() => sound.play('giggle'), null, 0.8);
    }, 'tickle');
  };
  const doReset = () => {
    if (busy.current) return;
    resetTeddy();
    rigState.awake = true;
  };

  return (
    <div className="stage bg-bedroom">
      <div className="absolute inset-0 z-10">
        <Canvas
          flat
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true }}
          camera={{ fov: 32, position: [0, 0.45, 8.4], near: 0.1, far: 40 }}
          onCreated={({ gl }) => gl.setClearColor(new THREE.Color(0x000000), 0)}
        >
          <ambientLight intensity={1.05} color="#FFF1E6" />
          <directionalLight position={[3.2, 5, 4.6]} intensity={2.1} color="#FFF0DE" />
          <directionalLight position={[-3.6, 2.4, 2.4]} intensity={0.65} color="#E7DFFC" />
          <pointLight position={[-2.7, 1.8, -1.4]} intensity={16} distance={10} decay={2} color="#FF8FBF" />
          <pointLight position={[2.6, 0.8, -1.6]} intensity={12} distance={10} decay={2} color="#FFB0D0" />
          <group position={[0, -0.18, 0]} scale={0.92}>
            <Teddy3D />
          </group>
        </Canvas>
      </div>

      <div className="ui">
        <div className="copy copy--mid">
          <p className="eyebrow">Teddy test screen</p>
          <h1 className="title">{mood === 'idle' ? 'Blink, breathe, wave.' : `Playing: ${mood}`}</h1>
        </div>
        <div className="bottom">
          <p className="hint">Tap Teddy to tickle him.</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <PillButton icon={Hand} onClick={doWave}>
              Wave
            </PillButton>
            <PillButton className="btn-plum" icon={Eye} onClick={doBlink}>
              Blink
            </PillButton>
            <PillButton className="btn-plum" icon={Laugh} onClick={doTickle}>
              Tickle
            </PillButton>
            <PillButton className="btn-ghost" icon={RotateCcw} onClick={doReset}>
              Reset
            </PillButton>
          </div>
        </div>
      </div>

      <SpeechBubble />
    </div>
  );
}
