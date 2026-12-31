# A Little Box of Happiness: Gouri's New Year 2027 surprise

Act as a senior creative frontend developer and motion designer. Build a polished, interactive New Year surprise website for my special friend **Gouri**. It should feel like a short animated movie that she takes part in, not a greeting card or landing page. Build the complete working experience, not a basic UI.

## Stack
React + Vite, JavaScript, Tailwind CSS, GSAP with `@gsap/react` (no Framer Motion), Three.js with React Three Fiber and drei, canvas-confetti, Lucide React. Frontend only: no backend, database, auth or paid APIs. `npm run dev` and `npm run build` must work, and it must deploy to Vercel.

## The teddy (3D, built in code)
Build one 3D teddy with Three.js, `@react-three/fiber` and `@react-three/drei`. No downloaded models. Use it in every scene from a single `Teddy3D` component.

- **Shape:** spheres and capsules. A big head, small rounded ears with pink insides, a cream muzzle and belly, short arms and legs, a tiny nose, a small mouth, pink blush cheeks and a pink ribbon at the neck.
- **Face:** large glossy dark-brown eyes with white highlights, eyelids or a scale effect for blinking, eyebrows, and swappable mouths (smile, yawn, "o", big grin).
- **Material:** caramel `#B87D58` with a soft, matte plush look (`meshStandardMaterial` or `meshPhysicalMaterial` with sheen), warm key light, pink rim light and a soft contact shadow.
- **Rig:** nested groups with pivots at the neck, ear bases, shoulders and hips, exposed through refs so GSAP can animate rotation, position and scale.

First build the teddy alone with a test screen for blink and wave. Make him look right before building the scenes.

Personality: innocent, clumsy, a little mischievous, affectionate. It blinks at random intervals and breathes when idle.

Funny surprises (each once, never blocking progress):
- **Sneeze:** a tiny sneeze blows a few stars away, then it looks embarrassed.
- **Wrong paw:** it waves with one paw, looks at it, and switches to the other.
- **Wobble:** it loses balance and windmills its arms.
- **Stubborn gift:** the first tap does nothing. Teddy looks confused, peeks at the box and bonks the lid. The second tap opens it.
- **Poke:** tapping Teddy makes it giggle and cover its cheeks.

## Look
One night that changes as the story moves: dusky lavender bedroom, then deep plum midnight for the fireworks, then warm peach dawn for the letter. The moon travels across the sky and doubles as the progress indicator.

Colours: pink `#F8DCE8`, lavender `#E7DFFC`, cream `#FFF5E9`, peach `#FFDCCB`, plum `#59435F`, midnight `#2B1B45`. Fonts: Fredoka for headings, Quicksand for body. Keep UI minimal so Teddy stays the focus.

## Story (six full-screen scenes, no scrolling)
1. **Sleeping.** Teddy sleeps on a cloud bed. "Psst, Gouri… someone has a surprise for you." Button: "Wake up Teddy".
2. **Waking.** One eye, then the other, rubbing, stretching, yawn, sneeze, wrong-paw wave. "OH! Gouri, you're here?!" then "Wait… let me fix my ears." Button: "Okay, what's next?"
3. **Gift.** Teddy struggles in with a huge pink box and lavender bow, wobbles, drops it, then presents it proudly. A tag reads "For Gouri". "Tap the gift to open it."
4. **Opening.** Stubborn first tap, then shake, ribbon unties, lid swings open, light, stars, hearts, confetti. The light fills the screen and becomes the next scene.
5. **Happy New Year 2027.** Fireworks, balloons, Teddy dancing and spinning. One firework spells "GOURI". "May this year bring you a million reasons to smile." Button: "One last little surprise".
6. **Letter.** Teddy holds a heart-shaped letter that reveals line by line:

> Hey Gouri!
> I hope this new year brings you endless happiness, beautiful memories, unexpected adventures and countless reasons to smile.
> Never stop being your amazing self.
> And whenever life gets a little difficult, remember that you're stronger than you think.
> Sending you the biggest teddy hug ever!
> Happy New Year 2027!

Button: "Give Teddy a hug". Teddy opens its arms, comes forward until it fills the screen, closes its eyes, and hearts float up. Final message: "Gouri, you're officially hugged. Happy New Year, from me and Teddy." Then "Play again".

Keep her name, the sender's name and all messages in `src/config/greeting.js`.

## Animation
Use a GSAP timeline per scene, with reusable functions in `TeddyAnimations.js`. For the teddy, animate 3D rotation, position and scale through refs, not React state. For the page, animate transforms and opacity. Use spring-like easing with a little squash and anticipation. Clean up with `useGSAP`, ignore repeat taps while a sequence plays, and respect `prefers-reduced-motion`.

## Mobile first
Most viewing will be a WhatsApp link on a phone. Use `100dvh`, safe-area padding, `clamp()` type and large tap targets. No overflow or scrolling, and text never covers Teddy. Test at 360px wide, then give desktop a roomier layout.

Keep 3D smooth on phones: one canvas, capped pixel ratio (`dpr={[1, 1.5]}`), low-polygon geometry and lazy loading. If WebGL is unavailable, show a friendly message with the letter.

## Sound
Optional soft original or free-licensed music, plus yawn, sneeze, pop, gift and fireworks sounds. Nothing plays before her first tap, a mute button is always visible, and everything works without audio.

## Structure
`components/` (Teddy, GiftBox, Background, UI), `scenes/` (one file per scene), `hooks/`, `config/`, `styles/`.

## Before you finish
Check that every button and transition works, replay resets everything, there are no console errors, and it stays smooth on a mid-range phone.
