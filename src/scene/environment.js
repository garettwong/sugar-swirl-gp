import * as THREE from 'three';
import { createFrostingTerrainTexture, createFrostingBumpTexture, createAwningTexture } from './textures.js';

function makeCandyBalloon(stripeA, stripeB) {
  const g = new THREE.Group();
  const envelopeTex = createAwningTexture(6, 1, stripeA, stripeB);
  const envMat = new THREE.MeshPhysicalMaterial({
    map: envelopeTex,
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });

  // Teardrop hot-air balloon envelope using LatheGeometry
  const pts = [
    new THREE.Vector2(0.0, 9.2),
    new THREE.Vector2(2.6, 8.9),
    new THREE.Vector2(5.2, 7.2),
    new THREE.Vector2(6.2, 4.4),
    new THREE.Vector2(5.4, 1.4),
    new THREE.Vector2(3.1, -1.2),
    new THREE.Vector2(1.4, -2.8),
  ];
  const envelope = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), envMat);
  g.add(envelope);

  // Glossy frosting rim ring
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(5.65, 0.45, 10, 28),
    new THREE.MeshStandardMaterial({ color: '#FFFBF5', roughness: 0.45 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 2.6;
  g.add(rim);

  // Cute waffle basket underneath
  const basketMat = new THREE.MeshStandardMaterial({ color: '#DC9A4B', roughness: 0.72 });
  const basket = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.2, 2.8), basketMat);
  basket.position.y = -5.6;
  g.add(basket);

  // 4 thin rigging ropes
  const ropeMat = new THREE.MeshStandardMaterial({ color: '#FFF3E4', roughness: 0.8 });
  const ropeGeo = new THREE.CylinderGeometry(0.07, 0.07, 3.4, 6);
  [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]].forEach(([rx, rz]) => {
    const r = new THREE.Mesh(ropeGeo, ropeMat);
    r.position.set(rx * 1.1, -3.7, rz * 1.1);
    g.add(r);
  });

  // Glowing burner heart inside throat
  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 10, 10),
    new THREE.MeshBasicMaterial({ color: '#FFD970' })
  );
  flame.position.y = -3.1;
  g.add(flame);

  return g;
}

/**
 * Golden-hour bakery candyland environment:
 * - Vibrant cerulean -> cotton-candy rose -> warm vanilla-gold sky dome shader
 * - Pixar warm-vs-cool lighting rig with crisp soft directional shadows
 * - Bump-shaded pastel frosting hills terrain
 * - Animated molten Hot-Chocolate River + bobbing toasted marshmallows
 * - 5 floating striped candy hot-air balloons & fluffy clouds
 * - Ambient floating sugar sparkles
 */
