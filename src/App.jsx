import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Heart } from 'lucide-react';
import greeting from './config/greeting';
import Background from './components/Background';
import { SpeechBubble, TopBar } from './components/UI';
import Fallback from './components/Fallback';
import useReducedMotion from './hooks/useReducedMotion';
import sound from './audio/sound';
import SceneSleeping from './scenes/SceneSleeping';
import SceneWaking from './scenes/SceneWaking';
import SceneGift from './scenes/SceneGift';
import SceneOpening from './scenes/SceneOpening';
import SceneNewYear from './scenes/SceneNewYear';
import SceneLetter from './scenes/SceneLetter';
import { giftInput, speech } from './anim/rig';
import { fireworks } from './components/Fireworks';

const TeddyStage = lazy(() => import('./components/TeddyStage'));
const TeddyTest = lazy(() => import('./dev/TeddyTest'));

const SCENES = [SceneSleeping, SceneWaking, SceneGift, SceneOpening, SceneNewYear, SceneLetter];

function detectWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
    return !!gl;
  } catch {
    return false;
  }
}

export default function App() {
  const reduced = useReducedMotion();
  const params = useRef(
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams()
  ).current;
  const isTest = useRef(params.get('test') === 'teddy').current;
  // optional deep start for testing: /?start=3
  const startAt = useRef(
    Math.max(0, Math.min(5, Number.parseInt(params.get('start') || '0', 10) || 0))
  ).current;

  const [webgl, setWebgl] = useState(null);
  const [scene, setScene] = useState(startAt);
  const [stageReady, setStageReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const [flashKey, setFlashKey] = useState(0);
  const [veilOn, setVeilOn] = useState(false);
  const [veilKey, setVeilKey] = useState(0);
  const [replayKey, setReplayKey] = useState(0);

  const sceneRef = useRef(startAt);
  const mutedRef = useRef(false);
  const timers = useRef([]);

  // WebGL support check (only in the real experience)
  useEffect(() => {
    if (isTest) return;
    setWebgl(detectWebGL());
  }, [isTest]);

  // Nothing plays before the first tap: we only *unlock* audio on the first gesture.
  useEffect(() => {
    if (isTest) return undefined;
    const unlock = () => sound.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [isTest]);

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      sound.stopMusic();
    },
    []
  );

  const onReady = useCallback(() => setStageReady(true), []);

  const goNext = useCallback(() => {
    if (speech.hide) speech.hide();
    const next = Math.min(SCENES.length - 1, sceneRef.current + 1);
    sceneRef.current = next;
    if (next === 4) setFlashKey((k) => k + 1);
    setScene(next);
  }, []);

  const skipToLetter = useCallback(() => {
    if (speech.hide) speech.hide();
    sceneRef.current = 5;
    setScene(5);
  }, []);

  const handleReplay = useCallback(() => {
    if (speech.hide) speech.hide();
    if (fireworks.clear) fireworks.clear();
    try {
      confetti.reset();
    } catch {
      /* ignore */
    }
    giftInput.armed = false;
    giftInput.onTap = null;
    sceneRef.current = 0;
    setScene(0);
    setFlashKey(0);
    setReplayKey((k) => k + 1);
    setVeilOn(true);
    setVeilKey((k) => k + 1);
    timers.current.push(
      window.setTimeout(() => {
        setVeilOn(false);
      }, 800)
    );
  }, []);

  const toggleMute = useCallback(() => {
    sound.unlock();
    const next = !mutedRef.current;
    mutedRef.current = next;
    sound.setMuted(next);
    setMuted(next);
  }, []);

  if (isTest) {
    return (
      <Suspense fallback={<div className="stage bg-bedroom" />}>
        <TeddyTest />
      </Suspense>
    );
  }

  if (webgl === false) {
    return <Fallback />;
  }

  const ready = webgl === true && stageReady;
  const Current = SCENES[scene];
  const dawn = scene === 5;

  return (
    <div className={`stage ${dawn ? 'is-dawn' : ''}`}>
      <Background scene={scene} reduced={reduced} />

      <Suspense fallback={null}>
        <TeddyStage scene={scene} reduced={reduced} onReady={onReady} />
      </Suspense>

      {ready && (
        <Current
          key={`${scene}-${replayKey}`}
          reduced={reduced}
          onNext={goNext}
          onReplay={handleReplay}
          onSkip={skipToLetter}
        />
      )}

      <SpeechBubble reduced={reduced} />

      <TopBar scene={scene} muted={muted} onToggleMute={toggleMute} />

      {scene === 4 && <div key={`flash-${flashKey}`} className="flash" aria-hidden="true" />}
      {veilOn && <div key={`veil-${veilKey}`} className="veil" aria-hidden="true" />}

      {!ready && (
        <div
          className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-4"
          style={{ background: 'linear-gradient(180deg, #3d2c66 0%, #5a4488 100%)' }}
          role="status"
          aria-live="polite"
        >
          <div className="relative flex h-16 w-16 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-pink/30" />
            <Heart size={30} className="relative text-pink" fill="currentColor" strokeWidth={0} />
          </div>
          <p className="font-heading text-base font-medium text-cream/90">{greeting.ui.loading}</p>
        </div>
      )}
    </div>
  );
}
