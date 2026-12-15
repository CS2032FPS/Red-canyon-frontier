import * as THREE from 'three';
import { getTerrainHeight } from '../utils/math.js';
import { createBullseyeTexture } from '../utils/textures.js';

export class PropsAndTargets {
  constructor() {
    this.group = new THREE.Group();
    this.targets = [];
    this.crates = [];
    this.relics = [];
    this.particles = [];

    this.buildShootingGallery();
    this.buildLassoCrates();
    this.buildGoldRelics();
  }

  buildShootingGallery() {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c381e, roughness: 0.85 });
    const bottleMat = new THREE.MeshStandardMaterial({
      color: 0x3b8c54,
      roughness: 0.18,
      metalness: 0.1,
      transparent: true,
      opacity: 0.88
    });
    const bullseyeMat = new THREE.MeshStandardMaterial({
      map: createBullseyeTexture(),
      roughness: 0.6
    });

    const rx = 32;
    const rz = -6;
    const ry = getTerrainHeight(rx, rz);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.15, 14), woodMat);
    rail.position.set(rx, ry + 0.57, rz);
    rail.castShadow = true;
    this.group.add(rail);

    for (let i = 0; i < 6; i++) {
      const bz = rz - 5.5 + i * 2.2;
      const by = getTerrainHeight(rx, bz) + 1.15;

      const bottle = new THREE.Group();
      bottle.position.set(rx, by, bz);

      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.34, 10), bottleMat);
      body.position.y = 0.17;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, 0.16, 10), bottleMat);
      neck.position.y = 0.41;
      bottle.add(body, neck);

      bottle.userData = {
        type: 'bottle',
        hitRadius: 0.55,
        cooldown: 0,
        points: 100
      };
      this.group.add(bottle);
      this.targets.push(bottle);
    }

    for (let i = 0; i < 4; i++) {
      const tx = rx + 5.5 + (i % 2) * 3.5;
      const tz = rz - 4.8 + i * 3.2;
      const ty = getTerrainHeight(tx, tz);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.65, 8), woodMat);
      post.position.set(tx, ty + 0.82, tz);
      this.group.add(post);

      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.12, 20), bullseyeMat);
      disc.rotation.z = Math.PI * 0.5;
      disc.position.set(tx - 0.1, ty + 1.75, tz);
      disc.castShadow = true;

      disc.userData = {
        type: 'bullseye',
        hitRadius: 0.82,
        spinVel: 0,
        points: 150
      };
      this.group.add(disc);
      this.targets.push(disc);
    }
  }

  buildLassoCrates() {
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x8f5b32, roughness: 0.82 });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0x2c2520, metalness: 0.6, roughness: 0.5 });

    const crateCoords = [
      [-6, 14],
      [14, 18],
      [-28, -22],
      [34, 24]
    ];

    for (const [cx, cz] of crateCoords) {
      const cy = getTerrainHeight(cx, cz);
      const crate = new THREE.Group();
      crate.position.set(cx, cy + 0.45, cz);

      const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), crateMat);
      box.castShadow = true;
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.14, 0.94), bandMat);
      crate.add(box, strap);

      crate.userData = {
        vx: 0,
        vz: 0,
        collected: false
      };
      this.group.add(crate);
      this.crates.push(crate);
    }
  }

  buildGoldRelics() {
    const relicLocations = [
      { name: 'Mesa Overlook Chest', x: -64, z: -64 },
      { name: 'Saloon Balcony Stash', x: -16, z: -9.5, yOffset: 3.75 },
      { name: 'Old Water Tower Cache', x: 22, z: 16 },
      { name: 'Dry Creek Nugget', x: 68, z: -18 },
      { name: 'Ponderosa Ridge Relic', x: -42, z: -78 },
      { name: 'Canyon South Arch', x: 12, z: 74 },
      { name: 'Outfitter Rooftop Box', x: 16, z: -18.5 },
      { name: 'Sunset Bluff Compass', x: 76, z: 54 }
    ];

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffc947,
      emissive: 0xd48317,
      emissiveIntensity: 0.65,
      metalness: 0.85,
      roughness: 0.22
    });

    for (const loc of relicLocations) {
      const baseY = getTerrainHeight(loc.x, loc.z) + (loc.yOffset ?? 0.65);
      const relic = new THREE.Group();
      relic.position.set(loc.x, baseY, loc.z);

      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), goldMat);
      gem.castShadow = true;
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.62, 0.035, 8, 24),
        goldMat
      );
      relic.add(gem, halo);

      relic.userData = {
        name: loc.name,
        baseY,
        collected: false
      };

      this.group.add(relic);
      this.relics.push(relic);
    }
  }

  spawnShatter(pos, color = 0x45a362) {
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < 12; i++) {
      const shard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), mat);
      shard.position.copy(pos);
      shard.userData = {
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 5,
          2 + Math.random() * 4,
          (Math.random() - 0.5) * 5
        ),
        life: 0.7
      };
      this.group.add(shard);
      this.particles.push(shard);
    }
  }

  update(dt, time) {
    for (const t of this.targets) {
      if (t.userData.type === 'bottle' && !t.visible) {
        t.userData.cooldown -= dt;
        if (t.userData.cooldown <= 0) {
          t.visible = true;
        }
      } else if (t.userData.type === 'bullseye' && t.userData.spinVel > 0.01) {
        t.rotation.y += t.userData.spinVel * dt;
        t.userData.spinVel *= Math.exp(-3.5 * dt);
      }
    }

    for (const c of this.crates) {
      if (c.userData.collected) continue;
      c.position.x += c.userData.vx * dt;
      c.position.z += c.userData.vz * dt;
      c.userData.vx *= Math.exp(-4.5 * dt);
      c.userData.vz *= Math.exp(-4.5 * dt);
      c.position.y = getTerrainHeight(c.position.x, c.position.z) + 0.45;
    }

    for (const r of this.relics) {
      if (r.userData.collected) continue;
      r.position.y = r.userData.baseY + Math.sin(time * 2.6 + r.position.x) * 0.16;
      r.rotation.y = time * 1.6;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.userData.life -= dt;
      p.userData.vel.y -= 12 * dt;
      p.position.addScaledVector(p.userData.vel, dt);
      if (p.userData.life <= 0) {
        this.group.remove(p);
        this.particles.splice(i, 1);
      }
    }
  }
}
