import * as THREE from 'three';
import { createLicensePlateTexture } from './textures.js';

export const CAR_ROSTER = [
  {
    id: 'mochi',
    name: 'Mochi Berry',
    plate: 'MOCHI',
    topping: 'cherry',
    flavor: 'Strawberry Cream',
    bodyColor: '#FF8DB3',
    bellyColor: '#FFD6E5',
    cabinColor: '#FFF9F5',
    accentColor: '#FF3E7E',
    irisColor: '#E03372',
    tireColor: '#FF78A5',
    rimColor: '#FFF8F2',
    cheekColor: '#FF5386',
  },
  {
    id: 'pudding',
    name: 'Pudding Puff',
    plate: 'FLAN',
    topping: 'caramel',
    flavor: 'Custard Caramel',
    bodyColor: '#FFD966',
    bellyColor: '#FFF1BD',
    cabinColor: '#FFFDF7',
    accentColor: '#C96A1E',
    irisColor: '#A85519',
    tireColor: '#CC9157',
    rimColor: '#FFF8E7',
    cheekColor: '#FF8E66',
  },
  {
    id: 'matcha',
    name: 'Matcha Roll',
    plate: 'MATCHA',
    topping: 'mochi-ears',
    flavor: 'Cream Green Tea',
    bodyColor: '#86D490',
    bellyColor: '#D4F5DA',
    cabinColor: '#FFFDF8',
    accentColor: '#2E7D4A',
    irisColor: '#2E7D4A',
    tireColor: '#45322C',
    rimColor: '#FFF8F2',
    cheekColor: '#FF87A8',
  },
  {
    id: 'choco',
    name: 'Choco Chonk',
    plate: 'CHOCO',
    topping: 'sprinkle-ears',
    flavor: 'Fudge Truffle',
    bodyColor: '#7A492E',
    bellyColor: '#C7926D',
    cabinColor: '#FFEBD6',
    accentColor: '#FF77AD',
    irisColor: '#FF6B9E',
    tireColor: '#593320',
    rimColor: '#FFD6A0',
    cheekColor: '#FF75A0',
  },
];

function createFattyWheel(spec, radius = 0.62, tube = 0.34, caliperColor = '#FF4785') {
  const pivot = new THREE.Group();
  const spinGroup = new THREE.Group();
  pivot.add(spinGroup);

  // Dark rich rubber-chocolate tire tread
  const rubberMat = new THREE.MeshPhysicalMaterial({
    color: '#3A2322',
    roughness: 0.72,
    metalness: 0.04,
  });
  const mainTire = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 16, 28), rubberMat);
  mainTire.rotation.y = Math.PI / 2;
  mainTire.castShadow = true;
  mainTire.receiveShadow = true;
  spinGroup.add(mainTire);

  // Outer glazed frosting donut sidewall ring (distinctive dessert signature!)
  const glazeMat = new THREE.MeshPhysicalMaterial({
    color: spec.tireColor,
    roughness: 0.16,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
  });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.96, tube * 0.56, 12, 24), glazeMat);
  outerRing.rotation.y = Math.PI / 2;
  outerRing.position.x = 0.19;
  spinGroup.add(outerRing);

  const innerRing = outerRing.clone();
  innerRing.position.x = -0.19;
  spinGroup.add(innerRing);

  // Tiny embedded candy sprinkles on outer frosting sidewall
  const spCols = ['#FFE066', '#FFFFFF', '#7AE582', '#70C1FF'];
  const spGeo = new THREE.CapsuleGeometry(0.032, 0.09, 3, 5);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sp = new THREE.Mesh(spGeo, new THREE.MeshStandardMaterial({ color: spCols[i % spCols.length], roughness: 0.25 }));
    sp.position.set(0.36, Math.cos(a) * radius * 0.95, Math.sin(a) * radius * 0.95);
    sp.rotation.x = a + 0.5;
    spinGroup.add(sp);
  }

  // Deep recessed metallic 5-spoke star alloy rim
  const alloyMat = new THREE.MeshStandardMaterial({
    color: '#F2ECE8',
    metalness: 0.88,
    roughness: 0.18,
  });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.64, radius * 0.64, tube * 1.48, 20), alloyMat);
  barrel.rotation.z = Math.PI / 2;
  spinGroup.add(barrel);

  const spokeGeo = new THREE.BoxGeometry(tube * 1.66, 0.13, radius * 0.98);
  for (let i = 0; i < 5; i++) {
    const spoke = new THREE.Mesh(spokeGeo, alloyMat);
    spoke.rotation.x = (i / 5) * Math.PI;
    spinGroup.add(spoke);
  }

  // Glossy gold center lug cap
  const lugMat = new THREE.MeshStandardMaterial({ color: '#FFD44D', metalness: 0.85, roughness: 0.16 });
  const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, tube * 1.78, 12), lugMat);
  lug.rotation.z = Math.PI / 2;
  spinGroup.add(lug);

  // Subtle colored inner brake caliper (stationary inside pivot)
  const caliper = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.34, 0.28),
    new THREE.MeshStandardMaterial({ color: caliperColor, roughness: 0.3, metalness: 0.25 })
  );
  caliper.position.set(0, 0.24, -0.2);
  pivot.add(caliper);

  return { pivot, spinGroup };
}

