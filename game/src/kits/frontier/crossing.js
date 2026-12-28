import { random, rollingCar } from "./models.js";

// Produce the display separately from valley props. The pay table and its
// occupants must never become collision, loot, spawn or network records.
export function crossing({ seed, world, camp, wild, cast, works, stop }) {
  const yard = world.banks.find((b) => b.label === stop);
  if (!yard) throw new Error("Missing title station " + stop);
  const rail = world.props.find(
    (p) => p.id.startsWith("telegraph-") && p.z === yard.z - 2,
  );
  if (!rail) throw new Error("Missing station track");
  const x = rail.x + 2.75,
    z = yard.z - 2;
  const select = (roster, family, v) => {
    const model = roster.find((m) => m.family === family && m.v === v);
    if (!model) throw new Error("Missing title model " + family);
    return model;
  };
  const consist = [
    ["locomotive", 0],
    ["tender", 0],
    ["boxcar", 0],
    ["boxcar", 1],
    ["boxcar", 2],
  ].map(([family, v]) => rollingCar(select(works, family, v)));
  const rng = random(seed + 87);
  const flakes = Array.from({ length: 66 }, (_, i) => {
    const a = i * 2.399963 + rng() * 0.25,
      d = 0.215 * Math.sqrt(i / 66);
    const size = (1 - d * 2.2) * (0.023 + rng() * 0.046);
    return [
      Math.cos(a) * d,
      0.046 + 0.072 * Math.sqrt(1 - (d / 0.215) ** 2) + size * 0.45,
      Math.sin(a) * d,
      size,
      rng() * 6.28,
    ];
  });
  return {
    shot: {
      stop,
      consist,
      railX: x,
      stationZ: z,
      eye: [x + 4.54, 1.49, z + 11.85],
      bench: [x + 4.676, 0, z + 10.36],
      table: select(camp, "table", 2).id,
      lantern: select(camp, "lantern", 1).id,
      claim: select(wild, "gold", 3).id,
      flakes,
      miners: [select(cast, "ranger", 2).id, select(cast, "ranger", 0).id],
      worksite: [x + 5.23, z + 2.91],
    },
  };
}

// Metres along the timetable. Brake to rest, dwell and accelerate again.
// Wrap behind the viewer to the far end of the rails in the haze.
export function locomotiveZ(time) {
  const t = ((time % 42) + 1.8) % 42;
  if (t < 6) return 2 - 0.5 * (6 - t) ** 2;
  if (t < 11) return 2;
  if (t < 17) return 2 + 0.5 * (t - 11) ** 2;
  if (t < 23) return 20 + 6 * (t - 17);
  return -16 - 6 * (42 - t);
}
