import * as THREE from 'three';

export class HorseModel {
  constructor(coatColor = 0x7b3f22, maneColor = 0x1e130c) {
    this.root = new THREE.Group();

    const matCoat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.72 });
    const matMane = new THREE.MeshStandardMaterial({ color: maneColor, roughness: 0.9 });
    const matBlaze = new THREE.MeshStandardMaterial({ color: 0xf2e8d5, roughness: 0.75 });
    const matHoof = new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.5 });
    const matSaddle = new THREE.MeshStandardMaterial({ color: 0x472613, roughness: 0.62 });
    const matBlanket = new THREE.MeshStandardMaterial({ color: 0xa83624, roughness: 0.88 });
    const matBrass = new THREE.MeshStandardMaterial({ color: 0xd9a843, roughness: 0.3, metalness: 0.75 });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.position.y = 1.18;
    this.root.add(this.bodyGroup);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 1.24, 16), matCoat);
    barrel.rotation.x = Math.PI * 0.5;
    barrel.scale.set(0.88, 1, 1.06);
    barrel.castShadow = true;
    this.bodyGroup.add(barrel);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), matCoat);
    chest.position.set(0, -0.02, 0.56);
    chest.scale.set(0.86, 1.02, 1.05);
    chest.castShadow = true;
    this.bodyGroup.add(chest);

    const rump = new THREE.Mesh(new THREE.SphereGeometry(0.37, 16, 14), matCoat);
    rump.position.set(0, 0.02, -0.58);
    rump.scale.set(0.88, 1.04, 1.06);
    rump.castShadow = true;
    this.bodyGroup.add(rump);

    const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.62), matBlanket);
    blanket.position.set(0, 0.34, 0.02);
    this.bodyGroup.add(blanket);

    const saddleSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.52), matSaddle);
    saddleSeat.position.set(0, 0.39, 0.02);
    saddleSeat.castShadow = true;
    this.bodyGroup.add(saddleSeat);

    const cantle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.08), matSaddle);
    cantle.position.set(0, 0.48, -0.2);
    cantle.rotation.x = -0.25;
    this.bodyGroup.add(cantle);

    const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.16, 10), matSaddle);
    pommel.position.set(0, 0.51, 0.23);
    this.bodyGroup.add(pommel);

    const hornCap = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.03, 10), matBrass);
    hornCap.position.set(0, 0.59, 0.23);
    this.bodyGroup.add(hornCap);

    for (const side of [-1, 1]) {
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.26), matSaddle);
      bag.position.set(side * 0.34, 0.22, -0.26);
      this.bodyGroup.add(bag);
    }

    this.riderAnchor = new THREE.Object3D();
    this.riderAnchor.position.set(0, 0.44, 0.0);
    this.bodyGroup.add(this.riderAnchor);

    this.neckGroup = new THREE.Group();
    this.neckGroup.position.set(0, 0.18, 0.68);
    this.neckGroup.rotation.x = -0.52;
    this.bodyGroup.add(this.neckGroup);

    const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.26, 0.72, 14), matCoat);
    neckMesh.position.y = 0.32;
    neckMesh.castShadow = true;
    this.neckGroup.add(neckMesh);

    const maneMesh = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.68, 0.14), matMane);
    maneMesh.position.set(0, 0.34, -0.18);
    this.neckGroup.add(maneMesh);

    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.66, 0.04);
    this.headGroup.rotation.x = 0.85;
    this.neckGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.32), matCoat);
    skull.castShadow = true;
    this.headGroup.add(skull);

    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.17, 0.28), matCoat);
    muzzle.position.set(0, -0.03, 0.25);
    this.headGroup.add(muzzle);

    const whiteBlaze = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.38), matBlaze);
    whiteBlaze.position.set(0, 0.115, 0.14);
    this.headGroup.add(whiteBlaze);

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.13, 6), matCoat);
      ear.position.set(side * 0.075, 0.16, -0.08);
      ear.rotation.z = -side * 0.15;
      this.headGroup.add(ear);
    }

    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, 0.16, -0.9);
    this.bodyGroup.add(this.tailGroup);

    const tailMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.85, 10), matMane);
    tailMesh.position.set(0, -0.38, -0.08);
    tailMesh.rotation.x = 0.22;
    tailMesh.castShadow = true;
    this.tailGroup.add(tailMesh);

    this.legs = {
      fl: this.createLeg(matCoat, matHoof, -0.2, 0.56),
      fr: this.createLeg(matCoat, matHoof, 0.2, 0.56),
      bl: this.createLeg(matCoat, matHoof, -0.21, -0.58),
      br: this.createLeg(matCoat, matHoof, 0.21, -0.58)
    };
  }

  createLeg(matCoat, matHoof, x, z) {
    const hip = new THREE.Group();
    hip.position.set(x, -0.1, z);
    this.bodyGroup.add(hip);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.075, 0.56, 10), matCoat);
    upper.position.y = -0.28;
    upper.castShadow = true;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -0.55, 0);
    hip.add(knee);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.055, 0.5, 10), matCoat);
    lower.position.y = -0.24;
    lower.castShadow = true;
    knee.add(lower);

    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.1, 10), matHoof);
    hoof.position.y = -0.5;
    knee.add(hoof);

    return { hip, knee };
  }

  updateAnimation(dt, time, speed) {
    if (speed < 0.2) {
      this.bodyGroup.position.y = 1.18 + Math.sin(time * 2.1) * 0.015;
      this.neckGroup.rotation.x = -0.52 + Math.sin(time * 1.4) * 0.05;
      this.tailGroup.rotation.z = Math.sin(time * 2.4) * 0.14;
      this.tailGroup.rotation.x = 0.05;

      for (const key of Object.keys(this.legs)) {
        this.legs[key].hip.rotation.x = 0;
        this.legs[key].knee.rotation.x = 0;
      }
      return;
    }

    const isGallop = speed > 10.5;
    const freq = isGallop ? 13.5 : 8.5;
    const amp = isGallop ? 0.78 : 0.52;

    this.bodyGroup.position.y = 1.18 + Math.abs(Math.sin(time * freq)) * (isGallop ? 0.12 : 0.05);
    this.bodyGroup.rotation.x = Math.cos(time * freq) * (isGallop ? 0.07 : 0.02);
    this.neckGroup.rotation.x = -0.52 - Math.cos(time * freq) * 0.09;
    this.tailGroup.rotation.x = isGallop ? 0.55 : 0.25;
    this.tailGroup.rotation.z = Math.sin(time * freq * 0.5) * 0.18;

    const phases = isGallop
      ? { fl: 0, fr: 0.45, bl: Math.PI + 0.2, br: Math.PI + 0.65 }
      : { fl: 0, fr: Math.PI, bl: Math.PI * 0.5, br: Math.PI * 1.5 };

    for (const [k, ph] of Object.entries(phases)) {
      const s = Math.sin(time * freq + ph);
      const c = Math.cos(time * freq + ph);
      this.legs[k].hip.rotation.x = s * amp;
      this.legs[k].knee.rotation.x = Math.max(0, -c) * amp * 1.15;
    }
  }
}
