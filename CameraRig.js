import * as THREE from 'three';
import { clamp, damp, getTerrainHeight } from '../utils/math.js';

export class CameraRig {
  constructor(camera, domElement) {
    this.camera = camera;
    this.yaw = Math.PI; // Facing into town (-Z) at spawn
    this.pitch = 0.22;
    this.currentPos = new THREE.Vector3(0, 5, 18);
    this.currentLook = new THREE.Vector3(0, 2, 0);

    this.keys = {};
    this.isDragging = false;
    this.dragMoved = false;
    this.lastPointerX = 0;
    this.lastPointerY = 0;

    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // 1. Standard Pointer Lock look (Desktop / Mac browsers when locked)
    domElement.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement === domElement) {
        this.yaw -= e.movementX * 0.0022;
        this.pitch = clamp(this.pitch + e.movementY * 0.0018, -0.35, 1.05);
      }
    });

    // 2. Magic Trackpad / Touch Drag look (Works natively in iPadOS & macOS Safari without pointer lock)
    domElement.addEventListener('pointerdown', (e) => {
      if (e.button === 0) {
        this.isDragging = true;
        this.dragMoved = false;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging || document.pointerLockElement === domElement) return;
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      if (Math.hypot(dx, dy) > 4) {
        this.dragMoved = true;
      }
      this.yaw -= dx * 0.0042;
      this.pitch = clamp(this.pitch + dy * 0.0034, -0.35, 1.05);
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });

    // 3. Magic Trackpad two-finger scroll/pan camera orbit
    domElement.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.yaw -= e.deltaX * 0.0032;
      this.pitch = clamp(this.pitch + e.deltaY * 0.0022, -0.35, 1.05);
    }, { passive: false });
  }

  update(dt, targetPos, state) {
    // 4. Magic Keyboard Arrow Keys camera look (no trackpad needed!)
    const lookSpeed = state.aiming ? 1.45 : 2.25;
    if (this.keys['ArrowLeft']) this.yaw += lookSpeed * dt;
    if (this.keys['ArrowRight']) this.yaw -= lookSpeed * dt;
    if (this.keys['ArrowUp']) this.pitch = clamp(this.pitch - lookSpeed * 0.65 * dt, -0.35, 1.05);
    if (this.keys['ArrowDown']) this.pitch = clamp(this.pitch + lookSpeed * 0.65 * dt, -0.35, 1.05);

    const targetFov = state.aiming ? (state.deadEye ? 42 : 48) : (state.speed > 10.5 ? 64 : 56);
    this.camera.fov = damp(this.camera.fov, targetFov, 9, dt);
    this.camera.updateProjectionMatrix();

    const dist = state.aiming ? 2.4 : (state.mounted ? 5.6 : 4.4);
    const heightOffset = state.mounted ? 2.25 : 1.65;
    const shoulderOffset = state.aiming ? 0.72 : 0.35;

    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);

    const desiredX = targetPos.x + Math.sin(this.yaw) * Math.cos(this.pitch) * dist + rightX * shoulderOffset;
    const desiredZ = targetPos.z + Math.cos(this.yaw) * Math.cos(this.pitch) * dist + rightZ * shoulderOffset;
    const desiredY = targetPos.y + heightOffset + Math.sin(this.pitch) * dist;

    const groundFloor = getTerrainHeight(desiredX, desiredZ) + 0.55;
    const safeY = Math.max(desiredY, groundFloor);

    this.currentPos.x = damp(this.currentPos.x, desiredX, 14, dt);
    this.currentPos.y = damp(this.currentPos.y, safeY, 14, dt);
    this.currentPos.z = damp(this.currentPos.z, desiredZ, 14, dt);

    const lookAhead = state.aiming ? 12 : 1.5;
    const lookTarget = new THREE.Vector3(
      targetPos.x - Math.sin(this.yaw) * lookAhead + rightX * (state.aiming ? 0.45 : 0),
      targetPos.y + heightOffset - Math.sin(this.pitch) * (state.aiming ? lookAhead * 0.7 : 0),
      targetPos.z - Math.cos(this.yaw) * lookAhead + rightZ * (state.aiming ? 0.45 : 0)
    );

    this.currentLook.lerp(lookTarget, 1 - Math.exp(-18 * dt));
    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentLook);
  }
}
