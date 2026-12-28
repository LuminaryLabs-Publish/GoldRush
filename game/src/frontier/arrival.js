import * as T from "three";
import { meshData } from "./geometry.js";
import { rider } from "./riders.js";
import { locomotiveZ } from "../kits/frontier/crossing.js";
import { random } from "../kits/frontier/models.js";
import { ground } from "../kits/frontier/valley.js";

// The bench, pay dirt and station crew belong to the title only. Meshes,
// uniforms and the train are reused across every visit to the menu.
export function arrival(scene, pack, batch, stamp, glow, train, cars) {
  const shot = pack.arrival;
  const stage = new T.Group();
  stage.visible = false;
  scene.add(stage);
  const bench = batch.object(shot.table);
  bench.position.set(...shot.bench);
  bench.rotation.y = -0.14;
  stage.add(bench);
  const top = bench.geometry.boundingBox.max.y;
  const pan = new T.Group();
  bench.add(pan);
  pan.position.set(-0.081, top, 0.045);
  const bowl = new T.Mesh(
    new T.LatheGeometry(
      [
        [0, 0],
        [0.19, 0],
        [0.321, 0.086],
        [0.331, 0.093],
        [0.331, 0.1],
        [0.317, 0.102],
        [0.305, 0.094],
        [0.255, 0.065],
        [0.244, 0.065],
        [0.241, 0.057],
        [0.19, 0.027],
        [0, 0.027],
      ].map(([r, y]) => new T.Vector2(r, y)),
      56,
    ),
    new T.MeshStandardMaterial({
      color: 0x515457,
      roughness: 0.31,
      metalness: 0.46,
      side: T.DoubleSide,
    }),
  );
  pan.add(bowl);
  const rim = new T.Mesh(
    new T.TorusGeometry(0.329, 0.0055, 6, 56),
    new T.MeshStandardMaterial({
      color: 0xbf8b4a,
      roughness: 0.38,
      metalness: 0.32,
    }),
  );
  rim.position.y = 0.099;
  rim.rotation.x = Math.PI / 2;
  pan.add(rim);
  const pay = new T.Mesh(
    new T.SphereGeometry(1, 25, 9),
    new T.MeshLambertMaterial({ color: 0x442917 }),
  );
  pay.position.y = 0.034;
  pay.scale.set(0.214, 0.081, 0.214);
  pan.add(pay);
  const ore = new T.InstancedMesh(nugget(), polishedGold(), shot.flakes.length);
  const tmp = new T.Object3D();
  shot.flakes.forEach(([x, y, z, s, a], i) => {
    tmp.position.set(x, y, z);
    tmp.rotation.set(0.35 * Math.sin(a), a, 0.31 * Math.cos(a));
    tmp.scale.set(
      s * (1.2 + 0.21 * Math.cos(a)),
      s * (0.83 + 0.17 * Math.sin(a)),
      s * 0.93,
    );
    tmp.updateMatrix();
    ore.setMatrixAt(i, tmp.matrix);
    ore.setColorAt(i, new T.Color(i % 3 === 0 ? 0xffc578 : 0xffefcc));
  });
  pan.add(ore);
  const lamp = batch.object(shot.lantern);
  lamp.scale.setScalar(0.85);
  lamp.position.set(0.441, top, -0.165);
  const iron = 0x302524,
    brass = 0xaa722b;
  const cage = [
    ["round", iron, 0, 0.471, 0, 0.238, 0.066, 0.238, 0, 0, 0],
    ["round", brass, 0, 0.497, 0, 0.209, 0.016, 0.209, 0, 0, 0],
    ["round", iron, 0, 0.51, 0, 0.162, 0.032, 0.162, 0, 0, 0],
    ["round", brass, 0, 0.114, 0, 0.271, 0.017, 0.271, 0, 0, 0],
    ["round", brass, 0, 0.351, 0, 0.269, 0.019, 0.269, 0, 0, 0],
    ["round", brass, 0, 0.032, 0, 0.302, 0.018, 0.302, 0, 0, 0],
  ];
  for (let i = 0; i < 7; i++) {
    const a = (2 * Math.PI * i) / 7;
    cage.push([
      "box",
      iron,
      Math.cos(a) * 0.133,
      0.216,
      Math.sin(a) * 0.133,
      0.012,
      0.31,
      0.012,
      0,
      -a,
      0,
    ]);
  }
  lamp.add(new T.Mesh(meshData(cage), bench.material));
  bench.add(lamp);
  const flame = new T.Sprite(glow.clone());
  lamp.add(flame);
  flame.position.set(-0.023, 0.214, 0.146);
  flame.scale.setScalar(0.63);
  const light = new T.PointLight(0xffac43, 0.5, 1.55, 1.65);
  light.position.set(-0.15, 0.26, 0.081);
  lamp.add(light);
  // Use the same train and plume as boarding. Swap only the bodies
  // while the wheels are turning, then restore the normal static meshes.
  const bodies = shot.consist.map(({ parts }, i) => ({
    rolling: meshData(parts),
    parked: cars[i].geometry,
  }));
  const axles = shot.consist.flatMap(({ axles }, i) =>
    axles.map(([along, cross]) => [cross, cars[i].position.z - along]),
  );
  const spokes = [
    ["ring", iron, 0, 0, 0, 0.944, 0.09, 0.944, 0, 0, 0],
    ["round", brass, 0, 0, 0, 0.19, 0.31, 0.19, Math.PI / 2, 0, 0],
  ];
  for (let i = 0; i < 6; i++)
    spokes.push([
      "box",
      0xa07954,
      0,
      0,
      0,
      0.054,
      0.935,
      0.064,
      0,
      0,
      (i * Math.PI) / 6,
    ]);
  const wheels = new T.InstancedMesh(
    meshData(spokes),
    bench.material,
    axles.length,
  );
  wheels.visible = false;
  train.add(wheels);
  const headlight = new T.Sprite(glow.clone());
  headlight.material.color.set(0xffe698);
  headlight.position.set(0, 2.14, 18.66);
  headlight.scale.setScalar(1.23);
  headlight.visible = false;
  train.add(headlight);
  const rivets = [
    ["ring", brass, 0, 2.14, 18.609, 1.64, 0.048, 1.64, 0, 0, 0],
    ["ring", iron, 0, 2.14, 18.62, 0.996, 0.102, 0.996, 0, 0, 0],
  ];
  for (let i = 0; i < 15; i++) {
    const a = (2 * Math.PI * i) / 15;
    rivets.push([
      "round",
      brass,
      0.69 * Math.sin(a),
      2.14 + 0.69 * Math.cos(a),
      18.61,
      0.061,
      0.044,
      0.061,
      Math.PI / 2,
      0,
      0,
    ]);
  }
  const boiler = new T.Mesh(meshData(rivets), bench.material);
  boiler.visible = false;
  train.add(boiler);
  const glints = [2, 7, 5, 18, 14].map((index) => {
    const [x, y, z, r] = shot.flakes[index];
    const star = new T.Group();
    star.position.set(x, y + r * 0.79, z);
    const mat = glow.clone();
    mat.color.set(0xfff9c4);
    for (const vertical of [true, false]) {
      const m = new T.Sprite(mat);
      m.scale.set(vertical ? 0.018 : 0.148, vertical ? 0.17 : 0.014, 1);
      star.add(m);
    }
    pan.add(star);
    return { star, mat };
  });
  const [miner, walker] = shot.miners.map((id) => {
    const actor = rider(
      pack.riders.find((m) => m.id === id),
      true,
    );
    actor.group.add(stamp(1.2, 1));
    stage.add(actor.group);
    return actor;
  });
  const [x, z] = shot.worksite;
  const claim = batch.object(shot.claim);
  claim.position.set(x, ground(x, z), z);
  claim.scale.setScalar(0.86);
  claim.add(stamp(2, 1.65));
  stage.add(claim);
  miner.group.position.set(x + 0.68, ground(x + 0.68, z + 0.49), z + 0.49);
  miner.group.rotation.y = -2.16;
  const dig = { hp: 100, move: 0, gold: 16, focus: "mine", progress: 0 };
  const walk = { hp: 100, move: 0, gold: 31 };
  const rng = random(1879);
  const motes = new T.BufferGeometry();
  const coords = new Float32Array(220 * 3);
  for (let i = 0; i < coords.length; i += 3) {
    coords[i] = rng() * 16 - 11;
    coords[i + 1] = rng() * 5;
    coords[i + 2] = rng() * 21 - 10;
  }
  motes.setAttribute("position", new T.BufferAttribute(coords, 3));
  const dust = new T.Points(
    motes,
    new T.PointsMaterial({
      color: 0xffdd93,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: T.AdditiveBlending,
      size: 0.023,
    }),
  );
  stage.add(dust);

  function show(camera, t, dt) {
    if (!stage.visible)
      cars.forEach((m, i) => {
        m.geometry = bodies[i].rolling;
      });
    stage.visible = headlight.visible = boiler.visible = wheels.visible = true;
    const aspect = camera.aspect,
      portrait = aspect <= 1;
    // Keep the lamp and tender in the safe area on tablets. Phones need
    // headroom above the controls, with the rails in the upper third.
    const framing = portrait
      ? Math.max(1.43, 0.675 / aspect)
      : Math.max(0.91, 1.46 / aspect);
    const [cx, cy, cz] = shot.eye;
    camera.position.set(
      cx + 0.053 * Math.sin(t * 0.26),
      cy + 0.018 * Math.sin(t * 0.39),
      cz + 0.071 * Math.sin(t * 0.195),
    );
    camera.lookAt(cx - 0.42, cy - 0.78, cz - 20);
    camera.fov = (2 * Math.atan(framing * 0.5) * 180) / Math.PI;
    const w = innerWidth,
      h = innerHeight;
    camera.setViewOffset(
      w,
      h,
      -w * (portrait ? 0.126 : 0.16),
      h * (portrait ? 0.213 : 0),
      w,
      h,
    );
    const distance = locomotiveZ(t);
    train.position.set(
      shot.railX,
      0.18,
      shot.stationZ + distance - 6 - cars[0].position.z,
    );
    tmp.scale.setScalar(1);
    tmp.rotation.set(distance / 0.517, Math.PI / 2, 0, "XYZ");
    axles.forEach(([x, z], i) => {
      tmp.position.set(x, 0.53, z);
      tmp.updateMatrix();
      wheels.setMatrixAt(i, tmp.matrix);
    });
    wheels.instanceMatrix.needsUpdate = true;
    light.intensity = 0.43 + 0.04 * Math.sin(6 * t) + 0.035 * Math.sin(11 * t);
    flame.material.opacity = 0.49 + light.intensity * 0.39;
    headlight.material.opacity = 0.69;
    glints.forEach(({ star, mat }, i) => {
      const pulse = Math.max(0, Math.cos(t * 1.56 + 5.18 * i)) ** 22;
      star.visible = pulse > 0.01;
      mat.opacity = pulse;
      mat.rotation = 0.17 + 0.21 * Math.sin(t * 1.7);
    });
    dig.progress = 0.001 + 0.998 * ((t * 0.52 + 0.19) % 1);
    miner.animate(dig, dt, t);
    const a = t * 0.22 - 0.8;
    const wx = x - 1.29 + 0.39 * Math.cos(a),
      wz = z - 4 + 5.75 * Math.sin(a);
    walker.group.position.set(wx, ground(wx, wz), wz);
    walker.group.rotation.y = Math.atan2(
      -0.39 * Math.sin(a),
      5.75 * Math.cos(a),
    );
    walk.move = 0.54 * Math.hypot(0.09 * Math.sin(a), Math.cos(a));
    walker.animate(walk, dt, t);
    dust.position.set(
      Math.sin(t * 0.32) * 1.7,
      0.19 * Math.sin(t * 0.85),
      Math.sin(t * 0.28),
    );
  }
  function hide(camera) {
    if (!stage.visible) return;
    stage.visible = headlight.visible = boiler.visible = wheels.visible = false;
    cars.forEach((m, i) => {
      m.geometry = bodies[i].parked;
    });
    camera.clearViewOffset();
  }
  return { show, hide };
}

