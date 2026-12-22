import * as THREE from 'three';
import {
  createRoadTexture,
  createWaffleTexture,
  createPeppermintTexture,
  createCakeSkirtTexture,
  createLollipopTexture,
  createFinishBannerTexture,
  createCheckeredLineTexture,
  createAwningTexture,
  createTurnSignTexture,
} from './textures.js';

export const ROAD_HALF_WIDTH = 10.5;
export const WALL_HALF_WIDTH = 12.2;
const SAMPLE_COUNT = 600;
const WORLD_UP = new THREE.Vector3(0, 1, 0);

function buildStripGeometry(samples, xStart, xEnd, yOffsetStart, yOffsetEnd, uvRepeatV = 1, closed = true, startIdx = 0, endIdx = samples.length) {
  const count = closed ? samples.length + 1 : (endIdx - startIdx + 1);
  const positions = new Float32Array(count * 2 * 3);
  const uvs = new Float32Array(count * 2 * 2);
  const indices = [];

  const tmpL = new THREE.Vector3();
  const tmpR = new THREE.Vector3();
  const totalLen = closed ? samples.length : Math.max(1, endIdx - startIdx);

  for (let i = 0; i < count; i++) {
    const sIdx = closed ? (i % samples.length) : Math.min(samples.length - 1, startIdx + i);
    const s = samples[sIdx];

    tmpL.copy(s.pos).addScaledVector(s.right, xStart).addScaledVector(s.up, yOffsetStart);
    tmpR.copy(s.pos).addScaledVector(s.right, xEnd).addScaledVector(s.up, yOffsetEnd);

    const pBase = i * 6;
    positions[pBase] = tmpL.x;
    positions[pBase + 1] = tmpL.y;
    positions[pBase + 2] = tmpL.z;
    positions[pBase + 3] = tmpR.x;
    positions[pBase + 4] = tmpR.y;
    positions[pBase + 5] = tmpR.z;

    const v = (i / totalLen) * uvRepeatV;
    const uBase = i * 4;
    uvs[uBase] = 0;
    uvs[uBase + 1] = v;
    uvs[uBase + 2] = 1;
    uvs[uBase + 3] = v;

    if (i < count - 1) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      // Right-handed +Y upward normal: (b - a) x (c - a) = right x tangent = +UP
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildSkirtGeometry(samples, sideSign, widthOffset, dropDepth) {
  const count = samples.length + 1;
  const positions = new Float32Array(count * 2 * 3);
  const uvs = new Float32Array(count * 2 * 2);
  const indices = [];

  const tmpTop = new THREE.Vector3();
  const tmpBot = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    const s = samples[i % samples.length];
    tmpTop.copy(s.pos).addScaledVector(s.right, sideSign * widthOffset).addScaledVector(s.up, 0.25);
    tmpBot.copy(s.pos).addScaledVector(s.right, sideSign * (widthOffset + 0.8));
    tmpBot.y -= dropDepth;

    const pBase = i * 6;
    positions[pBase] = tmpTop.x;
    positions[pBase + 1] = tmpTop.y;
    positions[pBase + 2] = tmpTop.z;
    positions[pBase + 3] = tmpBot.x;
    positions[pBase + 4] = tmpBot.y;
    positions[pBase + 5] = tmpBot.z;

    const v = i / samples.length;
    const uBase = i * 4;
    uvs[uBase] = v;
    uvs[uBase + 1] = 1;
    uvs[uBase + 2] = v;
    uvs[uBase + 3] = 0;

    if (i < count - 1) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      if (sideSign > 0) indices.push(a, b, c, b, d, c);
      else indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function makeSprinkledDonut(radius, tube, glazeColor, parent) {
  const g = new THREE.Group();
  const doughMat = new THREE.MeshStandardMaterial({ color: '#E8AF67', roughness: 0.72, metalness: 0.02 });
  const dough = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 20, 46), doughMat);
  dough.castShadow = true;
  dough.receiveShadow = true;
  g.add(dough);

  const glazeMat = new THREE.MeshPhysicalMaterial({
    color: glazeColor,
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const glaze = new THREE.Mesh(new THREE.TorusGeometry(radius, tube * 0.92, 18, 46, Math.PI * 2), glazeMat);
  glaze.position.z = tube * 0.16;
  glaze.scale.set(1.01, 1.01, 0.92);
  g.add(glaze);
  const glazeBack = glaze.clone();
  glazeBack.position.z = -tube * 0.16;
  g.add(glazeBack);

  const spColors = ['#FFE066', '#FFFFFF', '#7AE582', '#70C1FF', '#FF75A0', '#D0A2FF'];
  const spGeo = new THREE.CapsuleGeometry(tube * 0.09, tube * 0.34, 4, 6);
  const spMats = spColors.map((col) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.25 }));
  const spCount = 38;
  for (let i = 0; i < spCount; i++) {
    const a = (i / spCount) * Math.PI * 2 + (i % 3) * 0.11;
    const b = ((i * 7) % 10) * 0.25 - 1.1;
    const sp = new THREE.Mesh(spGeo, spMats[i % spMats.length]);
    const rr = radius + Math.cos(b) * (tube * 0.98);
    sp.position.set(Math.cos(a) * rr, Math.sin(a) * rr, Math.sin(b) * tube * 0.85);
    sp.rotation.set(i * 0.7, i * 1.1, a + i);
    g.add(sp);
  }

  parent.add(g);
  return g;
}

function makeGiantCupcake(icingColor = '#FF9EC2', wrapperColor = '#FFB5D0') {
  const g = new THREE.Group();
  const wrapperMat = new THREE.MeshStandardMaterial({ color: wrapperColor, roughness: 0.65 });
  const wrapper = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 3.8, 6.2, 20), wrapperMat);
  wrapper.position.y = 3.1;
  wrapper.castShadow = true;
  wrapper.receiveShadow = true;
  g.add(wrapper);

  // Fluted vertical wrapper ribs
  const ribGeo = new THREE.CylinderGeometry(0.42, 0.28, 6.25, 6);
  const ribMat = new THREE.MeshStandardMaterial({ color: '#FFF5F8', roughness: 0.6 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(ribGeo, ribMat);
    rib.position.set(Math.cos(a) * 4.55, 3.1, Math.sin(a) * 4.55);
    rib.rotation.z = Math.cos(a) * -0.26;
    rib.rotation.x = Math.sin(a) * 0.26;
    g.add(rib);
  }

  // Sculpted LatheGeometry swirled frosting crown
  const frostPts = [
    new THREE.Vector2(0.0, 12.2),
    new THREE.Vector2(1.6, 11.4),
    new THREE.Vector2(3.1, 9.7),
    new THREE.Vector2(2.6, 9.1),
    new THREE.Vector2(4.6, 8.2),
    new THREE.Vector2(3.9, 7.6),
    new THREE.Vector2(5.9, 6.6),
    new THREE.Vector2(5.7, 5.9),
  ];
  const frostMat = new THREE.MeshPhysicalMaterial({
    color: icingColor,
    roughness: 0.28,
    clearcoat: 0.5,
  });
  const frost = new THREE.Mesh(new THREE.LatheGeometry(frostPts, 28), frostMat);
  frost.castShadow = true;
  g.add(frost);

  // Glossy red cherry on top
  const cherry = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 16, 14),
    new THREE.MeshPhysicalMaterial({ color: '#E81D4D', roughness: 0.08, clearcoat: 1.0 })
  );
  cherry.position.y = 12.6;
  cherry.castShadow = true;
  g.add(cherry);
  return g;
}

