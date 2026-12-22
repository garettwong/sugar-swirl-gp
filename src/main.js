import './style.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createEnvironment } from './scene/environment.js';
import { createDessertTrack } from './scene/track.js';
import { createFattyCar, CAR_ROSTER } from './scene/fattyCar.js';
import { createParticleSystem } from './game/particles.js';
import { createAudioEngine } from './game/audio.js';
import { Racer, resolveRacerCollisions } from './game/physics.js';
import { createHud } from './ui/hud.js';

const TOTAL_LAPS = 3;
const CAMERA_MODES = ['Chase', 'Low', 'Overhead'];

const container = document.getElementById('canvas-wrap');
const speedLinesEl = document.getElementById('speed-lines');

// --- Renderer ---
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.88;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// --- Scene & Camera ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.2, 950);

// --- Studio IBL Reflections (balanced so clearcoat/chrome pop without washing out diffuse!) ---
const pmrem = new THREE.PMREMGenerator(renderer);
const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
scene.environment = envRT.texture;
scene.environmentIntensity = 0.35;
pmrem.dispose();

// --- Post-Processing Pipeline (selective bloom strictly above 1.05 luminance!) ---
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.16,
  0.38,
  1.05
);
const outputPass = new OutputPass();
composer.addPass(renderPass);
composer.addPass(bloomPass);
composer.addPass(outputPass);

// --- World, Track, Particles, Audio ---
const env = createEnvironment(scene);
const track = createDessertTrack(scene);
const particles = createParticleSystem(scene);
const audio = createAudioEngine();

// --- Game State ---
let gameState = 'menu'; // menu | countdown | racing | paused | finished
let selectedCarId = CAR_ROSTER[0].id;
let raceMode = 'race'; // race | timetrial
let difficulty = 'sweet'; // sweet | spicy
let camModeIdx = 0;

let racers = [];
let player = null;
let raceTime = 0;
let countdownTimer = 0;
let lastCountdownInt = 4;
let elapsed = 0;

// --- Input State ---
const keys = new Set();
const touchState = { left: false, right: false, gas: false, drift: false, boost: false };
let boostBufferTimer = 0;

function readRawInput() {
  const up = keys.has('KeyW') || keys.has('ArrowUp') || touchState.gas;
  const down = keys.has('KeyS') || keys.has('ArrowDown');
  const left = keys.has('KeyA') || keys.has('ArrowLeft') || touchState.left;
  const right = keys.has('KeyD') || keys.has('ArrowRight') || touchState.right;
  const drift = keys.has('Space') || keys.has('ShiftLeft') || keys.has('ShiftRight') || touchState.drift;
  const boost = keys.has('KeyE') || keys.has('KeyX') || touchState.boost || boostBufferTimer > 0;

  return {
    throttle: up ? 1 : 0,
    brake: down,
    steer: (right ? 1 : 0) - (left ? 1 : 0),
    drift,
    boost,
  };
}

function clearRacers() {
  racers.forEach((r) => scene.remove(r.car.root));
  racers = [];
  player = null;
}

function buildLineup() {
  clearRacers();
  const chosenSpec = CAR_ROSTER.find((c) => c.id === selectedCarId) || CAR_ROSTER[0];
  const others = CAR_ROSTER.filter((c) => c.id !== chosenSpec.id);
  const lineup = raceMode === 'timetrial' ? [chosenSpec] : [chosenSpec, ...others];

  lineup.forEach((spec, idx) => {
    const car = createFattyCar(spec);
    scene.add(car.root);
    const isP = idx === 0;
    const racer = new Racer(car, track, {
      isPlayer: isP,
      slotIndex: idx,
      name: spec.name,
      color: spec.bodyColor,
    });
    racers.push(racer);
    if (isP) player = racer;
  });

  // In menu showcase, place the chosen hero car right in front of the Giant Donut Arch!
  // Park rival cars cleanly off behind the start line so the hero shot is crisp and unobstructed.
  if (gameState === 'menu' && player) {
    const s = track.getSampleAtU(0.016);
    player.pos.copy(s.pos);
    player.heading = Math.atan2(-s.tangent.x, -s.tangent.z);
    player.syncMesh();
    for (let i = 1; i < racers.length; i++) {
      racers[i].car.root.visible = false;
    }
  }
}