function createChibiBearDriver(accentColor) {
  const g = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: '#F2C6A0', roughness: 0.65 });
  const muzzleMat = new THREE.MeshStandardMaterial({ color: '#FFF5E8', roughness: 0.6 });
  const capMat = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.25, clearcoat: 0.6 });
  const bandMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.35 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#2B111C', roughness: 0.15 });
  const goggleGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#6CE0FF',
    roughness: 0.08,
    metalness: 0.25,
    clearcoat: 1.0,
  });

  // Torso scarf
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), bandMat);
  body.scale.set(1.1, 0.9, 0.85);
  body.position.y = 0.22;
  g.add(body);

  // Round chibi head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), furMat);
  head.position.y = 0.66;
  g.add(head);

  // Round bear ears
  [-0.31, 0.31].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), furMat);
    ear.position.set(ex, 0.98, 0.02);
    g.add(ear);
  });

  // Muzzle & tiny button nose
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), muzzleMat);
  muzzle.scale.set(1.25, 0.82, 0.75);
  muzzle.position.set(0, 0.58, -0.35);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), darkMat);
  nose.position.set(0, 0.61, -0.44);
  g.add(muzzle, nose);

  // Tiny chef/racing cap + band
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), capMat);
  cap.scale.set(1.06, 0.8, 1.06);
  cap.position.y = 0.82;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.1, 16), bandMat);
  band.position.y = 0.82;
  g.add(cap, band);

  // Cute glossy pilot goggles on forehead
  [-0.14, 0.14].forEach((gx) => {
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 14), darkMat);
    frame.position.set(gx, 0.78, -0.35);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.095, 12), goggleGlassMat);
    lens.position.set(gx, 0.78, -0.36);
    lens.rotation.y = Math.PI;
    g.add(frame, lens);
  });

  // Steering wheel (rotates with player steering!)
  const wheelRig = new THREE.Group();
  wheelRig.position.set(0, 0.36, -0.48);
  wheelRig.rotation.x = 0.48;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 18), darkMat);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.04), darkMat);
  wheelRig.add(rim, bar);
  g.add(wheelRig);

  return { group: g, head, wheelRig };
}

/**
 * Builds a sculpted Pixar-chibi fatty dessert coupe oriented facing -Z (rear at +Z).
 */
