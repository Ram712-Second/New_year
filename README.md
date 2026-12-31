# New_year

**A Little Box of Happiness — Gouri's New Year 2027 surprise**

A six-scene, full-screen interactive New Year story: a hand-built 3D plush teddy (Three.js / React Three Fiber, no downloaded models), a night that turns from lavender bedroom → plum midnight fireworks → peach dawn, and a letter that ends in a teddy hug. Mobile-first, Vite + React, Tailwind, GSAP, canvas-confetti.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # preview the build
```

Deploys to Vercel as a static Vite app (`vercel.json` is included; framework preset **Vite**, build `npm run build`, output `dist`).

## What's inside

| Path | What it does |
|---|---|
| `src/config/greeting.js` | **All personal content**: her name, new year, every line of copy, final message, UI labels, audio levels. |
| `src/components/Teddy3D.jsx` | The one teddy. Spheres, capsules and two lathe-turned limb shapes, sheen plush material, glossy eyes with highlights, eyelids by scale, 4 swappable mouths, blush, collar bow, contact shadow, heart prop. Soft mitten hands with a single oval palm pad, and chubby plush feet with sole pads and toe beans. Every joint is a nested group exposed through refs. Idle breathing + random blinks live here. |
| `src/components/GiftBox.jsx` | Procedural gift box: base, hinged lid, lavender ribbon bands + bow, canvas-drawn “For Gouri” tag, inner glow, generous invisible tap target. |
| `src/components/World.jsx` / `TeddyStage.jsx` | The single WebGL canvas: lights (warm key, lavender fill, pink rim lights), stage, cloud bed, teddy, gift box. `dpr={[1, 1.5]}`, transparent, lazy-loaded. |
| `src/components/Background.jsx` | Three DOM skies that cross-fade, twinkling stars, balloons, and the moon that travels across the sky as the 6-scene progress indicator. |
| `src/components/Fireworks.jsx` | 2D-canvas fireworks engine behind the 3D layer: ambient bursts plus a particle firework that spells **GOURI** (text sampled from a canvas). |
| `src/components/UI.jsx` | Top bar (progress dots + always-visible mute), pill buttons, teddy's speech bubble (`SpeechBubble`, driven by `speech.say(text, place)`), floating hearts. |
| `src/components/Fallback.jsx` | Friendly no-WebGL page that still shows the whole letter + final message. |
| `src/anim/rig.js` | Shared refs to every 3D pivot, plus the gift/poke input routers. |
| `src/anim/TeddyAnimations.js` | Reusable choreography: `resetTeddy`, `wave`, `rubEyes`, `stretch`, `yawn`, `sneeze`, `wrongPawWave`, `fixEars`, `wobble`, `giggle`, `peekAndBonk`, `danceGroove`, `spinJump`, `openArms`, `holdHeart`, `present`… |
| `src/anim/GiftAnimations.js` | `resetGiftBox`, `bounceLid`, `shakeGift`, `untieRibbon`, `openLid`. |
| `src/scenes/Scene*.jsx` | One file per scene. Each owns a GSAP timeline (`useGSAP`), guards against repeat taps, and cleans up after itself. |
| `src/audio/sound.js` | Original synthesised sound: music-box loop + yawn, sneeze, pop, giggle, boing, bonk, thud, rattle, whoosh, sparkle, chime, firework, hug. Zero audio files. Does nothing until the first gesture. |
| `src/hooks/useReducedMotion.js` | Reactive `prefers-reduced-motion` hook. |
| `src/state/memory.js` | Tiny localStorage store (visits, hugs, tickles, hidden stars, scratched seal) with a `useMemory()` hook; no backend. |
| `src/components/ScratchSeal.jsx` | Canvas-based scratch-off heart seal on the letter card. |
| `src/dev/TeddyTest.jsx` | Dev-only teddy test screen: open **`/?test=teddy`** to check blink, wave, giggle and breathing on the teddy alone. |

## The story

1. **Sleeping** — teddy snoozes on a cloud bed, floating “z z z”. “Wake up Teddy”.
2. **Waking** — one eye, the other, eye rub, stretch, yawn, sneeze with a star burst, “OH! Gouri, you're here?!”, wrong-paw wave (looks at it, switches paws), “Wait… let me fix my ears.”, ears flop and snap back. “Okay, what's next?”
3. **Gift** — teddy waddles in carrying a huge pink box with a lavender bow, wobbles, drops it, dusts himself off and presents it proudly. Tag reads **For Gouri**. “Tap the gift to open it.”
4. **Opening** — tapping the gift brings her into this scene, where teddy looks at the box, gets confused, peeks and bonks the lid (the “stubborn gift” beat plays automatically, so only **two taps** are needed in total). The next tap: shake, ribbon unties, bow pops off, lid swings open, stars/hearts/confetti, and a warm light wash rises from the box and softly fills the screen into the next scene.
5. **Happy New Year 2027** — midnight, balloons, ambient fireworks, teddy dancing and spinning; one firework spells **GOURI**; headline and message arrive; “One last little surprise”.
6. **Letter** — dawn. Teddy holds a heart while the letter reveals line by line. “Give Teddy a hug” → letter slides away, arms open, he comes forward until he fills the screen, closes his eyes, hearts float up, final message + “Play again”.

## Notes

- **Poke = tickle:** when teddy is idle (after the waking sequence, on the New Year scene, and while holding the letter) tapping him makes him burst into a squirming tickle-laugh — paws fly to his cheeks, eyes squeeze shut, blush grows, ears flap — and a little speech bubble pops up. Each tap plays the next line from `greeting.tickle.lines` (“Don't tickle me!” → “Ayyeda, don't tickle me!” → “Ayyo, chirippikkalle!” → “Vayya vayya… don't tickle!”). Taps are ignored while a timed sequence is running; the hidden gift box no longer swallows those taps.
- **Manglish layer:** the fun beats get Teddy's little Manglish lines in the speech bubble — `greeting.manglish` holds “Ayyooo… njan urangi poyallo!” (waking), “Ente ears onnu adjust cheyyatte…” (ears), “Ithu ninakku aanu, kutta!” (gift), “Enthu patti? Onnum thorakkunnilla…” (stubborn lid), “Ayyada, kidilam!” (lid opens) and “Adipoli!” (GOURI firework). The letter ends with a playful P.S.: “Chaya kudikkan marannu poyittilla, alle?” (`greeting.scenes.letter.ps`). Bubbles are cleared on scene changes (`speech.hide()`).
- **Teddy remembers (localStorage):** visits, hugs, tickles and stars are saved on her device. On a return visit the sleeping scene says “Veendum vannallo!” in a bubble and offers **Skip to the surprise**; the final card shows a stamp like “Hug #3 · Visit 2 · ★ 2/3”; after a few tickles in one visit teddy begs “Vayya… ini nirthaamo?”, and after 4+ hugs the letter greets with “Iniyum oru hug?”. Clear site data to reset everything.
- **Hidden star hunt:** three tiny glowing stars hide across the story — on the cloud bed (Sleeping), above the gift (Gift), and beside the moon (New Year). Tapping one collects it (sparkle + the moon glows brighter + a ★ n/3 counter appears next to the progress dots). Find all three and the final card unlocks a golden **Star Collector!** note with a little secret.
- **He watches you:** teddy's eyes glance toward the pointer / finger while it moves, then drift back after a couple of seconds (eye rotation only — blinks, squints and all scene animations still work).
- **Scratch the heart seal:** the seal on the letter card is a real scratch-off — drag a finger/mouse over the pink foil (or press Enter/Space on it) to reveal a gold heart and a secret line from teddy. It stays scratched on later visits.
- **Date & time-aware greeting (her local clock):** the New Year scene shows a small eyebrow line — opened more than a day early → “A little early, but…”; on Dec 31 (within 24h of midnight) → a live countdown like “2027 in 3h 12m” (ticks every second in the last hour); if she keeps the page open across midnight it flips automatically and the sky gets extra fireworks; after midnight → “Good morning! / Good afternoon! / Good evening! / Still awake?”. Logic lives in `src/utils/newYearTime.js`.
- **3 · 2 · 1 beat:** just before the GOURI firework, big “3 → 2 → 1” numbers pop in the sky with a little blip each, then the firework blooms. Skipped for reduced motion.
- **Two taps to open:** the tap on the gift in scene 3 enters the Opening scene, where teddy's confused peek + lid bonk plays on its own; the following tap opens the box. Taps during any running sequence are ignored, and hidden buttons are not clickable.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, scene timelines collapse to their end states (the stubborn beat is skipped, so the gift opens on the first tap in Opening), the hug jump-cuts to the final pose, fireworks show a single static GOURI burst, and the letter is fully readable from the start. Audio still works.
- **Sound:** music and effects are generated with WebAudio after the first tap; the mute button is always available; everything works with sound off. Change levels in `greeting.audio`.
- **WebGL unavailable:** `App.jsx` detects WebGL before mounting the canvas and renders `Fallback.jsx` instead (friendly message + full letter).
- **Replay:** “Play again” resets to scene 1, clears fireworks/confetti, re-arms the gift, resets the teddy pose from the sleeping scene, and fades in via a soft lavender veil.
