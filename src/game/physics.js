import * as THREE from 'three';
import { WALL_HALF_WIDTH } from '../scene/track.js';

export const RACER_RADIUS = 1.65;
const BASE_MAX_SPEED = 56;
const BOOST_MAX_SPEED = 84;
const GRAVITY = 36;
const JUMP_VY = 16.5;

const tmpVec = new THREE.Vector3();
const tmpForward = new THREE.Vector3();
const tmpRight = new THREE.Vector3();

export class Racer {
  constructor(car, track, { isPlayer = false, slotIndex = 0, name = 'Racer', color = '#FF9EBB' } = {}) {
    this.car = car;
    this.track = track;
    this.isPlayer = isPlayer;
    this.slotIndex = slotIndex;
    this.name = name;
    this.color = color;

    this.pos = new THREE.Vector3();
    this.heading = 0; // 0 faces -Z
    this.speed = 0;
    this.vy = 0;
    this.airHeight = 0;
    this.grounded = true;

    this.steerVisual = 0;
    this.throttleVisual = 0;
    this.brakingVisual = false;

    this.drifting = false;
    this.driftDir = 0;
    this.driftCharge = 0;
    this.driftLevel = 0; // 0, 1, 2, 3

    this.boostMeter = 40; // start with a fun ready boost!
    this.boostTimer = 0;
    this.jamTimer = 0;
    this.rampCooldown = 0;
    this.bumpCooldown = 0;

    this.stars = 0;
    this.trackIdx = 0;
    this.u = 0;
    this.prevU = 0;
    this.lap = 1;
    this.maxSector = 0; // sequential sectors 0->1->2->3
    this.progress = 0;
    this.finished = false;
    this.finishTime = 0;
    this.rank = slotIndex + 1;

    // AI personality parameters
    this.aiTargetLane = (slotIndex - 1.5) * 3.1;
    this.aiLaneTimer = 1 + Math.random() * 2;
    this.aiPace = 0.90 + slotIndex * 0.032;

    this.resetToGrid(slotIndex);
  }

  resetToGrid(slotIndex) {
    const startOffsetU = 0.988 - Math.floor(slotIndex / 2) * 0.008;
    const s = this.track.getSampleAtU(startOffsetU);
    const lane = slotIndex % 2 === 0 ? -3.4 : 3.4;

    this.pos.copy(s.pos).addScaledVector(s.right, lane);
    this.heading = Math.atan2(-s.tangent.x, -s.tangent.z);
    this.speed = 0;
    this.vy = 0;
    this.airHeight = 0;
    this.grounded = true;

    this.drifting = false;
    this.driftDir = 0;
    this.driftCharge = 0;
    this.driftLevel = 0;

    this.boostMeter = 45;
    this.boostTimer = 0;
    this.jamTimer = 0;
    this.rampCooldown = 0;
    this.bumpCooldown = 0;

    this.stars = 0;
    this.trackIdx = s.index;
    this.u = s.u;
    this.prevU = s.u;
    this.lap = 1;
    this.maxSector = 0;
    this.progress = -0.02 + (4 - slotIndex) * 0.001;
    this.finished = false;
    this.finishTime = 0;

    this.syncMesh();
  }

  resetOnTrack() {
    const s = this.track.getSampleAtU(this.u);
    this.pos.copy(s.pos);
    this.heading = Math.atan2(-s.tangent.x, -s.tangent.z);
    this.speed = 0;
    this.vy = 0;
    this.airHeight = 0;
    this.grounded = true;
    this.drifting = false;
    this.driftCharge = 0;
    this.driftLevel = 0;
    this.jamTimer = 0;
    this.car.addSquashImpulse(2.4);
    this.syncMesh();
  }

  triggerBoost(duration = 1.0, strength = 1.0, onEvent) {
    this.boostTimer = Math.max(this.boostTimer, duration);
    this.speed = Math.max(this.speed, BASE_MAX_SPEED + 20 * strength);
    this.car.addSquashImpulse(-2.6);
    if (onEvent) onEvent('boost', this);
  }