export function createFattyCar(spec) {
  const root = new THREE.Group();
  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  const glossyBodyMat = new THREE.MeshPhysicalMaterial({
    color: spec.bodyColor,
    roughness: 0.16,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const bellyMat = new THREE.MeshPhysicalMaterial({
    color: spec.bellyColor,
    roughness: 0.22,
    metalness: 0.03,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#F8F6F4',
    metalness: 0.92,
    roughness: 0.11,
  });
  const accentMat = new THREE.MeshPhysicalMaterial({
    color: spec.accentColor,
    roughness: 0.18,
    metalness: 0.08,
    clearcoat: 0.95,
  });
  const creamMat = new THREE.MeshStandardMaterial({
    color: '#FFFBF5',
    roughness: 0.44,
    metalness: 0.0,
  });
  const cabinMat = new THREE.MeshPhysicalMaterial({
    color: spec.cabinColor,
    roughness: 0.12,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#2A4B70',
    roughness: 0.14,
    metalness: 0.08,
    clearcoat: 0.75,
    clearcoatRoughness: 0.12,
    transparent: true,
    opacity: 0.34,
  });

  // --- Sculpted Chubby Coupe Shell (ExtrudeGeometry with deep rounded bevels) ---
  // Side profile drawn in XY (+X = front, -X = rear), then rotated +PI/2 around Y so front faces -Z!
  const shellShape = new THREE.Shape();
  shellShape.moveTo(-1.35, 0.48);
  shellShape.quadraticCurveTo(-1.55, 0.48, -1.55, 0.72);
  shellShape.quadraticCurveTo(-1.56, 1.38, -0.95, 1.48); // plump rear haunch
  shellShape.quadraticCurveTo(-0.35, 1.56, 0.45, 1.48);
  shellShape.quadraticCurveTo(1.22, 1.42, 1.52, 1.02); // cute sloped hood
  shellShape.quadraticCurveTo(1.62, 0.78, 1.48, 0.56);
  shellShape.quadraticCurveTo(1.36, 0.48, 1.15, 0.48);
  shellShape.closePath();

  const shellGeo = new THREE.ExtrudeGeometry(shellShape, {
    depth: 1.98,
    bevelEnabled: true,
    bevelThickness: 0.48,
    bevelSize: 0.42,
    bevelSegments: 8,
    curveSegments: 24,
  });
  shellGeo.translate(0, 0, -0.99);
  shellGeo.rotateY(Math.PI / 2); // +X -> -Z (front!)
  const shellMesh = new THREE.Mesh(shellGeo, glossyBodyMat);
  shellMesh.castShadow = true;
  shellMesh.receiveShadow = true;
  bodyRig.add(shellMesh);

  // Two-tone creamy lower belly skirt trim
  const trimShape = new THREE.Shape();
  trimShape.moveTo(-1.42, 0.36);
  trimShape.lineTo(1.42, 0.36);
  trimShape.quadraticCurveTo(1.56, 0.36, 1.54, 0.56);
  trimShape.quadraticCurveTo(1.48, 0.68, 1.3, 0.68);
  trimShape.lineTo(-1.3, 0.68);
  trimShape.quadraticCurveTo(-1.48, 0.68, -1.52, 0.54);
  trimShape.quadraticCurveTo(-1.54, 0.36, -1.42, 0.36);
  trimShape.closePath();

  const trimGeo = new THREE.ExtrudeGeometry(trimShape, {
    depth: 2.1,
    bevelEnabled: true,
    bevelThickness: 0.38,
    bevelSize: 0.16,
    bevelSegments: 5,
    curveSegments: 16,
  });
  trimGeo.translate(0, 0, -1.05);
  trimGeo.rotateY(Math.PI / 2);
  const trimMesh = new THREE.Mesh(trimGeo, bellyMat);
  trimMesh.castShadow = true;
  bodyRig.add(trimMesh);

  // Plump Sculpted Wheel Arch Flares
  const archGeo = new THREE.TorusGeometry(0.84, 0.25, 12, 22, Math.PI);
  const archCoords = [
    [-1.44, 0.64, -1.1],
    [1.44, 0.64, -1.1],
    [-1.48, 0.68, 1.1],
    [1.48, 0.68, 1.1],
  ];
  archCoords.forEach(([x, y, z]) => {
    const a = new THREE.Mesh(archGeo, glossyBodyMat);
    a.rotation.y = Math.PI / 2;
    a.position.set(x, y, z);
    bodyRig.add(a);
  });

  // --- Chrome Front & Rear Bumpers + Overriders ---
  const bumperGeo = new THREE.CapsuleGeometry(0.24, 1.85, 8, 16);
  const frontBumper = new THREE.Mesh(bumperGeo, chromeMat);
  frontBumper.rotation.z = Math.PI / 2;
  frontBumper.position.set(0, 0.56, -2.02);
  frontBumper.castShadow = true;
  bodyRig.add(frontBumper);

  const rearBumper = new THREE.Mesh(bumperGeo, chromeMat);
  rearBumper.rotation.z = Math.PI / 2;
  rearBumper.position.set(0, 0.58, 2.08);
  rearBumper.castShadow = true;
  bodyRig.add(rearBumper);

  // Cute chrome bumper overriders
  [-0.78, 0.78].forEach((ox) => {
    const fo = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.2, 6, 10), chromeMat);
    fo.position.set(ox, 0.6, -2.22);
    const ro = fo.clone();
    ro.position.set(ox, 0.62, 2.26);
    bodyRig.add(fo, ro);
  });

  // --- Rounded Roof Cap + Semi-Transparent Bubble Glass Cabin ---
  const roof = new THREE.Mesh(new THREE.SphereGeometry(1.16, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.44), cabinMat);
  roof.scale.set(1.14, 0.76, 1.24);
  roof.position.set(0, 1.98, 0.14);
  roof.castShadow = true;
  bodyRig.add(roof);

  // Curved glass dome greenhouse (reveals our cute chibi driver!)
  const glassDome = new THREE.Mesh(new THREE.SphereGeometry(1.12, 24, 16, 0, Math.PI * 2, Math.PI * 0.15, Math.PI * 0.42), glassMat);
  glassDome.scale.set(1.1, 0.86, 1.18);
  glassDome.position.set(0, 1.72, 0.14);
  bodyRig.add(glassDome);

  // Cute chrome A/B cabin pillars framing the glass
  const pillarGeo = new THREE.CylinderGeometry(0.055, 0.065, 0.78, 8);
  [
    [-0.96, 1.98, -0.58, 0.28, 0.36],
    [0.96, 1.98, -0.58, 0.28, -0.36],
    [-0.98, 1.98, 0.88, -0.25, 0.34],
    [0.98, 1.98, 0.88, -0.25, -0.34],
  ].forEach(([px, py, pz, rx, rz]) => {
    const p = new THREE.Mesh(pillarGeo, chromeMat);
    p.position.set(px, py, pz);
    p.rotation.set(rx, 0, rz);
    bodyRig.add(p);
  });

  // Tiny adorable Chibi Bear Driver inside!
  const driver = createChibiBearDriver(spec.accentColor);
  driver.group.position.set(0, 1.48, 0.16);
  bodyRig.add(driver.group);

  // Cute Chrome Side Mirrors
  [-1.46, 1.46].forEach((mx) => {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.36, 8), chromeMat);
    stalk.rotation.z = mx > 0 ? -0.9 : 0.9;
    stalk.position.set(mx * 0.95, 1.56, -0.62);
    const mirror = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), chromeMat);
    mirror.scale.set(1.15, 0.88, 0.65);
    mirror.position.set(mx * 1.07, 1.66, -0.62);
    bodyRig.add(stalk, mirror);
  });

  // --- Expressive Front Face (Facing -Z!) ---
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.08 });
  const irisMat = new THREE.MeshPhysicalMaterial({ color: spec.irisColor, roughness: 0.08, clearcoat: 1.0 });
  const pupilMat = new THREE.MeshPhysicalMaterial({ color: '#1F0C14', roughness: 0.05, clearcoat: 1.0 });
  const sparkleMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });

  const eyelids = [];
  [-0.72, 0.72].forEach((ex) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(ex, 1.32, -1.78);
    eyeGroup.lookAt(ex * 1.35, 1.35, -5.0);

    // Chrome headlight-eye bezel ring
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.055, 10, 22), chromeMat);
    eyeGroup.add(bezel);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), eyeWhiteMat);
    sclera.scale.set(1.0, 1.08, 0.52);
    eyeGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), irisMat);
    iris.scale.set(1.0, 1.1, 0.45);
    iris.position.set(0, -0.02, 0.13);
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), pupilMat);
    pupil.scale.set(1.0, 1.12, 0.45);
    pupil.position.set(0, -0.02, 0.19);
    eyeGroup.add(pupil);

    const catchBig = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), sparkleMat);
    catchBig.position.set(-0.08, 0.1, 0.25);
    const catchSmall = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), sparkleMat);
    catchSmall.position.set(0.08, -0.08, 0.25);
    eyeGroup.add(catchBig, catchSmall);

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
    roughness: 0.4,
    emissive: spec.cheekColor,
    emissiveIntensity: 0.28,
  });
  [-1.2, 1.2].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), cheekMat);
    cheek.scale.set(1.25, 0.66, 0.44);
    cheek.position.set(cx, 1.02, -1.68);
    cheek.rotation.y = cx > 0 ? -0.45 : 0.45;
    bodyRig.add(cheek);
  });

  // Smiling chrome grille mouth
  const smileGeo = new THREE.TorusGeometry(0.38, 0.068, 10, 20, Math.PI * 0.85);
  const smile = new THREE.Mesh(smileGeo, chromeMat);
  smile.position.set(0, 0.94, -2.02);
  smile.rotation.z = Math.PI * 1.075;
  bodyRig.add(smile);

  // Bright front headlights in chrome rings
  const headLightMat = new THREE.MeshStandardMaterial({
    color: '#FFF9DF',
    emissive: '#FFE89E',
    emissiveIntensity: 1.1,
    roughness: 0.12,
  });
  [-1.16, 1.16].forEach((lx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 18), chromeMat);
    ring.position.set(lx, 0.82, -1.9);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), headLightMat);
    hl.scale.set(1, 0.92, 0.5);
    hl.position.set(lx, 0.82, -1.9);
    bodyRig.add(ring, hl);
  });

  // --- Rear Details (Facing +Z toward Chase Camera!) ---
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: '#FF366C',
    emissive: '#FF215E',
    emissiveIntensity: 0.85,
    roughness: 0.12,
  });
  [-1.08, 1.08].forEach((tx) => {
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.048, 8, 18), chromeMat);
    bezel.scale.set(1.22, 0.82, 1);
    bezel.position.set(tx, 1.12, 1.98);
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), tailLightMat);
    tl.scale.set(1.2, 0.78, 0.42);
    tl.position.set(tx, 1.12, 1.98);
    bodyRig.add(bezel, tl);
  });

  // Tiny cute rear windshield wiper!
  const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.05), chromeMat);
  wiper.position.set(0.18, 1.66, 1.38);
  wiper.rotation.z = 0.25;
  bodyRig.add(wiper);

  // Crisp framed License Plate (clearly above rear bumper & outside shell!)
  const plateTex = createLicensePlateTexture(spec.plate, '#FFF8F0', '#431A28', spec.accentColor);
  const plateFrame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.56, 0.08), chromeMat);
  plateFrame.position.set(0, 1.12, 2.08);
  const plateMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.28, 0.48),
    new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.28 })
  );
  plateMesh.position.set(0, 1.12, 2.13);
  bodyRig.add(plateFrame, plateMesh);

  // Twin Chrome Exhaust Cannons + Animated Turbo Flame Cones!
  const pipeInnerMat = new THREE.MeshBasicMaterial({ color: '#3B1B24' });
  const flameMat = new THREE.MeshBasicMaterial({
    color: '#FF70A6',
    transparent: true,
    opacity: 0,
  });
  const flameCoreMat = new THREE.MeshBasicMaterial({
    color: '#FFF28A',
    transparent: true,
    opacity: 0,
  });
  const flameCones = [];
  [-0.58, 0.58].forEach((px) => {
    const pipeGroup = new THREE.Group();
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.62, 16), chromeMat);
    pipe.rotation.x = Math.PI / 2 - 0.14;
    pipe.castShadow = true;
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12), pipeInnerMat);
    hole.position.set(0, 0.04, 0.32);
    pipeGroup.add(pipe, hole);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.45, 10), flameMat);
    flame.rotation.x = Math.PI / 2;
    flame.position.set(0, 0.04, 1.0);
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.9, 8), flameCoreMat);
    core.rotation.x = Math.PI / 2;
    core.position.set(0, 0.04, 0.72);
    pipeGroup.add(flame, core);
    flameCones.push(flame, core);

    pipeGroup.position.set(px, 0.52, 2.18);
    bodyRig.add(pipeGroup);
  });

  // --- Secondary Wobble Roof Topping (unique per dessert racer!) ---
  const toppingRig = new THREE.Group();
  toppingRig.position.set(0, 2.68, 0.14);
  bodyRig.add(toppingRig);

  if (spec.topping === 'cherry') {
    // Fluted LatheGeometry whipped-cream rosette
    const swirlPts = [
      new THREE.Vector2(0.0, 0.52),
      new THREE.Vector2(0.26, 0.48),
      new THREE.Vector2(0.42, 0.3),
      new THREE.Vector2(0.32, 0.24),
      new THREE.Vector2(0.56, 0.14),
      new THREE.Vector2(0.64, 0.0),
    ];
    const swirl = new THREE.Mesh(new THREE.LatheGeometry(swirlPts, 24), creamMat);
    swirl.castShadow = true;
    // Glossy red cherry + curved green stem
    const cherry = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 18, 16),
      new THREE.MeshPhysicalMaterial({ color: '#E81D4D', roughness: 0.08, clearcoat: 1.0 })
    );
    cherry.position.y = 0.74;
    cherry.castShadow = true;
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.08, 0),
      new THREE.Vector3(0.09, 1.44, -0.04),
      new THREE.Vector3(0.32, 1.62, -0.1),
    ]);
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(stemCurve, 12, 0.045, 8, false),
      new THREE.MeshStandardMaterial({ color: '#39B563', roughness: 0.42 })
    );
    toppingRig.add(swirl, cherry, stem);
  } else if (spec.topping === 'caramel') {
    const glazeMat = new THREE.MeshPhysicalMaterial({
      color: '#8C3F14',
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.02, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.44), glazeMat);
    cap.scale.set(1.12, 0.62, 1.16);
    cap.position.y = -0.34;
    toppingRig.add(cap);
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      const drip = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), glazeMat);
      drip.scale.set(1, 1.4 + (i % 2) * 0.5, 0.8);
      drip.position.set(Math.cos(ang) * 0.96, -0.22, Math.sin(ang) * 1.0);
      toppingRig.add(drip);
    }
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), creamMat);
    tuft.position.y = 0.28;
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#4AD672', roughness: 0.35 })
    );
    leaf.scale.set(1.45, 0.24, 0.72);
    leaf.position.set(0.25, 0.5, 0);
    leaf.rotation.z = 0.42;
    toppingRig.add(tuft, leaf);
  } else if (spec.topping === 'mochi-ears') {
    [-0.66, 0.66].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), glossyBodyMat);
      ear.scale.set(0.85, 1.28, 0.62);
      ear.position.set(ex, 0.14, 0);
      ear.rotation.z = ex > 0 ? -0.34 : 0.34;
      ear.castShadow = true;
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), creamMat);
      inner.scale.set(0.82, 1.15, 0.4);
      inner.position.set(ex * 0.96, 0.12, -0.17);
      inner.rotation.z = ex > 0 ? -0.34 : 0.34;
      toppingRig.add(ear, inner);
    });
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.65, 16), glossyBodyMat);
    roll.rotation.z = Math.PI / 2;
    roll.position.set(0, -1.0, 1.56);
    const rollCream = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.7, 16), creamMat);
    rollCream.rotation.z = Math.PI / 2;
    rollCream.position.set(0, -1.0, 1.56);
    toppingRig.add(roll, rollCream);
  } else {
    [-0.7, 0.7].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), creamMat);
      ear.scale.set(0.95, 1.22, 0.72);
      ear.position.set(ex, 0.12, 0.05);
      ear.rotation.z = ex > 0 ? -0.28 : 0.28;
      ear.castShadow = true;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), accentMat);
      tip.scale.set(0.95, 0.55, 0.72);
      tip.position.set(ex * 1.07, 0.38, 0.05);
      toppingRig.add(ear, tip);
    });
    const spCols = ['#FFE066', '#FF6FA0', '#7BE3A1', '#70C1FF', '#FFFFFF'];
    const spGeo = new THREE.CapsuleGeometry(0.06, 0.24, 4, 6);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const sp = new THREE.Mesh(spGeo, new THREE.MeshStandardMaterial({ color: spCols[i % spCols.length], roughness: 0.25 }));
      sp.position.set(Math.cos(a) * 0.68, -0.02 + Math.sin(i * 2) * 0.08, Math.sin(a) * 0.68);
      sp.rotation.set(Math.PI / 2, 0, a * 1.7);
      toppingRig.add(sp);
    }
    // Glossy wafer rear wing spoiler on chrome struts
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.16, 0.56),
      new THREE.MeshStandardMaterial({ color: '#E8A44A', roughness: 0.5 })
    );
    wing.position.set(0, -0.82, 1.66);
    wing.rotation.x = 0.22;
    wing.castShadow = true;
    [-0.65, 0.65].forEach((sx) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.2), chromeMat);
      strut.position.set(sx, -1.04, 1.58);
      toppingRig.add(strut);
    });
    toppingRig.add(wing);
  }

  // --- 4 Chunky Dessert Wheels with Alloy Star Rims ---
  const wheelFL = createFattyWheel(spec, 0.58, 0.31, spec.accentColor);
  wheelFL.pivot.position.set(-1.54, 0.6, -1.08);
  const wheelFR = createFattyWheel(spec, 0.58, 0.31, spec.accentColor);
  wheelFR.pivot.position.set(1.54, 0.6, -1.08);
  const wheelRL = createFattyWheel(spec, 0.66, 0.36, spec.accentColor);
  wheelRL.pivot.position.set(-1.6, 0.68, 1.08);
  const wheelRR = createFattyWheel(spec, 0.66, 0.36, spec.accentColor);
  wheelRR.pivot.position.set(1.6, 0.68, 1.08);
  root.add(wheelFL.pivot, wheelFR.pivot, wheelRL.pivot, wheelRR.pivot);

  const wheels = [wheelFL, wheelFR, wheelRL, wheelRR];
  const frontWheels = [wheelFL, wheelFR];

  // Soft Ground Contact Blob Shadow under car
  const blobCanvas = document.createElement('canvas');
  blobCanvas.width = 128;
  blobCanvas.height = 128;
  const bCtx = blobCanvas.getContext('2d');
  const bGrad = bCtx.createRadialGradient(64, 64, 14, 64, 64, 62);
  bGrad.addColorStop(0, 'rgba(48, 18, 28, 0.5)');
  bGrad.addColorStop(0.6, 'rgba(48, 18, 28, 0.2)');
  bGrad.addColorStop(1, 'rgba(48, 18, 28, 0)');
  bCtx.fillStyle = bGrad;
  bCtx.fillRect(0, 0, 128, 128);
  const shadowBlob = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 5.4),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(blobCanvas), transparent: true, depthWrite: false })
  );
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.08;
  root.add(shadowBlob);

  // --- Squash-and-Stretch / Jiggle Spring Rig State ---
  let squashY = 1.0;
  let squashVel = 0;
  let roll = 0;
  let pitch = 0;
  let topWobbleX = 0;
  let topWobbleZ = 0;
  let topVelX = 0;
  let topVelZ = 0;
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

      // Cute driver steering wheel & gentle head bob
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
      const flameOpacity = boosting ? 0.92 : showFlame ? 0.42 : 0;
      flameMat.opacity = THREE.MathUtils.lerp(flameMat.opacity, flameOpacity, 1 - Math.exp(-14 * dt));
      flameCoreMat.opacity = THREE.MathUtils.lerp(flameCoreMat.opacity, boosting ? 0.98 : showFlame ? 0.38 : 0, 1 - Math.exp(-14 * dt));
      if (showFlame) {
        const flicker = (boosting ? 1.25 : 0.65) + Math.sin(idleTime * 48) * 0.22;
        flameCones.forEach((f) => {
          f.scale.set(1, flicker, 1);
        });
      }

      tailLightMat.emissiveIntensity = braking ? 2.6 : boosting ? 2.0 : 0.8;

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
