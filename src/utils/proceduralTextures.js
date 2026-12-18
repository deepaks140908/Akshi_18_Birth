import * as THREE from 'three';

const textureCache = new Map();

function createCanvasTexture(key, drawFn) {
  if (textureCache.has(key)) return textureCache.get(key);
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function getWoodTexture() {
  return createCanvasTexture('wood', (ctx, w, h) => {
    ctx.fillStyle = '#3b281c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 48; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(28, 17, 11, 0.35)' : 'rgba(84, 58, 40, 0.25)';
      ctx.lineWidth = 2 + (i % 4);
      ctx.beginPath();
      const y = (i / 48) * h;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.33, y + (i % 5) - 2, w * 0.66, y - (i % 4) + 2, w, y);
      ctx.stroke();
    }
  });
}

export function getFabricTexture(baseHex = '#542B39') {
  return createCanvasTexture(`fabric-${baseHex}`, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(246, 235, 221, 0.05)';
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 2);
    }
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    for (let x = 0; x < w; x += 6) {
      ctx.fillRect(x, 0, 2, h);
    }
  });
}

export function getLeatherTexture() {
  return createCanvasTexture('leather-royal', (ctx, w, h) => {
    ctx.fillStyle = '#15141A';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const x = (i * 73) % w;
      const y = (i * 137) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(214, 183, 121, 0.06)' : 'rgba(84, 43, 57, 0.14)';
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function getBlackMarbleTexture() {
  const tex = createCanvasTexture('ivory-marble-royal', (ctx, w, h) => {
    ctx.fillStyle = '#FFF9F0';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) {
      ctx.strokeStyle =
        i % 3 === 0 ? 'rgba(214, 179, 106, 0.34)' : 'rgba(205, 182, 148, 0.24)';
      ctx.lineWidth = 0.8 + (i % 3) * 0.65;
      ctx.beginPath();
      const startY = (i * 41) % h;
      ctx.moveTo(0, startY);
      ctx.bezierCurveTo(
        w * 0.3,
        (startY + 45) % h,
        w * 0.7,
        (startY + 130) % h,
        w,
        (startY + 80) % h
      );
      ctx.stroke();
    }
  });
  if (tex) tex.repeat.set(6, 6);
  return tex;
}

export function getVelvetWallTexture() {
  return createCanvasTexture('pearl-silk-royal', (ctx, w, h) => {
    ctx.fillStyle = '#FFFDF8';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      const grad = ctx.createLinearGradient(x, 0, x + 16, 0);
      grad.addColorStop(0, 'rgba(232, 214, 189, 0.28)');
      grad.addColorStop(0.5, 'rgba(255, 253, 248, 0.45)');
      grad.addColorStop(1, 'rgba(232, 214, 189, 0.28)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, 16, h);
    }
    ctx.fillStyle = 'rgba(214, 179, 106, 0.08)';
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 1);
    }
  });
}

export function getPaperTexture() {
  return createCanvasTexture('pearl-ivory-paper', (ctx, w, h) => {
    ctx.fillStyle = '#FFF3E2';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      const x = (i * 59) % w;
      const y = (i * 97) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(196, 154, 82, 0.06)' : 'rgba(114, 45, 66, 0.035)';
      ctx.fillRect(x, y, 3, 1);
    }
  });
}
