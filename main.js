import * as THREE from 'three';
import { FrontierTerrain } from './world/Terrain.js';
import { DayNightCycle } from './world/DayNightCycle.js';
import { CowboyModel } from './models/CowboyModel.js';
import { HorseModel } from './models/HorseModel.js';
import { FrontierTown } from './models/FrontierTown.js';
import { NatureWorld } from './models/NatureModels.js';
import { PropsAndTargets } from './models/PropsAndTargets.js';
import { CameraRig } from './systems/CameraRig.js';
import { PlayerController } from './systems/PlayerController.js';
import { HUDManager } from './systems/HUDManager.js';
import { SoundEngine } from './utils/audio.js';

class RedCanyonGame {
  constructor() {
    this.container = document.getElementById('game-container');
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x7ab4db, 0.0052);

    this.camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 450);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.container.appendChild(this.renderer.domElement);

    this.hud = new HUDManager();
    this.audio = new SoundEngine();

    this.terrain = new FrontierTerrain();
    this.scene.add(this.terrain.mesh);

    this.dayNight = new DayNightCycle(this.scene);

    this.town = new FrontierTown();
    this.scene.add(this.town.group);

    this.nature = new NatureWorld();
    this.scene.add(this.nature.group);

    this.props = new PropsAndTargets();
    this.scene.add(this.props.group);

    this.cowboy = new CowboyModel();
    this.scene.add(this.cowboy.root);

    this.horse = new HorseModel();
    this.scene.add(this.horse.root);

    // Bind CameraRig to #game-container so trackpad drag & pointer lock both work seamlessly
    this.cameraRig = new CameraRig(this.camera, this.container);
    this.player = new PlayerController(
      this.scene,
      this.cowboy,
      this.horse,
      this.town,
      this.nature,
      this.props,
      this.audio,
      this.hud,
      this.cameraRig
    );
    this.player.dayNight = this.dayNight;

    this.clock = new THREE.Clock();
    this.elapsed = 0;

    this.bindUI();
    window.addEventListener('resize', () => this.onResize());
    this.animate();
  }

  bindUI() {
    const startBtn = document.getElementById('start-btn');
    const titleOverlay = document.getElementById('title-overlay');

    const resumeGame = () => {
      titleOverlay.classList.add('hidden');
      this.audio.init();
      // Gracefully request pointer lock if supported (Mac/PC), while iPadOS Safari continues via trackpad drag/arrows
      try {
        if (this.container.requestPointerLock) {
          const promise = this.container.requestPointerLock();
          if (promise && promise.catch) promise.catch(() => {});
        }
      } catch (_) {}
    };

    startBtn.addEventListener('click', () => {
      const firstLaunch = startBtn.textContent.includes('ENTER');
      resumeGame();
      startBtn.textContent = 'RESUME FRONTIER';
      if (firstLaunch) {
        this.hud.showToast('WELCOME TO DUSTY SPUR', 'Press E near your horse to mount up!');
      }
    });

    // Magic Keyboard friendly Pause/Controls toggle [P] (works even on iPad Magic Keyboards without an Esc key)
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyP') {
        if (titleOverlay.classList.contains('hidden')) {
          titleOverlay.classList.remove('hidden');
          if (document.pointerLockElement) {
            document.exitPointerLock?.();
          }
        } else {
          resumeGame();
        }
      }
    });
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const rawDt = Math.min(this.clock.getDelta(), 0.05);
    if (this.player.isPaused()) {
      this.renderer.render(this.scene, this.camera);
      return;
    }

    const timeScale = this.player.deadEye ? 0.32 : 1.0;
    const worldDt = rawDt * timeScale;
    this.elapsed += worldDt;

    this.dayNight.update(worldDt, this.player.pos);
    this.hud.updateClock(this.dayNight.getFormattedClock());

    this.player.update(rawDt, worldDt, this.elapsed);
    this.cameraRig.update(rawDt, this.player.pos, {
      mounted: this.player.mounted,
      aiming: this.player.aiming,
      deadEye: this.player.deadEye,
      speed: this.player.speed
    });

    this.town.update(worldDt, this.dayNight.nightFactor);
    this.nature.update(worldDt, this.elapsed);
    this.props.update(worldDt, this.elapsed);

    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new RedCanyonGame();
});
