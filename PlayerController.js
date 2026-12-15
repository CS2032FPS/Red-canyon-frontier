import * as THREE from 'three';
import { getTerrainHeight, clamp } from '../utils/math.js';

export class PlayerController {
  constructor(scene, cowboy, horse, town, nature, props, audio, hud, cameraRig) {
    this.scene = scene;
    this.cowboy = cowboy;
    this.horse = horse;
    this.town = town;
    this.nature = nature;
    this.props = props;
    this.audio = audio;
    this.hud = hud;
    this.cameraRig = cameraRig;

    this.pos = new THREE.Vector3(0, getTerrainHeight(0, 10), 10);
    this.velY = 0;
    this.grounded = true;
    this.facingYaw = Math.PI;
    this.speed = 0;

    this.horsePos = new THREE.Vector3(-6.5, getTerrainHeight(-6.5, 4), 4);
    this.horseYaw = Math.PI * 0.85;
    this.horse.root.position.copy(this.horsePos);
    this.horse.root.rotation.y = this.horseYaw;

    this.mounted = false;
    this.aiming = false;
    this.deadEye = false;
    this.tool = 'repeater'; // 'repeater' | 'lasso'
    this.hasLantern = false;

    this.stamina = 100;
    this.deadEyeMeter = 100;
    this.horseStamina = 100;

    this.score = 0;
    this.relicsFound = 0;
    this.stepTimer = 0;

    const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const lineMat = new THREE.LineBasicMaterial({ color: 0xffe49e, transparent: true, opacity: 0.85 });
    this.actionLine = new THREE.Line(lineGeo, lineMat);
    this.actionLine.visible = false;
    this.actionLineTimer = 0;
    this.scene.add(this.actionLine);

    this.keys = {};
    this.bindInputs();
  }

  isPaused() {
    const overlay = document.getElementById('title-overlay');
    return overlay && !overlay.classList.contains('hidden');
  }

