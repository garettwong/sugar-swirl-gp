import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true, wrap = THREE.RepeatWrapping, anisotropy = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = wrap;
  tex.wrapT = wrap;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function makeSeededRand(seedInit = 4219) {
  let seed = seedInit;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * Rich toasted cocoa-biscuit wafer racing surface with PBR bump & roughness maps.
 * Deep warm cocoa contrast makes pastel fatty cars, golden stars, marshmallows,
 * and glowing rainbow boost pads pop cleanly like Mario Kart 8 Sweet Sweet Canyon.
 */
export function createRoadTexture() {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  const bc = makeCanvas(w, h);
  const bCtx = bc.getContext('2d');

  const rc = makeCanvas(w, h);
  const rCtx = rc.getContext('2d');

  // Rich toasted cocoa-biscuit base gradient (deep warm chocolate contrast!)
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0.0, '#3A1B10');
  grad.addColorStop(0.055, '#4A2416');
  grad.addColorStop(0.075, '#FFF5EE');
  grad.addColorStop(0.105, '#592D1D');
  grad.addColorStop(0.28, '#6D3926');
  grad.addColorStop(0.5, '#7D442E');
  grad.addColorStop(0.72, '#6D3926');
  grad.addColorStop(0.895, '#592D1D');
  grad.addColorStop(0.925, '#FFF5EE');
  grad.addColorStop(0.945, '#4A2416');
  grad.addColorStop(1.0, '#3A1B10');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Neutral bump & roughness bases
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#B8B8B8'; // matte-satin biscuit ~0.72 roughness
  rCtx.fillRect(0, 0, w, h);

  // Subtle wafer cross-hatch emboss for strong surface depth under golden sunlight
  bCtx.strokeStyle = 'rgba(100,100,100,0.35)';
  bCtx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(72, 36, 24, 0.14)';
  ctx.lineWidth = 2;
  for (let i = -h; i < w + h; i += 44) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + h, h);
    ctx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(i, 0);
    bCtx.lineTo(i + h, h);
    bCtx.stroke();
  }

  // Cookie crumb grain
  const rand = makeSeededRand(4219);
  for (let i = 0; i < 3200; i++) {
    const x = 44 + rand() * (w - 88);
    const y = rand() * h;
    const r = 0.9 + rand() * 2.1;
    const light = rand() > 0.5;
    ctx.fillStyle = light ? 'rgba(230, 178, 138, 0.18)' : 'rgba(54, 24, 15, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bCtx.fillStyle = light ? 'rgba(170,170,170,0.35)' : 'rgba(85,85,85,0.35)';
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Subtle pastel sprinkle flecks embedded in the cocoa track
  const sprinkleColors = ['#FF8FB8', '#FFD166', '#8BE0A4', '#7CC6FE', '#D9B0FF'];
  for (let i = 0; i < 110; i++) {
    const x = 58 + rand() * (w - 116);
    const y = rand() * h;
    const len = 6 + rand() * 5;
    const ang = rand() * Math.PI * 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = sprinkleColors[Math.floor(rand() * sprinkleColors.length)];
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.roundRect(-len / 2, -1.8, len, 3.6, 1.8);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // Glossy chocolate tire groove tracks (slightly lower roughness for sheen!)
  ctx.fillStyle = 'rgba(66, 32, 22, 0.18)';
  ctx.fillRect(114, 0, 56, h);
  ctx.fillRect(w - 170, 0, 56, h);
  rCtx.fillStyle = '#707070';
  rCtx.fillRect(114, 0, 56, h);
  rCtx.fillRect(w - 170, 0, 56, h);

  // Crisp whipped-cream white edge lines
  ctx.fillStyle = '#FFF8F2';
  ctx.fillRect(36, 0, 12, h);
  ctx.fillRect(w - 48, 0, 12, h);
  rCtx.fillStyle = '#5C5C5C';
  rCtx.fillRect(36, 0, 12, h);
  rCtx.fillRect(w - 48, 0, 12, h);
  bCtx.fillStyle = '#D8D8D8';
  bCtx.fillRect(36, 0, 12, h);
  bCtx.fillRect(w - 48, 0, 12, h);

  // Golden-caramel dashed center stripe with glossy cream core
  for (let y = 16; y < h; y += 128) {
    ctx.fillStyle = '#FFD35C';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 10, y, 20, 76, 10);
    ctx.fill();
    ctx.fillStyle = '#FFF9DF';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 4, y + 8, 8, 60, 4);
    ctx.fill();

    rCtx.fillStyle = '#4A4A4A';
    rCtx.fillRect(w / 2 - 10, y, 20, 76);
    bCtx.fillStyle = '#D0D0D0';
    bCtx.fillRect(w / 2 - 10, y, 20, 76);
  }

  return {
    map: finalizeTexture(c, { repeatX: 1, repeatY: 42, srgb: true }),
    bumpMap: finalizeTexture(bc, { repeatX: 1, repeatY: 42, srgb: false }),
    roughnessMap: finalizeTexture(rc, { repeatX: 1, repeatY: 42, srgb: false }),
  };
}

