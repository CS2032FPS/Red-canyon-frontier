import * as THREE from 'three';

export class CowboyModel {
  constructor() {
    this.root = new THREE.Group();

    const matSkin = new THREE.MeshStandardMaterial({ color: 0xd99b72, roughness: 0.72 });
    const matCoat = new THREE.MeshStandardMaterial({ color: 0x4b3324, roughness: 0.85 });
    const matVest = new THREE.MeshStandardMaterial({ color: 0x26211e, roughness: 0.8 });
    const matShirt = new THREE.MeshStandardMaterial({ color: 0xd9cbb5, roughness: 0.85 });
    const matBandana = new THREE.MeshStandardMaterial({ color: 0xb83324, roughness: 0.78 });
    const matPants = new THREE.MeshStandardMaterial({ color: 0x354354, roughness: 0.88 });
    const matBoots = new THREE.MeshStandardMaterial({ color: 0x23150d, roughness: 0.55 });
    const matHat = new THREE.MeshStandardMaterial({ color: 0x3b271a, roughness: 0.78 });
    const matBrass = new THREE.MeshStandardMaterial({ color: 0xd9a843, roughness: 0.3, metalness: 0.75 });
    const matWood = new THREE.MeshStandardMaterial({ color: 0x6b3e22, roughness: 0.65 });
    const matSteel = new THREE.MeshStandardMaterial({ color: 0x444950, roughness: 0.35, metalness: 0.8 });

    // Hips / Pelvis
    this.hips = new THREE.Group();
    this.hips.position.y = 0.98;
    this.root.add(this.hips);

    const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.22, 12), matPants);
    pelvisMesh.scale.set(1.15, 1, 0.82);
    pelvisMesh.castShadow = true;
    this.hips.add(pelvisMesh);

    // Belt & Brass Buckle
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.065, 14), matBoots);
    belt.scale.set(1.16, 1, 0.84);
    belt.position.y = 0.08;
    this.hips.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.055, 0.03), matBrass);
    buckle.position.set(0, 0.08, 0.155);
    this.hips.add(buckle);

    // Torso
    this.torso = new THREE.Group();
    this.torso.position.y = 0.11;
    this.hips.add(this.torso);

    const shirtBody = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.175, 0.52, 14), matShirt);
    shirtBody.scale.set(1.18, 1, 0.78);
    shirtBody.position.y = 0.26;
    shirtBody.castShadow = true;
    this.torso.add(shirtBody);

    // Vest + Duster Coat Panels
    const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.216, 0.182, 0.46, 14, 1, false, 0.35, Math.PI * 1.78), matVest);
    vest.scale.set(1.19, 1, 0.81);
    vest.position.y = 0.26;
    vest.rotation.y = Math.PI;
    vest.castShadow = true;
    this.torso.add(vest);

    // Open Duster Coat Back & Shoulders
    const coatBack = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.21, 0.54, 14, 1, false, -0.9, 1.8), matCoat);
    coatBack.scale.set(1.22, 1, 0.85);
    coatBack.position.y = 0.26;
    coatBack.rotation.y = Math.PI;
    coatBack.castShadow = true;
    this.torso.add(coatBack);

    // Duster Coat Tails
    this.coatTail = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.27, 0.44, 14, 1, true, -1.1, 2.2), matCoat);
    this.coatTail.scale.set(1.2, 1, 0.88);
    this.coatTail.position.y = -0.18;
    this.coatTail.rotation.y = Math.PI;
    this.coatTail.material.side = THREE.DoubleSide;
    this.coatTail.castShadow = true;
    this.torso.add(this.coatTail);

    // Red Bandana Neckerchief
    const bandanaRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.032, 8, 16), matBandana);
    bandanaRing.rotation.x = Math.PI * 0.46;
    bandanaRing.position.set(0, 0.52, 0.02);
    this.torso.add(bandanaRing);

    const bandanaKnot = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 6), matBandana);
    bandanaKnot.rotation.x = Math.PI;
    bandanaKnot.position.set(0, 0.45, 0.155);
    this.torso.add(bandanaKnot);

    // Head & Stetson Hat
    this.head = new THREE.Group();
    this.head.position.set(0, 0.56, 0.01);
    this.torso.add(this.head);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 10), matSkin);
    neck.position.y = 0.02;
    this.head.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), matSkin);
    cranium.scale.set(0.92, 1.08, 0.98);
    cranium.position.y = 0.15;
    cranium.castShadow = true;
    this.head.add(cranium);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.055, 8), matSkin);
    nose.rotation.x = Math.PI * 0.45;
    nose.position.set(0, 0.145, 0.138);
    this.head.add(nose);

    const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.022, 0.025), matCoat);
    mustache.position.set(0, 0.105, 0.128);
    this.head.add(mustache);

    // Cowboy Hat (Brim + Pinched Crown + Band)
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.24, 0);
    hatGroup.rotation.x = -0.06;
    this.head.add(hatGroup);

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.31, 0.018, 22), matHat);
    brim.scale.set(0.95, 1, 1.12);
    brim.castShadow = true;
    hatGroup.add(brim);

    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.138, 0.13, 16), matHat);
    crown.scale.set(0.92, 1, 1.08);
    crown.position.y = 0.065;
    crown.castShadow = true;
    hatGroup.add(crown);

    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.141, 0.141, 0.022, 16), matBrass);
    hatBand.scale.set(0.92, 1, 1.08);
    hatBand.position.y = 0.018;
    hatGroup.add(hatBand);

    // Arms
    this.leftArm = this.createArm(matCoat, matSkin, -1);
    this.leftArm.position.set(-0.26, 0.47, 0);
    this.torso.add(this.leftArm);

    this.rightArm = this.createArm(matCoat, matSkin, 1);
    this.rightArm.position.set(0.26, 0.47, 0);
    this.torso.add(this.rightArm);

    // Target Repeater Rifle (attached to right hand when aiming/equipped)
    this.rifle = this.createRepeaterRifle(matWood, matSteel, matBrass);
    this.rifle.position.set(-0.02, -0.46, 0.16);
    this.rightArm.add(this.rifle);

    // Coiled Lasso on Hip
    this.hipLasso = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 18), matShirt);
    this.hipLasso.rotation.y = Math.PI * 0.5;
    this.hipLasso.position.set(-0.22, 0.02, 0.02);
    this.hips.add(this.hipLasso);

    // Legs
    this.leftLeg = this.createLeg(matPants, matBoots, matBrass);
    this.leftLeg.position.set(-0.11, -0.06, 0);
    this.hips.add(this.leftLeg);

    this.rightLeg = this.createLeg(matPants, matBoots, matBrass);
    this.rightLeg.position.set(0.11, -0.06, 0);
    this.hips.add(this.rightLeg);

    // Lantern held in left hand when toggled
    this.lanternGroup = new THREE.Group();
    this.lanternGroup.position.set(0, -0.54, 0.08);
    this.lanternGroup.visible = false;
    const lanternGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.065, 0.14, 10),
      new THREE.MeshStandardMaterial({
        color: 0xffd27d,
        emissive: 0xff9a2e,
        emissiveIntensity: 2.2,
        roughness: 0.2
      })
    );
    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.06, 10), matSteel);
    lanternCap.position.y = 0.09;
    this.lanternLight = new THREE.PointLight(0xffaa44, 0, 18, 1.5);
    this.lanternGroup.add(lanternGlass, lanternCap, this.lanternLight);
    this.leftArm.add(this.lanternGroup);
  }

  createArm(matSleeve, matSkin, side) {
    const group = new THREE.Group();
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), matSleeve);
    shoulder.castShadow = true;
    group.add(shoulder);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.44, 10), matSleeve);
    upper.position.set(side * 0.02, -0.22, 0);
    upper.castShadow = true;
    group.add(upper);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), matSkin);
    hand.position.set(side * 0.02, -0.46, 0.02);
    group.add(hand);

    return group;
  }

  createLeg(matPants, matBoots, matBrass) {
    const group = new THREE.Group();
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.068, 0.56, 12), matPants);
    thigh.position.y = -0.28;
    thigh.castShadow = true;
    group.add(thigh);

    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.066, 0.34, 12), matBoots);
    bootShaft.position.y = -0.68;
    bootShaft.castShadow = true;
    group.add(bootShaft);

    const bootFoot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.23), matBoots);
    bootFoot.position.set(0, -0.86, 0.05);
    bootFoot.castShadow = true;
    group.add(bootFoot);

    const spur = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.01, 8), matBrass);
    spur.rotation.z = Math.PI * 0.5;
    spur.position.set(0, -0.84, -0.08);
    group.add(spur);

    return group;
  }

  createRepeaterRifle(matWood, matSteel, matBrass) {
    const rifle = new THREE.Group();
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.09, 0.34), matWood);
    stock.position.set(0, -0.02, -0.14);
    stock.rotation.x = 0.12;
    rifle.add(stock);

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.16), matBrass);
    receiver.position.set(0, 0.01, 0.07);
    rifle.add(receiver);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.56, 10), matSteel);
    barrel.rotation.x = Math.PI * 0.5;
    barrel.position.set(0, 0.025, 0.42);
    rifle.add(barrel);

    return rifle;
  }

  setLantern(enabled) {
    this.lanternGroup.visible = enabled;
    this.lanternLight.intensity = enabled ? 2.6 : 0;
  }

  setTool(tool) {
    this.rifle.visible = tool === 'repeater';
    this.hipLasso.visible = tool === 'repeater';
  }

  updateAnimation(dt, time, state) {
    if (state.mounted) {
      this.hips.position.y = 0.72;
      this.leftLeg.rotation.set(-0.55, 0, -0.48);
      this.rightLeg.rotation.set(-0.55, 0, 0.48);
      this.coatTail.rotation.x = 0.42;
      this.torso.rotation.x = state.speed > 6 ? 0.18 : 0.06;
    } else {
      const stride = Math.min(1, state.speed / 7.5);
      const freq = state.speed > 5.5 ? 11.5 : 7.5;
      const swing = Math.sin(time * freq) * 0.68 * stride;

      this.hips.position.y = 0.98 + Math.abs(Math.cos(time * freq)) * 0.045 * stride;
      this.leftLeg.rotation.set(swing, 0, 0);
      this.rightLeg.rotation.set(-swing, 0, 0);
      this.coatTail.rotation.x = 0.08 + stride * 0.25;
      this.torso.rotation.x = stride * 0.12;
    }

    if (state.aiming) {
      this.rightArm.rotation.set(-1.35, -0.15, 0);
      this.leftArm.rotation.set(-1.25, 0.35, 0);
      this.rifle.rotation.set(Math.PI * 0.42, 0, 0);
    } else {
      const armSwing = state.mounted ? 0.12 : Math.sin(time * 7.5) * 0.42 * Math.min(1, state.speed / 7.5);
      this.rightArm.rotation.set(-armSwing, 0, 0.08);
      this.rifle.rotation.set(0.25, 0, 0);

      if (state.hasLantern) {
        this.leftArm.rotation.set(-0.85, 0, -0.1);
      } else {
        this.leftArm.rotation.set(armSwing, 0, -0.08);
      }
    }
  }
}