function makeBiscuitCottage(roofColor = '#FF6FA0') {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: '#D48C4E', roughness: 0.72 });
  const roofMat = new THREE.MeshPhysicalMaterial({ color: roofColor, roughness: 0.22, clearcoat: 0.75 });
  const icingMat = new THREE.MeshStandardMaterial({ color: '#FFFBF5', roughness: 0.45 });
  const windowGlow = new THREE.MeshBasicMaterial({ color: '#FFE499' });

  const body = new THREE.Mesh(new THREE.BoxGeometry(10, 7.5, 9), wallMat);
  body.position.y = 3.75;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Frosted pitched roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(8.2, 6.2, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 10.4;
  roof.castShadow = true;
  g.add(roof);

  // Snow/icing roof trim eaves
  const trim = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.75, 10.2), icingMat);
  trim.position.y = 7.55;
  g.add(trim);

  // Warm glowing amber bakery windows (picks up subtle UnrealBloomPass glow!)
  [-2.6, 2.6].forEach((wx) => {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.2), windowGlow);
    win.position.set(wx, 4.1, 4.55);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.5, 0.14), icingMat);
    frame.position.set(wx, 4.1, 4.48);
    g.add(frame, win);
  });

  // Rounded chocolate door
  const door = new THREE.Mesh(
    new THREE.CapsuleGeometry(1.1, 1.8, 6, 12),
    new THREE.MeshStandardMaterial({ color: '#613322', roughness: 0.5 })
  );
  door.position.set(0, 1.9, 4.52);
  g.add(door);

  return g;
}

function makeChocolateBarMonolith() {
  const g = new THREE.Group();
  const chocoMat = new THREE.MeshPhysicalMaterial({
    color: '#5C311E',
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.7,
    clearcoatRoughness: 0.18,
  });
  const base = new THREE.Mesh(new THREE.BoxGeometry(6.8, 12.0, 1.8), chocoMat);
  base.position.y = 6;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const sqGeo = new THREE.BoxGeometry(2.5, 2.4, 0.55);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      const sq = new THREE.Mesh(sqGeo, chocoMat);
      sq.position.set((c - 0.5) * 3.1, 2.8 + r * 3.1, 1.05);
      sq.castShadow = true;
      const sqBack = sq.clone();
      sqBack.position.z = -1.05;
      g.add(sq, sqBack);
    }
  }
  // Golden foil wrapper at bottom
  const foil = new THREE.Mesh(
    new THREE.BoxGeometry(7.0, 3.2, 2.05),
    new THREE.MeshStandardMaterial({ color: '#F5C542', metalness: 0.85, roughness: 0.22 })
  );
  foil.position.y = 1.6;
  g.add(foil);
  return g;
}

function makeCottonCandyTree(colorHex = '#FFA8CC') {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.58, 9.5, 10),
    new THREE.MeshStandardMaterial({ color: '#FFFBF5', roughness: 0.5 })
  );
  stick.position.y = 4.75;
  stick.castShadow = true;
  g.add(stick);

  const puffMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.92,
    emissive: colorHex,
    emissiveIntensity: 0.14,
  });
  const puffOffsets = [
    [0, 11.2, 0, 3.2],
    [-1.8, 10.2, 0.8, 2.2],
    [1.8, 10.4, -0.6, 2.3],
    [0.4, 12.6, 0.3, 2.1],
  ];
  puffOffsets.forEach(([px, py, pz, r]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), puffMat);
    p.position.set(px, py, pz);
    p.castShadow = true;
    g.add(p);
  });
  return g;
}

function makeCandyLamp(poleTex) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.28, 8.2, 10),
    new THREE.MeshStandardMaterial({ map: poleTex, roughness: 0.35 })
  );
  pole.position.y = 4.1;
  pole.castShadow = true;
  g.add(pole);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 14, 12),
    new THREE.MeshBasicMaterial({ color: '#FFF2B8' })
  );
  bulb.position.y = 8.4;
  g.add(bulb);
  return g;
}

function makeGummyBear(colorHex) {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.12,
    metalness: 0.02,
    transmission: 0.26,
    thickness: 1.5,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 12), mat);
  body.scale.set(0.95, 1.2, 0.85);
  body.position.y = 1.45;
  body.castShadow = true;
  g.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.88, 14, 12), mat);
  head.position.y = 3.0;
  head.castShadow = true;
  g.add(head);

  const earGeo = new THREE.SphereGeometry(0.32, 10, 10);
  const earL = new THREE.Mesh(earGeo, mat);
  earL.position.set(-0.62, 3.65, 0);
  const earR = new THREE.Mesh(earGeo, mat);
  earR.position.set(0.62, 3.65, 0);
  g.add(earL, earR);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10), mat);
  snout.scale.set(1.1, 0.85, 0.9);
  snout.position.set(0, 2.86, 0.72);
  g.add(snout);

  const limbGeo = new THREE.SphereGeometry(0.42, 10, 10);
  const armL = new THREE.Mesh(limbGeo, mat);
  armL.position.set(-1.02, 1.85, 0.25);
  armL.scale.set(0.85, 1.2, 0.85);
  const armR = new THREE.Mesh(limbGeo, mat);
  armR.position.set(1.02, 1.85, 0.25);
  armR.scale.set(0.85, 1.2, 0.85);
  const legL = new THREE.Mesh(limbGeo, mat);
  legL.position.set(-0.55, 0.42, 0.25);
  const legR = new THREE.Mesh(limbGeo, mat);
  legR.position.set(0.55, 0.42, 0.25);
  g.add(armL, armR, legL, legR);

  const eyeMat = new THREE.MeshStandardMaterial({ color: '#2B141D', roughness: 0.1 });
  const eyeGeo = new THREE.SphereGeometry(0.11, 8, 8);
  const eL = new THREE.Mesh(eyeGeo, eyeMat);
  eL.position.set(-0.28, 3.12, 0.74);
  const eR = new THREE.Mesh(eyeGeo, eyeMat);
  eR.position.set(0.28, 3.12, 0.74);
  g.add(eL, eR);

  return g;
}

