// Everything personal lives here — change these and the whole experience follows.
const herName = 'Gouri';
const senderName = 'me'; // signed in the final message: "from me and Teddy"
const newYear = 2027;

const greeting = {
  herName,
  senderName,
  newYear,

  scenes: {
    sleeping: {
      title: `Psst, ${herName}… someone has a surprise for you.`,
      button: 'Wake up Teddy',
    },
    waking: {
      arrived: `OH! ${herName}, you're here?!`,
      ears: 'Wait… let me fix my ears.',
      button: "Okay, what's next?",
      sneeze: 'achoo!',
    },
    gift: {
      tag: `For ${herName}`,
      title: `For ${herName}`,
      hint: 'Tap the gift to open it.',
    },
    opening: {
      stubborn: "Hmm… it didn't open. Tap it one more time!",
      hint: 'Tap the gift to open it.',
    },
    newYear: {
      eyebrow: 'A brand new year',
      title: `Happy New Year ${newYear}`,
      fireworksWord: herName.toUpperCase(),
      message: 'May this year bring you a million reasons to smile.',
      button: 'One last little surprise',
    },
    letter: {
      lines: [
        'Hey Korengi!', // only this greeting line uses the nickname — every other message still says Gouri
        'I hope this new year brings you endless happiness, beautiful memories, unexpected adventures and countless reasons to smile.',
        'Never stop being your amazing self.',
        "And whenever life gets a little difficult, remember that you're stronger than you think.",
        'Sending you the biggest teddy hug ever!',
        `Happy New Year ${newYear}!`,
      ],
      button: 'Give Teddy a hug',
      // playful P.S. at the bottom of the letter
      ps: 'Chaya kudikkan marannu poyittilla, alle?',
      // scratch-off heart seal on the letter card
      scratchHint: 'Scratch the heart seal',
      scratchSecret: "Secret: you're Teddy's favourite human.",
    },
  },

  hug: {
    finalMessage: `${herName}, you're officially hugged. Happy New Year, from ${senderName} and Teddy.`,
    again: 'Play again',
  },

  // Teddy's lines when she pokes/tickles him — each tap plays the next one
  tickle: {
    lines: [
      "Don't tickle me!",
      "Ayyeda, don't tickle me!",
      'Ayyo, chirippikkalle!',
      "Vayya vayya… don't tickle!",
    ],
    // after a few tickles in one visit, he starts begging for mercy every other time
    exhausted: 'Vayya… ini nirthaamo?',
  },

  // Teddy remembers her on this device (localStorage)
  memory: {
    welcomeBack: 'Veendum vannallo!',
    moreHugs: 'Iniyum oru hug?',
    skip: 'Skip to the surprise',
  },

  // Hidden star hunt (all three unlock a little reward after the hug)
  stars: {
    rewardTitle: 'Star Collector!',
    rewardLine: "Teddy's 2027 resolution: make you smile at least once every day.",
  },

  // Greeting shown above the New Year headline, based on her local time / date
  timeGreetings: {
    early: 'A little early, but…', // opened more than a day before New Year
    morning: 'Good morning!',
    afternoon: 'Good afternoon!',
    evening: 'Good evening!',
    night: 'Still awake?',
  },

  // A little Manglish layer for the fun moments (the letter + final message stay English)
  manglish: {
    wakeUp: 'Ayyooo… njan urangi poyallo!',
    ears: 'Ente ears onnu adjust cheyyatte…',
    gift: 'Ithu ninakku aanu, kutta!',
    stubborn: 'Enthu patti? Onnum thorakkunnilla…',
    opened: 'Achooda, kidilam!',
    firework: 'Hehehe!',
  },

  // Small helper labels
  ui: {
    mute: 'Mute sound',
    unmute: 'Turn sound on',
    loading: 'Fluffing up Teddy…',
    webglTitle: "Teddy couldn't bring his 3D magic here",
    webglBody: "This browser can't show the 3D teddy, but the letter is still yours:",
  },

  // Audio levels (0–1). Music is an original, softly generated music-box tune.
  audio: {
    musicVolume: 0.055,
    sfxVolume: 0.5,
  },
};

export default greeting;
