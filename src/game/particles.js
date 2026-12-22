import * as THREE from 'three';

const POOL_SIZE = 240;

/**
 * Lightweight pooled mesh particle system (zero per-frame allocations)
 * for marshmallow puffs, rainbow boost flames, drift sparks, confetti, and jam splats.
 */
export function createParticleSystem(scene) {
  const geo = new THREE.SphereGeometry(0.32, 7, 6);
  const particles = [];

  for (let i = 0; i < POOL_SIZE; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    scene.add(mesh);
    particles.push({
      mesh,
      mat,
      active: false,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 1,
      size0: 1,
      size1: 0,
      gravity: 0,
      color: new THREE.Color(),
    });
  }

  let cursor = 0;

  function spawn({ x, y, z, vx = 0, vy = 0, vz = 0, color = '#FFFFFF', size0 = 0.9, size1 = 0.1, life = 0.45, gravity = 0 }) {
    const p = particles[cursor];
    cursor = (cursor + 1) % POOL_SIZE;
    p.active = true;
    p.life = 0;
    p.maxLife = life;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    p.size0 = size0;
    p.size1 = size1;
    p.gravity = gravity;
    p.color.set(color);
    p.mat.color.copy(p.color);
    p.mat.opacity = 1;
    p.mesh.position.set(x, y, z);
    p.mesh.scale.setScalar(size0);
    p.mesh.visible = true;
  }

  const rainbow = ['#FF5D9E', '#FFD166', '#6EF2B4', '#69C2FF', '#D4A5FF'];

  return {
    spawn,
    burstConfetti(pos, count = 18) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 4 + Math.random() * 9;
        spawn({
          x: pos.x,
          y: pos.y + 1.2,
          z: pos.z,
          vx: Math.cos(ang) * spd,
          vy: 5 + Math.random() * 9,
          vz: Math.sin(ang) * spd,
          color: rainbow[i % rainbow.length],
          size0: 0.72 + Math.random() * 0.45,
          size1: 0.15,
          life: 0.65 + Math.random() * 0.45,
          gravity: 16,
        });
      }
    },
    burstStar(pos) {
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        spawn({
          x: pos.x,
          y: pos.y + 1.0,
          z: pos.z,
          vx: Math.cos(ang) * 7,
          vy: 3 + Math.random() * 5,
          vz: Math.sin(ang) * 7,
          color: i % 2 === 0 ? '#FFE55C' : '#FFFFFF',
          size0: 0.85,
          size1: 0.05,
          life: 0.48,
          gravity: 6,
        });
      }
    },
    burstJam(pos, color = '#B02A5A') {
      for (let i = 0; i < 12; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 3 + Math.random() * 5;
        spawn({
          x: pos.x,
          y: pos.y + 0.4,
          z: pos.z,
          vx: Math.cos(ang) * spd,
          vy: 4 + Math.random() * 4,
          vz: Math.sin(ang) * spd,
          color,
          size0: 0.95,
          size1: 0.3,
          life: 0.5,
          gravity: 18,
        });
      }
    },
    update(dt) {
      for (let i = 0; i < POOL_SIZE; i++) {
        const p = particles[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          p.mesh.visible = false;
          continue;
        }
        const t = p.life / p.maxLife;
        p.vy -= p.gravity * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        const sc = THREE.MathUtils.lerp(p.size0, p.size1, t);
        p.mesh.scale.setScalar(sc);
        p.mat.opacity = 1 - t * t;
      }
    },
  };
}
