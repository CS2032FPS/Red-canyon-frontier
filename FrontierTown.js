import * as THREE from 'three';
import { createWoodTexture, createSignTexture } from '../utils/textures.js';
import { getTerrainHeight } from '../utils/math.js';

export class FrontierTown {
  constructor() {
    this.group = new THREE.Group();
    this.colliders = [];
    this.windowMeshes = [];
    this.windmillBlades = null;

    const plankTex = createWoodTexture('#784c2c', '#4a2b14', 7);
    plankTex.repeat.set(2, 2);
    const darkWoodTex = createWoodTexture('#4c301c', '#2c190c', 5);

    this.matWall = new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.86 });
    this.matTrim = new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.8 });
    this.matRoof = new THREE.MeshStandardMaterial({ color: 0x3b2a22, roughness: 0.9 });
    this.matWindow = new THREE.MeshStandardMaterial({
      color: 0x3a322c,
      emissive: 0xffa63b,
      emissiveIntensity: 0.15,
      roughness: 0.35
    });

    this.buildSaloon(-16, -15, 0);
    this.buildTradingPost(16, -14, 0);
    this.buildStableBarn(-18, 16, Math.PI);
    this.buildWaterTower(22, 13);
    this.buildWindmill(-28, -2);
    this.buildHitchingPosts();
  }

  addCollider(x, z, width, depth) {
    this.colliders.push({ x, z, hw: width * 0.5, hd: depth * 0.5 });
  }

  buildSaloon(x, z, rotY) {
    const y = getTerrainHeight(x, z);
    const saloon = new THREE.Group();
    saloon.position.set(x, y, z);
    saloon.rotation.y = rotY;
    this.group.add(saloon);

    const body = new THREE.Mesh(new THREE.BoxGeometry(11, 6.4, 9), this.matWall);
    body.position.y = 3.2;
    body.castShadow = true;
    body.receiveShadow = true;
    saloon.add(body);

    const facade = new THREE.Mesh(new THREE.BoxGeometry(11.4, 8.2, 0.45), this.matWall);
    facade.position.set(0, 4.1, 4.55);
    facade.castShadow = true;
    saloon.add(facade);

    const cornice = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.45, 0.7), this.matTrim);
    cornice.position.set(0, 8.2, 4.6);
    saloon.add(cornice);

    const signTex = createSignTexture('DUSTY SPUR SALOON', 'SARSAPARILLA & STEAK');
    const signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 1.65, 0.25),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.6 })
    );
    signMesh.position.set(0, 5.4, 4.82);
    saloon.add(signMesh);

    const porch = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.35, 3.0), this.matTrim);
    porch.position.set(0, 0.175, 5.8);
    porch.receiveShadow = true;
    saloon.add(porch);

    const balcony = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.28, 3.0), this.matTrim);
    balcony.position.set(0, 3.5, 5.8);
    balcony.castShadow = true;
    saloon.add(balcony);

    for (const px of [-5.2, -2.0, 2.0, 5.2]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 3.4, 8), this.matTrim);
      post.position.set(px, 1.8, 7.0);
      post.castShadow = true;
      saloon.add(post);
    }

    for (const side of [-1, 1]) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.35, 0.08), this.matTrim);
      door.position.set(side * 0.48, 1.45, 4.78);
      door.rotation.y = side * 0.25;
      saloon.add(door);
    }

    for (const wx of [-3.4, 3.4]) {
      for (const wy of [1.8, 4.8]) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.5), this.matWindow);
        win.position.set(wx, wy, 4.79);
        saloon.add(win);
        this.windowMeshes.push(win);
      }
    }

    this.addCollider(x, z, 11.4, 9.5);
  }

  buildTradingPost(x, z, rotY) {
    const y = getTerrainHeight(x, z);
    const post = new THREE.Group();
    post.position.set(x, y, z);
    post.rotation.y = rotY;
    this.group.add(post);

    const body = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.6, 7.6), this.matWall);
    body.position.y = 2.3;
    body.castShadow = true;
    body.receiveShadow = true;
    post.add(body);

    const facade = new THREE.Mesh(new THREE.BoxGeometry(9.8, 6.0, 0.4), this.matWall);
    facade.position.set(0, 3.0, 3.85);
    facade.castShadow = true;
    post.add(facade);

    const signTex = createSignTexture('TRADING POST', 'GENERAL OUTFITTER');
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(5.8, 1.4, 0.22),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.65 })
    );
    sign.position.set(0, 4.7, 4.1);
    post.add(sign);

    const awning = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.2, 2.6), this.matRoof);
    awning.position.set(0, 3.2, 5.0);
    awning.rotation.x = 0.14;
    awning.castShadow = true;
    post.add(awning);

    for (const wx of [-2.8, 2.8]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), this.matWindow);
      win.position.set(wx, 1.8, 4.07);
      post.add(win);
      this.windowMeshes.push(win);
    }

    this.addCollider(x, z, 9.8, 8.0);
  }

  buildStableBarn(x, z, rotY) {
    const y = getTerrainHeight(x, z);
    const barn = new THREE.Group();
    barn.position.set(x, y, z);
    barn.rotation.y = rotY;
    this.group.add(barn);

    const redMat = new THREE.MeshStandardMaterial({ color: 0x7a2b1e, roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(10.0, 5.2, 8.2), redMat);
    body.position.y = 2.6;
    body.castShadow = true;
    body.receiveShadow = true;
    barn.add(body);

    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 6.2, 3.2, 4), this.matRoof);
    roof.position.y = 6.7;
    roof.rotation.y = Math.PI * 0.25;
    roof.scale.set(1.2, 1, 1.0);
    roof.castShadow = true;
    barn.add(roof);

    this.addCollider(x, z, 10.2, 8.4);
  }

  buildWaterTower(x, z) {
    const y = getTerrainHeight(x, z);
    const tower = new THREE.Group();
    tower.position.set(x, y, z);
    this.group.add(tower);

    for (const lx of [-1.4, 1.4]) {
      for (const lz of [-1.4, 1.4]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.5, 8), this.matTrim);
        leg.position.set(lx, 3.25, lz);
        leg.castShadow = true;
        tower.add(leg);
      }
    }

    const tank = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 3.2, 16), this.matWall);
    tank.position.y = 7.8;
    tank.castShadow = true;
    tower.add(tank);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.45, 1.4, 16), this.matRoof);
    cone.position.y = 10.1;
    tower.add(cone);

    this.addCollider(x, z, 3.4, 3.4);
  }

  buildWindmill(x, z) {
    const y = getTerrainHeight(x, z);
    const mill = new THREE.Group();
    mill.position.set(x, y, z);
    this.group.add(mill);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.75, 11.5, 6), this.matTrim);
    mast.position.y = 5.75;
    mast.castShadow = true;
    mill.add(mast);

    this.windmillBlades = new THREE.Group();
    this.windmillBlades.position.set(0, 11.2, 0.45);
    mill.add(this.windmillBlades);

    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xb9b2a4, metalness: 0.5, roughness: 0.45 });
    for (let i = 0; i < 10; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.85, 0.04), bladeMat);
      const angle = (i / 10) * Math.PI * 2;
      blade.position.set(Math.cos(angle) * 1.1, Math.sin(angle) * 1.1, 0);
      blade.rotation.z = angle + Math.PI * 0.5;
      this.windmillBlades.add(blade);
    }
  }

  buildHitchingPosts() {
    const spots = [
      [-10.5, -6.5],
      [10.5, -6.5]
    ];
    for (const [x, z] of spots) {
      const y = getTerrainHeight(x, z);
      const rail = new THREE.Group();
      rail.position.set(x, y, z);
      for (const px of [-1.4, 1.4]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.15, 8), this.matTrim);
        post.position.set(px, 0.57, 0);
        post.castShadow = true;
        rail.add(post);
      }
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.1, 8), this.matTrim);
      bar.rotation.z = Math.PI * 0.5;
      bar.position.y = 1.02;
      rail.add(bar);
      this.group.add(rail);
    }
  }

  update(dt, nightFactor) {
    if (this.windmillBlades) {
      this.windmillBlades.rotation.z += dt * 0.85;
    }
    this.matWindow.emissiveIntensity = 0.1 + nightFactor * 1.45;
  }
}
