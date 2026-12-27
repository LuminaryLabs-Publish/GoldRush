// Count submitted world renders, with no sampling or cloning in the hot path.
// Position and yaw are sampled after rendering, independently of simulation Hz.
export function frameTrial() {
  let trial = null,
    result;
  const reject = (reason) => {
    trial = null;
    result = { status: "invalid", reason };
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && trial) reject("hidden");
  });
  function start() {
    result = null;
    trial = {
      viewport: [innerWidth, innerHeight],
      samples: [],
      warm: performance.now() + 4000,
      previous: 0,
      travel: 0,
      turn: 0,
      minScale: Infinity,
      maxScale: 0,
      zones: new Set(),
    };
  }
  function sample(p, yaw, scale, software, device, phase, paused) {
    const a = trial;
    if (!a) return;
    if (
      phase !== "run" ||
      paused ||
      document.hidden ||
      innerWidth !== a.viewport[0] ||
      innerHeight !== a.viewport[1]
    )
      return reject("play interrupted or viewport changed");
    const t = performance.now();
    if (t < a.warm) return;
    if (a.previous) {
      a.samples.push(t - a.previous);
      if (a.zone === p.zone) a.travel += Math.hypot(p.x - a.x, p.z - a.z);
      a.turn += Math.abs(
        Math.atan2(Math.sin(yaw - a.yaw), Math.cos(yaw - a.yaw)),
      );
    } else a.begin = t;
    a.previous = t;
    a.x = p.x;
    a.z = p.z;
    a.zone = p.zone;
    a.yaw = yaw;
    a.zones.add(p.zone);
    a.minScale = Math.min(scale, a.minScale);
    a.maxScale = Math.max(scale, a.maxScale);
    if (t - a.begin < 30000) return;
    const s = a.samples.sort((l, r) => l - r);
    const fps = (1000 * s.length) / (t - a.begin);
    const pct = (f) => s[Math.max(0, Math.ceil(f * s.length) - 1)];
    const motion = a.travel >= 8 && a.turn >= Math.PI * 2;
    const eligible =
      motion &&
      !software &&
      device &&
      a.viewport[0] >= 1920 &&
      a.viewport[1] >= 1080;
    result = {
      status: eligible
        ? fps >= 60 && pct(0.95) <= 18.5
          ? "passed"
          : "below target"
        : "unqualified",
      device,
      software,
      viewport: a.viewport,
      minScale: a.minScale,
      maxScale: a.maxScale,
      motion,
      zones: [...a.zones],
      travelMetres: a.travel,
      rotationRadians: a.turn,
      ms: t - a.begin,
      frames: s.length,
      fps,
      p50ms: pct(0.5),
      p95ms: pct(0.95),
      p99ms: pct(0.99),
      worstMs: pct(1),
    };
    trial = null;
  }
  return {
    start,
    sample,
    get result() {
      return result;
    },
    get active() {
      return !!trial;
    },
  };
}
