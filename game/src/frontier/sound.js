import score from "./mercy.mp3?url";
import opening from "./GoldRushIntroFull.mp3?url";
import call from "./GoldRushIntroVoice.mp3?url";
import report from "./GoldShotSound.mp3?url";
export function soundscape() {
  const music = new Audio(score);
  music.loop = true;
  music.volume = 0.29;
  // Only a player gesture may start the original soundtrack. Use the short
  // call for a quick departure, or the complete clip for the title sequence.
  const intro = new Audio(opening),
    voice = new Audio(call);
  intro.preload = "none";
  intro.volume = 0.64;
  voice.volume = 0.58;
  let cue,
    shot,
    announced = false;
  const stopIntro = () => {
    if (!cue) return;
    cue.pause();
    cue.currentTime = 0;
    cue = null;
    music.volume = 0.29;
    if (!muted) music.play().catch(() => {});
  };
  function beginIntro(full) {
    if (muted || (!full && announced)) return;
    stopIntro();
    announced = true;
    const clip = (cue = full ? intro : voice);
    if (full) music.pause();
    else music.volume = 0.07;
    clip.onended = () => {
      if (cue === clip) stopIntro();
    };
    clip.play().catch(clip.onended);
  }
  let context,
    master,
    noise,
    muted = false;
  function start() {
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = muted ? 0 : 1;
      fetch(report)
        .then((r) => r.arrayBuffer())
        .then((b) => context.decodeAudioData(b))
        .then((b) => {
          shot = b;
        })
        .catch(() => {});
      master.connect(context.destination);
      noise = context.createBuffer(
        1,
        context.sampleRate * 2,
        context.sampleRate,
      );
      let a = noise.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    }
    context.resume().catch(() => {});
    if (!muted && cue !== intro) music.play().catch(() => {});
  }
  function mute(value) {
    muted = value;
    music.muted = value;
    if (value) stopIntro();
    else if (context) music.play().catch(() => {});
    if (master) master.gain.value = muted ? 0 : 1;
  }
  function play(type, pan = 0, level = 1) {
    if (!context || muted) return;
    const ctx = context,
      t = ctx.currentTime,
      s = ctx.createStereoPanner();
    s.pan.value = Math.max(-1, Math.min(1, pan));
    s.connect(master);
    const tone = (freq, end, d, vol, delay = 0, rough = false) => {
      let source = rough ? ctx.createBufferSource() : ctx.createOscillator(),
        gain = ctx.createGain(),
        node = source;
      if (rough) {
        source.buffer = noise;
        node = ctx.createBiquadFilter();
        node.type = "lowpass";
        source.connect(node);
      }
      node.frequency.setValueAtTime(freq, t + delay);
      node.frequency.exponentialRampToValueAtTime(end, t + d + delay);
      gain.gain.setValueAtTime(0.0001, t + delay);
      gain.gain.exponentialRampToValueAtTime(
        vol * level + 0.0001,
        t + delay + 0.007,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, t + d + delay);
      node.connect(gain);
      gain.connect(s);
      source.start(t + delay);
      source.stop(t + d + delay);
    };
    if (type === "warning" || type === "collapse") {
      tone(520, 46, type === "warning" ? 1.25 : 2.2, 0.55, 0, true);
      for (let i = 0; i < 7; i++)
        tone(1800 - i * 180, 106, 0.25, 0.29, i * 0.16, true);
    } else if (type === "scan" || type === "refine" || type === "rob") {
      tone(6700, 339, 0.33, 0.23, 0, true);
      tone(3150, 2780, 0.42, 0.066, 0.09);
    } else if (type === "shot") {
      if (shot) {
        const source = ctx.createBufferSource(),
          gain = ctx.createGain();
        source.buffer = shot;
        gain.gain.value = level * 0.68;
        source.connect(gain).connect(s);
        source.start(t);
        return;
      }
      tone(7000, 120, 0.64, 0.72, 0, true);
      tone(147, 39, 0.36, 0.38);
      tone(1800, 140, 0.53, 0.09, 0.18, true);
    } else if (type === "mine" || type === "loot" || type === "cash") {
      tone(4110, 720, 0.19, 0.2, 0, true);
      tone(1250, 1180, 0.43, 0.089);
      tone(2140, 2060, 0.37, 0.042, 0.094);
    } else if (type === "board") {
      tone(344, 315, 1.46, 0.09);
      tone(428, 401, 1.5, 0.069);
      tone(2230, 255, 1.9, 0.135, 0.02, true);
    } else if (type === "reload") {
      tone(5600, 1100, 0.18, 0.16, 0, true);
      tone(3900, 800, 0.16, 0.12, 0.43, true);
    } else if (type === "step") tone(900, 141, 0.15, 0.14, 0, true);
    else if (type === "rail") tone(2110, 90, 0.31, 0.24, 0, true);
    else tone(150, 42, 0.38, 0.2);
  }
  return {
    start,
    mute,
    play,
    beginIntro,
    stopIntro,
    status: () => ({
      intro: cue === intro && !intro.paused,
      voice: cue === voice && !voice.paused,
      shot: !!shot,
      muted,
    }),
    active: () => !music.paused && !music.muted,
  };
}
