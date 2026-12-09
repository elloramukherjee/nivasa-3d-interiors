/**
 * 3D experience configuration (PRD FR-05, FR-07, FR-16).
 * Moods, fabrics, materials and camera views live here so the scene and HUD stay in sync.
 */

export type Vec3 = [number, number, number];

export const experienceCopy = {
  eyebrow: "The Experience · Villa 01",
  heading: "Your room, your mood.",
  intro: "Turn the room, change the light, touch the materials. A concept villa, designed to be explored.",
  orbitHint: "Interactive orbit · Drag to rotate",
  conceptNote: "Concept visualisation · Materials indicative",
} as const;

// ---------------------------------------------------------------- Moods
export type MoodId = "monsoon" | "desert" | "midnight";

export type Mood = {
  id: MoodId;
  label: string;
  note: string;
  sky: { top: string; bottom: string };
  hemi: { sky: string; ground: string; intensity: number };
  sun: { color: string; intensity: number; position: Vec3 };
  /** Multiplier for lamps, pendant and hearth when the practical glow is on. */
  practical: number;
  exposure: number;
  foliage: string;
};

export const moods: Record<MoodId, Mood> = {
  monsoon: {
    id: "monsoon",
    label: "Monsoon Calm",
    note: "Soft grey light · Rain on the garden",
    sky: { top: "#5f6e78", bottom: "#a7b2b3" },
    hemi: { sky: "#a9b7c0", ground: "#3a3631", intensity: 1.1 },
    sun: { color: "#d6dee2", intensity: 1.4, position: [-9, 6, 2] },
    practical: 0.45,
    exposure: 1.0,
    foliage: "#1d241c",
  },
  desert: {
    id: "desert",
    label: "Desert Warm",
    note: "Low gold sun · Long shadows",
    sky: { top: "#d68f4f", bottom: "#f4d5a4" },
    hemi: { sky: "#ffd9ad", ground: "#4a3628", intensity: 0.85 },
    sun: { color: "#ffb36b", intensity: 4.2, position: [-9, 3.2, 1.5] },
    practical: 0.3,
    exposure: 1.02,
    foliage: "#2b2517",
  },
  midnight: {
    id: "midnight",
    label: "Midnight Lux",
    note: "19:42 · Practical glow",
    sky: { top: "#070a16", bottom: "#1c2340" },
    hemi: { sky: "#2a3556", ground: "#0e0d0b", intensity: 0.32 },
    sun: { color: "#8090c4", intensity: 0.45, position: [-9, 7, 3] },
    practical: 1.7,
    exposure: 0.98,
    foliage: "#0b0d0b",
  },
};

export const moodOrder: MoodId[] = ["monsoon", "desert", "midnight"];

// ---------------------------------------------------------------- Sofa fabrics
export type FabricId = "ecru" | "ash" | "olive" | "cognac";

export const fabrics: { id: FabricId; label: string; color: string }[] = [
  { id: "ecru", label: "Raw Ecru Bouclé", color: "#E6DCCB" },
  { id: "ash", label: "Ash Linen", color: "#ADA697" },
  { id: "olive", label: "Olive Velvet", color: "#5E5B3B" },
  { id: "cognac", label: "Cognac Leather", color: "#7A472A" },
];

// ---------------------------------------------------------------- Materials (hotspots)
export type MaterialId = "travertine" | "walnut" | "linen" | "brass";

export type MaterialInfo = {
  id: MaterialId;
  name: string;
  layer: string;
  description: string;
  finish: string;
  /** Hotspot position in the furniture/room layer it belongs to. */
  hotspot: Vec3;
  layerKey: LayerKey;
};

/**
 * Names follow the Stitch design. Provenance (e.g. "Rajasthan") is a design intent, not a
 * verified specification — the UI labels it as such until the studio confirms suppliers.
 */
