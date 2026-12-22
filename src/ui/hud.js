import { CAR_ROSTER } from '../scene/fattyCar.js';

export function formatTime(sec) {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const rem = safe - mins * 60;
  const whole = Math.floor(rem);
  const tenths = Math.floor((rem - whole) * 10);
  return `${String(mins).padStart(2, '0')}:${String(whole).padStart(2, '0')}.${tenths}`;
}

export function ordinal(n) {
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}

export function createHud({ onSelectCar, onSelectMode, onSelectDiff, onStart, onPauseToggle, onRestart, onReturnMenu, onCycleCam, onToggleMute, onToggleMusic, touchState }) {
  const titleOverlay = document.getElementById('title-overlay');
  const raceHud = document.getElementById('race-hud');
  const pauseOverlay = document.getElementById('pause-overlay');
  const finishOverlay = document.getElementById('finish-overlay');

  const carPicker = document.getElementById('car-picker');
  const startBtn = document.getElementById('start-race-btn');

  const rankWrap = document.getElementById('rank-wrap');
  const hudRank = document.getElementById('hud-rank');
  const hudLap = document.getElementById('hud-lap');
  const hudTimer = document.getElementById('hud-timer');
  const hudStars = document.getElementById('hud-stars');
  const hudSpeed = document.getElementById('hud-speed');
  const boostFill = document.getElementById('boost-fill');
  const boostStatus = document.getElementById('boost-status');
  const calloutEl = document.getElementById('callout');

  const btnCam = document.getElementById('btn-cam');
  const btnMusic = document.getElementById('btn-music');
  const btnMute = document.getElementById('btn-mute');
  const btnPause = document.getElementById('btn-pause');

  const btnResume = document.getElementById('btn-resume');
  const btnRestartPause = document.getElementById('btn-restart-pause');
  const btnMenuPause = document.getElementById('btn-menu-pause');
  const btnRaceAgain = document.getElementById('btn-race-again');
  const btnMenuFinish = document.getElementById('btn-menu-finish');

  const finishTitle = document.getElementById('finish-title');
  const finishSummary = document.getElementById('finish-summary');
  const standingsList = document.getElementById('standings-list');

  const minimapCanvas = document.getElementById('minimap');
  const mmCtx = minimapCanvas.getContext('2d');

  // Build 4-car selector buttons
  const carButtons = [];
  CAR_ROSTER.forEach((spec, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `car-option${idx === 0 ? ' is-selected' : ''}`;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', idx === 0 ? 'true' : 'false');
    btn.innerHTML = `
      <span class="car-swatch" style="background:${spec.bodyColor}; border-color:${spec.accentColor};"></span>
      <span>
        <div class="car-name">${spec.name}</div>
        <div class="car-flavor">${spec.flavor}</div>
      </span>
    `;
    btn.addEventListener('click', () => {
      carButtons.forEach((b, j) => {
        const active = j === idx;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-checked', active ? 'true' : 'false');
      });
      onSelectCar(spec.id);
    });
    carPicker.appendChild(btn);
    carButtons.push(btn);
  });

  // Mode segmented buttons
  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-mode]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-checked', active ? 'true' : 'false');
      });
      onSelectMode(btn.dataset.mode);
    });
  });

  // Difficulty segmented buttons
  document.querySelectorAll('[data-diff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-diff]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-checked', active ? 'true' : 'false');
      });
      onSelectDiff(btn.dataset.diff);
    });
  });

  startBtn.addEventListener('click', onStart);
  btnPause.addEventListener('click', onPauseToggle);
  btnResume.addEventListener('click', onPauseToggle);
  btnRestartPause.addEventListener('click', onRestart);
  btnMenuPause.addEventListener('click', onReturnMenu);
  btnRaceAgain.addEventListener('click', onRestart);
  btnMenuFinish.addEventListener('click', onReturnMenu);
  btnCam.addEventListener('click', onCycleCam);
  btnMute.addEventListener('click', onToggleMute);
  btnMusic.addEventListener('click', onToggleMusic);

  // Touch control bindings
  document.querySelectorAll('[data-touch]').forEach((btn) => {
    const key = btn.dataset.touch;
    const setActive = (on) => {
      touchState[key] = on;
      btn.classList.toggle('is-pressed', on);
    };
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      setActive(true);
    });
    btn.addEventListener('pointerup', (e) => {
      e.preventDefault();
      setActive(false);
    });
    btn.addEventListener('pointercancel', () => setActive(false));
    btn.addEventListener('lostpointercapture', () => setActive(false));
  });

  let calloutTimeout = null;

  function showCallout(text, durationMs = 950) {
    calloutEl.textContent = text;
    calloutEl.classList.remove('hidden');
    if (calloutTimeout) window.clearTimeout(calloutTimeout);
    if (durationMs > 0) {
      calloutTimeout = window.setTimeout(() => {
        calloutEl.classList.add('hidden');
      }, durationMs);
    }
  }

  function hideCallout() {
    if (calloutTimeout) window.clearTimeout(calloutTimeout);
    calloutEl.classList.add('hidden');
  }

  function drawMinimap(track, racers) {
    const w = minimapCanvas.width;
    const h = minimapCanvas.height;
    mmCtx.clearRect(0, 0, w, h);

    const b = track.minimapBounds;
    const pad = 16;
    const spanX = Math.max(1, b.maxX - b.minX);
    const spanZ = Math.max(1, b.maxZ - b.minZ);
    const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanZ);
    const offsetX = (w - spanX * scale) * 0.5 - b.minX * scale;
    const offsetZ = (h - spanZ * scale) * 0.5 - b.minZ * scale;

    const pts = track.minimapPoints;
    mmCtx.lineCap = 'round';
    mmCtx.lineJoin = 'round';

    // Track outline
    mmCtx.strokeStyle = 'rgba(67, 26, 40, 0.25)';
    mmCtx.lineWidth = 10;
    mmCtx.beginPath();
    pts.forEach((p, i) => {
      const x = p.x * scale + offsetX;
      const y = p.z * scale + offsetZ;
      if (i === 0) mmCtx.moveTo(x, y);
      else mmCtx.lineTo(x, y);
    });
    mmCtx.closePath();
    mmCtx.stroke();

    // Inner cream road path
    mmCtx.strokeStyle = '#FFFDF9';
    mmCtx.lineWidth = 6;
    mmCtx.stroke();

    // Start line marker
    const s0 = pts[0];
    mmCtx.fillStyle = '#FF4785';
    mmCtx.beginPath();
    mmCtx.arc(s0.x * scale + offsetX, s0.z * scale + offsetZ, 4, 0, Math.PI * 2);
    mmCtx.fill();

    // Racer dots (player drawn last so always on top)
    const ordered = [...racers].sort((a, b2) => Number(a.isPlayer) - Number(b2.isPlayer));
    ordered.forEach((r) => {
      const x = r.pos.x * scale + offsetX;
      const y = r.pos.z * scale + offsetZ;
      mmCtx.fillStyle = r.color;
      mmCtx.strokeStyle = r.isPlayer ? '#431A28' : '#FFFFFF';
      mmCtx.lineWidth = r.isPlayer ? 2.5 : 1.5;
      mmCtx.beginPath();
      mmCtx.arc(x, y, r.isPlayer ? 6 : 4.2, 0, Math.PI * 2);
      mmCtx.fill();
      mmCtx.stroke();
    });
  }

  return {
    setScreen(screen) {
      titleOverlay.classList.toggle('hidden', screen !== 'menu');
      raceHud.classList.toggle('hidden', screen !== 'racing' && screen !== 'countdown' && screen !== 'paused');
      pauseOverlay.classList.toggle('hidden', screen !== 'paused');
      finishOverlay.classList.toggle('hidden', screen !== 'finished');
    },
    setCameraLabel(label) {
      btnCam.textContent = `Cam: ${label}`;
    },
    setMuteLabel(muted) {
      btnMute.textContent = muted ? 'Sound Off' : 'Sound On';
    },
    setMusicLabel(on) {
      btnMusic.textContent = on ? 'Music On' : 'Music Off';
    },
    showCallout,
    hideCallout,
    updateRace({ player, racers, track, raceTime, totalLaps, mode }) {
      rankWrap.classList.toggle('hidden', mode === 'timetrial');
      hudRank.textContent = ordinal(player.rank);
      hudLap.textContent = `${Math.min(player.lap, totalLaps)}/${totalLaps}`;
      hudTimer.textContent = formatTime(raceTime);
      hudStars.textContent = String(player.stars);
      hudSpeed.textContent = String(Math.round(Math.abs(player.speed) * 2.15));

      const pct = Math.round(player.boostMeter);
      boostFill.style.width = `${pct}%`;
      const ready = player.boostMeter >= 35;
      boostFill.classList.toggle('is-ready', ready);
      boostStatus.textContent = ready ? 'Ready' : `${pct}%`;

      drawMinimap(track, racers);
    },
    showFinish({ standings, mode, playerRank, raceTime }) {
      if (mode === 'timetrial') {
        finishTitle.textContent = 'Time Trial Complete!';
        finishSummary.textContent = `Finished in ${formatTime(raceTime)}`;
      } else {
        finishTitle.textContent = playerRank === 1 ? 'Sweet Victory!' : 'Great Race!';
        finishSummary.textContent = `${ordinal(playerRank)} place in ${formatTime(raceTime)}`;
      }

      standingsList.innerHTML = '';
      standings.forEach((r, idx) => {
        const li = document.createElement('li');
        li.className = `standing-row${r.isPlayer ? ' is-player' : ''}`;
        const timeText = r.finished ? formatTime(r.finishTime) : 'Racing...';
        li.innerHTML = `
          <span class="standing-left">
            <span class="tabular">${ordinal(idx + 1)}</span>
            <span class="standing-dot" style="background:${r.color};"></span>
            <span>${r.name}${r.isPlayer ? ' (You)' : ''}</span>
          </span>
          <span class="tabular">${timeText}</span>
        `;
        standingsList.appendChild(li);
      });
    },
  };
}