function updateRanks() {
  const sorted = [...racers].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.progress - a.progress;
  });
  sorted.forEach((r, idx) => {
    r.rank = idx + 1;
  });
  return sorted;
}

function handleRaceEvent(type, racer) {
  if (racer.isPlayer) {
    if (type === 'star') {
      audio.playStar();
    } else if (type === 'boost') {
      audio.playBoost();
      hud.showCallout('Sugar Boost!', 650);
    } else if (type === 'jump') {
      audio.playBoing();
      hud.showCallout('Whee!', 550);
    } else if (type === 'hop') {
      audio.playBoing();
    } else if (type === 'bump') {
      audio.playBoing();
    } else if (type === 'land') {
      audio.playBoing();
    } else if (type === 'jam') {
      audio.playJam();
      hud.showCallout('Sticky Jam!', 650);
    } else if (type === 'lap') {
      const isFinal = racer.lap === TOTAL_LAPS;
      audio.playLap(isFinal);
      hud.showCallout(isFinal ? 'Final Lap!' : `Lap ${racer.lap}!`, 1250);
    } else if (type === 'finish') {
      gameState = 'finished';
      particles.burstConfetti(racer.pos, 42);
      const standings = updateRanks();
      audio.playFinish(racer.rank === 1);
      hud.hideCallout();
      hud.setScreen('finished');
      hud.showFinish({
        standings,
        mode: raceMode,
        playerRank: racer.rank,
        raceTime: racer.finishTime,
      });
    }
  }
}

function startRace() {
  audio.unlock();
  audio.playClick();
  track.resetStars();
  track.setCountdownLight(0);
  gameState = 'countdown';
  raceTime = 0;
  countdownTimer = 3.2;
  lastCountdownInt = 4;
  buildLineup();
  hud.setScreen('countdown');
  hud.hideCallout();
}

function togglePause() {
  if (gameState === 'racing') {
    gameState = 'paused';
    hud.setScreen('paused');
    audio.updateContinuous(0, false, 0, false, false);
  } else if (gameState === 'paused') {
    gameState = 'racing';
    hud.setScreen('racing');
  }
}

function returnToMenu() {
  audio.unlock();
  audio.playClick();
  gameState = 'menu';
  track.setCountdownLight(0);
  speedLinesEl.classList.remove('is-active');
  hud.hideCallout();
  hud.setScreen('menu');
  buildLineup();
}

function cycleCamera() {
  camModeIdx = (camModeIdx + 1) % CAMERA_MODES.length;
  hud.setCameraLabel(CAMERA_MODES[camModeIdx]);
}

// --- HUD ---
const hud = createHud({
  onSelectCar(id) {
    audio.unlock();
    audio.playClick();
    selectedCarId = id;
    buildLineup();
  },
  onSelectMode(m) {
    audio.unlock();
    audio.playClick();
    raceMode = m;
    if (gameState === 'menu') buildLineup();
  },
  onSelectDiff(d) {
    audio.unlock();
    audio.playClick();
    difficulty = d;
  },
  onStart: startRace,
  onPauseToggle: togglePause,
  onRestart: startRace,
  onReturnMenu: returnToMenu,
  onCycleCam: cycleCamera,
  onToggleMute() {
    audio.unlock();
    hud.setMuteLabel(audio.toggleMute());
  },
  onToggleMusic() {
    audio.unlock();
    const next = !audio.isMusicEnabled();
    audio.setMusicEnabled(next);
    hud.setMusicLabel(next);
  },
  touchState,
});

// Keyboard listeners
window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  audio.unlock();
  keys.add(e.code);

  if (e.code === 'KeyE' || e.code === 'KeyX') {
    boostBufferTimer = 0.25;
  }

  if (e.code === 'Escape' || e.code === 'KeyP') {
    togglePause();
  } else if (e.code === 'KeyC') {
    cycleCamera();
  } else if (e.code === 'KeyM') {
    hud.setMuteLabel(audio.toggleMute());
  } else if (e.code === 'KeyN') {
    const next = !audio.isMusicEnabled();
    audio.setMusicEnabled(next);
    hud.setMusicLabel(next);
  } else if (e.code === 'KeyR' && gameState === 'racing' && player) {
    player.resetOnTrack();
    hud.showCallout('Back on track!', 650);
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
  bloomPass.setSize(w, h);
});

