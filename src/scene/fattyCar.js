import * as THREE from 'three';
import { createLicensePlateTexture } from './textures.js';

export const CAR_ROSTER = [
  {
    id: 'mochi',
    name: 'Mochi Berry',
    plate: 'MOCHI',
    topping: 'cherry',
    driverType: 'bunny',
    flavor: 'Strawberry Cream',
    bodyColor: '#FF94B9',
    bellyColor: '#FFE0EC',
    cabinColor: '#FFF9F6',
    accentColor: '#FF3E7E',
    icingColor: '#FFF9F6',
    irisColor: '#D92E70',
    tireColor: '#FF7FA9',
    rimColor: '#FFF8F2',
    cheekColor: '#FF568B',
    sheenColor: '#FFF3F8',
    charmColor: '#FFD65C',
  },
  {
    id: 'pudding',
    name: 'Pudding Puff',
    plate: 'FLAN',
    topping: 'caramel',
    driverType: 'beret-bear',
    flavor: 'Custard Caramel',
    bodyColor: '#FFDC6B',
    bellyColor: '#FFF3C4',
    cabinColor: '#FFFDF8',
    accentColor: '#C9681A',
    icingColor: '#9E4716',
    irisColor: '#9E4B14',
    tireColor: '#D19358',
    rimColor: '#FFF9E8',
    cheekColor: '#FF8D61',
    sheenColor: '#FFFBE6',
    charmColor: '#FF6B8B',
  },
  {
    id: 'matcha',
    name: 'Matcha Roll',
    plate: 'MATCHA',
    topping: 'mochi-ears',
    driverType: 'kitty',
    flavor: 'Cream Green Tea',
    bodyColor: '#8AD996',
    bellyColor: '#DCF7E0',
    cabinColor: '#FFFDF9',
    accentColor: '#2E7D4A',
    icingColor: '#FFFDF7',
    irisColor: '#267844',
    tireColor: '#4A362F',
    rimColor: '#FFF9F2',
    cheekColor: '#FF86AA',
    sheenColor: '#EEFFF0',
    charmColor: '#FFE066',
  },
  {
    id: 'choco',
    name: 'Choco Chonk',
    plate: 'CHOCO',
    topping: 'sprinkle-ears',
    driverType: 'chef-bear',
    flavor: 'Fudge Truffle',
    bodyColor: '#7D4A2E',
    bellyColor: '#CFA07D',
    cabinColor: '#FFEEE0',
    accentColor: '#FF70AB',
    icingColor: '#FFF4EA',
    irisColor: '#FF619B',
    tireColor: '#593320',
    rimColor: '#FFDEB0',
    cheekColor: '#FF78A4',
    sheenColor: '#FFE6D4',
    charmColor: '#FF70AB',
  },
];

function createHeartGeometry(scale = 1, depth = 0.14) {
  const s = new THREE.Shape();
  // Upright heart centered near (0, 0), lobes at +Y, tip at -Y
  s.moveTo(0, -0.34 * scale);
  s.bezierCurveTo(-0.56 * scale, -0.02 * scale, -0.52 * scale, 0.42 * scale, -0.22 * scale, 0.42 * scale);
  s.bezierCurveTo(-0.08 * scale, 0.42 * scale, 0, 0.28 * scale, 0, 0.18 * scale);
  s.bezierCurveTo(0, 0.28 * scale, 0.08 * scale, 0.42 * scale, 0.22 * scale, 0.42 * scale);
  s.bezierCurveTo(0.52 * scale, 0.42 * scale, 0.56 * scale, -0.02 * scale, 0, -0.34 * scale);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.42,
    bevelSize: 0.045 * scale,
    bevelSegments: 4,
    curveSegments: 18,
  });
  geo.center();
  return geo;
}

function createSwissRollEndTexture(cakeColor = '#7BC987', creamColor = '#FFFBF5') {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = cakeColor;
  ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = creamColor;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const cx = s / 2;
  const cy = s / 2;
  for (let i = 0; i <= 140; i++) {
    const t = i / 140;
    const a = t * Math.PI * 5.2;
    const r = t * s * 0.42;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSatinBow(colorMat, goldMat) {
  const g = new THREE.Group();
  const loopGeo = new THREE.TorusGeometry(0.32, 0.14, 12, 20);
  const leftLoop = new THREE.Mesh(loopGeo, colorMat);
  leftLoop.scale.set(1.22, 0.85, 0.65);
  leftLoop.position.set(-0.34, 0.08, 0);
  leftLoop.rotation.z = 0.25;
  leftLoop.castShadow = true;

  const rightLoop = leftLoop.clone();
  rightLoop.position.set(0.34, 0.08, 0);
  rightLoop.rotation.z = -0.25;

  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), goldMat);
  knot.scale.set(0.95, 0.9, 0.85);
  knot.position.set(0, 0.05, 0.04);

  // Flowing ribbon tails
  const tailGeo = new THREE.BoxGeometry(0.22, 0.56, 0.08);
  const tailL = new THREE.Mesh(tailGeo, colorMat);
  tailL.position.set(-0.22, -0.32, 0.02);
  tailL.rotation.z = 0.34;
  const tailR = tailL.clone();
  tailR.position.set(0.22, -0.32, 0.02);
  tailR.rotation.z = -0.34;

  g.add(leftLoop, rightLoop, knot, tailL, tailR);
  return g;
}

/**
 * Designer Frosted-Donut Wheel with champagne-gold 5-petal flower-star alloy rim.
 */