  computeInput(rawInput, difficulty, playerProgress, dt) {
    if (this.isPlayer && !this.finished) {
      return rawInput;
    }

    // AI Driver (also takes over smoothly after player finishes a race!)
    const lookAheadU = (this.u + 0.036) % 1;
    const targetS = this.track.getSampleAtU(lookAheadU);

    this.aiLaneTimer -= dt;
    if (this.aiLaneTimer <= 0) {
      this.aiLaneTimer = 1.2 + Math.random() * 1.8;
      this.aiTargetLane = (Math.random() - 0.5) * 11.5;
    }

    // Gently steer toward nearby boost pads or away from jam puddles
    let desiredLane = this.aiTargetLane;
    for (let i = 0; i < this.track.boostPads.length; i++) {
      const bp = this.track.boostPads[i];
      const du = (bp.u - this.u + 1) % 1;
      if (du > 0.004 && du < 0.045) {
        desiredLane = bp.lateral;
        break;
      }
    }
    for (let i = 0; i < this.track.jamPuddles.length; i++) {
      const jp = this.track.jamPuddles[i];
      const du = (jp.u - this.u + 1) % 1;
      if (du > 0.003 && du < 0.038 && Math.abs(desiredLane - jp.lateral) < 3.4) {
        desiredLane = jp.lateral > 0 ? -4.5 : 4.5;
      }
    }

    const aimPos = targetS.pos.clone().addScaledVector(targetS.right, desiredLane);
    const dx = aimPos.x - this.pos.x;
    const dz = aimPos.z - this.pos.z;
    const desiredHeading = Math.atan2(-dx, -dz);

    let angleDiff = desiredHeading - this.heading;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

    const steer = THREE.MathUtils.clamp(angleDiff * 2.1, -1, 1);

    // Mild rubber-banding so races stay exciting & fair
    const baseDiff = difficulty === 'spicy' ? 1.03 : 0.90;
    const deltaProg = this.progress - playerProgress;
    const rubberBand = THREE.MathUtils.clamp(1.0 - deltaProg * 0.45, 0.85, 1.12);
    const throttle = THREE.MathUtils.clamp(baseDiff * this.aiPace * rubberBand, 0.72, 1.02);

    const wantsBoost = this.boostMeter >= 90 && Math.abs(angleDiff) < 0.2 && !this.finished;
    return {
      throttle: this.finished ? 0.65 : throttle,
      brake: false,
      steer,
      drift: Math.abs(angleDiff) > 0.48 && this.speed > 34,
      boost: wantsBoost,
    };
  }