/**
 * Crispy golden Belgian waffle grid texture with deep recessed bump map.
 */
export function createWaffleTexture(repeatX = 2, repeatY = 8) {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const bc = makeCanvas(s, s);
  const bCtx = bc.getContext('2d');

  ctx.fillStyle = '#E8A547';
  ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#EBEBEB';
  bCtx.fillRect(0, 0, s, s);

  const cells = 4;
  const step = s / cells;
  for (let gx = 0; gx < cells; gx++) {
    for (let gy = 0; gy < cells; gy++) {
      const x = gx * step;
      const y = gy * step;
      const pad = 8;

      const pocket = ctx.createLinearGradient(x, y, x + step, y + step);
      pocket.addColorStop(0, '#9E581A');
      pocket.addColorStop(0.55, '#C97F2E');
      pocket.addColorStop(1, '#F2BE66');
      ctx.fillStyle = pocket;
      ctx.beginPath();
      ctx.roundRect(x + pad, y + pad, step - pad * 2, step - pad * 2, 7);
      ctx.fill();

      bCtx.fillStyle = '#242424';
      bCtx.beginPath();
      bCtx.roundRect(x + pad, y + pad, step - pad * 2, step - pad * 2, 7);
      bCtx.fill();

      ctx.strokeStyle = 'rgba(255, 240, 195, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, step - 4, step - 4, 6);
      ctx.stroke();
    }
  }

  return {
    map: finalizeTexture(c, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(bc, { repeatX, repeatY, srgb: false }),
  };
}

/**
 * Soft whipped-cream frosting bump texture for terrain hills.
 */
export function createFrostingBumpTexture() {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, s, s);

  const rand = makeSeededRand(1337);
  for (let i = 0; i < 85; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const r = 18 + rand() * 34;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, 'rgba(220,220,220,0.45)');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(c, { repeatX: 18, repeatY: 18, srgb: false });
}

/**
 * Peppermint candy-cane diagonal red/pink & white curb texture.
 */
export function createPeppermintTexture(repeatX = 1, repeatY = 48) {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#FFF7F2';
  ctx.fillRect(0, 0, s, s);

  for (let i = -s; i < s * 2; i += 64) {
    ctx.fillStyle = '#FF477E';
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(s, i + 64);
    ctx.lineTo(s, i + 96);
    ctx.lineTo(0, i + 32);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFA3C0';
    ctx.beginPath();
    ctx.moveTo(0, i + 40);
    ctx.lineTo(s, i + 104);
    ctx.lineTo(s, i + 112);
    ctx.lineTo(0, i + 48);
    ctx.closePath();
    ctx.fill();
  }

  return finalizeTexture(c, { repeatX, repeatY, srgb: true });
}

/**
 * Patisserie striped awning texture (strawberry pink & whipped cream).
 */
export function createAwningTexture(repeatX = 4, repeatY = 1, colA = '#FF5C93', colB = '#FFF8F2') {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  ctx.fillStyle = colB;
  ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = colA;
  ctx.fillRect(0, 0, s / 2, s);
  return finalizeTexture(c, { repeatX, repeatY, srgb: true });
}

/**
 * Bright glowing Candy Corner Turn Sign (>>>) chevron texture.
 */
export function createTurnSignTexture() {
  const w = 256;
  const h = 128;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#4B1D2C';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#FFF5EE';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);

  for (let i = 0; i < 3; i++) {
    const x = 38 + i * 74;
    ctx.fillStyle = i === 1 ? '#FFE05C' : '#FF5D9E';
    ctx.beginPath();
    ctx.moveTo(x - 24, 22);
    ctx.lineTo(x + 16, 22);
    ctx.lineTo(x + 48, h / 2);
    ctx.lineTo(x + 16, h - 22);
    ctx.lineTo(x - 24, h - 22);
    ctx.lineTo(x + 8, h / 2);
    ctx.closePath();
    ctx.fill();
  }

  return finalizeTexture(c, { repeatX: 1, repeatY: 1, srgb: true, wrap: THREE.ClampToEdgeWrapping });
}

/**
 * Layered sponge-cake skirt texture for track sides.
 */
