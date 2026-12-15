import * as THREE from 'three';
import { clamp, smoothstep } from '../utils/math.js';

export class DayNightCycle {
  constructor(scene) {
    this.scene = scene;
    this.timeOfDay = 0.354;
    this.daySpeed = 0.0045;

    this.sunLight = new THREE.DirectionalLight(0xffe4b5, 2.3);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 220;
    const d = 68;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    scene.add(this.sunLight);
    scene.add(this.sunLight.target);

    this.hemiLight = new THREE.HemisphereLight(0x9ec5e8, 0x6e472b, 0.85);
    scene.add(this.hemiLight);

    this.sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(5, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff0c2 })
    );
    scene.add(this.sunDisc);

    this.skyDay = new THREE.Color(0x7ab4db);
    this.skyGolden = new THREE.Color(0xd96b38);
    this.skyNight = new THREE.Color(0x0b1120);
    this.currentSky = new THREE.Color();
  }

  advanceToNextPeriod() {
    const presets = [0.354, 0.52, 0.76, 0.94];
    for (const p of presets) {
      if (this.timeOfDay < p - 0.03) {
        this.timeOfDay = p;
        return;
      }
    }
    this.timeOfDay = presets[0];
  }

  getFormattedClock() {
    const totalMinutes = Math.floor(this.timeOfDay * 24 * 60);
    const hrs24 = Math.floor(totalMinutes / 60) % 24;
    const mins = totalMinutes % 60;
    const suffix = hrs24 >= 12 ? 'PM' : 'AM';
    const hrs12 = hrs24 % 12 === 0 ? 12 : hrs24 % 12;
    return `${String(hrs12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${suffix}`;
  }

  update(dt, focusPos) {
    this.timeOfDay = (this.timeOfDay + dt * this.daySpeed) % 1.0;

    const sunAngle = (this.timeOfDay - 0.25) * Math.PI * 2;
    const sunHeight = Math.sin(sunAngle);
    const sunHoriz = Math.cos(sunAngle);

    const sunOffset = new THREE.Vector3(sunHoriz * 95, sunHeight * 95, -35);
    this.sunLight.position.copy(focusPos).add(sunOffset);
    this.sunLight.target.position.copy(focusPos);
    this.sunDisc.position.copy(focusPos).addScaledVector(sunOffset, 2.2);

    const dayFactor = clamp(smoothstep(-0.1, 0.35, sunHeight), 0, 1);
    const goldenFactor = clamp(1 - Math.abs(sunHeight) * 3.8, 0, 1);
    this.nightFactor = 1 - dayFactor;

    this.currentSky.copy(this.skyNight).lerp(this.skyDay, dayFactor);
    this.currentSky.lerp(this.skyGolden, goldenFactor * 0.78);

    this.scene.background = this.currentSky;
    this.scene.fog.color.copy(this.currentSky);

    this.sunLight.intensity = 0.25 + dayFactor * 2.25;
    this.sunLight.color.setHex(0xffe7bd).lerp(new THREE.Color(0xff7d3b), goldenFactor * 0.7);
    this.hemiLight.intensity = 0.32 + dayFactor * 0.65;
  }
}