// --- Camera Choreography ---
const camTargetPos = new THREE.Vector3();
const camLookAt = new THREE.Vector3();
const smoothCamPos = new THREE.Vector3(0, 7, 14);
const smoothLookAt = new THREE.Vector3(0, 2, -6);

// --- Interactive Title Screen Drag-to-Orbit State ---
let menuOrbitAngle = 0;
let menuDragging = false;
let menuDragLastX = 0;
let menuDragIdleTimer = 0;

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (gameState !== 'menu') return;
  menuDragging = true;
  menuDragLastX = e.clientX;
  menuDragIdleTimer = 2.5;
  renderer.domElement.style.cursor = 'grabbing';
});
window.addEventListener('pointermove', (e) => {
  if (!menuDragging || gameState !== 'menu') return;
  const dx = e.clientX - menuDragLastX;
  menuDragLastX = e.clientX;
  menuOrbitAngle -= dx * 0.01;
  menuDragIdleTimer = 2.5;
});
window.addEventListener('pointerup', () => {
  menuDragging = false;
  renderer.domElement.style.cursor = '';
});

function updateCamera(dt) {
  if (!player) return;

  if (gameState === 'menu') {
    // Closer boutique hero showcase with interactive 360-degree drag-to-orbit!
    if (menuDragIdleTimer > 0) {
      menuDragIdleTimer -= dt;
    } else {
      menuOrbitAngle = THREE.MathUtils.lerp(menuOrbitAngle, Math.sin(elapsed * 0.34) * 0.24, 1 - Math.exp(-1.5 * dt));
    }
    const dist = 11.4;
    const fwdX = -Math.sin(player.heading);
    const fwdZ = -Math.cos(player.heading);
    const camAngle = Math.atan2(fwdX, fwdZ) + menuOrbitAngle;
    camTargetPos.set(
      player.pos.x + Math.sin(camAngle) * dist,
      player.pos.y + 2.65,
      player.pos.z + Math.cos(camAngle) * dist
    );
    camLookAt.set(player.pos.x, player.pos.y + 2.15, player.pos.z);
    smoothCamPos.lerp(camTargetPos, 1 - Math.exp(-8 * dt));
    smoothLookAt.lerp(camLookAt, 1 - Math.exp(-10 * dt));
    camera.position.copy(smoothCamPos);
    camera.lookAt(smoothLookAt);
    const menuFov = camera.aspect < 1 ? 66 : 58;
    if (Math.abs(camera.fov - menuFov) > 0.1) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, menuFov, 1 - Math.exp(-5 * dt));
      camera.updateProjectionMatrix();
    }
    return;
  }

  if (gameState === 'finished') {
    // Celebratory orbit around the winning fatty car
    const a = elapsed * 0.85;
    camTargetPos.set(player.pos.x + Math.cos(a) * 11.5, player.pos.y + 5.2, player.pos.z + Math.sin(a) * 11.5);
    camLookAt.set(player.pos.x, player.pos.y + 1.4, player.pos.z);
    smoothCamPos.lerp(camTargetPos, 1 - Math.exp(-4 * dt));
    smoothLookAt.lerp(camLookAt, 1 - Math.exp(-6 * dt));
    camera.position.copy(smoothCamPos);
    camera.lookAt(smoothLookAt);
    return;
  }

  const fwdX = -Math.sin(player.heading);
  const fwdZ = -Math.cos(player.heading);
  const mode = CAMERA_MODES[camModeIdx];

  if (mode === 'Low') {
    camTargetPos.set(player.pos.x - fwdX * 8.2, player.pos.y + 3.4, player.pos.z - fwdZ * 8.2);
    camLookAt.set(player.pos.x + fwdX * 10, player.pos.y + 1.5, player.pos.z + fwdZ * 10);
  } else if (mode === 'Overhead') {
    camTargetPos.set(player.pos.x - fwdX * 13.5, player.pos.y + 16.5, player.pos.z - fwdZ * 13.5);
    camLookAt.set(player.pos.x + fwdX * 6, player.pos.y + 0.5, player.pos.z + fwdZ * 6);
  } else {
    // Classic fun arcade Chase Cam
    const boostBack = player.boostTimer > 0 ? 1.8 : 0;
    camTargetPos.set(
      player.pos.x - fwdX * (10.8 + boostBack),
      player.pos.y + 5.6 + player.airHeight * 0.25,
      player.pos.z - fwdZ * (10.8 + boostBack)
    );
    camLookAt.set(player.pos.x + fwdX * 8.5, player.pos.y + 1.5, player.pos.z + fwdZ * 8.5);
  }

  const followLerp = gameState === 'countdown' ? 6 : 9;
  smoothCamPos.lerp(camTargetPos, 1 - Math.exp(-followLerp * dt));
  smoothLookAt.lerp(camLookAt, 1 - Math.exp(-12 * dt));
  camera.position.copy(smoothCamPos);
  // Subtle micro-shake while boosting!
  if (player.boostTimer > 0 && gameState === 'racing') {
    camera.position.x += (Math.random() - 0.5) * 0.14;
    camera.position.y += (Math.random() - 0.5) * 0.1;
  }
  camera.lookAt(smoothLookAt);

  // Dynamic FOV kick during Sugar Boost (+ wider FOV on portrait mobile screens)
  const aspectBonus = camera.aspect < 1 ? 14 : 0;
  const targetFov = (player.boostTimer > 0 ? 70 : THREE.MathUtils.lerp(58, 65, THREE.MathUtils.clamp(Math.abs(player.speed) / 60, 0, 1))) + aspectBonus;
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-6 * dt));
    camera.updateProjectionMatrix();
  }
}