  update(dt, rawInput, { difficulty = 'sweet', playerProgress = 0, totalLaps = 3, raceActive = true, elapsed = 0, raceTime = 0, onEvent, particles }) {
    if (this.rampCooldown > 0) this.rampCooldown -= dt;
    if (this.bumpCooldown > 0) this.bumpCooldown -= dt;
    if (this.boostTimer > 0) this.boostTimer -= dt;
    if (this.jamTimer > 0) this.jamTimer -= dt;

    if (!raceActive) {
      this.car.updateVisuals(dt, {
        speed: 0,
        steer: Math.sin(elapsed * 1.4 + this.slotIndex) * 0.15,
        throttle: 0,
        braking: false,
        boosting: false,
        airHeight: 0,
      });
      return;
    }

    const input = this.computeInput(rawInput, difficulty, playerProgress, dt);
    const starBonus = 1 + Math.min(this.stars, 10) * 0.012;
    const jamScale = this.jamTimer > 0 ? 0.62 : 1.0;
    const isBoosting = this.boostTimer > 0;
    const maxSpeed = (isBoosting ? BOOST_MAX_SPEED : BASE_MAX_SPEED * starBonus) * jamScale;

    // Manual Sugar Boost activation
    if (input.boost && this.boostMeter >= 35 && this.boostTimer <= 0.12) {
      this.boostMeter = Math.max(0, this.boostMeter - 35);
      this.triggerBoost(1.05, 1.0, onEvent);
      if (particles) particles.burstConfetti(this.pos, 12);
    }

    // Drift & 3-tier Mini-Turbo
    if (input.drift && this.grounded && this.speed > 24 && (Math.abs(input.steer) > 0.12 || this.drifting)) {
      if (!this.drifting) {
        this.drifting = true;
        this.driftDir = input.steer >= 0 ? 1 : -1;
        this.driftCharge = 0;
        this.driftLevel = 0;
        // Cute little hop into drift
        this.vy = 5.4;
        this.grounded = false;
        this.car.addSquashImpulse(2.2);
        if (this.isPlayer && onEvent) onEvent('hop', this);
      }
      this.driftCharge += dt * (1.0 + Math.abs(input.steer) * 0.4);
      if (this.driftCharge >= 2.0) this.driftLevel = 3;
      else if (this.driftCharge >= 1.2) this.driftLevel = 2;
      else if (this.driftCharge >= 0.55) this.driftLevel = 1;
      this.boostMeter = Math.min(100, this.boostMeter + dt * 16);
    } else if (this.drifting) {
      // Release mini-turbo!
      if (this.driftLevel > 0) {
        const dur = this.driftLevel === 3 ? 1.2 : this.driftLevel === 2 ? 0.85 : 0.52;
        this.triggerBoost(dur, 0.7 + this.driftLevel * 0.18, onEvent);
        this.boostMeter = Math.min(100, this.boostMeter + this.driftLevel * 6);
        if (particles) particles.burstConfetti(this.pos, 6 + this.driftLevel * 4);
      }
      this.drifting = false;
      this.driftDir = 0;
      this.driftCharge = 0;
      this.driftLevel = 0;
    }

    // Longitudinal acceleration / braking / drag
    const throttleVal = Math.max(0, input.throttle || 0);
    if (isBoosting) {
      this.speed = THREE.MathUtils.lerp(this.speed, maxSpeed, 1 - Math.exp(-8 * dt));
    } else if (throttleVal > 0.01) {
      const accel = (this.speed < 25 ? 46 : 30) * throttleVal * jamScale;
      this.speed += accel * dt;
      if (this.speed > maxSpeed) {
        this.speed = THREE.MathUtils.lerp(this.speed, maxSpeed, 1 - Math.exp(-4.5 * dt));
      }
    } else if (input.brake) {
      if (this.speed > 2) this.speed -= 58 * dt;
      else this.speed = Math.max(-18, this.speed - 24 * dt);
    } else {
      // Gentle coast damping
      this.speed *= Math.exp(-2.1 * dt);
      if (Math.abs(this.speed) < 0.2) this.speed = 0;
    }

    // Steering response (snappier arcade feel + drift curve control)
    const speedFactor = THREE.MathUtils.clamp(Math.abs(this.speed) / 24, 0.25, 1.0);
    const reverseSign = this.speed >= -0.5 ? 1 : -1;
    let turnRate = 0;
    if (this.drifting) {
      // Negative input.steer turns left (+yaw), positive turns right (-yaw)
      const driftBias = -this.driftDir * 1.12;
      const driftAdj = -input.steer * 0.72;
      turnRate = driftBias + driftAdj;
    } else {
      turnRate = -input.steer * 2.15 * speedFactor * reverseSign;
    }
    this.heading += turnRate * dt;

    // Move along facing vector (-Z rotated by heading)
    tmpForward.set(-Math.sin(this.heading), 0, -Math.cos(this.heading));
    this.pos.addScaledVector(tmpForward, this.speed * dt);

    // Project onto spline track
    const proj = this.track.projectToTrack(this.pos, this.trackIdx);
    this.prevU = this.u;
    this.u = proj.u;
    this.trackIdx = proj.index;

    // Soft Marshmallow Wall containment (keeps chunky outer tires inside guard rail)
    const maxLat = WALL_HALF_WIDTH - 2.05;
    if (Math.abs(proj.lateralOffset) > maxLat) {
      const sign = Math.sign(proj.lateralOffset);
      const excess = Math.abs(proj.lateralOffset) - maxLat;
      this.pos.addScaledVector(proj.right, -sign * excess);
      // Gently steer velocity inward so the player slides cleanly instead of getting stuck
      const wallHeading = Math.atan2(-proj.tangent.x, -proj.tangent.z);
      let diff = wallHeading - this.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.heading += diff * Math.min(1, dt * 8);
      this.speed *= 0.94;
      if (this.bumpCooldown <= 0 && Math.abs(this.speed) > 12) {
        this.bumpCooldown = 0.25;
        this.car.addSquashImpulse(1.5);
        if (this.isPlayer && onEvent) onEvent('bump', this);
      }
    }

    // Vertical physics (road height + Waffle Jump Ramps + gravity)
    const groundY = proj.roadY;
    if (!this.grounded) {
      this.vy -= GRAVITY * dt;
      this.pos.y += this.vy * dt;
      if (this.pos.y <= groundY) {
        this.pos.y = groundY;
        const impact = Math.abs(this.vy);
        this.vy = 0;
        this.grounded = true;
        if (impact > 7) {
          this.car.addSquashImpulse(-Math.min(4.2, impact * 0.25));
          if (this.isPlayer && onEvent) onEvent('land', this);
        }
      }
    } else {
      this.pos.y = THREE.MathUtils.lerp(this.pos.y, groundY, 1 - Math.exp(-22 * dt));
    }
    this.airHeight = Math.max(0, this.pos.y - groundY);

    // Check Boost Pads
    for (let i = 0; i < this.track.boostPads.length; i++) {
      const bp = this.track.boostPads[i];
      const d = this.pos.distanceToSquared(bp.pos);
      if (d < 13.5 && this.airHeight < 1.8 && this.boostTimer < 0.75) {
        this.boostMeter = Math.min(100, this.boostMeter + 18);
        this.triggerBoost(1.1, 1.05, onEvent);
        if (particles) particles.burstConfetti(this.pos, 10);
      }
    }

    // Check Waffle Jump Ramps
    if (this.rampCooldown <= 0 && this.speed > 18 && this.grounded) {
      for (let i = 0; i < this.track.jumpRamps.length; i++) {
        const rp = this.track.jumpRamps[i];
        if (this.pos.distanceToSquared(rp.pos) < 18) {
          this.vy = JUMP_VY;
          this.grounded = false;
          this.rampCooldown = 0.75;
          this.boostMeter = Math.min(100, this.boostMeter + 15);
          this.car.addSquashImpulse(3.4);
          if (particles) particles.burstConfetti(this.pos, 12);
          if (onEvent) onEvent('jump', this);
          break;
        }
      }
    }

    // Check Sticky Jam Puddles
    if (!isBoosting && this.airHeight < 1.2) {
      for (let i = 0; i < this.track.jamPuddles.length; i++) {
        const jp = this.track.jamPuddles[i];
        if (this.pos.distanceToSquared(jp.pos) < jp.radius * jp.radius) {
          if (this.jamTimer <= 0.1) {
            this.jamTimer = 1.15;
            this.car.addSquashImpulse(-2.0);
            if (particles) particles.burstJam(this.pos, jp.color);
            if (onEvent) onEvent('jam', this);
          }
        }
      }
    }

    // Check Collectible Sugar Stars
    for (let i = 0; i < this.track.sugarStars.length; i++) {
      const st = this.track.sugarStars[i];
      if (st.collected) continue;
      if (this.pos.distanceToSquared(st.pos) < 8.5) {
        st.collected = true;
        st.respawnTimer = 12;
        st.mesh.visible = false;
        this.stars += 1;
        this.boostMeter = Math.min(100, this.boostMeter + 14);
        if (particles) particles.burstStar(st.pos);
        if (onEvent) onEvent('star', this);
      }
    }

    // Sequential 4-Sector Checkpoint & Lap Counting
    const sector = Math.floor(this.u * 4);
    if (sector === this.maxSector + 1) {
      this.maxSector = sector;
    }
    // Cross finish line going forward (u wraps from >0.85 to <0.15)
    if (this.prevU > 0.85 && this.u < 0.15 && this.maxSector >= 2) {
      this.maxSector = 0;
      if (!this.finished) {
        if (this.lap >= totalLaps) {
          this.finished = true;
          this.finishTime = raceTime;
          if (onEvent) onEvent('finish', this);
        } else {
          this.lap += 1;
          if (onEvent) onEvent('lap', this);
        }
      }
    }

    // Continuous progress score for live race standings
    let effectiveU = this.u;
    if (this.lap === 1 && this.maxSector === 0 && this.u > 0.85) {
      effectiveU = this.u - 1.0; // still behind start line on countdown grid
    }
    this.progress = (this.finished ? totalLaps + 1 : (this.lap - 1) + effectiveU);

    // Exhaust / Drift / Boost particles
    if (particles && (this.isPlayer || Math.abs(this.speed) > 25)) {
      tmpRight.set(Math.cos(this.heading), 0, -Math.sin(this.heading));
      if (isBoosting && Math.random() < 0.85) {
        const colors = ['#FF5D9E', '#FFD166', '#6EF2B4', '#70C1FF'];
        particles.spawn({
          x: this.pos.x - tmpForward.x * 2.2 + (Math.random() - 0.5) * 1.1,
          y: this.pos.y + 0.55,
          z: this.pos.z - tmpForward.z * 2.2 + (Math.random() - 0.5) * 1.1,
          vx: -tmpForward.x * 4,
          vy: 1.5,
          vz: -tmpForward.z * 4,
          color: colors[Math.floor(Math.random() * colors.length)],
          size0: 1.15,
          size1: 0.15,
          life: 0.34,
        });
      } else if (this.drifting && this.driftLevel > 0 && Math.random() < 0.75) {
        const sparkColor = this.driftLevel === 3 ? '#7CF7FF' : this.driftLevel === 2 ? '#FFD166' : '#FF7BA8';
        for (const side of [-1, 1]) {
          particles.spawn({
            x: this.pos.x - tmpForward.x * 1.1 + tmpRight.x * side * 1.55,
            y: this.pos.y + 0.25,
            z: this.pos.z - tmpForward.z * 1.1 + tmpRight.z * side * 1.55,
            vx: -tmpForward.x * 3 + (Math.random() - 0.5) * 4,
            vy: 2 + Math.random() * 3,
            vz: -tmpForward.z * 3 + (Math.random() - 0.5) * 4,
            color: sparkColor,
            size0: 0.65,
            size1: 0.08,
            life: 0.26,
            gravity: 10,
          });
        }
      } else if (Math.abs(this.speed) > 10 && Math.random() < 0.22) {
        particles.spawn({
          x: this.pos.x - tmpForward.x * 2.25 + (Math.random() - 0.5) * 0.9,
          y: this.pos.y + 0.52,
          z: this.pos.z - tmpForward.z * 2.25 + (Math.random() - 0.5) * 0.9,
          vx: (Math.random() - 0.5) * 1.2,
          vy: 1.6,
          vz: (Math.random() - 0.5) * 1.2,
          color: '#FFF9F5',
          size0: 0.68,
          size1: 1.35,
          life: 0.42,
        });
      }
    }

    // Update car visual rig
    this.steerVisual = input.steer;
    this.throttleVisual = throttleVal;
    this.brakingVisual = !!input.brake;
    this.syncMesh();
    this.car.updateVisuals(dt, {
      speed: this.speed,
      steer: this.steerVisual,
      driftDir: this.drifting ? this.driftDir : 0,
      braking: this.brakingVisual,
      boosting: isBoosting,
      airHeight: this.airHeight,
      throttle: this.throttleVisual,
    });
  }