function createDesignerWheel(spec, radius = 0.62, tube = 0.34, goldMat) {
  const pivot = new THREE.Group();
  const spinGroup = new THREE.Group();
  pivot.add(spinGroup);

  const rubberMat = new THREE.MeshPhysicalMaterial({
    color: '#382121',
    roughness: 0.68,
    metalness: 0.05,
  });
  const mainTire = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 18, 30), rubberMat);
  mainTire.rotation.y = Math.PI / 2;
  mainTire.castShadow = true;
  mainTire.receiveShadow = true;
  spinGroup.add(mainTire);

  // Glossy pearlescent frosted donut sidewall ring
  const glazeMat = new THREE.MeshPhysicalMaterial({
    color: spec.tireColor,
    roughness: 0.14,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    iridescence: 0.25,
  });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.96, tube * 0.55, 14, 26), glazeMat);
  outerRing.rotation.y = Math.PI / 2;
  outerRing.position.x = 0.18;
  spinGroup.add(outerRing);
  const innerRing = outerRing.clone();
  innerRing.position.x = -0.18;
  spinGroup.add(innerRing);

  // Sidewall pastel pearl sprinkles
  const spCols = ['#FFE578', '#FFFFFF', '#7FF0B0', '#8AD0FF'];
  const spGeo = new THREE.CapsuleGeometry(0.032, 0.095, 3, 5);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sp = new THREE.Mesh(spGeo, new THREE.MeshStandardMaterial({ color: spCols[i % spCols.length], roughness: 0.22 }));
    sp.position.set(0.35, Math.cos(a) * radius * 0.95, Math.sin(a) * radius * 0.95);
    sp.rotation.x = a + 0.55;
    spinGroup.add(sp);
  }

  // Deep-dish inner wheel barrel
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.66, radius * 0.66, tube * 1.44, 22),
    new THREE.MeshStandardMaterial({ color: '#FFF7F2', metalness: 0.55, roughness: 0.25 })
  );
  barrel.rotation.z = Math.PI / 2;
  spinGroup.add(barrel);

  // 5-petal champagne-gold flower-star alloy spokes!
  const petalGeo = new THREE.SphereGeometry(radius * 0.22, 12, 10);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(petalGeo, goldMat);
    petal.scale.set(0.45, 0.85, 1.38);
    petal.position.set(0.22, Math.cos(a) * radius * 0.34, Math.sin(a) * radius * 0.34);
    petal.rotation.x = -a;
    const petalIn = petal.clone();
    petalIn.position.x = -0.22;
    spinGroup.add(petal, petalIn);
  }

  // Glossy pastel gem center cap
  const gemMat = new THREE.MeshPhysicalMaterial({
    color: spec.accentColor,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
  });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), gemMat);
  cap.scale.set(0.65, 1, 1);
  cap.position.x = 0.28;
  const capIn = cap.clone();
  capIn.position.x = -0.28;
  spinGroup.add(cap, capIn);

  // Colored inner brake caliper
  const caliper = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.34, 0.28),
    new THREE.MeshStandardMaterial({ color: spec.accentColor, roughness: 0.25, metalness: 0.25 })
  );
  caliper.position.set(0, 0.22, -0.2);
  pivot.add(caliper);

  return { pivot, spinGroup };
}

/**
 * Custom adorable chibi mascot driver tailored to each dessert car!
 */
function createCustomDriver(spec, goldMat) {
  const g = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: '#28101A', roughness: 0.12 });
  const cheekMat = new THREE.MeshBasicMaterial({ color: '#FF86AA' });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#FFFBF7', roughness: 0.55 });
  const accentMat = new THREE.MeshPhysicalMaterial({ color: spec.accentColor, roughness: 0.25, clearcoat: 0.7 });

  const furColors = {
    bunny: '#FFF6EE',
    'beret-bear': '#E8B37C',
    kitty: '#FFFDFB',
    'chef-bear': '#D19A6E',
  };
  const furMat = new THREE.MeshStandardMaterial({ color: furColors[spec.driverType] || '#FFF6EE', roughness: 0.6 });

  // Cozy collar/scarf
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), accentMat);
  body.scale.set(1.12, 0.85, 0.82);
  body.position.y = 0.22;
  g.add(body);

  // Round chibi head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.43, 18, 14), furMat);
  head.scale.set(1.06, 0.96, 0.98);
  head.position.y = 0.66;
  g.add(head);

  // Shiny cute eyes + rosy cheeks + tiny nose (facing -Z!)
  [-0.15, 0.15].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), darkMat);
    eye.position.set(ex, 0.68, -0.39);
    const spark = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }));
    spark.position.set(ex - 0.015, 0.7, -0.43);
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), cheekMat);
    blush.scale.set(1.25, 0.6, 0.4);
    blush.position.set(ex * 1.55, 0.6, -0.36);
    g.add(eye, spark, blush);
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), darkMat);
  nose.position.set(0, 0.62, -0.42);
  g.add(nose);

  // Signature driver ears & hats!
  if (spec.driverType === 'bunny') {
    const innerMat = new THREE.MeshStandardMaterial({ color: '#FFA8C5', roughness: 0.55 });
    [-0.2, 0.2].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 6, 10), furMat);
      ear.position.set(ex, 1.18, 0.04);
      ear.rotation.z = ex > 0 ? -0.18 : 0.18;
      ear.rotation.x = 0.14;
      const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.3, 4, 8), innerMat);
      inner.position.set(ex, 1.16, -0.02);
      inner.rotation.copy(ear.rotation);
      g.add(ear, inner);
    });
    const bow = createSatinBow(accentMat, goldMat);
    bow.scale.setScalar(0.32);
    bow.position.set(-0.22, 0.98, -0.18);
    g.add(bow);
  } else if (spec.driverType === 'beret-bear') {
    [-0.31, 0.31].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), furMat);
      ear.position.set(ex, 0.97, 0.02);
      g.add(ear);
    });
    // Cute tilted chocolate pastry beret
    const beret = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 16, 10),
      new THREE.MeshPhysicalMaterial({ color: '#6E361E', roughness: 0.45, clearcoat: 0.3 })
    );
    beret.scale.set(1.12, 0.36, 1.08);
    beret.position.set(0.05, 1.03, 0.02);
    beret.rotation.z = -0.22;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 6), goldMat);
    stem.position.set(0.08, 1.18, 0.02);
    g.add(beret, stem);
  } else if (spec.driverType === 'kitty') {
    const innerMat = new THREE.MeshStandardMaterial({ color: '#FFA3C0', roughness: 0.55 });
    [-0.27, 0.27].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 4), furMat);
      ear.position.set(ex, 1.05, 0.02);
      ear.rotation.z = ex > 0 ? -0.35 : 0.35;
      ear.rotation.y = Math.PI / 4;
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 4), innerMat);
      inner.position.set(ex, 1.02, -0.04);
      inner.rotation.copy(ear.rotation);
      g.add(ear, inner);
    });
    // Cute golden bell collar
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), goldMat);
    bell.position.set(0, 0.34, -0.34);
    g.add(bell);
  } else {
    [-0.31, 0.31].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), furMat);
      ear.position.set(ex, 0.96, 0.04);
      g.add(ear);
    });
    // Tall puffy white pastry-chef toque hat!
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.2, 14), whiteMat);
    band.position.y = 1.06;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), whiteMat);
    puff.scale.set(1.08, 0.8, 1.08);
    puff.position.y = 1.28;
    g.add(band, puff);
  }

  // Pastel-and-gold steering wheel + tiny paws!
  const wheelRig = new THREE.Group();
  wheelRig.position.set(0, 0.38, -0.5);
  wheelRig.rotation.x = 0.5;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.046, 10, 20), goldMat);
  const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.042, 0.042), goldMat);
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), accentMat);
  [-0.22, 0.22].forEach((px) => {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), furMat);
    paw.position.set(px, 0.0, 0.04);
    wheelRig.add(paw);
  });
  wheelRig.add(rim, spoke, hub);
  g.add(wheelRig);

  return { group: g, head, wheelRig };
}

