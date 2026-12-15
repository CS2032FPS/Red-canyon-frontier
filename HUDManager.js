export class HUDManager {
  constructor() {
    this.elTime = document.getElementById('hud-time');
    this.elScore = document.getElementById('hud-score');
    this.elRelics = document.getElementById('hud-relics');
    this.elTool = document.getElementById('hud-tool');

    this.ringStamina = document.getElementById('ring-stamina');
    this.ringDeadEye = document.getElementById('ring-deadeye');
    this.ringHorse = document.getElementById('ring-horse');
    this.horseCoreWrap = document.getElementById('horse-core-wrap');

    this.promptPill = document.getElementById('context-prompt');
    this.promptKey = this.promptPill.querySelector('.key-cap');
    this.promptText = document.getElementById('context-prompt-text');

    this.toastBanner = document.getElementById('toast-banner');
    this.toastTitle = document.getElementById('toast-title');
    this.toastSub = document.getElementById('toast-sub');
    this.toastTimeout = null;

    this.reticle = document.getElementById('reticle');
    this.deadEyeVignette = document.getElementById('deadeye-vignette');

    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.mmCtx = this.minimapCanvas.getContext('2d');
  }

  updateClock(clockStr) {
    this.elTime.textContent = clockStr;
  }

  updateScore(score) {
    this.elScore.textContent = String(score);
  }

  updateRelics(found, total) {
    this.elRelics.textContent = `${found} / ${total}`;
  }

  setTool(label) {
    this.elTool.textContent = label;
  }

  setHorseCoreVisible(visible) {
    this.horseCoreWrap.classList.toggle('hidden', !visible);
  }

  setReticle(visible, deadEye) {
    this.reticle.classList.toggle('hidden', !visible);
    this.reticle.classList.toggle('deadeye', Boolean(deadEye));
  }

  setDeadEyeVisual(active) {
    this.deadEyeVignette.classList.toggle('active', active);
  }

  setContextPrompt(key, text = '') {
    if (!key) {
      this.promptPill.classList.add('hidden');
      return;
    }
    this.promptKey.textContent = key;
    this.promptText.textContent = text;
    this.promptPill.classList.remove('hidden');
  }

  showToast(title, subtitle) {
    this.toastTitle.textContent = title;
    this.toastSub.textContent = subtitle;
    this.toastBanner.classList.remove('hidden');
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.toastBanner.classList.add('hidden');
    }, 3200);
  }

  updateCores(stamina, deadEye, horse) {
    const circ = 113.1;
    this.ringStamina.style.strokeDashoffset = String(circ * (1 - stamina / 100));
    this.ringDeadEye.style.strokeDashoffset = String(circ * (1 - deadEye / 100));
    this.ringHorse.style.strokeDashoffset = String(circ * (1 - horse / 100));
  }

  drawMinimap(playerPos, cameraYaw, horsePos, campPos, relics) {
    const ctx = this.mmCtx;
    const w = 170;
    const h = 170;
    const cx = w / 2;
    const cy = h / 2;
    const scale = 1.05;

    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#241a12';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(cameraYaw);

    ctx.fillStyle = 'rgba(186, 148, 102, 0.22)';
    ctx.fillRect((-26 - playerPos.x) * scale, (-22 - playerPos.z) * scale, 52 * scale, 44 * scale);

    ctx.fillStyle = '#e06448';
    ctx.beginPath();
    ctx.arc((32 - playerPos.x) * scale, (-6 - playerPos.z) * scale, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff9a2e';
    ctx.beginPath();
    ctx.arc((campPos.x - playerPos.x) * scale, (campPos.z - playerPos.z) * scale, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7bd482';
    ctx.beginPath();
    ctx.arc((horsePos.x - playerPos.x) * scale, (horsePos.z - playerPos.z) * scale, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffd24c';
    for (const r of relics) {
      if (r.userData.collected) continue;
      ctx.beginPath();
      ctx.arc((r.position.x - playerPos.x) * scale, (r.position.z - playerPos.z) * scale, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    ctx.fillStyle = '#fff6e0';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6);
    ctx.lineTo(cx - 4.5, cy + 5);
    ctx.lineTo(cx + 4.5, cy + 5);
    ctx.closePath();
    ctx.fill();
  }
}