  syncMesh() {
    this.car.root.position.copy(this.pos);
    this.car.root.rotation.set(0, this.heading, 0);
  }
}

/**
 * Pairwise mochi-bounce collisions between racers.
 */
export function resolveRacerCollisions(racers, onBump) {
  const minDist = RACER_RADIUS * 2;
  const minDistSq = minDist * minDist;

  for (let i = 0; i < racers.length; i++) {
    for (let j = i + 1; j < racers.length; j++) {
      const a = racers[i];
      const b = racers[j];
      tmpVec.subVectors(b.pos, a.pos);
      tmpVec.y = 0;
      const dSq = tmpVec.lengthSq();
      if (dSq > 0.0001 && dSq < minDistSq) {
        const d = Math.sqrt(dSq);
        const overlap = (minDist - d) * 0.52;
        tmpVec.multiplyScalar(1 / d);
        a.pos.addScaledVector(tmpVec, -overlap);
        b.pos.addScaledVector(tmpVec, overlap);
        a.speed *= 0.96;
        b.speed *= 0.96;
        a.car.addSquashImpulse(2.0);
        b.car.addSquashImpulse(2.0);
        if (onBump && (a.isPlayer || b.isPlayer)) {
          onBump(a.isPlayer ? a : b);
        }
      }
    }
  }
}