export function createCakeSkirtTexture() {
  const w = 256;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#FFACC9';
  ctx.fillRect(0, 0, w, 58);

  ctx.fillStyle = '#F6D594';
  ctx.fillRect(0, 58, w, 74);

  ctx.fillStyle = '#FF5E93';
  ctx.fillRect(0, 132, w, 30);

  ctx.fillStyle = '#E6C17D';
  ctx.fillRect(0, 162, w, 94);

  ctx.fillStyle = '#FFF5F8';
  for (let x = 0; x < w; x += 32) {
    const drop = 44 + ((x * 13) % 28);
    ctx.beginPath();
    ctx.roundRect(x, 0, 26, drop, [0, 0, 14, 14]);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(140, 88, 40, 0.2)';
  for (let i = 0; i < 280; i++) {
    const x = (i * 73) % w;
    const y = 62 + ((i * 131) % (h - 68));
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(c, { repeatX: 52, repeatY: 1, srgb: true });
}

/**
 * Swirl lollipop spiral texture.
 */
export function createLollipopTexture(primary = '#FF5D9E', secondary = '#FFF8F0') {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const cx = s / 2;
  const cy = s / 2;

  ctx.fillStyle = secondary;
  ctx.fillRect(0, 0, s, s);

  ctx.strokeStyle = primary;
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const turns = 4.6;
  const steps = 260;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const r = t * (s * 0.48);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  return finalizeTexture(c, { repeatX: 1, repeatY: 1, srgb: true, wrap: THREE.ClampToEdgeWrapping });
}

/**
 * Checkered wafer Start/Finish banner with title.
 */
export function createFinishBannerTexture() {
  const w = 1024;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  const sq = 32;
  for (let x = 0; x < w; x += sq) {
    for (let row = 0; row < 2; row++) {
      ctx.fillStyle = ((x / sq + row) % 2 === 0) ? '#431A28' : '#FFF7F2';
      ctx.fillRect(x, row * sq, sq, sq);
      ctx.fillStyle = ((x / sq + row) % 2 === 0) ? '#FFF7F2' : '#431A28';
      ctx.fillRect(x, h - sq * 2 + row * sq, sq, sq);
    }
  }

  const bg = ctx.createLinearGradient(0, sq * 2, w, h - sq * 2);
  bg.addColorStop(0, '#FF5C93');
  bg.addColorStop(0.5, '#FF88B4');
  bg.addColorStop(1, '#FF5C93');
  ctx.fillStyle = bg;
  ctx.fillRect(0, sq * 2, w, h - sq * 4);

  ctx.strokeStyle = '#FFF9F4';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 10]);
  ctx.strokeRect(12, sq * 2 + 10, w - 24, h - sq * 4 - 20);
  ctx.setLineDash([]);

  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = '#431A28';
  ctx.lineWidth = 10;
  ctx.font = 'bold 82px Fredoka, Nunito, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText('SUGAR SWIRL GP', w / 2, h / 2 + 3);
  ctx.fillText('SUGAR SWIRL GP', w / 2, h / 2 + 3);

  return finalizeTexture(c, { repeatX: 1, repeatY: 1, srgb: true, wrap: THREE.ClampToEdgeWrapping });
}

/**
 * Cute checkerboard strip for road start/finish line.
 */
export function createCheckeredLineTexture() {
  const w = 512;
  const h = 128;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const sq = 32;
  for (let x = 0; x < w; x += sq) {
    for (let y = 0; y < h; y += sq) {
      ctx.fillStyle = ((x / sq + y / sq) % 2 === 0) ? '#3E1725' : '#FFFBF7';
      ctx.fillRect(x, y, sq, sq);
    }
  }
  return finalizeTexture(c, { repeatX: 1, repeatY: 1, srgb: true, wrap: THREE.ClampToEdgeWrapping });
}

/**
 * Cute rear license plate texture for each fatty car.
 */
export function createLicensePlateTexture(label, bgHex = '#FFF6EE', inkHex = '#431A28', accentHex = '#FF6FA0') {
  const w = 256;
  const h = 96;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, 16);
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(6, 6, w - 12, h - 12, 14);
  ctx.stroke();

  ctx.fillStyle = inkHex;
  ctx.font = 'bold 52px Fredoka, Nunito, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, w / 2, h / 2 + 2);

  return finalizeTexture(c, { repeatX: 1, repeatY: 1, srgb: true, wrap: THREE.ClampToEdgeWrapping });
}

/**
 * Soft pastel terrain frosting canvas texture.
 */
export function createFrostingTerrainTexture() {
  const s = 512;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#FFE6F0';
  ctx.fillRect(0, 0, s, s);

  const rand = makeSeededRand(9001);
  const colors = ['rgba(255, 196, 218, 0.42)', 'rgba(255, 240, 200, 0.42)', 'rgba(196, 242, 212, 0.36)'];
  for (let i = 0; i < 80; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(rand() * s, rand() * s, 26 + rand() * 58, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(rand() * s, rand() * s, 1.5 + rand() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(c, { repeatX: 16, repeatY: 16, srgb: true });
}