  bindInputs() {
    window.addEventListener('keydown', (e) => {
      // Prevent Safari page scroll on Arrow keys & Space
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      this.keys[e.code] = true;
      if (this.isPaused()) return;

      if (e.code === 'KeyE') {
        this.handleInteract();
      } else if (e.code === 'KeyF') {
        this.toggleDeadEye();
      } else if (e.code === 'KeyC') {
        // Magic Keyboard friendly Aim Toggle (no two-finger trackpad hold needed)
        this.aiming = !this.aiming;
        this.hud.setReticle(this.aiming, this.deadEye);
      } else if (e.code === 'Enter') {
        // Magic Keyboard Return/Enter to fire repeater or toss lasso
        this.useActiveTool();
      } else if (e.code === 'Digit1') {
        this.setActiveTool('repeater');
      } else if (e.code === 'Digit2') {
        this.setActiveTool('lasso');
      } else if (e.code === 'KeyQ') {
        this.setActiveTool(this.tool === 'repeater' ? 'lasso' : 'repeater');
      } else if (e.code === 'KeyG' || e.code === 'KeyH') {
        this.hasLantern = !this.hasLantern;
        this.cowboy.setLantern(this.hasLantern);
        this.hud.showToast('LANTERN', this.hasLantern ? 'Oil lantern lit' : 'Oil lantern stowed');
      } else if (e.code === 'KeyR') {
        if (this.pos.distanceTo(this.nature.campfirePos) < 4.5) {
          this.restAtCampfire();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // Trackpad / Mouse support (works both with and without Pointer Lock on iPadOS & macOS)
    const canvasWrap = document.getElementById('game-container');
    canvasWrap.addEventListener('pointerup', (e) => {
      if (this.isPaused()) return;
      if (e.button === 2) {
        this.aiming = !this.aiming;
        this.hud.setReticle(this.aiming, this.deadEye);
      } else if (e.button === 0 && !this.cameraRig.dragMoved) {
        this.useActiveTool();
      }
    });

    window.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  setActiveTool(toolName) {
    this.tool = toolName;
    this.cowboy.setTool(toolName);
    this.hud.setTool(toolName === 'repeater' ? 'Repeater' : 'Lasso');
  }

  toggleDeadEye() {
    if (!this.deadEye && this.deadEyeMeter < 18) {
      this.hud.showToast('DEAD-EYE LOW', 'Hit targets or rest at camp to recharge');
      return;
    }
    this.deadEye = !this.deadEye;
    this.audio.playDeadEyeToggle(this.deadEye);
    this.hud.setDeadEyeVisual(this.deadEye);
    this.hud.setReticle(this.aiming, this.deadEye);
  }

  restAtCampfire() {
    this.stamina = 100;
    this.deadEyeMeter = 100;
    this.horseStamina = 100;
    this.dayNight.advanceToNextPeriod();
    this.hud.showToast('CAMPFIRE REST', `Cores restored • Time advanced to ${this.dayNight.getFormattedClock()}`);
  }

  handleInteract() {
    if (this.mounted) {
      this.mounted = false;
      this.scene.add(this.cowboy.root);
      this.pos.set(
        this.horsePos.x - Math.cos(this.horseYaw) * 1.15,
        getTerrainHeight(this.horsePos.x, this.horsePos.z),
        this.horsePos.z + Math.sin(this.horseYaw) * 1.15
      );
      this.cowboy.root.position.copy(this.pos);
      this.hud.setHorseCoreVisible(false);
      return;
    }

    if (this.pos.distanceTo(this.horsePos) < 3.0) {
      this.mounted = true;
      this.horse.riderAnchor.add(this.cowboy.root);
      this.cowboy.root.position.set(0, -0.68, -0.04);
      this.cowboy.root.rotation.set(0, 0, 0);
      this.hud.setHorseCoreVisible(true);
      this.hud.showToast('QUARTER HORSE', 'Hold SHIFT to gallop across Red Canyon');
    } else if (this.pos.distanceTo(this.nature.campfirePos) < 4.5) {
      this.restAtCampfire();
    }
  }

  useActiveTool() {
    const cam = this.cameraRig.camera;
    if (!cam) return;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), cam);

    const origin = this.pos.clone().add(new THREE.Vector3(0, this.mounted ? 2.1 : 1.55, 0));

    if (this.tool === 'repeater') {
      this.audio.playPopShot(this.deadEye);
      const maxRange = 95;
      const endPoint = raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, maxRange);

      let bestHit = null;
      let bestDist = maxRange;

      for (const target of this.props.targets) {
        if (!target.visible) continue;
        const targetPos = new THREE.Vector3();
        target.getWorldPosition(targetPos);
        const distToRay = raycaster.ray.distanceToPoint(targetPos);
        const along = raycaster.ray.origin.distanceTo(targetPos);

        const radiusBonus = this.deadEye ? 1.5 : 1.1;
        if (distToRay <= target.userData.hitRadius * radiusBonus && along < bestDist) {
          bestDist = along;
          bestHit = target;
        }
      }

      if (bestHit) {
        bestHit.getWorldPosition(endPoint);
        this.audio.playTargetHit();
        this.score += bestHit.userData.points;
        this.deadEyeMeter = clamp(this.deadEyeMeter + 16, 0, 100);
        this.hud.updateScore(this.score);

        if (bestHit.userData.type === 'bottle') {
          bestHit.visible = false;
          bestHit.userData.cooldown = 6.0;
          this.props.spawnShatter(endPoint, 0x45a362);
          this.hud.showToast('SHARPSHOOTER +100', 'Glass bottle shattered!');
        } else {
          bestHit.userData.spinVel = 18;
          this.props.spawnShatter(endPoint, 0xf2b838);
          this.hud.showToast('BULLSEYE +150', 'Dead-Eye core recharged!');
        }
      }

      this.showLine(origin, endPoint, this.deadEye ? 0xffae34 : 0xfff0c2);
    } else {
      this.audio.playLassoThrow();
      const maxLasso = 22;
      const endPoint = raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, maxLasso);

      for (const crate of this.props.crates) {
        if (crate.userData.collected) continue;
        const distToRay = raycaster.ray.distanceToPoint(crate.position);
        const distPlayer = this.pos.distanceTo(crate.position);
        if (distToRay < 1.45 && distPlayer < maxLasso) {
          endPoint.copy(crate.position);
          const pullDir = this.pos.clone().sub(crate.position).setY(0).normalize();
          crate.userData.vx = pullDir.x * 13;
          crate.userData.vz = pullDir.z * 13;
          this.audio.playTargetHit();
          this.score += 125;
          this.hud.updateScore(this.score);
          this.hud.showToast('LASSO WRANGLED +125', 'Supply crate yanked across the dirt!');
          break;
        }
      }

      this.showLine(origin, endPoint, 0xd9b37c);
    }
  }

  showLine(a, b, hex) {
    this.actionLine.geometry.setFromPoints([a, b]);
    this.actionLine.material.color.setHex(hex);
    this.actionLine.visible = true;
    this.actionLineTimer = 0.11;
  }

  resolveBuildingCollisions(pos, radius = 0.55) {
    for (const c of this.town.colliders) {
      const dx = pos.x - c.x;
      const dz = pos.z - c.z;
      const ox = c.hw + radius - Math.abs(dx);
      const oz = c.hd + radius - Math.abs(dz);
      if (ox > 0 && oz > 0) {
        if (ox < oz) {
          pos.x += dx >= 0 ? ox : -ox;
        } else {
          pos.z += dz >= 0 ? oz : -oz;
        }
      }
    }
    pos.x = clamp(pos.x, -125, 125);
    pos.z = clamp(pos.z, -125, 125);
  }

  update(rawDt, worldDt, time) {
    if (this.actionLineTimer > 0) {
      this.actionLineTimer -= rawDt;
      if (this.actionLineTimer <= 0) this.actionLine.visible = false;
    }

    if (this.deadEye) {
      this.deadEyeMeter -= rawDt * 14;
      if (this.deadEyeMeter <= 0) {
        this.deadEyeMeter = 0;
        this.toggleDeadEye();
      }
    } else {
      this.deadEyeMeter = clamp(this.deadEyeMeter + rawDt * 3.2, 0, 100);
    }

    // WASD exclusively moves the character/horse so Arrow keys can steer the camera on Magic Keyboard
    let moveForward = 0;
    let moveRight = 0;
    if (this.keys['KeyW']) moveForward += 1;
    if (this.keys['KeyS']) moveForward -= 1;
    if (this.keys['KeyD']) moveRight += 1;
    if (this.keys['KeyA']) moveRight -= 1;

    const hasInput = moveForward !== 0 || moveRight !== 0;
    const sprinting = Boolean(this.keys['ShiftLeft'] || this.keys['ShiftRight']);

    const forwardVec = new THREE.Vector3(-Math.sin(this.cameraRig.yaw), 0, -Math.cos(this.cameraRig.yaw));
    const rightVec = new THREE.Vector3(Math.cos(this.cameraRig.yaw), 0, -Math.sin(this.cameraRig.yaw));
    const moveDir = new THREE.Vector3()
      .addScaledVector(forwardVec, moveForward)
      .addScaledVector(rightVec, moveRight);

    if (moveDir.lengthSq() > 0.001) moveDir.normalize();

    if (this.mounted) {
      const canGallop = sprinting && this.horseStamina > 4 && hasInput;
      const topSpeed = canGallop ? 15.5 : 8.5;
      this.speed = hasInput ? topSpeed : 0;

      if (canGallop) {
        this.horseStamina = clamp(this.horseStamina - rawDt * 18, 0, 100);
      } else {
        this.horseStamina = clamp(this.horseStamina + rawDt * 14, 0, 100);
      }

      if (hasInput) {
        const desiredYaw = Math.atan2(moveDir.x, moveDir.z);
        let diff = desiredYaw - this.horseYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.horseYaw += diff * Math.min(1, rawDt * 7.5);

        this.horsePos.x += Math.sin(this.horseYaw) * this.speed * rawDt;
        this.horsePos.z += Math.cos(this.horseYaw) * this.speed * rawDt;
        this.resolveBuildingCollisions(this.horsePos, 0.9);
      }

      if (this.keys['Space'] && this.grounded) {
        this.velY = 7.4;
        this.grounded = false;
      }

      const groundY = getTerrainHeight(this.horsePos.x, this.horsePos.z);
      this.velY -= 19.5 * rawDt;
      this.horsePos.y += this.velY * rawDt;
      if (this.horsePos.y <= groundY) {
        this.horsePos.y = groundY;
        this.velY = 0;
        this.grounded = true;
      }

      this.horse.root.position.copy(this.horsePos);
      this.horse.root.rotation.y = this.horseYaw;
      this.pos.copy(this.horsePos);
      this.facingYaw = this.horseYaw;

      if (hasInput && this.grounded) {
        this.stepTimer += rawDt * (canGallop ? 13.5 : 8.5);
        if (this.stepTimer >= Math.PI) {
          this.stepTimer = 0;
          this.audio.playStep(true, canGallop);
        }
      }
    } else {
      const canSprint = sprinting && this.stamina > 4 && hasInput && !this.aiming;
      const topSpeed = this.aiming ? 3.2 : (canSprint ? 8.2 : 4.8);
      this.speed = hasInput ? topSpeed : 0;

      if (canSprint) {
        this.stamina = clamp(this.stamina - rawDt * 22, 0, 100);
      } else {
        this.stamina = clamp(this.stamina + rawDt * 16, 0, 100);
      }

      if (hasInput) {
        this.pos.addScaledVector(moveDir, this.speed * rawDt);
        this.resolveBuildingCollisions(this.pos, 0.52);
        const desiredYaw = this.aiming ? this.cameraRig.yaw + Math.PI : Math.atan2(moveDir.x, moveDir.z);
        this.facingYaw = desiredYaw;
      } else if (this.aiming) {
        this.facingYaw = this.cameraRig.yaw + Math.PI;
      }

      if (this.keys['Space'] && this.grounded) {
        this.velY = 6.8;
        this.grounded = false;
      }

      const groundY = getTerrainHeight(this.pos.x, this.pos.z);
      this.velY -= 19.5 * rawDt;
      this.pos.y += this.velY * rawDt;
      if (this.pos.y <= groundY) {
        this.pos.y = groundY;
        this.velY = 0;
        this.grounded = true;
      }

      this.cowboy.root.position.copy(this.pos);
      this.cowboy.root.rotation.y = this.facingYaw;

      if (hasInput && this.grounded) {
        this.stepTimer += rawDt * (canSprint ? 11.5 : 7.5);
        if (this.stepTimer >= Math.PI) {
          this.stepTimer = 0;
          this.audio.playStep(false, false);
        }
      }
    }

    this.cowboy.updateAnimation(rawDt, time, {
      speed: this.speed,
      mounted: this.mounted,
      aiming: this.aiming,
      tool: this.tool,
      hasLantern: this.hasLantern
    });
    this.horse.updateAnimation(worldDt, time, this.mounted ? this.speed : 0);

    for (const relic of this.props.relics) {
      if (relic.userData.collected) continue;
      if (this.pos.distanceTo(relic.position) < 2.2) {
        relic.userData.collected = true;
        relic.visible = false;
        this.relicsFound += 1;
        this.score += 250;
        this.audio.playRelicChime();
        this.hud.updateScore(this.score);
        this.hud.updateRelics(this.relicsFound, this.props.relics.length);
        this.hud.showToast('LOST RELIC FOUND (+250)', relic.userData.name);
      }
    }

    if (!this.mounted && this.pos.distanceTo(this.horsePos) < 3.0) {
      this.hud.setContextPrompt('E', 'Mount Quarter Horse');
    } else if (this.pos.distanceTo(this.nature.campfirePos) < 4.5) {
      this.hud.setContextPrompt('R', 'Rest & Advance Time');
    } else {
      this.hud.setContextPrompt(null);
    }

    this.hud.updateCores(this.stamina, this.deadEyeMeter, this.horseStamina);
    this.hud.drawMinimap(this.pos, this.cameraRig.yaw, this.horsePos, this.nature.campfirePos, this.props.relics);
  }
}
