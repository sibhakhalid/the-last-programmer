import * as THREE from 'three';
import type { GraphicsQuality } from '../../types/game';

export interface WorldTextureSet {
  asphalt: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  concrete: THREE.CanvasTexture;
  facade: THREE.CanvasTexture;
  terrain: THREE.CanvasTexture;
  dispose: () => void;
}

function createSeededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

export function createWorldTextures(
  maxAnisotropy = 4,
  graphicsQuality: GraphicsQuality = 'high',
): WorldTextureSet {
  const rand = createSeededRandom(40291);
  const resScale = graphicsQuality === 'low' ? 0.5 : 1;
  const anisoCap = graphicsQuality === 'low' ? 1 : graphicsQuality === 'medium' ? 2 : maxAnisotropy;

  // 1. Cracked Asphalt Road Texture
  const asphaltCanvas = document.createElement('canvas');
  asphaltCanvas.width = 512 * resScale;
  asphaltCanvas.height = 512 * resScale;
  const aCtx = asphaltCanvas.getContext('2d');
  if (aCtx) {
    aCtx.scale(resScale, resScale);
    aCtx.fillStyle = '#171A1F';
    aCtx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 6000; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const v = 16 + Math.floor(rand() * 24);
      aCtx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 4})`;
      aCtx.fillRect(x, y, 2, 2);
    }

    // Subtle tire wear tracks
    aCtx.fillStyle = 'rgba(8, 10, 13, 0.35)';
    aCtx.fillRect(105, 0, 56, 512);
    aCtx.fillRect(350, 0, 56, 512);

    // Faded burnt-amber double center lines
    aCtx.fillStyle = 'rgba(217, 132, 62, 0.45)';
    for (let y = 12; y < 512; y += 84) {
      aCtx.fillRect(247, y, 6, 44);
      aCtx.fillRect(259, y, 6, 44);
    }

    // Organic road cracks
    aCtx.strokeStyle = 'rgba(4, 5, 7, 0.9)';
    aCtx.lineWidth = 2;
    for (let c = 0; c < 18; c++) {
      let cx = rand() * 512;
      let cy = rand() * 512;
      aCtx.beginPath();
      aCtx.moveTo(cx, cy);
      for (let s = 0; s < 6; s++) {
        cx += (rand() - 0.5) * 58;
        cy += (rand() - 0.5) * 58;
        aCtx.lineTo(cx, cy);
      }
      aCtx.stroke();
    }
  }
  const asphalt = new THREE.CanvasTexture(asphaltCanvas);
  asphalt.colorSpace = THREE.SRGBColorSpace;
  asphalt.wrapS = THREE.RepeatWrapping;
  asphalt.wrapT = THREE.RepeatWrapping;
  asphalt.repeat.set(1, 9);
  asphalt.anisotropy = anisoCap;

  // 2. Paved Sidewalk Concrete Grid
  const sidewalkCanvas = document.createElement('canvas');
  sidewalkCanvas.width = 256;
  sidewalkCanvas.height = 256;
  const sCtx = sidewalkCanvas.getContext('2d');
  if (sCtx) {
    sCtx.fillStyle = '#262B33';
    sCtx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 2400; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const v = 30 + Math.floor(rand() * 22);
      sCtx.fillStyle = `rgb(${v}, ${v + 3}, ${v + 6})`;
      sCtx.fillRect(x, y, 2, 2);
    }

    sCtx.strokeStyle = 'rgba(10, 12, 16, 0.72)';
    sCtx.lineWidth = 2;
    for (let p = 0; p <= 256; p += 64) {
      sCtx.beginPath();
      sCtx.moveTo(p, 0);
      sCtx.lineTo(p, 256);
      sCtx.moveTo(0, p);
      sCtx.lineTo(256, p);
      sCtx.stroke();
    }
  }
  const sidewalk = new THREE.CanvasTexture(sidewalkCanvas);
  sidewalk.colorSpace = THREE.SRGBColorSpace;
  sidewalk.wrapS = THREE.RepeatWrapping;
  sidewalk.wrapT = THREE.RepeatWrapping;
  sidewalk.repeat.set(6, 6);
  sidewalk.anisotropy = anisoCap;

  // 3. Weathered Brutalist Concrete
  const concreteCanvas = document.createElement('canvas');
  concreteCanvas.width = 256;
  concreteCanvas.height = 256;
  const cCtx = concreteCanvas.getContext('2d');
  if (cCtx) {
    cCtx.fillStyle = '#2B313B';
    cCtx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 2600; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const shade = 34 + Math.floor(rand() * 28);
      cCtx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 6})`;
      cCtx.fillRect(x, y, 2, 2);
    }

    cCtx.strokeStyle = 'rgba(9, 11, 15, 0.58)';
    cCtx.lineWidth = 2;
    cCtx.strokeRect(2, 2, 252, 124);
    cCtx.strokeRect(2, 130, 252, 124);
  }
  const concrete = new THREE.CanvasTexture(concreteCanvas);
  concrete.colorSpace = THREE.SRGBColorSpace;
  concrete.wrapS = THREE.RepeatWrapping;
  concrete.wrapT = THREE.RepeatWrapping;
  concrete.repeat.set(2, 3);
  concrete.anisotropy = anisoCap;

  // 4. Sci-Fi Tower Facade Texture
  const facadeCanvas = document.createElement('canvas');
  facadeCanvas.width = 256;
  facadeCanvas.height = 512;
  const fCtx = facadeCanvas.getContext('2d');
  if (fCtx) {
    fCtx.fillStyle = '#191D24';
    fCtx.fillRect(0, 0, 256, 512);

    const cols = 6;
    const rows = 14;
    const padX = 12;
    const padY = 10;
    const w = (256 - padX * (cols + 1)) / cols;
    const h = (512 - padY * (rows + 1)) / rows;

    for (let r = 0; r < rows; r++) {
      // Subtle floor slab divider band
      fCtx.fillStyle = '#111419';
      fCtx.fillRect(0, r * (h + padY), 256, 4);

      for (let c = 0; c < cols; c++) {
        const x = padX + c * (w + padX);
        const y = padY + r * (h + padY);
        const roll = rand();
        if (roll < 0.09) {
          fCtx.fillStyle = '#D95D24';
        } else if (roll < 0.25) {
          fCtx.fillStyle = '#060709';
        } else if (roll < 0.42) {
          fCtx.fillStyle = '#252C38';
        } else {
          fCtx.fillStyle = '#313B4A';
        }
        fCtx.fillRect(x, y, w, h);
      }
    }
  }
  const facade = new THREE.CanvasTexture(facadeCanvas);
  facade.colorSpace = THREE.SRGBColorSpace;
  facade.wrapS = THREE.RepeatWrapping;
  facade.wrapT = THREE.RepeatWrapping;
  facade.anisotropy = anisoCap;

  // 5. Barren Soil & Cracked Basin Terrain
  const terrainCanvas = document.createElement('canvas');
  terrainCanvas.width = 512 * resScale;
  terrainCanvas.height = 512 * resScale;
  const tCtx = terrainCanvas.getContext('2d');
  if (tCtx) {
    tCtx.scale(resScale, resScale);
    tCtx.fillStyle = '#141518';
    tCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 7000; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 16 + Math.floor(rand() * 20);
      tCtx.fillStyle = `rgb(${r}, ${r + Math.floor(rand() * 5)}, ${r})`;
      tCtx.fillRect(x, y, 3, 3);
    }
  }
  const terrain = new THREE.CanvasTexture(terrainCanvas);
  terrain.colorSpace = THREE.SRGBColorSpace;
  terrain.wrapS = THREE.RepeatWrapping;
  terrain.wrapT = THREE.RepeatWrapping;
  terrain.repeat.set(18, 18);
  terrain.anisotropy = anisoCap;

  return {
    asphalt,
    sidewalk,
    concrete,
    facade,
    terrain,
    dispose: () => {
      asphalt.dispose();
      sidewalk.dispose();
      concrete.dispose();
      facade.dispose();
      terrain.dispose();
    },
  };
}