function makeIceCreamCone(scoopColors) {
  const g = new THREE.Group();
  const coneMat = new THREE.MeshStandardMaterial({ color: '#E39D52', roughness: 0.72 });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(4.2, 12, 20), coneMat);
  cone.rotation.x = Math.PI;
  cone.position.y = 6;
  cone.castShadow = true;
  cone.receiveShadow = true;
  g.add(cone);

  let y = 12.2;
  scoopColors.forEach((col, i) => {
    const r = 4.6 - i * 0.65;
    const mat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.3, clearcoat: 0.4 });
    const scoop = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat);
    scoop.scale.set(1.06, 0.9, 1.06);
    scoop.position.set(Math.sin(i * 2.1) * 0.45, y, Math.cos(i * 2.1) * 0.45);
    scoop.castShadow = true;
    g.add(scoop);
    y += r * 1.15;
  });

  const cherry = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 14, 12),
    new THREE.MeshPhysicalMaterial({ color: '#E8224C', roughness: 0.08, clearcoat: 1.0 })
  );
  cherry.position.y = y + 0.2;
  g.add(cherry);
  return g;
}

function makeMacaronStack(colors) {
  const g = new THREE.Group();
  const creamMat = new THREE.MeshStandardMaterial({ color: '#FFFDF7', roughness: 0.6 });
  let y = 0;
  colors.forEach((col, idx) => {
    const r = 4.8 - idx * 0.35;
    const shellMat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.42, clearcoat: 0.25 });
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.96, 1.1, 22), shellMat);
    bot.position.y = y + 0.55;
    bot.castShadow = true;
    bot.receiveShadow = true;
    const cream = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.92, 0.72, 22), creamMat);
    cream.position.y = y + 1.4;
    const top = new THREE.Mesh(new THREE.SphereGeometry(r, 22, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), shellMat);
    top.scale.set(1, 0.42, 1);
    top.position.y = y + 1.72;
    top.castShadow = true;
    g.add(bot, cream, top);
    y += 3.2;
  });
  return g;
}

function makeShortcakeHill(radius, height) {
  const g = new THREE.Group();
  const spongeMat = new THREE.MeshStandardMaterial({ color: '#F6D79C', roughness: 0.78 });
  const jamMat = new THREE.MeshStandardMaterial({ color: '#FF5C8F', roughness: 0.32 });
  const creamMat = new THREE.MeshStandardMaterial({ color: '#FFFBF5', roughness: 0.55 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.92, radius, height * 0.45, 28), spongeMat);
  base.position.y = height * 0.225;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const jam = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.9, radius * 0.93, height * 0.14, 28), jamMat);
  jam.position.y = height * 0.52;
  g.add(jam);

  const topSponge = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.86, radius * 0.9, height * 0.36, 28), spongeMat);
  topSponge.position.y = height * 0.76;
  topSponge.castShadow = true;
  g.add(topSponge);

  const icing = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, height * 0.18, 28), creamMat);
  icing.position.y = height * 0.98;
  icing.receiveShadow = true;
  g.add(icing);

  const berryMat = new THREE.MeshPhysicalMaterial({ color: '#FF2D60', roughness: 0.16, clearcoat: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#42C763', roughness: 0.5 });
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const bGroup = new THREE.Group();
    const berry = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.14, radius * 0.3, 12), berryMat);
    berry.rotation.x = Math.PI;
    berry.position.y = radius * 0.15;
    const leaf = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.12, radius * 0.04, 0.35, 6), leafMat);
    leaf.position.y = radius * 0.28;
    bGroup.add(berry, leaf);
    bGroup.position.set(Math.cos(ang) * radius * 0.56, height * 1.07, Math.sin(ang) * radius * 0.56);
    g.add(bGroup);
  }
  return g;
}

function makeLollipop(tex, height = 18) {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.5, height, 10),
    new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.42 })
  );
  stick.position.y = height / 2;
  stick.castShadow = true;
  g.add(stick);

  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.4, 1.35, 32),
    new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.1, clearcoat: 1.0, clearcoatRoughness: 0.06 })
  );
  disc.rotation.x = Math.PI / 2;
  disc.position.y = height + 3.2;
  disc.castShadow = true;
  g.add(disc);
  return g;
}

function makeBuntingGarland(s, poleTex) {
  const g = new THREE.Group();
  const mat4 = new THREE.Matrix4().makeBasis(s.right, s.up, s.tangent.clone().negate());
  g.position.copy(s.pos);
  g.rotation.setFromRotationMatrix(mat4);

  const poleGeo = new THREE.CylinderGeometry(0.32, 0.38, 10.5, 10);
  const poleMat = new THREE.MeshStandardMaterial({ map: poleTex, roughness: 0.35 });
  [-1, 1].forEach((side) => {
    const p = new THREE.Mesh(poleGeo, poleMat);
    p.position.set(side * (WALL_HALF_WIDTH + 0.9), 5.25, 0);
    g.add(p);
  });

  // Gentle sagging rope line
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = THREE.MathUtils.lerp(-(WALL_HALF_WIDTH + 0.9), WALL_HALF_WIDTH + 0.9, t);
    const y = 9.8 - Math.sin(t * Math.PI) * 1.45;
    pts.push(new THREE.Vector3(x, y, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.08, 6, false), new THREE.MeshStandardMaterial({ color: '#FFF8F2' })));

  const flagCols = ['#FF5C93', '#FFD15C', '#69E0A4', '#6BC2FF', '#C892FF'];
  const flagGeo = new THREE.ConeGeometry(0.62, 1.35, 3);
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    const p = curve.getPointAt(t);
    const flag = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({ color: flagCols[i % flagCols.length], roughness: 0.4 }));
    flag.rotation.x = Math.PI;
    flag.position.set(p.x, p.y - 0.65, 0);
    g.add(flag);
  }
  return g;
}