export const materials: MaterialInfo[] = [
  {
    id: "travertine",
    name: "Honed Travertine",
    layer: "Floor · Rajasthan travertine",
    description: "Large-format slabs, honed to a soft matte so the stone's pores and banding catch low light.",
    finish: "Honed · filled · sealed",
    hotspot: [-1.9, 0.05, 1.9],
    layerKey: "floor",
  },
  {
    id: "walnut",
    name: "Hand-oiled Walnut",
    layer: "Walls · Panelling",
    description: "Vertical walnut panels with shadow-gap joints, oiled by hand to deepen the grain over time.",
    finish: "Oil finish · book-matched",
    hotspot: [-1.6, 2.1, -2.95],
    layerKey: "walls",
  },
  {
    id: "linen",
    name: "Belgian Ash Linen",
    layer: "Textiles · Upholstery & drapery",
    description: "Heavy linen and bouclé in undyed tones — breathable for Bengaluru's seasons, softer with every wash.",
    finish: "Stone-washed · natural",
    hotspot: [-0.75, 0.82, -1.45],
    layerKey: "furniture",
  },
  {
    id: "brass",
    name: "Recessed Brass",
    layer: "Lighting grid · Brass",
    description: "Brushed brass fittings that warm as the evening falls, set into a quiet lighting grid.",
    finish: "Brushed · lacquer-free",
    hotspot: [0.15, 2.3, 0.55],
    layerKey: "ceiling",
  },
];

// ---------------------------------------------------------------- Layers (exploded section)
export type LayerKey = "floor" | "furniture" | "walls" | "ceiling";

/** Vertical offsets for the exploded / axonometric view (Stitch scene 04). */
export const explodedOffsets: Record<LayerKey, number> = {
  floor: 0,
  furniture: 1.5,
  walls: 3.0,
  ceiling: 4.6,
};

// ---------------------------------------------------------------- Camera views
export type ViewId = "overview" | "lounge" | "window" | "exploded";

export const views: Record<ViewId, { label: string; position: Vec3; target: Vec3 }> = {
  overview: { label: "Overview", position: [2.3, 4.6, 10.6], target: [0, 0.45, -0.4] },
  lounge: { label: "Lounge", position: [1.2, 1.55, 3.2], target: [0, 0.7, -1.4] },
  window: { label: "Window", position: [1.6, 1.6, 2.5], target: [-3.5, 1.25, -0.7] },
  exploded: { label: "Exploded", position: [8.2, 11.2, 16.4], target: [0, 1.7, -0.3] },
};

export const viewOrder: Exclude<ViewId, "exploded">[] = ["overview", "lounge", "window"];

/** Orbit limits — keep the camera above the floor and on the open (cutaway) side of the room. */
export const orbitLimits = {
  minPolar: 0.3,
  maxPolar: 1.52,
  minAzimuth: -0.75,
  maxAzimuth: 1.95,
  minDistance: 2.5,
  maxDistance: 38, // exploded view × portrait step-back
};

// ---------------------------------------------------------------- Hero scene
/**
 * Dusk lighting for the live hero scene: last warm light in the window, practicals on —
 * the same moment as the hero render it replaces.
 */
export const heroMood: Mood = {
  id: "midnight",
  label: "Dusk",
  note: "Hero",
  sky: { top: "#2a2c3f", bottom: "#c98955" },
  hemi: { sky: "#6b6f88", ground: "#1a1510", intensity: 0.55 },
  sun: { color: "#ffa45c", intensity: 1.9, position: [-9, 2.6, 1.2] },
  practical: 1.35,
  exposure: 1.05,
  foliage: "#121510",
};

/** Slow cinematic camera path for the hero: a drifting arc around the lounge. */
export const heroCamera = {
  target: [0, 0.85, -0.7] as Vec3,
  radius: 7.4,
  /** Polar angle from vertical (radians). Landscape: eye level, under the 3.2 m ceiling beams. */
  polar: 1.31,
  /** Portrait: a higher three-quarter view looking down into the room (beams hidden). */
  polarPortrait: 1.02,
  /** Azimuth sweeps between these (radians) over `period` seconds. */
  azimuth: [-0.2, 0.95] as [number, number],
  period: 46,
  /** Playback speed of the whole camera path (1 = original timing). */
  speed: 1.2,
  /** Gentle push in and out (± metres) on a different period, so the path never quite repeats. */
  dolly: 0.7,
  dollyPeriod: 29,
  /** How far the cursor can tilt the view (radians). */
  tilt: { azimuth: 0.14, polar: 0.07 },
};
