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
  return createCanvasTexture('meadow-oak-wood', (ctx, w, h) => {
    ctx.fillStyle = '#916544';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 48; i++) {
      ctx.strokeStyle =
        i % 2 === 0 ? 'rgba(72, 46, 28, 0.34)' : 'rgba(184, 134, 92, 0.28)';
      ctx.lineWidth = 2 + (i % 4);
      ctx.beginPath();
      const y = (i / 48) * h;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.33, y + (i % 5) - 2, w * 0.66, y - (i % 4) + 2, w, y);
      ctx.stroke();
    }
  });
}

export function getFabricTexture(baseHex = '#277C7B') {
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
  return createCanvasTexture('leather-wonderland', (ctx, w, h) => {
    ctx.fillStyle = '#142238';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const x = (i * 73) % w;
      const y = (i * 137) % h;
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(233, 189, 98, 0.08)' : 'rgba(39, 124, 123, 0.16)';
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function getBlackMarbleTexture() {
  const tex = createCanvasTexture('meadow-grass-ground', (ctx, w, h) => {
    ctx.fillStyle = '#83B96B';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const x = (i * 53) % w;
      const y = (i * 97) % h;
      const r = 10 + (i % 5) * 6;
      ctx.fillStyle =
        i % 3 === 0
          ? 'rgba(165, 207, 133, 0.48)'
          : i % 3 === 1
            ? 'rgba(54, 91, 67, 0.14)'
            : 'rgba(247, 216, 138, 0.18)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  if (tex) tex.repeat.set(8, 8);
  return tex;
}

export function getVelvetWallTexture() {
  return createCanvasTexture('meadow-leaf-canopy', (ctx, w, h) => {
    ctx.fillStyle = '#83B96B';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) {
      const x = (i * 61) % w;
      const y = (i * 89) % h;
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(165, 207, 133, 0.42)' : 'rgba(54, 91, 67, 0.22)';
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function getPaperTexture() {
  return createCanvasTexture('soft-ivory-paper', (ctx, w, h) => {
    ctx.fillStyle = '#FFF1D9';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      const x = (i * 59) % w;
      const y = (i * 97) % h;
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(233, 189, 98, 0.08)' : 'rgba(39, 124, 123, 0.045)';
      ctx.fillRect(x, y, 3, 1);
    }
  });
}