export function createEnvironment(scene) {
  scene.background = new THREE.Color('#FFD2E2');
  scene.fog = new THREE.Fog('#F8D8E4', 210, 640);

  // Vibrant Golden-Pastel Sky Dome Shader
  const skyGeo = new THREE.SphereGeometry(620, 36, 26);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTime: { value: 0 },
      uTopColor: { value: new THREE.Color('#3695F5') },
      uMidColor: { value: new THREE.Color('#FF9AC4') },
      uHorizonColor: { value: new THREE.Color('#FFE6B8') },
      uSunDir: { value: new THREE.Vector3(0.42, 0.48, -0.76).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
        col = mix(col, uTopColor, smoothstep(0.24, 0.72, h));

        // Soft painted pastel cloud bands
        float band = sin(dir.x * 8.0 + uTime * 0.04) * cos(dir.z * 6.0 - uTime * 0.03);
        float cloudMask = smoothstep(0.18, 0.55, band) * smoothstep(0.05, 0.22, h) * (1.0 - smoothstep(0.32, 0.62, h));
        col = mix(col, vec3(1.0, 0.96, 0.94), cloudMask * 0.28);

        // Luminous golden-cream sun halo & disc
        float sunAmt = max(dot(dir, uSunDir), 0.0);
        col += vec3(1.0, 0.88, 0.64) * pow(sunAmt, 10.0) * 0.42;
        col += vec3(1.0, 0.97, 0.86) * smoothstep(0.994, 0.9985, sunAmt) * 0.85;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // Warm-vs-Cool Pixar Lighting Rig (balanced for rich saturation + crisp shadows)
  const hemiLight = new THREE.HemisphereLight('#9AD2FF', '#F59AB8', 0.55);
  hemiLight.position.set(0, 120, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#FFE6C2', 1.35);
  sunLight.position.set(58, 96, -68);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 270;
  const sBounds = 66;
  sunLight.shadow.camera.left = -sBounds;
  sunLight.shadow.camera.right = sBounds;
  sunLight.shadow.camera.top = sBounds;
  sunLight.shadow.camera.bottom = -sBounds;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.035;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Warm cotton-candy rim bounce light from opposite side for glossy edge separation
  const rimLight = new THREE.DirectionalLight('#FF9EC6', 0.42);
  rimLight.position.set(-75, 42, 88);
  scene.add(rimLight);

  // Undulating Bump-Shaded Frosting Hills Terrain
  const frostingTex = createFrostingTerrainTexture();
  const frostingBump = createFrostingBumpTexture();
  const terrainGeo = new THREE.PlaneGeometry(780, 780, 80, 80);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const distFromCenter = Math.hypot(x - 65, z - 10);
    const riverMask = Math.exp(-Math.pow((z - 18 + Math.sin(x * 0.015) * 18) / 28, 2));
    const meadow = Math.sin(x * 0.022) * Math.cos(z * 0.022) * 3.8 + Math.sin((x + z) * 0.012) * 2.6;
    const outerHills = Math.max(0, (distFromCenter - 150) * 0.19) * (0.68 + 0.35 * Math.sin(x * 0.03 + z * 0.02));
    let y = -7.5 + meadow * (1 - riverMask) + outerHills - riverMask * 4.6;
    if (distFromCenter < 130) {
      y = Math.min(y, -4.6);
    }
    posAttr.setY(i, y);
  }
  terrainGeo.computeVertexNormals();

  // Richer strawberry / mint / vanilla frosting vertex tinting
  const colors = new Float32Array(posAttr.count * 3);
  const cVanilla = new THREE.Color('#FFF0D4');
  const cBerry = new THREE.Color('#FFB8D4');
  const cMint = new THREE.Color('#B8F0CA');
  const tmpColor = new THREE.Color();
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const n1 = 0.5 + 0.5 * Math.sin(x * 0.017 + z * 0.014);
    const n2 = 0.5 + 0.5 * Math.cos(x * 0.013 - z * 0.02);
    tmpColor.copy(cVanilla).lerp(cBerry, n1 * 0.72).lerp(cMint, n2 * 0.48);
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const terrainMat = new THREE.MeshStandardMaterial({
    map: frostingTex,
    bumpMap: frostingBump,
    bumpScale: 0.45,
    vertexColors: true,
    roughness: 0.78,
    metalness: 0.02,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  scene.add(terrain);

  // Animated Molten Hot-Chocolate River running under the Waffle Bridge
  const riverGeo = new THREE.PlaneGeometry(540, 46, 68, 14);
  riverGeo.rotateX(-Math.PI / 2);
  const riverMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDarkCocoa: { value: new THREE.Color('#472215') },
      uMilkCocoa: { value: new THREE.Color('#804528') },
      uCream: { value: new THREE.Color('#FFF2DE') },
      uFogColor: { value: scene.fog.color },
      uFogNear: { value: scene.fog.near },
      uFogFar: { value: scene.fog.far },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying float vFogDepth;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 p = position;
        float wave = sin(p.x * 0.09 + uTime * 2.1) * 0.28 + cos(p.z * 0.28 + uTime * 1.6) * 0.16;
        p.y += wave;
        vWave = wave;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vFogDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDarkCocoa;
      uniform vec3 uMilkCocoa;
      uniform vec3 uCream;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec2 vUv;
      varying float vFogDepth;
      varying float vWave;
      void main() {
        float flow = vUv.x * 16.0 - uTime * 0.72;
        float swirl = sin(flow * 2.2 + sin(vUv.y * 12.0 + uTime) * 1.5);
        float ribbon = smoothstep(0.60, 0.90, sin(flow * 3.1 + vUv.y * 18.0));
        vec3 col = mix(uDarkCocoa, uMilkCocoa, 0.5 + 0.5 * swirl);
        col = mix(col, uCream, ribbon * 0.34 * (1.0 - abs(vUv.y - 0.5) * 1.35));
        // Glossy specular molten cocoa sheen
        col += vec3(1.0, 0.88, 0.72) * pow(smoothstep(0.05, 0.42, vWave), 1.6) * 0.32;
        float edgeFoam = smoothstep(0.38, 0.5, abs(vUv.y - 0.5));
        col = mix(col, uCream, edgeFoam * 0.55);

        float fogFactor = smoothstep(uFogNear, uFogFar, vFogDepth);
        col = mix(col, uFogColor, fogFactor);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const river = new THREE.Mesh(riverGeo, riverMat);
  river.position.set(145, -5.6, 20);
  river.rotation.y = 0.08;
  scene.add(river);

  // Toasted bobbing giant marshmallows in the Hot-Chocolate River
  const marshMat = new THREE.MeshStandardMaterial({ color: '#FFFBF5', roughness: 0.65 });
  const toastMat = new THREE.MeshStandardMaterial({ color: '#E2A76E', roughness: 0.75 });
  const marshGeo = new THREE.CylinderGeometry(2.3, 2.3, 2.2, 18);
  const marshCapGeo = new THREE.CylinderGeometry(2.26, 2.32, 0.35, 18);
  const marshmallows = [];
  const marshCoords = [
    [108, 16], [122, 26], [140, 12], [186, 23], [198, 14],
    [212, 28], [228, 16], [86, 26], [64, 15], [44, 24],
    [244, 22], [156, 29], [128, 19],
  ];
  marshCoords.forEach(([x, z], idx) => {
    const mg = new THREE.Group();
    const m = new THREE.Mesh(marshGeo, marshMat);
    const toast = new THREE.Mesh(marshCapGeo, toastMat);
    toast.position.y = 1.0;
    mg.add(m, toast);
    const sc = 0.8 + (idx % 3) * 0.25;
    mg.scale.set(sc, sc * 0.85, sc);
    mg.position.set(x, -5.1, z);
    mg.rotation.set((idx % 2) * 0.12, idx * 0.7, ((idx + 1) % 3) * 0.09);
    scene.add(mg);
    marshmallows.push({ mesh: mg, baseY: -5.1, phase: idx * 1.13 });
  });

  // 5 Floating Striped Candy Hot-Air Balloons
  const balloonPalettes = [
    ['#FF5C93', '#FFF8F2'],
    ['#FFD054', '#FFFDF4'],
    ['#68D49E', '#F6FFF9'],
    ['#75BFFF', '#F5FBFF'],
    ['#C892FF', '#FBF5FF'],
  ];
  const balloonSpots = [
    [-45, 58, -110],
    [115, 74, -185],
    [235, 62, -40],
    [170, 70, 155],
    [-85, 64, 120],
  ];
  const balloons = balloonSpots.map(([x, y, z], idx) => {
    const b = makeCandyBalloon(balloonPalettes[idx][0], balloonPalettes[idx][1]);
    b.scale.setScalar(1.35 + (idx % 2) * 0.3);
    b.position.set(x, y, z);
    scene.add(b);
    return { group: b, baseY: y, phase: idx * 1.4, rotSpeed: 0.08 + idx * 0.02 };
  });

  // Fluffy Marshmallow Clouds
  const clouds = [];
  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#FFFDFB',
    roughness: 0.88,
    metalness: 0.0,
    emissive: '#FFE8F0',
    emissiveIntensity: 0.16,
  });
  const puffGeo = new THREE.SphereGeometry(1, 14, 12);
  for (let i = 0; i < 18; i++) {
    const g = new THREE.Group();
    const puffs = 3 + (i % 3);
    for (let p = 0; p < puffs; p++) {
      const puff = new THREE.Mesh(puffGeo, cloudMat);
      const r = 6 + ((p + i) % 3) * 2.8;
      puff.scale.set(r * 1.35, r * 0.72, r);
      puff.position.set((p - (puffs - 1) / 2) * 7.5, Math.sin(p * 1.8) * 1.6, ((p % 2) - 0.5) * 3.5);
      g.add(puff);
    }
    const ang = (i / 18) * Math.PI * 2;
    const rad = 115 + (i % 4) * 62;
    const x = 65 + Math.cos(ang) * rad;
    const z = 10 + Math.sin(ang) * rad;
    const y = 50 + (i % 5) * 9;
    g.position.set(x, y, z);
    scene.add(g);
    clouds.push({ group: g, speed: 1.5 + (i % 4) * 0.7, baseY: y, phase: i });
  }

  // Ambient Floating Sugar Sparkles
  const sparkleCount = 260;
  const sparklePositions = new Float32Array(sparkleCount * 3);
  const sparkleColors = new Float32Array(sparkleCount * 3);
  const spPalette = [
    new THREE.Color('#FFFFFF'),
    new THREE.Color('#FFD6E6'),
    new THREE.Color('#FFF0B8'),
    new THREE.Color('#CCF5E1'),
  ];
  for (let i = 0; i < sparkleCount; i++) {
    sparklePositions[i * 3] = -90 + Math.random() * 340;
    sparklePositions[i * 3 + 1] = 2 + Math.random() * 34;
    sparklePositions[i * 3 + 2] = -180 + Math.random() * 390;
    const c = spPalette[i % spPalette.length];
    sparkleColors[i * 3] = c.r;
    sparkleColors[i * 3 + 1] = c.g;
    sparkleColors[i * 3 + 2] = c.b;
  }
  const sparkleGeo = new THREE.BufferGeometry();
  sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3));
  sparkleGeo.setAttribute('color', new THREE.BufferAttribute(sparkleColors, 3));
  const sparkleMat = new THREE.PointsMaterial({
    size: 1.15,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const sparkles = new THREE.Points(sparkleGeo, sparkleMat);
  scene.add(sparkles);

  const sunOffset = new THREE.Vector3(56, 92, -66);

  return {
    sunLight,
    updateShadowTarget(focusPos) {
      sunLight.position.copy(focusPos).add(sunOffset);
      sunLight.target.position.copy(focusPos);
      sunLight.target.updateMatrixWorld();
    },
    update(dt, elapsed) {
      skyMat.uniforms.uTime.value = elapsed;
      riverMat.uniforms.uTime.value = elapsed;

      for (let i = 0; i < marshmallows.length; i++) {
        const m = marshmallows[i];
        m.mesh.position.y = m.baseY + Math.sin(elapsed * 1.9 + m.phase) * 0.28;
        m.mesh.rotation.z = Math.sin(elapsed * 1.2 + m.phase) * 0.12;
      }

      for (let i = 0; i < balloons.length; i++) {
        const b = balloons[i];
        b.group.position.y = b.baseY + Math.sin(elapsed * 0.55 + b.phase) * 2.6;
        b.group.rotation.y += b.rotSpeed * dt;
      }

      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        c.group.position.x += c.speed * dt;
        c.group.position.y = c.baseY + Math.sin(elapsed * 0.4 + c.phase) * 0.9;
        if (c.group.position.x > 340) c.group.position.x = -220;
      }

      sparkles.position.y = Math.sin(elapsed * 0.7) * 1.4;
    },
  };
}
