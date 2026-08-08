const MEME_POOLS = {
  idle: [
    { emoji: "🤔", top: "DO A GESTURE", bottom: "free memes await within" },
    { emoji: "🎪", top: "THE MEME MACHINE", bottom: "is hungry for gestures" },
    { emoji: "😴", top: "WAITING", bottom: "for something sensational" }
  ],
  thumbsup: [
    { emoji: "👍", top: "A THUMBS UP", bottom: "if you are having a good day" },
    { emoji: "👍", top: "CALM DOWN, KAREN", bottom: "the internet approves of you" },
    { emoji: "👍", top: "BOSS: WORK LATE", bottom: "me:" }
  ],
  peace: [
    { emoji: "✌️", top: "I SURVIVED", bottom: "another day at the office" },
    { emoji: "✌️", top: "APOLOGIES", bottom: "i only speak in signs" },
    { emoji: "✌️", top: "PEACE OUT", bottom: "to my reputation" }
  ],
  ok: [
    { emoji: "👌", top: "PERFECTLY BALANCED", bottom: "as all things should be" },
    { emoji: "👌", top: "JUST DOING", bottom: "a little spice, nothing more" },
    { emoji: "👌", top: "THE PLAN", bottom: "is going smoothly (it is not)" }
  ],
  palm: [
    { emoji: "🖐️", top: "STOP RIGHT THERE", bottom: "criminal scum" },
    { emoji: "🖐️", top: "UP TOP", bottom: "no one slaps, ever" },
    { emoji: "🖐️", top: "MY HONEST REACTION", bottom: "to your email" }
  ],
  wave: [
    { emoji: "👋", top: "HELLO THERE", bottom: "general kenobi" },
    { emoji: "👋", top: "GOODBYE, FELICIA", bottom: "hit the road, jack" },
    { emoji: "👋", top: "ME WAVING", bottom: "at my ex" }
  ],
  fist: [
    { emoji: "✊", top: "PROCEED", bottom: "with extreme caution" },
    { emoji: "✊", top: "NO THOUGHTS", bottom: "head completely empty" },
    { emoji: "✊", top: "INTENSE STARE", bottom: "fully locked in" }
  ],
  point: [
    { emoji: "☝️", top: "THE CULPRIT", bottom: "it was the cat, always" },
    { emoji: "☝️", top: "NOBODY:", bottom: "me, stealing your leftovers" },
    { emoji: "☝️", top: "THE AUDACITY", bottom: "of this bug" }
  ],
  rock: [
    { emoji: "🤘", top: "RIP AND TEAR", bottom: "until it is done" },
    { emoji: "🤘", top: "ROCK ON", bottom: "or do not, i am not your mother" },
    { emoji: "🤘", top: "FRIDAY 5 PM", bottom: "versus monday 9 am" }
  ],
  callme: [
    { emoji: "🤙", top: "CHILL OUT", bottom: "aloha, my good fellow" },
    { emoji: "🤙", top: "CALL ME", bottom: "maybe" },
    { emoji: "🤙", top: "SURF'S UP", bottom: "way, way up" }
  ],
  middle: [
    { emoji: "🖕", top: "THIS IS FINE", bottom: "i am fine, everything is fine" },
    { emoji: "🖕", top: "TO THE BUG", bottom: "i said what i said" },
    { emoji: "🖕", top: "MY FACE", bottom: "when code reviews my code" }
  ],
  three: [
    { emoji: "🎉", top: "THREE CHEERS", bottom: "for me, obviously" },
    { emoji: "🎉", top: "TRIPLE THE BRAIN", bottom: "half the concern" }
  ],
  four: [
    { emoji: "🧠", top: "FOUR HEAD", bottom: "gigantic brain detected" },
    { emoji: "🧠", top: "ONE OF ME", bottom: "is quite enough" }
  ],
  gun: [
    { emoji: "🔫", top: "STICK 'EM UP", bottom: "this is a hold-up" },
    { emoji: "🔫", top: "PEW PEW", bottom: "in my head, always" },
    { emoji: "🔫", top: "GOTCHA", bottom: "with the finger guns of justice" }
  ],
  ring: [
    { emoji: "💍", top: "SOMEONE'S MARRIED", bottom: "at least one of us is" },
    { emoji: "💍", top: "THE RING", bottom: "said everything i could not" }
  ],
  pinky: [
    { emoji: "🫖", top: "TEA TIME", bottom: "how frightfully posh of you" },
    { emoji: "🫖", top: "PINKY PROMISE", bottom: "i shall spill nothing" }
  ]
};

const GESTURE_LABELS = {
  idle: "Do a gesture",
  thumbsup: "A Thumbs Up",
  peace: "Peace, my friend",
  ok: "A Perfect OK",
  palm: "High Five",
  wave: "A Wave",
  fist: "A Fist",
  point: "Pointing",
  rock: "Rock On",
  callme: "Call Me",
  middle: "The Furious Gesture",
  three: "Three, For Me",
  four: "Four",
  gun: "Finger Guns",
  ring: "The Ring",
  pinky: "Pinky Promise"
};

function drawMeme(meme) {
  const canvas = document.getElementById("memeCanvas");
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  const pad = Math.max(12, w * 0.045);

  const paperGrad = ctx.createLinearGradient(0, 0, w, h);
  paperGrad.addColorStop(0, "#fffefb");
  paperGrad.addColorStop(1, "#efece3");
  ctx.fillStyle = paperGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.textAlign = "center";

  ctx.strokeStyle = "#141414";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  ctx.fillStyle = "#141414";
  ctx.font = `700 ${Math.round(w * 0.048)}px "Playfair Display", Georgia, serif`;
  ctx.fillText("✦ THE DAILY MEME ✦", w / 2, pad + w * 0.06);

  ctx.fillStyle = "#6b675f";
  ctx.font = `italic ${Math.round(w * 0.026)}px Georgia, serif`;
  ctx.fillText("EST. MMXXVI   ·   VOL. LXIX   ·   NO. ∞", w / 2, pad + w * 0.11);

  ctx.strokeStyle = "#141414";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pad, pad + w * 0.135);
  ctx.lineTo(w - pad, pad + w * 0.135);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad, pad + w * 0.135 + 3);
  ctx.lineTo(w - pad, pad + w * 0.135 + 3);
  ctx.stroke();

  ctx.textBaseline = "middle";
  ctx.font = `${Math.round(w * 0.38)}px serif`;
  ctx.filter = "grayscale(1) contrast(1.35)";
  ctx.fillText(meme.emoji, w / 2, h * 0.4);
  ctx.filter = "none";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = "#141414";
  drawMemeText(ctx, meme.top, w / 2, h * 0.62, w * 0.88, Math.min(w * 0.06, h * 0.075), '900 "Playfair Display", Georgia, serif');

  ctx.strokeStyle = "#141414";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad + 8, h * 0.8);
  ctx.lineTo(w - pad - 8, h * 0.8);
  ctx.stroke();

  ctx.fillStyle = "#4a463f";
  drawMemeText(ctx, meme.bottom, w / 2, h * 0.9, w * 0.84, Math.round(w * 0.04), 'italic Georgia, serif');
}

function drawMemeText(ctx, text, cx, y, maxWidth, fontSize, fontSpec) {
  ctx.font = `${fontSize}px ${fontSpec}`;
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  const lineHeight = fontSize * 1.18;
  const startY = y - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((ln, i) => {
    ctx.fillText(ln, cx, startY + i * lineHeight);
  });
}