// Rough hammered facets share one buffer. Keep the reflection local to the
// pan instead of rendering the valley into a second camera for every glint.
function nugget() {
  const shape = new T.IcosahedronGeometry(1, 2);
  const v = shape.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i),
      z = v.getZ(i);
    const k =
      0.99 +
      0.16 * Math.sin(8 * x - 4 * z) * Math.cos(7 * y + 2 * x) +
      0.095 * Math.cos(6 * z + 3 * y);
    v.setXYZ(i, x * k + 0.15 * y, y * k, z * k);
  }
  shape.computeVertexNormals();
  return shape;
}
function polishedGold() {
  const mat = new T.MeshStandardMaterial({
    color: 0xf5ad24,
    roughness: 0.31,
    metalness: 0.77,
    flatShading: true,
  });
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
     vec3 r = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     float sky=smoothstep(-.04,.38,r.y);
     float glint=pow(max(dot(r,normalize(vec3(-.27,.52,-1.))),0.),21.);
     float rim=pow(max(dot(r,normalize(vec3(.86,.41,.11))),0.),12.);
     outgoingLight+=vec3(1.,.48,.07)*(.084+.42*sky)
       + vec3(1.,.76,.31)*(glint*5.+rim*2.7);
     #include <opaque_fragment>`,
    );
  };
  return mat;
}
