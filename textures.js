import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

export function createWoodTexture(baseHex = '#6d472b', grainHex = '#4a2e1a', planks = 6) {
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const plankH = 256 / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * plankH;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(0, y, 256, plankH);

    ctx.strokeStyle = grainHex;
    ctx.lineWidth = 1.2;
    for (let g = 0; g < 14; g++) {
      const gy = y + Math.random() * plankH;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(85, gy + (Math.random() - 0.5) * 4, 170, gy + (Math.random() - 0.5) * 4, 256, gy);
      ctx.stroke();
    }

    ctx.fillStyle = '#241409';
    ctx.fillRect(0, y, 256, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRedRockTexture() {
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d');

  const bands = ['#9c472c', '#b45836', '#833722', '#c46c43', '#75301d', '#a64d30'];
  let y = 0;
  while (y < 256) {
    const h = 12 + Math.random() * 28;
    ctx.fillStyle = bands[Math.floor(Math.random() * bands.length)];
    ctx.fillRect(0, y, 256, h);
    y += h;
  }

  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,220,180,0.07)' : 'rgba(20,8,4,0.12)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSignTexture(title, subtitle = '') {
  const canvas = makeCanvas(512, 160);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2b190e';
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = '#c89b54';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 140);

  ctx.fillStyle = '#f5e6c8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, subtitle ? 64 : 82);

  if (subtitle) {
    ctx.fillStyle = '#d49b4b';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(subtitle, 256, 118);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBullseyeTexture() {
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  const cx = 128;
  const cy = 128;

  const rings = [
    { r: 124, color: '#e8dcc4' },
    { r: 96, color: '#241c18' },
    { r: 68, color: '#e8dcc4' },
    { r: 42, color: '#b93122' },
    { r: 18, color: '#f2b838' }
  ];

  for (const ring of rings) {
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    ctx.fillStyle = ring.color;
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
