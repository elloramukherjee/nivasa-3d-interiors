import * as THREE from "three";

/**
 * Procedural material textures, generated on a canvas at runtime — no image downloads.
 * Each returns a repeating, sRGB CanvasTexture. Fabric textures are near-white so the
 * material's `color` can tint them (sofa colour changes).
 */

type Draw = (ctx: CanvasRenderingContext2D, size: number, rand: () => number) => void;

// Deterministic PRNG so textures look the same on every visit.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function make(size: number, seed: number, draw: Draw, repeat: [number, number], anisotropy = 8) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, size, mulberry32(seed));
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(...repeat);
  tex.anisotropy = anisotropy;
  return tex;
}

/** Honed travertine — warm cream with horizontal banding, pores and 1200×600 grout lines. */
export function travertineTexture(size = 1024) {
  return make(
    size,
    11,
    (ctx, s, r) => {
      ctx.fillStyle = "#d9ccb5";
      ctx.fillRect(0, 0, s, s);
      // horizontal banding
      for (let i = 0; i < 260; i++) {
        const y = r() * s;
        const h = 1 + r() * 6;
        const tone = r() > 0.5 ? "rgba(196,178,150," : "rgba(236,226,207,";
        ctx.fillStyle = `${tone}${0.15 + r() * 0.3})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= s; x += s / 16) ctx.lineTo(x, y + (r() - 0.5) * 4);
        ctx.lineTo(s, y + h);
        ctx.lineTo(0, y + h);
        ctx.fill();
      }
      // pores
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = `rgba(150,130,104,${0.2 + r() * 0.35})`;
        ctx.beginPath();
        ctx.ellipse(r() * s, r() * s, 0.6 + r() * 2.4, 0.4 + r() * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // grout: 2 slabs wide, 4 courses high per tile, running bond
      ctx.strokeStyle = "rgba(160,143,118,0.55)";
      ctx.lineWidth = 2;
      const rows = 4;
      for (let row = 0; row < rows; row++) {
        const y = (row / rows) * s;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
        const off = row % 2 ? s / 4 : 0;
        for (let x = off; x < s + 1; x += s / 2) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + s / rows);
          ctx.stroke();
        }
      }
    },
    [3, 3],
  );
}

/** Book-matched walnut panelling — vertical grain with shadow-gap joints. */
export function walnutTexture(size = 1024, panels = 6) {
  return make(
    size,
    23,
    (ctx, s, r) => {
      const g = ctx.createLinearGradient(0, 0, s, 0);
      g.addColorStop(0, "#5b3e2b");
      g.addColorStop(0.5, "#674733");
      g.addColorStop(1, "#553826");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 520; i++) {
        const x = r() * s;
        const dark = r() > 0.45;
        ctx.strokeStyle = dark ? `rgba(40,25,16,${0.12 + r() * 0.3})` : `rgba(140,100,70,${0.08 + r() * 0.18})`;
        ctx.lineWidth = 0.5 + r() * 2.2;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        const amp = 2 + r() * 8;
        const freq = 1 + r() * 3;
        const phase = r() * 10;
        for (let y = 0; y <= s; y += 8) ctx.lineTo(x + Math.sin(y / (s / freq) + phase) * amp, y);
        ctx.stroke();
      }
      // shadow gaps between panels
      for (let p = 0; p <= panels; p++) {
        const x = (p / panels) * s;
        ctx.fillStyle = "rgba(18,11,7,0.85)";
        ctx.fillRect(x - 2, 0, 4, s);
      }
    },
    [1, 1],
  );
}

/** Light bouclé / textile base (near-white, tinted by material colour). */
export function boucleTexture(size = 512) {
  return make(
    size,
    37,
    (ctx, s, r) => {
      ctx.fillStyle = "#efefef";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 5200; i++) {
        const v = 200 + Math.floor(r() * 55);
        ctx.fillStyle = `rgba(${v},${v},${v},${0.5 + r() * 0.5})`;
        ctx.beginPath();
        ctx.arc(r() * s, r() * s, 0.8 + r() * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 1400; i++) {
        ctx.fillStyle = `rgba(150,150,150,${0.25 + r() * 0.3})`;
        ctx.beginPath();
        ctx.arc(r() * s, r() * s, 0.6 + r() * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    [3, 3],
  );
}

/** Linen weave for the rug and drapery. */
export function linenTexture(size = 512) {
  return make(
    size,
    41,
    (ctx, s, r) => {
      ctx.fillStyle = "#e9e3d7";
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 3) {
        ctx.fillStyle = `rgba(170,160,140,${0.08 + r() * 0.16})`;
        ctx.fillRect(0, y, s, 1);
      }
      for (let x = 0; x < s; x += 3) {
        ctx.fillStyle = `rgba(170,160,140,${0.06 + r() * 0.14})`;
        ctx.fillRect(x, 0, 1, s);
      }
      for (let i = 0; i < 300; i++) {
        ctx.fillStyle = `rgba(120,110,95,${0.1 + r() * 0.15})`;
        ctx.fillRect(r() * s, r() * s, 1 + r() * 18, 1);
      }
    },
    [4, 4],
  );
}

/** Lime plaster: very soft mottling. */
export function plasterTexture(size = 512) {
  return make(
    size,
    53,
    (ctx, s, r) => {
      ctx.fillStyle = "#d8cfc0";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 160; i++) {
        const rad = 20 + r() * 90;
        const x = r() * s;
        const y = r() * s;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        const light = r() > 0.5;
        g.addColorStop(0, light ? "rgba(235,228,216,0.35)" : "rgba(180,168,150,0.22)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
    },
    [2, 1],
  );
}

/** Quiet abstract artwork for the plaster wall — earth arc on linen ground. */
export function artworkTexture(size = 512) {
  const tex = make(
    size,
    67,
    (ctx, s, r) => {
      ctx.fillStyle = "#e4dccd";
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = "#8a5a3c";
      ctx.beginPath();
      ctx.arc(s * 0.58, s * 0.62, s * 0.26, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#2b2520";
      ctx.fillRect(s * 0.18, s * 0.66, s * 0.64, s * 0.012);
      ctx.fillStyle = "rgba(201,168,106,0.85)";
      ctx.beginPath();
      ctx.arc(s * 0.32, s * 0.36, s * 0.06, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 1500; i++) {
        ctx.fillStyle = `rgba(120,100,80,${r() * 0.08})`;
        ctx.fillRect(r() * s, r() * s, 1, 1);
      }
    },
    [1, 1],
  );
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}
