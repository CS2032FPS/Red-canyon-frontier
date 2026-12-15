import * as THREE from 'three';
import { getTerrainHeight } from '../utils/math.js';
import { createRedRockTexture } from '../utils/textures.js';

export class NatureWorld {
  constructor() {
    this.group = new THREE.Group();
    this.tumbleweeds = [];
    this.campfirePos = new THREE.Vector3(6, getTerrainHeight(6, 28), 28);
    this.campfireLight = null;
    this.flameMeshes = [];

    this.buildRedRockMesas();
    this.buildCactiAndPines();
    this.buildCampfire();
    this.buildTumbleweeds();
  }

  buildRedRockMesas() {
    const rockTex = createRedRockTexture();
    rockTex.repeat.set(3, 2);
    const mesaMat = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.92 });

    const mesas = [
      { x: -72, z: -76, rTop: 14, rBot: 26, h: 24 },
      { x: 78, z: -68, rTop: 16, rBot: 28, h: 28 },
      { x: -85, z: 54, rTop: 15, rBot: 25, h: 22 },
      { x: 86, z: 68, rTop: 18, rBot: 30, h: 26 },
      { x: 0, z: -96, rTop: 22, rBot: 36, h: 30 }
    ];

    for (const m of mesas) {
      const y = getTerrainHeight(m.x, m.z);
      const geo = new THREE.CylinderGeometry(m.rTop, m.rBot, m.h, 11);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const jag = 0.86 + 0.24 * Math.sin(vx * 0.4 + vz * 0.35 + vy * 0.2);
        pos.setX(i, vx * jag);
        pos.setZ(i, vz * jag);
      }
      geo.computeVertexNormals();

      const mesh = new THREE.Mesh(geo, mesaMat);
      mesh.position.set(m.x, y + m.h * 0.42, m.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.group.add(mesh);
    }
  }

  buildCactiAndPines() {
    const cactusMat = new THREE.MeshStandardMaterial({ color: 0x3b6e35, roughness: 0.78 });
    const pineNeedleMat = new THREE.MeshStandardMaterial({ color: 0x284726, roughness: 0.85 });
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.9 });

    for (let i = 0; i < 42; i++) {
      const angle = i * 2.39996;
      const dist = 34 + (i * 2.4) % 92;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (Math.abs(x) < 28 && Math.abs(z) < 28) continue;

      const y = getTerrainHeight(x, z);
      const cactus = this.createSaguaro(cactusMat);
      const scale = 0.75 + (i % 5) * 0.16;
      cactus.scale.setScalar(scale);
      cactus.position.set(x, y, z);
      cactus.rotation.y = i * 1.1;
      this.group.add(cactus);
    }

    for (let i = 0; i < 28; i++) {
      const x = -80 + (i * 19) % 160;
      const z = -95 + ((i * 29) % 75);
      if (Math.abs(x) < 30 && Math.abs(z) < 30) continue;

      const y = getTerrainHeight(x, z);
      const pine = this.createPine(barkMat, pineNeedleMat);
      pine.scale.setScalar(0.85 + (i % 4) * 0.22);
      pine.position.set(x, y, z);
      this.group.add(pine);
    }
  }

  createSaguaro(mat) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.4, 9), mat);
    trunk.position.y = 1.7;
    trunk.castShadow = true;
    g.add(trunk);

    const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 1.35, 8), mat);
    arm1.position.set(0.45, 2.15, 0);
    arm1.castShadow = true;
    g.add(arm1);

    const joint1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.26, 0.26), mat);
    joint1.position.set(0.26, 1.55, 0);
    g.add(joint1);

    const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.1, 8), mat);
    arm2.position.set(-0.42, 2.45, 0);
    arm2.castShadow = true;
    g.add(arm2);

    const joint2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 0.24), mat);
    joint2.position.set(-0.24, 1.95, 0);
    g.add(joint2);

    return g;
  }

  createPine(barkMat, needleMat) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 3.4, 8), barkMat);
    trunk.position.y = 1.7;
    trunk.castShadow = true;
    g.add(trunk);

    for (let layer = 0; layer < 3; layer++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(2.1 - layer * 0.45, 2.6, 8), needleMat);
      cone.position.y = 3.2 + layer * 1.45;
      cone.castShadow = true;
      g.add(cone);
    }
    return g;
  }

  buildCampfire() {
    const camp = new THREE.Group();
    camp.position.copy(this.campfirePos);
    this.group.add(camp);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5c534c, roughness: 0.9 });
    const logMat = new THREE.MeshStandardMaterial({ color: 0x3b2212, roughness: 0.92 });

    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), stoneMat);
      stone.position.set(Math.cos(a) * 0.95, 0.12, Math.sin(a) * 0.95);
      camp.add(stone);
    }

    for (let i = 0; i < 4; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.25, 7), logMat);
      log.position.y = 0.22;
      log.rotation.z = Math.PI * 0.36;
      log.rotation.y = (i / 4) * Math.PI * 2;
      camp.add(log);
    }

    const bench = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 2.4, 10), logMat);
    bench.rotation.z = Math.PI * 0.5;
    bench.position.set(0, 0.24, 2.3);
    bench.castShadow = true;
    camp.add(bench);

    const flameColors = [0xff5a1f, 0xff9f24, 0xffe066];
    for (let i = 0; i < 3; i++) {
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.32 - i * 0.07, 0.95 - i * 0.18, 7),
        new THREE.MeshBasicMaterial({ color: flameColors[i] })
      );
      flame.position.y = 0.45 + i * 0.08;
      camp.add(flame);
      this.flameMeshes.push(flame);
    }

    this.campfireLight = new THREE.PointLight(0xff7b29, 3.2, 22, 1.5);
    this.campfireLight.position.set(0, 1.1, 0);
    camp.add(this.campfireLight);
  }

  buildTumbleweeds() {
    const mat = new THREE.MeshStandardMaterial({ color: 0x9c7b49, wireframe: true, roughness: 0.95 });
    for (let i = 0; i < 6; i++) {
      const tw = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), mat);
      tw.userData = {
        x: -60 + i * 24,
        z: 35 + (i % 3) * 18,
        speed: 2.2 + (i % 3) * 0.7
      };
      this.group.add(tw);
      this.tumbleweeds.push(tw);
    }
  }

  update(dt, time) {
    this.flameMeshes.forEach((f, idx) => {
      const s = 0.88 + Math.sin(time * (12 + idx * 3) + idx) * 0.18;
      f.scale.set(1, s, 1);
      f.rotation.y = time * (2 + idx);
    });
    if (this.campfireLight) {
      this.campfireLight.intensity = 2.8 + Math.sin(time * 15) * 0.55;
    }

    for (const tw of this.tumbleweeds) {
      tw.userData.x += tw.userData.speed * dt;
      if (tw.userData.x > 110) tw.userData.x = -110;
      const gy = getTerrainHeight(tw.userData.x, tw.userData.z);
      const bounce = Math.abs(Math.sin(time * 4.5 + tw.userData.x * 0.3)) * 0.35;
      tw.position.set(tw.userData.x, gy + 0.55 + bounce, tw.userData.z);
      tw.rotation.z -= tw.userData.speed * dt * 1.8;
    }
  }
}