// --- Boot initial menu showcase ---
buildLineup();
hud.setScreen('menu');
env.updateShadowTarget(player.pos);

// --- Main Loop ---
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  if (gameState !== 'paused') {
    elapsed += dt;
    if (boostBufferTimer > 0) boostBufferTimer -= dt;
    env.update(dt, elapsed);
    track.update(dt, elapsed);
    particles.update(dt);
  }

  if (gameState === 'countdown') {
    countdownTimer -= dt;
    const step = Math.ceil(countdownTimer);
    if (step !== lastCountdownInt && step >= 1 && step <= 3) {
      lastCountdownInt = step;
      track.setCountdownLight(step);
      audio.playCountdown(false);
      hud.showCallout(String(step), 800);
    }
    if (countdownTimer <= 0) {
      gameState = 'racing';
      track.setCountdownLight(-1);
      window.setTimeout(() => {
        if (gameState === 'racing') track.setCountdownLight(0);
      }, 1800);
      hud.setScreen('racing');
      audio.playCountdown(true);
      hud.showCallout('GO!', 850);
    }
  }

  if (gameState === 'racing') {
    raceTime += dt;
  }

  const rawInput = readRawInput();
  const isDriving = gameState === 'racing' || gameState === 'finished';

  if (gameState !== 'paused') {
    const playerProg = player ? player.progress : 0;
    for (let i = 0; i < racers.length; i++) {
      racers[i].update(dt, rawInput, {
        difficulty,
        playerProgress: playerProg,
        totalLaps: TOTAL_LAPS,
        raceActive: isDriving,
        elapsed,
        raceTime,
        onEvent: handleRaceEvent,
        particles,
      });
    }

    if (isDriving && racers.length > 1) {
      resolveRacerCollisions(racers, (bumped) => {
        if (bumped.bumpCooldown <= 0) {
          bumped.bumpCooldown = 0.25;
          audio.playBoing();
        }
      });
    }

    updateRanks();
    if (player) {
      env.updateShadowTarget(player.pos);
    }
  }

  if (player) {
    updateCamera(dt);
    audio.updateContinuous(
      THREE.MathUtils.clamp(Math.abs(player.speed) / 60, 0, 1.3),
      player.drifting,
      player.driftLevel,
      player.boostTimer > 0,
      gameState === 'racing'
    );
    speedLinesEl.classList.toggle('is-active', player.boostTimer > 0 && gameState === 'racing');
    if (gameState === 'racing' || gameState === 'countdown') {
      hud.updateRace({
        player,
        racers,
        track,
        raceTime,
        totalLaps: TOTAL_LAPS,
        mode: raceMode,
      });
    }
  }

  composer.render();
}

requestAnimationFrame(animate);