function createStarMesh(starMat) {
  const shape = new THREE.Shape();
  const outer = 1.1;
  const inner = 0.52;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.12,
    bevelSegments: 2,
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, starMat);
  mesh.castShadow = true;
  return mesh;
}

/**
 * Main Mario Kart 8 Sweet Sweet Canyon-inspired Dessert Circuit builder.
 */
export function createDessertTrack(scene) {
  const controlPoints = [
    new THREE.Vector3(0, 0.5, 0),
    new THREE.Vector3(0, 0.5, -85),
    new THREE.Vector3(55, 2.5, -150),
    new THREE.Vector3(135, 5.5, -145),
    new THREE.Vector3(185, 3.0, -85),
    new THREE.Vector3(170, 2.0, -5),
    new THREE.Vector3(120, 4.5, 55),
    new THREE.Vector3(145, 8.5, 130),
    new THREE.Vector3(70, 9.5, 175),
    new THREE.Vector3(-15, 6.0, 145),
    new THREE.Vector3(-55, 2.5, 85),
    new THREE.Vector3(-25, 0.8, 35),
  ];

  const curve = new THREE.CatmullRomCurve3(controlPoints, true, 'catmullrom', 0.45);
  const totalLength = curve.getLength();

  const samples = [];
  for (let i = 0; i < SAMPLE_COUNT; i++) {
    const u = i / SAMPLE_COUNT;
    const pos = curve.getPointAt(u);
    const tangent = curve.getTangentAt(u).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, WORLD_UP).normalize();
    const up = new THREE.Vector3().crossVectors(right, tangent).normalize();
    samples.push({ u, pos, tangent, right, up });
  }

  for (let i = 0; i < SAMPLE_COUNT; i++) {
    const prev = samples[(i - 3 + SAMPLE_COUNT) % SAMPLE_COUNT];
    const next = samples[(i + 3) % SAMPLE_COUNT];
    const turn = new THREE.Vector3().crossVectors(prev.tangent, next.tangent).y;
    const bankAngle = THREE.MathUtils.clamp(turn * 0.65, -0.09, 0.09);
    const s = samples[i];
    if (Math.abs(bankAngle) > 0.001) {
      s.right.applyAxisAngle(s.tangent, bankAngle).normalize();
      s.up.crossVectors(s.right, s.tangent).normalize();
    }
  }

  const group = new THREE.Group();
  scene.add(group);

  // 1. Rich Toasted Cocoa-Biscuit PBR Road Surface
  const roadTexSet = createRoadTexture();
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTexSet.map,
    bumpMap: roadTexSet.bumpMap,
    bumpScale: 0.22,
    roughnessMap: roadTexSet.roughnessMap,
    roughness: 0.92,
    metalness: 0.06,
  });
  const roadMesh = new THREE.Mesh(
    buildStripGeometry(samples, -ROAD_HALF_WIDTH, ROAD_HALF_WIDTH, 0, 0, 1, true),
    roadMat
  );
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // 2. Layered Sponge Cake Side Skirts
  const skirtMat = new THREE.MeshStandardMaterial({
    map: createCakeSkirtTexture(),
    roughness: 0.72,
  });
  group.add(new THREE.Mesh(buildSkirtGeometry(samples, -1, WALL_HALF_WIDTH - 0.1, 14), skirtMat));
  group.add(new THREE.Mesh(buildSkirtGeometry(samples, 1, WALL_HALF_WIDTH - 0.1, 14), skirtMat));

  // 3. Peppermint Candy-Cane Raised Curbs
  const curbMat = new THREE.MeshPhysicalMaterial({
    map: createPeppermintTexture(1, 56),
    roughness: 0.24,
    metalness: 0.04,
    clearcoat: 0.75,
  });
  const leftCurb = new THREE.Mesh(
    buildStripGeometry(samples, -WALL_HALF_WIDTH, -ROAD_HALF_WIDTH + 0.15, 0.4, 0.02, 1, true),
    curbMat
  );
  const rightCurb = new THREE.Mesh(
    buildStripGeometry(samples, ROAD_HALF_WIDTH - 0.15, WALL_HALF_WIDTH, 0.02, 0.4, 1, true),
    curbMat
  );
  leftCurb.receiveShadow = true;
  rightCurb.receiveShadow = true;
  group.add(leftCurb, rightCurb);

  // 4. Crispy Belgian Waffle Bridge (u ∈ [0.41, 0.51]) with bump shadows & support piers
  const bridgeStart = Math.floor(0.41 * SAMPLE_COUNT);
  const bridgeEnd = Math.floor(0.51 * SAMPLE_COUNT);
  const waffleTexSet = createWaffleTexture(3, 14);
  const waffleMat = new THREE.MeshStandardMaterial({
    map: waffleTexSet.map,
    bumpMap: waffleTexSet.bumpMap,
    bumpScale: 0.45,
    roughness: 0.58,
    metalness: 0.05,
  });
  const bridgeOverlay = new THREE.Mesh(
    buildStripGeometry(samples, -ROAD_HALF_WIDTH + 0.1, ROAD_HALF_WIDTH - 0.1, 0.04, 0.04, 1, false, bridgeStart, bridgeEnd),
    waffleMat
  );
  bridgeOverlay.receiveShadow = true;
  group.add(bridgeOverlay);

  // Bridge piers anchored into the Hot-Chocolate River
  const pierMat = new THREE.MeshStandardMaterial({ color: '#D48C4E', roughness: 0.7 });
  const pierGeo = new THREE.CylinderGeometry(1.6, 2.0, 14, 12);
  for (let i = bridgeStart + 6; i < bridgeEnd - 4; i += 14) {
    const s = samples[i];
    [-1, 1].forEach((side) => {
      const pier = new THREE.Mesh(pierGeo, pierMat);
      pier.position.copy(s.pos).addScaledVector(s.right, side * 9.2);
      pier.position.y -= 6.8;
      group.add(pier);
    });
  }

  // Cookie posts & smooth pink frosting guard ribbon
  const railMat = new THREE.MeshPhysicalMaterial({ color: '#FF7FA8', roughness: 0.25, clearcoat: 0.7 });
  const postMat = new THREE.MeshStandardMaterial({ color: '#FFFBF5', roughness: 0.55 });
  const postGeo = new THREE.CylinderGeometry(0.42, 0.45, 2.2, 10);
  const capGeo = new THREE.SphereGeometry(0.55, 10, 8);
  const capMat = new THREE.MeshPhysicalMaterial({ color: '#FF477E', roughness: 0.22, clearcoat: 0.9 });

  for (let i = 0; i < SAMPLE_COUNT; i += 6) {
    const s = samples[i];
    const isBridge = i >= bridgeStart && i <= bridgeEnd;
    if (!isBridge && i % 12 !== 0) continue;
    for (const side of [-1, 1]) {
      const p = new THREE.Mesh(postGeo, postMat);
      p.position.copy(s.pos).addScaledVector(s.right, side * (WALL_HALF_WIDTH + 0.35)).addScaledVector(s.up, 1.1);
      p.castShadow = isBridge;
      group.add(p);

      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.copy(p.position).addScaledVector(s.up, 1.15);
      group.add(cap);
    }
  }

  for (const side of [-1, 1]) {
    const railPts = [];
    for (let i = 0; i < SAMPLE_COUNT; i += 5) {
      const s = samples[i];
      railPts.push(s.pos.clone().addScaledVector(s.right, side * (WALL_HALF_WIDTH + 0.35)).addScaledVector(s.up, 1.55));
    }
    const railCurve = new THREE.CatmullRomCurve3(railPts, true);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(railCurve, 220, 0.28, 8, true), railMat));
  }

  // 5. Grand Patisserie Start/Finish Arch at u = 0 with live 3D Countdown Lights!
  const startS = samples[0];
  const checkLine = new THREE.Mesh(
    new THREE.PlaneGeometry(ROAD_HALF_WIDTH * 2, 4.4),
    new THREE.MeshStandardMaterial({ map: createCheckeredLineTexture(), roughness: 0.45 })
  );
  const startMat = new THREE.Matrix4().makeBasis(startS.right, startS.up, startS.tangent.clone().negate());
  checkLine.position.copy(startS.pos).addScaledVector(startS.up, 0.06);
  checkLine.rotation.setFromRotationMatrix(startMat);
  checkLine.rotateX(-Math.PI / 2);
  checkLine.receiveShadow = true;
  group.add(checkLine);

  const archGroup = new THREE.Group();
  archGroup.position.copy(startS.pos);
  archGroup.rotation.setFromRotationMatrix(startMat);

  const pillarTex = createPeppermintTexture(1, 3);
  const pillarMat = new THREE.MeshPhysicalMaterial({ map: pillarTex, roughness: 0.22, clearcoat: 0.8 });
  const pillarGeo = new THREE.CylinderGeometry(1.15, 1.38, 11.4, 18);
  const macaronColors = ['#FF9EC2', '#FFE07D', '#98E0B4'];
  for (const side of [-1, 1]) {
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.set(side * (WALL_HALF_WIDTH + 1.25), 5.7, 0);
    pillar.castShadow = true;
    archGroup.add(pillar);

    // Decorative macaron pedestal rings at base of each pillar
    const baseMac = makeMacaronStack(macaronColors);
    baseMac.scale.setScalar(0.56);
    baseMac.position.set(side * (WALL_HALF_WIDTH + 1.25), 0, 0);
    archGroup.add(baseMac);
  }

  // Striped patisserie awning beam
  const awningMat = new THREE.MeshStandardMaterial({
    map: createAwningTexture(8, 1, '#FF5C93', '#FFF8F2'),
    roughness: 0.4,
  });
  const awning = new THREE.Mesh(new THREE.BoxGeometry(WALL_HALF_WIDTH * 2 + 4.4, 1.2, 2.4), awningMat);
  awning.position.set(0, 12.1, 0);
  awning.castShadow = true;
  archGroup.add(awning);

  // Checkered "SUGAR SWIRL GP" banner
  const bannerMesh = new THREE.Mesh(
    new THREE.BoxGeometry(WALL_HALF_WIDTH * 2 + 3.2, 3.6, 0.72),
    new THREE.MeshStandardMaterial({ map: createFinishBannerTexture(), roughness: 0.3 })
  );
  bannerMesh.position.set(0, 9.75, 0);
  bannerMesh.castShadow = true;
  archGroup.add(bannerMesh);

  // Giant sprinkled donut crown positioned cleanly so it fits inside desktop title frame!
  const archDonut = makeSprinkledDonut(3.8, 1.35, '#FF7FB0', archGroup);
  archDonut.position.set(0, 14.3, 0);

  // Live 3D 4-bulb Countdown Traffic Light Bar (visible from BOTH front menu & rear race grid)
  const countdownBulbs = [];
  const lightBar = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 1.25, 1.1),
    new THREE.MeshStandardMaterial({ color: '#3C1B28', roughness: 0.3, metalness: 0.4 })
  );
  lightBar.position.set(0, 7.25, 0);
  archGroup.add(lightBar);

  for (let i = 0; i < 4; i++) {
    const bMat = new THREE.MeshStandardMaterial({
      color: '#5C3A47',
      emissive: '#000000',
      emissiveIntensity: 0,
      roughness: 0.15,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), bMat);
    bulb.position.set((i - 1.5) * 1.55, 7.25, 0.45);
    const bulbFront = bulb.clone();
    bulbFront.position.z = -0.45;
    archGroup.add(bulb, bulbFront);
    countdownBulbs.push(bMat);
  }

  group.add(archGroup);

  // 6. Giant Frosted Donut Tunnels along back straight (widened clearance!)
  const tunnelConfigs = [
    { u: 0.14, color: '#FF8AB5' },
    { u: 0.175, color: '#78DBA0' },
    { u: 0.21, color: '#6E3F2B' },
  ];
  tunnelConfigs.forEach(({ u, color }) => {
    const s = samples[Math.floor(u * SAMPLE_COUNT)];
    const m = new THREE.Matrix4().makeBasis(s.right, s.up, s.tangent.clone().negate());
    const tGroup = new THREE.Group();
    tGroup.position.copy(s.pos);
    tGroup.rotation.setFromRotationMatrix(m);
    const d = makeSprinkledDonut(16.8, 3.0, color, tGroup);
    d.position.set(0, 4.0, 0);
    group.add(tGroup);
  });

  // 7. Overhead Bunting Garlands & Candy-Cane Street Lamps
  [0.06, 0.38, 0.46, 0.64, 0.88].forEach((u) => {
    group.add(makeBuntingGarland(samples[Math.floor(u * SAMPLE_COUNT)], pillarTex));
  });

  for (let i = 0; i < 18; i++) {
    const u = (i / 18 + 0.02) % 1;
    const s = samples[Math.floor(u * SAMPLE_COUNT)];
    const side = i % 2 === 0 ? 1 : -1;
    const lamp = makeCandyLamp(pillarTex);
    lamp.position.copy(s.pos).addScaledVector(s.right, side * (WALL_HALF_WIDTH + 1.8));
    lamp.position.y -= 0.2;
    group.add(lamp);
  }

  // 8. Glowing Candy Corner Turn Signs (>>>) on major corners
  const turnSignTex = createTurnSignTexture();
  const turnSignMat = new THREE.MeshBasicMaterial({ map: turnSignTex });
  [
    { u: 0.11, side: -1 },
    { u: 0.29, side: 1 },
    { u: 0.57, side: -1 },
    { u: 0.71, side: 1 },
    { u: 0.88, side: -1 },
  ].forEach(({ u, side }) => {
    const s = samples[Math.floor(u * SAMPLE_COUNT)];
    const sg = new THREE.Group();
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 4.5, 8),
      new THREE.MeshStandardMaterial({ color: '#FFF8F2' })
    );
    pole.position.y = 2.25;
    const board = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.6, 0.32), [
      new THREE.MeshStandardMaterial({ color: '#4B1D2C' }),
      new THREE.MeshStandardMaterial({ color: '#4B1D2C' }),
      new THREE.MeshStandardMaterial({ color: '#4B1D2C' }),
      new THREE.MeshStandardMaterial({ color: '#4B1D2C' }),
      turnSignMat,
      turnSignMat,
    ]);
    board.position.y = 4.6;
    sg.add(pole, board);
    sg.position.copy(s.pos).addScaledVector(s.right, side * (WALL_HALF_WIDTH + 2.8));
    sg.lookAt(s.pos.clone().addScaledVector(s.tangent, -8));
    group.add(sg);
  });

  // 9. Rich Sculpted Trackside Landmarks
  const addSideProp = (u, side, distFromWall, mesh, yOffset = -1.2) => {
    const s = samples[Math.floor(u * SAMPLE_COUNT) % SAMPLE_COUNT];
    const p = s.pos.clone().addScaledVector(s.right, side * (WALL_HALF_WIDTH + distFromWall));
    p.y += yOffset;
    mesh.position.copy(p);
    group.add(mesh);
    return mesh;
  };

  // Giant Frosted Cupcakes (deeply grounded in sloped frosting hills)
  [
    [0.09, 1, 15, '#FF9EC2', '#FFC8DD'],
    [0.33, -1, 17, '#A0E8B8', '#FFE599'],
    [0.62, 1, 16, '#FFD685', '#FFAEC9'],
    [0.80, -1, 16, '#D0B4FF', '#B8E0FF'],
  ].forEach(([u, side, dist, ic, wr]) => {
    addSideProp(u, side, dist, makeGiantCupcake(ic, wr), -6.5);
  });

  // Gingerbread / Wafer Biscuit Cottages with blooming warm windows!
  [
    [0.04, -1, 20, '#FF5C93'],
    [0.24, 1, 22, '#6EC49B'],
    [0.67, -1, 22, '#FF8C5A'],
    [0.95, -1, 21, '#FF5C93'],
  ].forEach(([u, side, dist, roofCol]) => {
    const house = makeBiscuitCottage(roofCol);
    const s = samples[Math.floor(u * SAMPLE_COUNT)];
    const p = s.pos.clone().addScaledVector(s.right, side * (WALL_HALF_WIDTH + dist));
    p.y -= 5.5;
    house.position.copy(p);
    house.lookAt(s.pos.x, p.y, s.pos.z);
    group.add(house);
  });

  // Embossed Chocolate Bar Monoliths
  [
    [0.19, -1, 15],
    [0.39, -1, 16],
    [0.75, 1, 16],
  ].forEach(([u, side, dist]) => {
    const bar = makeChocolateBarMonolith();
    bar.rotation.z = side * 0.14;
    bar.rotation.y = u * Math.PI * 3;
    addSideProp(u, side, dist, bar, -2.5);
  });

  // Swirled Cotton-Candy Trees
  const cottonColors = ['#FFA8CC', '#9DE8C0', '#B5D8FF', '#FFD99E', '#D5B5FF'];
  for (let i = 0; i < 16; i++) {
    const u = (i * 0.062 + 0.015) % 1;
    if (u > 0.41 && u < 0.52) continue;
    const side = i % 2 === 0 ? -1 : 1;
    addSideProp(u, side, 12 + (i % 3) * 6, makeCottonCandyTree(cottonColors[i % cottonColors.length]), -3.0);
  }

  // Lollipop Forest
  const lolliTexes = [
    createLollipopTexture('#FF5D9E', '#FFF8F0'),
    createLollipopTexture('#52C79A', '#FFFDF6'),
    createLollipopTexture('#FFAE38', '#FFFBF2'),
    createLollipopTexture('#5DB8FF', '#F8FCFF'),
  ];
  for (let i = 0; i < 22; i++) {
    const u = (i * 0.044 + 0.03) % 1;
    if (u > 0.40 && u < 0.52) continue;
    const side = i % 2 === 0 ? 1 : -1;
    const lp = makeLollipop(lolliTexes[i % lolliTexes.length], 13 + (i % 4) * 3.5);
    lp.rotation.y = (i * 1.3) % Math.PI;
    addSideProp(u, side, 7 + (i % 4) * 5.2, lp, -2.5);
  }

  // Soft-Serve Ice-Cream Cones & Macaron Stacks (firmly seated in frosting hills!)
  [
    [0.06, 1, 14, ['#FFB5D0', '#FFF6D8']],
    [0.27, -1, 15, ['#B8F0CB', '#FFE0EC', '#FFF6D8']],
    [0.36, 1, 16, ['#FFE09E', '#FF9EC2']],
    [0.58, -1, 15, ['#D5BAFF', '#FFF6D8']],
    [0.69, 1, 15, ['#FF9EC2', '#A8E6CF', '#FFF6D8']],
    [0.82, -1, 14, ['#FFE599', '#FFB5D0']],
    [0.93, 1, 13, ['#A8E6CF', '#FFF6D8']],
  ].forEach(([u, side, dist, scoops]) => addSideProp(u, side, dist, makeIceCreamCone(scoops), -9.5));

  [
    [0.10, -1, 11, ['#FFAAC8', '#FFF0B8', '#B8ECC8']],
    [0.32, -1, 12, ['#B5DFFF', '#FFE0EC', '#E3C2FF']],
    [0.55, 1, 12, ['#FFCE9E', '#B8ECC8', '#FFAAC8']],
    [0.74, -1, 13, ['#E3C2FF', '#FFF0B8', '#FFAAC8']],
    [0.87, 1, 11, ['#B8ECC8', '#FFCE9E', '#B5DFFF']],
  ].forEach(([u, side, dist, cols]) => addSideProp(u, side, dist, makeMacaronStack(cols), -5.8));

  // Giant Layered Strawberry Shortcake Hills in center infield & vista
  const cake1 = makeShortcakeHill(18, 16);
  cake1.position.set(78, -5.8, -55);
  group.add(cake1);
  const cake2 = makeShortcakeHill(14, 13);
  cake2.position.set(52, -5.8, 72);
  group.add(cake2);
  const cake3 = makeShortcakeHill(22, 19);
  cake3.position.set(-105, -5.5, -20);
  group.add(cake3);

  // Cheering Glossy Gummy Bear Spectators
  const gummyColors = ['#FF4D79', '#FFB833', '#52D18C', '#FF8547', '#A978FF', '#45B8FF'];
  const gummies = [];
  for (let i = 0; i < 20; i++) {
    const u = (i * 0.048 + 0.018) % 1;
    if (u > 0.41 && u < 0.51) continue;
    const side = i % 3 === 0 ? -1 : 1;
    const gb = makeGummyBear(gummyColors[i % gummyColors.length]);
    const s = samples[Math.floor(u * SAMPLE_COUNT) % SAMPLE_COUNT];
    const p = s.pos.clone().addScaledVector(s.right, side * (WALL_HALF_WIDTH + 4.8));
    p.y -= 0.4;
    gb.position.copy(p);
    gb.lookAt(s.pos.x, p.y, s.pos.z);
    group.add(gb);
    gummies.push({ mesh: gb, baseY: p.y, phase: i * 0.85, speed: 4.5 + (i % 4) * 0.9 });
  }

  // 10. Glowing Animated Boost Pads (bright enough to bloom softly!)
  const boostShaderMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float stripe = fract((vUv.y - abs(vUv.x - 0.5) * 0.9) * 3.0 - uTime * 3.0);
        float chev = smoothstep(0.22, 0.40, stripe) * (1.0 - smoothstep(0.66, 0.80, stripe));
        vec3 base = mix(vec3(1.0, 0.25, 0.58), vec3(1.0, 0.72, 0.15), vUv.y);
        vec3 glow = mix(vec3(1.0, 0.96, 0.5), vec3(0.4, 1.0, 0.9), fract(uTime * 0.8 + vUv.y));
        vec3 col = mix(base * 0.78, glow * 1.45, chev);
        float edge = max(smoothstep(0.44, 0.5, abs(vUv.x - 0.5)), smoothstep(0.46, 0.5, abs(vUv.y - 0.5)));
        col = mix(col, vec3(1.0, 1.0, 1.0), edge * 0.9);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const boostPads = [
    { u: 0.08, lateral: -3.2 },
    { u: 0.26, lateral: 3.4 },
    { u: 0.44, lateral: 0.0 },
    { u: 0.61, lateral: -3.0 },
    { u: 0.77, lateral: 2.8 },
    { u: 0.92, lateral: 0.0 },
  ].map(({ u, lateral }) => {
    const s = samples[Math.floor(u * SAMPLE_COUNT) % SAMPLE_COUNT];
    const pos = s.pos.clone().addScaledVector(s.right, lateral).addScaledVector(s.up, 0.1);
    const mat4 = new THREE.Matrix4().makeBasis(s.right, s.up, s.tangent.clone().negate());
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 7.6), boostShaderMat);
    mesh.position.copy(pos);
    mesh.rotation.setFromRotationMatrix(mat4);
    mesh.rotateX(-Math.PI / 2);
    group.add(mesh);
    return { u, lateral, pos, radius: 3.2, tangent: s.tangent.clone(), right: s.right.clone() };
  });

  // 11. Crispy Waffle Jump Ramps
  const rampWaffle = createWaffleTexture(2, 2);
  const rampMat = new THREE.MeshStandardMaterial({
    map: rampWaffle.map,
    bumpMap: rampWaffle.bumpMap,
    bumpScale: 0.4,
    roughness: 0.48,
    metalness: 0.05,
  });
  const rampGeo = new THREE.BoxGeometry(6.8, 0.55, 7.2);
  const jumpRamps = [
    { u: 0.31, lateral: 0.0 },
    { u: 0.485, lateral: 0.0 },
    { u: 0.84, lateral: -2.4 },
  ].map(({ u, lateral }) => {
    const s = samples[Math.floor(u * SAMPLE_COUNT) % SAMPLE_COUNT];
    const pos = s.pos.clone().addScaledVector(s.right, lateral);
    const mat4 = new THREE.Matrix4().makeBasis(s.right, s.up, s.tangent.clone().negate());
    const mesh = new THREE.Mesh(rampGeo, rampMat);
    mesh.position.copy(pos).addScaledVector(s.up, 0.85);
    mesh.rotation.setFromRotationMatrix(mat4);
    mesh.rotateX(0.24);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return { u, lateral, pos, tangent: s.tangent.clone(), right: s.right.clone() };
  });

  // 12. Glossy Sticky Jam Puddles
  const jamGeo = new THREE.CircleGeometry(2.9, 24);
  const jamPuddles = [
    { u: 0.16, lateral: -4.2, color: '#B81F5B' },
    { u: 0.38, lateral: 4.1, color: '#FFF6E8' },
    { u: 0.56, lateral: -3.8, color: '#CC2868' },
    { u: 0.69, lateral: 3.6, color: '#4A2416' },
    { u: 0.89, lateral: 4.0, color: '#B81F5B' },
  ].map(({ u, lateral, color }) => {
    const s = samples[Math.floor(u * SAMPLE_COUNT) % SAMPLE_COUNT];
    const pos = s.pos.clone().addScaledVector(s.right, lateral).addScaledVector(s.up, 0.08);
    const mat4 = new THREE.Matrix4().makeBasis(s.right, s.up, s.tangent.clone().negate());
    const mat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const mesh = new THREE.Mesh(jamGeo, mat);
    mesh.position.copy(pos);
    mesh.rotation.setFromRotationMatrix(mat4);
    mesh.rotateX(-Math.PI / 2);
    mesh.scale.set(1.18, 0.86, 1);
    group.add(mesh);
    return { u, lateral, pos, radius: 2.85, color };
  });

  // 13. Glowing Collectible Sugar Stars
  const starMat = new THREE.MeshPhysicalMaterial({
    color: '#FFE64D',
    emissive: '#FFB318',
    emissiveIntensity: 0.65,
    roughness: 0.12,
    metalness: 0.35,
    clearcoat: 1.0,
  });
  const sugarStars = [];
  const starArcCenters = [0.058, 0.09, 0.145, 0.23, 0.34, 0.46, 0.54, 0.66, 0.72, 0.81, 0.86, 0.93];
  starArcCenters.forEach((arcU, aIdx) => {
    const baseLat = Math.sin(aIdx * 2.15) * 4.4;
    for (let k = 0; k < 3; k++) {
      const u = (arcU + k * 0.008) % 1;
      const s = samples[Math.floor(u * SAMPLE_COUNT) % SAMPLE_COUNT];
      const lat = THREE.MathUtils.clamp(baseLat + (k - 1) * 1.1, -6.5, 6.5);
      const pos = s.pos.clone().addScaledVector(s.right, lat).addScaledVector(s.up, 1.85);
      const mesh = createStarMesh(starMat);
      mesh.position.copy(pos);
      group.add(mesh);
      sugarStars.push({
        u,
        lateral: lat,
        pos,
        baseY: pos.y,
        mesh,
        collected: false,
        respawnTimer: 0,
        phase: aIdx * 0.9 + k * 0.5,
      });
    }
  });

  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < SAMPLE_COUNT; i += 4) {
    const p = samples[i].pos;
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  }
  const minimapBounds = { minX, maxX, minZ, maxZ };
  const minimapPoints = [];
  for (let i = 0; i < SAMPLE_COUNT; i += 4) {
    minimapPoints.push({ x: samples[i].pos.x, z: samples[i].pos.z });
  }

  const tmpDiff = new THREE.Vector3();

  function projectToTrack(worldPos, hintIndex = -1) {
    let bestIdx = 0;
    let bestDistSq = Infinity;

    if (hintIndex >= 0) {
      const window = 28;
      for (let offset = -window; offset <= window; offset++) {
        const idx = (hintIndex + offset + SAMPLE_COUNT) % SAMPLE_COUNT;
        const p = samples[idx].pos;
        const dx = worldPos.x - p.x;
        const dy = worldPos.y - p.y;
        const dz = worldPos.z - p.z;
        const dSq = dx * dx + dy * dy * 0.25 + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestIdx = idx;
        }
      }
    }

    if (bestDistSq > 900 || hintIndex < 0) {
      for (let i = 0; i < SAMPLE_COUNT; i += 2) {
        const p = samples[i].pos;
        const dx = worldPos.x - p.x;
        const dz = worldPos.z - p.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestIdx = i;
        }
      }
      for (let offset = -2; offset <= 2; offset++) {
        const idx = (bestIdx + offset + SAMPLE_COUNT) % SAMPLE_COUNT;
        const p = samples[idx].pos;
        const dx = worldPos.x - p.x;
        const dz = worldPos.z - p.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestIdx = idx;
        }
      }
    }

    const s = samples[bestIdx];
    tmpDiff.subVectors(worldPos, s.pos);
    const lateralOffset = tmpDiff.dot(s.right);
    return {
      u: s.u,
      index: bestIdx,
      centerPos: s.pos,
      tangent: s.tangent,
      right: s.right,
      up: s.up,
      lateralOffset,
      roadY: s.pos.y + s.right.y * lateralOffset,
    };
  }

  function getSampleAtU(u) {
    const wrapped = ((u % 1) + 1) % 1;
    const idx = Math.floor(wrapped * SAMPLE_COUNT) % SAMPLE_COUNT;
    return { ...samples[idx], index: idx };
  }

  /**
   * Drives the 3D traffic light bulbs on the Grand Patisserie Arch.
   * step: 0 = all off, 3 = red1, 2 = red1+red2, 1 = red1+red2+red3, -1 = all GO green!
   */
  function setCountdownLight(step) {
    countdownBulbs.forEach((m, idx) => {
      if (step === -1) {
        m.color.set('#6CFF9A');
        m.emissive.set('#2DFF70');
        m.emissiveIntensity = idx === 3 ? 2.6 : 1.4;
      } else if (step >= 1 && step <= 3) {
        const onCount = 4 - step; // 3->1 red, 2->2 red, 1->3 red
        if (idx < onCount) {
          m.color.set('#FF4B6E');
          m.emissive.set('#FF1E4D');
          m.emissiveIntensity = 2.4;
        } else {
          m.color.set('#5C3A47');
          m.emissive.set('#000000');
          m.emissiveIntensity = 0;
        }
      } else {
        m.color.set('#5C3A47');
        m.emissive.set('#000000');
        m.emissiveIntensity = 0;
      }
    });
  }

  return {
    group,
    curve,
    samples,
    totalLength,
    boostPads,
    jumpRamps,
    jamPuddles,
    sugarStars,
    minimapPoints,
    minimapBounds,
    projectToTrack,
    getSampleAtU,
    setCountdownLight,
    resetStars() {
      for (let i = 0; i < sugarStars.length; i++) {
        sugarStars[i].collected = false;
        sugarStars[i].respawnTimer = 0;
        sugarStars[i].mesh.visible = true;
      }
    },
    update(dt, elapsed) {
      boostShaderMat.uniforms.uTime.value = elapsed;

      for (let i = 0; i < gummies.length; i++) {
        const gb = gummies[i];
        gb.mesh.position.y = gb.baseY + Math.abs(Math.sin(elapsed * gb.speed + gb.phase)) * 1.15;
        gb.mesh.rotation.z = Math.sin(elapsed * gb.speed * 0.5 + gb.phase) * 0.1;
      }

      for (let i = 0; i < sugarStars.length; i++) {
        const st = sugarStars[i];
        if (st.collected) {
          st.respawnTimer -= dt;
          if (st.respawnTimer <= 0) {
            st.collected = false;
            st.mesh.visible = true;
          }
        } else {
          st.mesh.rotation.y = elapsed * 2.4 + st.phase;
          st.mesh.position.y = st.baseY + Math.sin(elapsed * 3.0 + st.phase) * 0.35;
        }
      }
    },
  };
}