/**
 * Builds a boutique Pixar / Sanrio-inspired pearlescent fatty dessert coupe
 * facing -Z (rear at +Z).
 */
export function createFattyCar(spec) {
  const root = new THREE.Group();
  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  // Pearlescent candy clearcoat paint!
  const glossyBodyMat = new THREE.MeshPhysicalMaterial({
    color: spec.bodyColor,
    roughness: 0.14,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    iridescence: 0.42,
    iridescenceIOR: 1.3,
    sheen: 0.35,
    sheenColor: new THREE.Color(spec.sheenColor),
  });
  const bellyMat = new THREE.MeshPhysicalMaterial({
    color: spec.bellyColor,
    roughness: 0.18,
    metalness: 0.03,
    clearcoat: 0.92,
    clearcoatRoughness: 0.1,
    iridescence: 0.28,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#FBF9F7',
    metalness: 0.94,
    roughness: 0.1,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#F6D899',
    metalness: 0.88,
    roughness: 0.14,
  });
  const accentMat = new THREE.MeshPhysicalMaterial({
    color: spec.accentColor,
    roughness: 0.15,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const icingMat = new THREE.MeshPhysicalMaterial({
    color: spec.icingColor,
    roughness: 0.18,
    clearcoat: 0.95,
    clearcoatRoughness: 0.09,
  });
  const creamMat = new THREE.MeshStandardMaterial({
    color: '#FFFBF5',
    roughness: 0.42,
    metalness: 0.0,
  });
  const cabinMat = new THREE.MeshPhysicalMaterial({
    color: spec.cabinColor,
    roughness: 0.12,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    iridescence: 0.32,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#466A8E',
    roughness: 0.1,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.28,
  });

  // --- Sculpted Chubby Coupe Shell (+X front -> rotated +PI/2 around Y -> -Z front) ---
  const shellShape = new THREE.Shape();
  shellShape.moveTo(-1.38, 0.48);
  shellShape.quadraticCurveTo(-1.62, 0.48, -1.6, 0.78);
  shellShape.quadraticCurveTo(-1.58, 1.44, -0.92, 1.54);
  shellShape.quadraticCurveTo(-0.3, 1.62, 0.48, 1.52);
  shellShape.quadraticCurveTo(1.24, 1.44, 1.56, 1.0);
  shellShape.quadraticCurveTo(1.66, 0.74, 1.5, 0.54);
  shellShape.quadraticCurveTo(1.38, 0.48, 1.15, 0.48);
  shellShape.closePath();

  const shellGeo = new THREE.ExtrudeGeometry(shellShape, {
    depth: 1.98,
    bevelEnabled: true,
    bevelThickness: 0.5,
    bevelSize: 0.42,
    bevelSegments: 9,
    curveSegments: 26,
  });
  shellGeo.translate(0, 0, -0.99);
  shellGeo.rotateY(Math.PI / 2);
  const shellMesh = new THREE.Mesh(shellGeo, glossyBodyMat);
  shellMesh.castShadow = true;
  shellMesh.receiveShadow = true;
  bodyRig.add(shellMesh);

  // Two-tone creamy rounded lower rocker belly
  const trimShape = new THREE.Shape();
  trimShape.moveTo(-1.46, 0.36);
  trimShape.lineTo(1.46, 0.36);
  trimShape.quadraticCurveTo(1.62, 0.36, 1.58, 0.56);
  trimShape.quadraticCurveTo(1.5, 0.7, 1.32, 0.7);
  trimShape.lineTo(-1.32, 0.7);
  trimShape.quadraticCurveTo(-1.52, 0.7, -1.56, 0.56);
  trimShape.quadraticCurveTo(-1.6, 0.36, -1.46, 0.36);
  trimShape.closePath();

  const trimGeo = new THREE.ExtrudeGeometry(trimShape, {
    depth: 2.12,
    bevelEnabled: true,
    bevelThickness: 0.38,
    bevelSize: 0.16,
    bevelSegments: 6,
    curveSegments: 18,
  });
  trimGeo.translate(0, 0, -1.06);
  trimGeo.rotateY(Math.PI / 2);
  const trimMesh = new THREE.Mesh(trimGeo, bellyMat);
  trimMesh.castShadow = true;
  bodyRig.add(trimMesh);

  // Plump Integrated Ovoid Fender Blisters (smooth organic body swell over wheels!)
  const blisterGeo = new THREE.SphereGeometry(0.86, 18, 14);
  [
    [-1.24, 0.78, -1.1, 0.52, 0.72, 1.15],
    [1.24, 0.78, -1.1, 0.52, 0.72, 1.15],
    [-1.28, 0.84, 1.1, 0.56, 0.78, 1.2],
    [1.28, 0.84, 1.1, 0.56, 0.78, 1.2],
  ].forEach(([x, y, z, sx, sy, sz]) => {
    const b = new THREE.Mesh(blisterGeo, glossyBodyMat);
    b.scale.set(sx, sy, sz);
    b.position.set(x, y, z);
    bodyRig.add(b);
  });

  // --- Continuous 3D Scalloped Whipped-Cream Piping Beltline & Teardrop Drips ---
  const beltPts = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const x = Math.sin(a) * 1.54;
    const z = Math.cos(a) * 1.98;
    const y = 1.48 - Math.pow(Math.max(0, -Math.cos(a)), 2) * 0.18;
    beltPts.push(new THREE.Vector3(x, y, z));
  }
  const beltCurve = new THREE.CatmullRomCurve3(beltPts, true);
  bodyRig.add(new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 72, 0.085, 8, true), icingMat));

  // Cute teardrop icing drips around the sides & rear hatch
  const dripGeo = new THREE.SphereGeometry(0.125, 10, 8);
  for (let i = 0; i < 22; i++) {
    const t = i / 22;
    const p = beltCurve.getPointAt(t);
    if (p.z < -1.35) continue; // keep front anime face super clean!
    const d = new THREE.Mesh(dripGeo, icingMat);
    d.scale.set(0.95, 1.3 + (i % 3) * 0.45, 0.75);
    d.position.set(p.x * 1.01, p.y - 0.1 - (i % 3) * 0.04, p.z * 1.01);
    bodyRig.add(d);
  }

  // Cute Pastel Enamel Heart Emblem on the front hood nose!
  const hoodHeart = new THREE.Mesh(createHeartGeometry(0.55, 0.08), accentMat);
  hoodHeart.position.set(0, 1.54, -1.38);
  hoodHeart.rotation.x = -Math.PI / 2 + 0.36;
  const hoodTrim = new THREE.Mesh(createHeartGeometry(0.65, 0.05), goldMat);
  hoodTrim.position.set(0, 1.525, -1.385);
  hoodTrim.rotation.copy(hoodHeart.rotation);
  bodyRig.add(hoodTrim, hoodHeart);

  // --- Chrome & Champagne-Gold Bumpers + Overriders ---
  const bumperGeo = new THREE.CapsuleGeometry(0.22, 1.9, 10, 18);
  const frontBumper = new THREE.Mesh(bumperGeo, chromeMat);
  frontBumper.rotation.z = Math.PI / 2;
  frontBumper.position.set(0, 0.56, -2.06);
  frontBumper.castShadow = true;
  bodyRig.add(frontBumper);

  const rearBumper = new THREE.Mesh(bumperGeo, chromeMat);
  rearBumper.rotation.z = Math.PI / 2;
  rearBumper.position.set(0, 0.58, 2.12);
  rearBumper.castShadow = true;
  bodyRig.add(rearBumper);

  [-0.82, 0.82].forEach((ox) => {
    const fo = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.2, 8, 12), goldMat);
    fo.position.set(ox, 0.6, -2.26);
    const ro = fo.clone();
    ro.position.set(ox, 0.62, 2.3);
    bodyRig.add(fo, ro);
  });

  // --- Flush Macaron Roof Cap, Champagne-Gold Trim & Crystal-Clear Glass Dome ---
  const roof = new THREE.Mesh(new THREE.SphereGeometry(1.18, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.44), cabinMat);
  roof.scale.set(1.12, 0.74, 1.24);
  roof.position.set(0, 1.98, 0.14);
  roof.castShadow = true;
  bodyRig.add(roof);

  const roofRim = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.055, 10, 32), goldMat);
  roofRim.rotation.x = Math.PI / 2;
  roofRim.scale.set(1.04, 1.16, 1);
  roofRim.position.set(0, 2.08, 0.14);
  bodyRig.add(roofRim);

  const glassDome = new THREE.Mesh(new THREE.SphereGeometry(1.13, 26, 16, 0, Math.PI * 2, Math.PI * 0.16, Math.PI * 0.4), glassMat);
  glassDome.scale.set(1.09, 0.86, 1.18);
  glassDome.position.set(0, 1.72, 0.14);
  bodyRig.add(glassDome);

  // Sleek champagne-gold A/B pillars
  const pillarGeo = new THREE.CylinderGeometry(0.05, 0.06, 0.76, 10);
  [
    [-0.96, 1.98, -0.56, 0.28, 0.36],
    [0.96, 1.98, -0.56, 0.28, -0.36],
    [-0.98, 1.98, 0.86, -0.25, 0.34],
    [0.98, 1.98, 0.86, -0.25, -0.34],
  ].forEach(([px, py, pz, rx, rz]) => {
    const p = new THREE.Mesh(pillarGeo, goldMat);
    p.position.set(px, py, pz);
    p.rotation.set(rx, 0, rz);
    bodyRig.add(p);
  });

  // Custom adorable mascot driver inside!
  const driver = createCustomDriver(spec, goldMat);
  driver.group.position.set(0, 1.48, 0.14);
  bodyRig.add(driver.group);

  // Teardrop Painted Side Mirrors with gold rim
  [-1.48, 1.48].forEach((mx) => {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.36, 8), goldMat);
    stalk.rotation.z = mx > 0 ? -0.92 : 0.92;
    stalk.position.set(mx * 0.96, 1.56, -0.62);
    const mirror = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), glossyBodyMat);
    mirror.scale.set(1.18, 0.86, 0.62);
    mirror.position.set(mx * 1.09, 1.66, -0.62);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12), chromeMat);
    lens.position.set(mx * 1.09, 1.66, -0.49);
    bodyRig.add(stalk, mirror, lens);
  });

  // --- Expressive Boutique Front Face (Facing -Z!) ---
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.06 });
  const irisMat = new THREE.MeshPhysicalMaterial({ color: spec.irisColor, roughness: 0.06, clearcoat: 1.0 });
  const pupilMat = new THREE.MeshPhysicalMaterial({ color: '#1F0B13', roughness: 0.04, clearcoat: 1.0 });
  const sparkleMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
  const lashMat = new THREE.MeshStandardMaterial({ color: '#3B1826', roughness: 0.3 });

  const eyelids = [];
  [-0.72, 0.72].forEach((ex, i) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(ex, 1.32, -1.82);
    eyeGroup.lookAt(ex * 1.35, 1.35, -5.0);

    // Double gold + chrome retro bezel
    const bezelOuter = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.052, 10, 24), goldMat);
    const bezelInner = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.025, 8, 22), chromeMat);
    eyeGroup.add(bezelOuter, bezelInner);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.355, 16, 12), eyeWhiteMat);
    sclera.scale.set(1.0, 1.08, 0.52);
    eyeGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.255, 14, 12), irisMat);
    iris.scale.set(1.0, 1.1, 0.45);
    iris.position.set(0, -0.02, 0.13);
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 10), pupilMat);
    pupil.scale.set(1.0, 1.12, 0.45);
    pupil.position.set(0, -0.02, 0.19);
    eyeGroup.add(pupil);

    // Dual starlight anime catchlights
    const catchBig = new THREE.Mesh(new THREE.SphereGeometry(0.088, 8, 8), sparkleMat);
    catchBig.position.set(-0.085, 0.1, 0.25);
    const catchSmall = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), sparkleMat);
    catchSmall.position.set(0.085, -0.08, 0.25);
    eyeGroup.add(catchBig, catchSmall);

    // Cute tiny curved upper eyelash flick!
    const lash = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.032, 6, 14, Math.PI * 0.56), lashMat);
    lash.position.set(0, 0.05, 0.16);
    lash.rotation.z = Math.PI * 0.22 + (i === 0 ? -0.14 : 0.14);
    eyeGroup.add(lash);

    // Blinking eyelid cap
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), glossyBodyMat);
    lid.scale.set(1.02, 1.08, 0.6);
    lid.rotation.x = -Math.PI * 0.5;
    lid.visible = false;
    eyeGroup.add(lid);
    eyelids.push(lid);

    bodyRig.add(eyeGroup);
  });

  // Glowing rosy blush cheeks
  const cheekMat = new THREE.MeshStandardMaterial({
    color: spec.cheekColor,
    roughness: 0.36,
    emissive: spec.cheekColor,
    emissiveIntensity: 0.32,
  });
  [-1.22, 1.22].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), cheekMat);
    cheek.scale.set(1.25, 0.66, 0.44);
    cheek.position.set(cx, 1.02, -1.72);
    cheek.rotation.y = cx > 0 ? -0.45 : 0.45;
    bodyRig.add(cheek);
  });

  // Smiling scalloped chrome grille mouth
  const smileGeo = new THREE.TorusGeometry(0.38, 0.068, 10, 22, Math.PI * 0.85);
  const smile = new THREE.Mesh(smileGeo, chromeMat);
  smile.position.set(0, 0.94, -2.06);
  smile.rotation.z = Math.PI * 1.075;
  bodyRig.add(smile);

  // Bright front headlights in champagne-gold rings
  const headLightMat = new THREE.MeshStandardMaterial({
    color: '#FFF9E2',
    emissive: '#FFE8A0',
    emissiveIntensity: 1.15,
    roughness: 0.1,
  });
  [-1.18, 1.18].forEach((lx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.048, 8, 20), goldMat);
    ring.position.set(lx, 0.82, -1.94);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), headLightMat);
    hl.scale.set(1, 0.92, 0.5);
    hl.position.set(lx, 0.82, -1.94);
    bodyRig.add(ring, hl);
  });

  // --- Showstopping Rear View (Facing +Z toward Chase Camera!) ---
  const tailLightMat = new THREE.MeshPhysicalMaterial({
    color: '#FF2D6F',
    emissive: '#FF175E',
    emissiveIntensity: 1.0,
    roughness: 0.08,
    clearcoat: 1.0,
  });
  const heartLensGeo = createHeartGeometry(0.86, 0.14);
  const heartBezelGeo = createHeartGeometry(1.04, 0.12);
  [-1.08, 1.08].forEach((tx, idx) => {
    const hg = new THREE.Group();
    const bezel = new THREE.Mesh(heartBezelGeo, goldMat);
    const lens = new THREE.Mesh(heartLensGeo, tailLightMat);
    lens.position.z = 0.05;
    hg.add(bezel, lens);
    hg.position.set(tx, 1.16, 2.04);
    hg.rotation.z = idx === 0 ? 0.12 : -0.12;
    bodyRig.add(hg);
  });

  // Tiny cute rear wiper!
  const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.05), goldMat);
  wiper.position.set(0.18, 1.66, 1.42);
  wiper.rotation.z = 0.25;
  bodyRig.add(wiper);

  // Crisp gold-framed License Plate cleanly above rear bumper
  const plateTex = createLicensePlateTexture(spec.plate, '#FFF8F2', '#431A28', spec.accentColor);
  const plateFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.58, 0.08), goldMat);
  plateFrame.position.set(0, 1.12, 2.12);
  const plateMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.28, 0.48),
    new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.25 })
  );
  plateMesh.position.set(0, 1.12, 2.17);
  bodyRig.add(plateFrame, plateMesh);

  // Bouncing Golden Star Rear Bumper Charm! (spring pendulum!)
  const charmPivot = new THREE.Group();
  charmPivot.position.set(1.06, 0.5, 2.26);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.26, 6), goldMat);
  chain.position.y = -0.13;
  const charmShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.19 : 0.09;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) charmShape.moveTo(x, y);
    else charmShape.lineTo(x, y);
  }
  charmShape.closePath();
  const charmGeo = new THREE.ExtrudeGeometry(charmShape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 2 });
  charmGeo.center();
  const charmMesh = new THREE.Mesh(
    charmGeo,
    new THREE.MeshStandardMaterial({ color: spec.charmColor, metalness: 0.72, roughness: 0.18, emissive: spec.charmColor, emissiveIntensity: 0.18 })
  );
  charmMesh.position.y = -0.34;
  charmPivot.add(chain, charmMesh);
  bodyRig.add(charmPivot);

  // Twin Chrome Exhaust Cannons + Animated Turbo Flame Cones!
  const pipeInnerMat = new THREE.MeshBasicMaterial({ color: '#3B1B24' });
  const flameMat = new THREE.MeshBasicMaterial({ color: '#FF70A6', transparent: true, opacity: 0 });
  const flameCoreMat = new THREE.MeshBasicMaterial({ color: '#FFF28A', transparent: true, opacity: 0 });
  const flameCones = [];
  [-0.58, 0.58].forEach((px) => {
    const pipeGroup = new THREE.Group();
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.62, 16), chromeMat);
    pipe.rotation.x = Math.PI / 2 - 0.14;
    pipe.castShadow = true;
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 8, 16), goldMat);
    lip.position.set(0, 0.04, 0.31);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12), pipeInnerMat);
    hole.position.set(0, 0.04, 0.32);
    pipeGroup.add(pipe, lip, hole);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.5, 10), flameMat);
    flame.rotation.x = Math.PI / 2;
    flame.position.set(0, 0.04, 1.04);
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.94, 8), flameCoreMat);
    core.rotation.x = Math.PI / 2;
    core.position.set(0, 0.04, 0.74);
    pipeGroup.add(flame, core);
    flameCones.push(flame, core);

    pipeGroup.position.set(px, 0.52, 2.2);
    bodyRig.add(pipeGroup);
  });

  // --- Boutique Signature Roof Toppings & Rear Spoilers ---
  const toppingRig = new THREE.Group();
  toppingRig.position.set(0, 2.66, 0.14);
  bodyRig.add(toppingRig);

  if (spec.topping === 'cherry') {
    // Tall fluted whipped-cream swirl
    const swirlPts = [
      new THREE.Vector2(0.0, 0.58),
      new THREE.Vector2(0.26, 0.52),
      new THREE.Vector2(0.44, 0.34),
      new THREE.Vector2(0.32, 0.28),
      new THREE.Vector2(0.58, 0.16),
      new THREE.Vector2(0.66, 0.0),
    ];
    const swirl = new THREE.Mesh(new THREE.LatheGeometry(swirlPts, 28), creamMat);
    swirl.castShadow = true;

    // Pearl sugar beads encircling the whipped cream base!
    const pearlMat = new THREE.MeshPhysicalMaterial({ color: '#FFFBF7', roughness: 0.12, metalness: 0.18, clearcoat: 1.0 });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), pearlMat);
      bead.position.set(Math.cos(a) * 0.58, 0.08, Math.sin(a) * 0.58);
      toppingRig.add(bead);
    }

    // Sculpted glossy red strawberry with golden seeds & leaf crown!
    const berryPts = [
      new THREE.Vector2(0.0, 0.42),
      new THREE.Vector2(0.18, 0.36),
      new THREE.Vector2(0.36, 0.14),
      new THREE.Vector2(0.34, -0.08),
      new THREE.Vector2(0.18, -0.26),
      new THREE.Vector2(0.0, -0.32),
    ];
    const berry = new THREE.Mesh(
      new THREE.LatheGeometry(berryPts, 20),
      new THREE.MeshPhysicalMaterial({ color: '#E81D4D', roughness: 0.08, clearcoat: 1.0 })
    );
    berry.position.y = 0.84;
    berry.castShadow = true;
    // Tiny golden strawberry seeds
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rowY = i % 2 === 0 ? 0.88 : 0.72;
      const r = i % 2 === 0 ? 0.34 : 0.28;
      const seed = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), goldMat);
      seed.position.set(Math.cos(a) * r, rowY, Math.sin(a) * r);
      toppingRig.add(seed);
    }
    // 5-petal green leaf crown
    const leafMat = new THREE.MeshStandardMaterial({ color: '#39B563', roughness: 0.38 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), leafMat);
      leaf.scale.set(1.4, 0.24, 0.65);
      leaf.position.set(Math.cos(a) * 0.16, 1.2, Math.sin(a) * 0.16);
      leaf.rotation.y = -a;
      leaf.rotation.z = -0.35;
      toppingRig.add(leaf);
    }
    toppingRig.add(swirl, berry);

    // Giant glossy pink satin ribbon bow on the rear hatch!
    const rearBow = createSatinBow(accentMat, goldMat);
    rearBow.scale.setScalar(1.22);
    rearBow.position.set(0, -1.04, 1.62);
    rearBow.rotation.x = -0.18;
    toppingRig.add(rearBow);
  } else if (spec.topping === 'caramel') {
    const glazeMat = new THREE.MeshPhysicalMaterial({
      color: '#8C3F14',
      roughness: 0.06,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.06, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.44), glazeMat);
    cap.scale.set(1.12, 0.62, 1.18);
    cap.position.y = -0.36;
    toppingRig.add(cap);
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const drip = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), glazeMat);
      drip.scale.set(1, 1.45 + (i % 3) * 0.42, 0.8);
      drip.position.set(Math.cos(ang) * 0.98, -0.24, Math.sin(ang) * 1.04);
      toppingRig.add(drip);
    }
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), creamMat);
    tuft.position.y = 0.28;
    const leafMat = new THREE.MeshStandardMaterial({ color: '#45D46E', roughness: 0.35 });
    const leaf1 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), leafMat);
    leaf1.scale.set(1.48, 0.24, 0.72);
    leaf1.position.set(0.25, 0.5, 0);
    leaf1.rotation.z = 0.42;
    const leaf2 = leaf1.clone();
    leaf2.position.set(-0.22, 0.46, 0.08);
    leaf2.rotation.z = -0.45;
    leaf2.rotation.y = 0.4;
    toppingRig.add(tuft, leaf1, leaf2);

    // Champagne-gold dessert spoon rear wing!
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.65, 12), goldMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(-0.2, -0.96, 1.62);
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), goldMat);
    bowl.scale.set(1.38, 0.36, 0.82);
    bowl.position.set(0.84, -0.96, 1.62);
    toppingRig.add(handle, bowl);
  } else if (spec.topping === 'mochi-ears') {
    const innerEarMat = new THREE.MeshStandardMaterial({ color: '#FFA3C0', roughness: 0.48 });
    [-0.68, 0.68].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 14), glossyBodyMat);
      ear.scale.set(0.86, 1.32, 0.62);
      ear.position.set(ex, 0.14, 0);
      ear.rotation.z = ex > 0 ? -0.34 : 0.34;
      ear.castShadow = true;
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), innerEarMat);
      inner.scale.set(0.82, 1.15, 0.4);
      inner.position.set(ex * 0.96, 0.12, -0.18);
      inner.rotation.z = ex > 0 ? -0.34 : 0.34;
      toppingRig.add(ear, inner);
    });
    // Gold ribbon leaf accent beside right ear
    const gLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), goldMat);
    gLeaf.scale.set(1.4, 0.25, 0.65);
    gLeaf.position.set(0.42, 0.02, -0.32);
    gLeaf.rotation.z = 0.35;
    toppingRig.add(gLeaf);

    // Swiss-roll cake spoiler with spiral cream cross-sections on both ends!
    const swirlTex = createSwissRollEndTexture('#7BC987', '#FFFBF5');
    const rollMats = [
      new THREE.MeshStandardMaterial({ color: '#78C985', roughness: 0.52 }),
      new THREE.MeshStandardMaterial({ map: swirlTex, roughness: 0.48 }),
      new THREE.MeshStandardMaterial({ map: swirlTex, roughness: 0.48 }),
    ];
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.92, 20), rollMats);
    roll.rotation.z = Math.PI / 2;
    roll.position.set(0, -0.96, 1.62);
    roll.castShadow = true;
    toppingRig.add(roll);
  } else {
    [-0.7, 0.7].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), creamMat);
      ear.scale.set(0.95, 1.24, 0.72);
      ear.position.set(ex, 0.12, 0.05);
      ear.rotation.z = ex > 0 ? -0.28 : 0.28;
      ear.castShadow = true;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), accentMat);
      tip.scale.set(0.95, 0.55, 0.72);
      tip.position.set(ex * 1.07, 0.38, 0.05);
      toppingRig.add(ear, tip);
    });
    // Rainbow sprinkles + metallic gold dragee pearls!
    const spCols = ['#FFE066', '#FF6FA0', '#7BE3A1', '#70C1FF', '#FFFFFF'];
    const spGeo = new THREE.CapsuleGeometry(0.06, 0.24, 4, 6);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const sp = new THREE.Mesh(spGeo, new THREE.MeshStandardMaterial({ color: spCols[i % spCols.length], roughness: 0.24 }));
      sp.position.set(Math.cos(a) * 0.7, -0.02 + Math.sin(i * 2) * 0.08, Math.sin(a) * 0.7);
      sp.rotation.set(Math.PI / 2, 0, a * 1.7);
      toppingRig.add(sp);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), goldMat);
      pearl.position.set(Math.cos(a) * 0.44, 0.06, Math.sin(a) * 0.44);
      toppingRig.add(pearl);
    }
    // Layered cream-filled crispy wafer biscuit wing on gold struts!
    const waferMat = new THREE.MeshStandardMaterial({ color: '#E8A44A', roughness: 0.48 });
    const wingTop = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.1, 0.58), waferMat);
    const wingCream = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.07, 0.56), creamMat);
    const wingBot = wingTop.clone();
    wingTop.position.set(0, -0.74, 1.66);
    wingCream.position.set(0, -0.82, 1.66);
    wingBot.position.set(0, -0.9, 1.66);
    wingTop.rotation.x = 0.18;
    wingCream.rotation.x = 0.18;
    wingBot.rotation.x = 0.18;
    wingTop.castShadow = true;
    [-0.68, 0.68].forEach((sx) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.18), goldMat);
      strut.position.set(sx, -1.06, 1.58);
      toppingRig.add(strut);
    });
    toppingRig.add(wingTop, wingCream, wingBot);
  }

  // --- 4 Designer Frosted-Donut Flower-Star Wheels ---
  const wheelFL = createDesignerWheel(spec, 0.58, 0.31, goldMat);
  wheelFL.pivot.position.set(-1.54, 0.6, -1.08);
  const wheelFR = createDesignerWheel(spec, 0.58, 0.31, goldMat);
  wheelFR.pivot.position.set(1.54, 0.6, -1.08);
  const wheelRL = createDesignerWheel(spec, 0.66, 0.36, goldMat);
  wheelRL.pivot.position.set(-1.6, 0.68, 1.08);
  const wheelRR = createDesignerWheel(spec, 0.66, 0.36, goldMat);
  wheelRR.pivot.position.set(1.6, 0.68, 1.08);
  root.add(wheelFL.pivot, wheelFR.pivot, wheelRL.pivot, wheelRR.pivot);

  const wheels = [wheelFL, wheelFR, wheelRL, wheelRR];
  const frontWheels = [wheelFL, wheelFR];

  // Soft Ground Contact Blob Shadow
  const blobCanvas = document.createElement('canvas');
  blobCanvas.width = 128;
  blobCanvas.height = 128;
  const bCtx = blobCanvas.getContext('2d');
  const bGrad = bCtx.createRadialGradient(64, 64, 14, 64, 64, 62);
  bGrad.addColorStop(0, 'rgba(48, 18, 28, 0.52)');
  bGrad.addColorStop(0.6, 'rgba(48, 18, 28, 0.22)');
  bGrad.addColorStop(1, 'rgba(48, 18, 28, 0)');
  bCtx.fillStyle = bGrad;
  bCtx.fillRect(0, 0, 128, 128);
  const shadowBlob = new THREE.Mesh(
    new THREE.PlaneGeometry(4.7, 5.5),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(blobCanvas), transparent: true, depthWrite: false })
  );
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.08;
  root.add(shadowBlob);

  // --- Squash-and-Stretch / Jiggle / Charm Spring Rig State ---
  let squashY = 1.0;
  let squashVel = 0;
  let roll = 0;
  let pitch = 0;
  let topWobbleX = 0;
  let topWobbleZ = 0;
  let topVelX = 0;
  let topVelZ = 0;
  let charmZ = 0;
  let charmVelZ = 0;
  let wheelSpin = 0;
  let blinkTimer = 1.8 + Math.random() * 2.5;
  let isBlinking = false;
  let idleTime = Math.random() * 10;

  return {
    root,
    bodyRig,
    spec,
    addSquashImpulse(strength) {
      squashVel += strength;
      topVelX += (Math.random() - 0.5) * strength * 1.4;
      topVelZ += (Math.random() - 0.5) * strength * 1.4;
      charmVelZ += (Math.random() - 0.5) * strength * 3.5;
    },
    updateVisuals(dt, telemetry) {
      const {
        speed = 0,
        steer = 0,
        driftDir = 0,
        braking = false,
        boosting = false,
        airHeight = 0,
        throttle = 0,
      } = telemetry;

      idleTime += dt;

      const targetSquash = boosting ? 0.94 : 1.0 + Math.sin(idleTime * 5.2) * 0.015;
      squashVel += (targetSquash - squashY) * 140 * dt;
      squashVel *= Math.exp(-10 * dt);
      squashY = THREE.MathUtils.clamp(squashY + squashVel * dt, 0.72, 1.32);
      const invXZ = 1 / Math.sqrt(squashY);
      bodyRig.scale.set(invXZ, squashY, invXZ);

      const targetRoll = THREE.MathUtils.clamp(-steer * 0.14 * (Math.abs(speed) / 40) - driftDir * 0.12, -0.22, 0.22);
      const targetPitch = (braking ? 0.08 : -throttle * 0.04) - (boosting ? 0.065 : 0);
      roll = THREE.MathUtils.lerp(roll, targetRoll, 1 - Math.exp(-10 * dt));
      pitch = THREE.MathUtils.lerp(pitch, targetPitch, 1 - Math.exp(-9 * dt));
      bodyRig.rotation.set(pitch, 0, roll);

      topVelX += (-topWobbleX * 95 + (targetPitch - pitch) * 28) * dt;
      topVelZ += (-topWobbleZ * 95 + (targetRoll - roll) * 38) * dt;
      topVelX *= Math.exp(-6.5 * dt);
      topVelZ *= Math.exp(-6.5 * dt);
      topWobbleX = THREE.MathUtils.clamp(topWobbleX + topVelX * dt, -0.35, 0.35);
      topWobbleZ = THREE.MathUtils.clamp(topWobbleZ + topVelZ * dt, -0.35, 0.35);
      toppingRig.rotation.set(topWobbleX, 0, topWobbleZ);

      // Cute bouncing bumper charm pendulum swings playfully on turns & idle
      const charmTarget = -steer * 0.45 - driftDir * 0.4 + Math.sin(idleTime * 6.0) * 0.06;
      charmVelZ += (charmTarget - charmZ) * 85 * dt;
      charmVelZ *= Math.exp(-5.0 * dt);
      charmZ = THREE.MathUtils.clamp(charmZ + charmVelZ * dt, -0.85, 0.85);
      charmPivot.rotation.z = charmZ;
      charmPivot.rotation.x = Math.min(0.45, Math.abs(speed) * 0.008);

      // Custom driver steering wheel & gentle head bob
      driver.wheelRig.rotation.z = -steer * 0.85;
      driver.head.rotation.z = -steer * 0.18 - driftDir * 0.15;

      // Wheel steering & rolling
      const frontSteerAngle = steer * 0.42;
      for (let i = 0; i < frontWheels.length; i++) {
        frontWheels[i].pivot.rotation.y = THREE.MathUtils.lerp(
          frontWheels[i].pivot.rotation.y,
          frontSteerAngle,
          1 - Math.exp(-14 * dt)
        );
      }
      wheelSpin -= speed * dt * 1.45;
      for (let i = 0; i < wheels.length; i++) {
        wheels[i].spinGroup.rotation.x = wheelSpin;
      }

      // Turbo flame cones blaze bright when boosting (and flicker gently while drifting)
      const showFlame = boosting || Math.abs(driftDir) > 0;
      const flameOpacity = boosting ? 0.94 : showFlame ? 0.44 : 0;
      flameMat.opacity = THREE.MathUtils.lerp(flameMat.opacity, flameOpacity, 1 - Math.exp(-14 * dt));
      flameCoreMat.opacity = THREE.MathUtils.lerp(flameCoreMat.opacity, boosting ? 0.98 : showFlame ? 0.4 : 0, 1 - Math.exp(-14 * dt));
      if (showFlame) {
        const flicker = (boosting ? 1.25 : 0.65) + Math.sin(idleTime * 48) * 0.22;
        flameCones.forEach((f) => f.scale.set(1, flicker, 1));
      }

      tailLightMat.emissiveIntensity = braking ? 2.8 : boosting ? 2.1 : 1.0;

      const sScale = Math.max(0.5, 1 - airHeight * 0.06);
      shadowBlob.position.y = Math.max(-airHeight + 0.08, -6);
      shadowBlob.scale.set(sScale, sScale, 1);

      blinkTimer -= dt;
      if (blinkTimer <= 0) {
        if (!isBlinking) {
          isBlinking = true;
          blinkTimer = 0.13;
          eyelids.forEach((l) => {
            l.visible = true;
            l.scale.y = 1.12;
          });
        } else {
          isBlinking = false;
          blinkTimer = 2.4 + Math.random() * 3.0;
          eyelids.forEach((l) => {
            l.visible = false;
          });
        }
      }
    },
  };
}
