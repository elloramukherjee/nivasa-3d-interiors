/**
 * Portfolio (Section 5).
 *
 * IMPORTANT — honesty rule (PRD §01, §08): NIVASA is a demonstration brand. Every entry below
 * is a CONCEPT STUDY, not a completed commission or a real client. `status` is rendered on
 * every card and in the detail drawer. Replace with verified projects (and real photography)
 * before any real deployment.
 */

export type ProjectCategory =
  | "Luxury Residential"
  | "Contemporary Apartments"
  | "Villa Interiors"
  | "Bespoke Living Spaces";

export const projectCategories: ProjectCategory[] = [
  "Luxury Residential",
  "Contemporary Apartments",
  "Villa Interiors",
  "Bespoke Living Spaces",
];

export type Swatch = { name: string; color: string };

/** Plan drawings use a 400 × 300 viewBox. `walls` draw heavy, `lines` light, `dashed` for glazing/screens. */
export type Plan = {
  walls: string[];
  lines: string[];
  dashed?: string[];
  circles?: [number, number, number][];
  rects?: [number, number, number, number][];
};

export type Project = {
  id: string;
  index: string;
  title: string;
  category: ProjectCategory;
  location: string;
  status: string;
  summary: string;
  brief: string;
  scope: string[];
  area: string;
  palette: Swatch[];
  plan: Plan;
  image?: { src: string; alt: string };
  /** Villa 01 is the model shown in the 3D experience. */
  explore3D?: boolean;
};

export const projectsCopy = {
  eyebrow: "Selected Work · Concept Studies",
  heading: "Four homes, four stories.",
  intro:
    "Concept studies that show how we think — plan, material and light. Each is a design exploration for this demonstration, not a completed commission.",
} as const;

export const projects: Project[] = [
  {
    id: "dusk-house",
    index: "01",
    title: "The Dusk House",
    category: "Villa Interiors",
    location: "Sadashivanagar, Bengaluru",
    status: "Concept study",
    summary: "A single-storey villa arranged around one long walnut wall, low evening light and a garden that comes indoors after rain.",
    brief:
      "Villa 01 begins as a raw concrete shell. The plan keeps one uninterrupted walnut wall as the spine of the living room, opens the west side to the garden with floor-to-ceiling bronze glazing, and lets light do the rest — cool and grey through the monsoon, gold in the dry months, and lamplight by evening.",
    scope: ["Spatial planning", "Joinery design", "Lighting design", "Material curation", "Styling"],
    area: "Living room · 42 m²",
    palette: [
      { name: "Honed travertine", color: "#D9CCB5" },
      { name: "Oiled walnut", color: "#5B3E2B" },
      { name: "Ecru bouclé", color: "#E6DCCB" },
      { name: "Brushed brass", color: "#C9A86A" },
    ],
    plan: {
      walls: ["M40 40 H360 V260 H230", "M190 260 H40 V200", "M40 90 V40", "M250 40 H322"],
      lines: ["M190 260 V220", "M190 220 A40 40 0 0 1 230 260"],
      dashed: ["M36 90 V200", "M44 90 V200"],
      circles: [
        [210, 140, 22],
        [290, 86, 10],
        [72, 72, 18],
        [92, 236, 9],
      ],
      rects: [
        [150, 66, 120, 36],
        [128, 98, 164, 98],
        [84, 156, 36, 36],
        [338, 112, 16, 72],
      ],
    },
    image: {
      src: "/images/stitch/07-your-room-your-mood.png",
      alt: "Concept render of The Dusk House living room at dusk — walnut wall, ecru sofa and a brass pendant",
    },
    explore3D: true,
  },
  {
    id: "courtyard-residence",
    index: "02",
    title: "Courtyard Residence",
    category: "Luxury Residential",
    location: "Jayanagar, Bengaluru",
    status: "Concept study",
    summary: "A family home turned inward around a travertine courtyard, with brass screens to soften the afternoon sun.",
    brief:
      "Every room in this study faces a single open courtyard — a contemporary reading of the traditional Bengaluru house. A shallow water rill cools the court, perforated brass screens filter light into the living spaces, and the circulation wraps the courtyard so the garden is always in view.",
    scope: ["Spatial planning", "Façade screens", "Landscape coordination", "Lighting design"],
    area: "Ground floor · 210 m²",
    palette: [
      { name: "Travertine paving", color: "#CFC0A5" },
      { name: "Perforated brass", color: "#B8935A" },
      { name: "Teak", color: "#7A5636" },
      { name: "Lime plaster", color: "#E3DACB" },
    ],
    plan: {
      walls: ["M30 30 H370 V270 H30 Z", "M150 110 H250 V190 H150 Z"],
      lines: ["M150 30 V110", "M250 190 V270", "M30 150 H150", "M250 150 H370", "M172 176 H228"],
      dashed: ["M258 110 V190", "M142 110 V190"],
      circles: [
        [200, 145, 20],
        [90, 90, 22],
        [310, 220, 16],
      ],
      rects: [
        [60, 190, 60, 40],
        [280, 60, 60, 60],
      ],
    },
  },
  {
    id: "sky-apartment",
    index: "03",
    title: "Sky Apartment 2204",
    category: "Contemporary Apartments",
    location: "Hebbal, Bengaluru",
    status: "Concept study",
    summary: "A high-rise apartment softened with linen and limewash, and storage that disappears into the walls.",
    brief:
      "A study in calm for a compact tower apartment. Full-height joinery absorbs storage along one wall, a linen-draped glass line frames the lake view, and a single warm material — limewash — wraps the living, dining and study zones so the plan reads as one room.",
    scope: ["Space optimisation", "Built-in joinery", "Soft furnishing", "Lighting design"],
    area: "3 BHK · 165 m²",
    palette: [
      { name: "Limewash", color: "#DCD3C4" },
      { name: "Ash linen", color: "#B8B2A7" },
      { name: "Smoked oak", color: "#6A4E38" },
      { name: "Bronze trim", color: "#3B3128" },
    ],
    plan: {
      walls: ["M40 50 H360 V250 H200 V180 H40 Z"],
      lines: ["M200 50 V120", "M280 50 V180", "M44 58 H196"],
      dashed: ["M368 80 V220", "M376 80 V220"],
      circles: [
        [240, 214, 16],
        [120, 96, 8],
      ],
      rects: [
        [292, 62, 56, 78],
        [64, 126, 104, 30],
        [212, 62, 58, 40],
      ],
    },
  },
  {
    id: "reading-house",
    index: "04",
    title: "The Reading House",
    category: "Bespoke Living Spaces",
    location: "Indiranagar, Bengaluru",
    status: "Concept study",
    summary: "A library-led living space built around one reader's collection — shelving, a window seat and lamplight.",
    brief:
      "This study designs a home around books. Floor-to-ceiling shelving lines two walls, a deep window seat catches north light for daytime reading, and every chair has its own lamp. The kitchen and dining sit behind a half-height partition so the library stays quiet.",
    scope: ["Bespoke joinery", "Lighting design", "Upholstery", "Acoustic detailing"],
    area: "Living & library · 68 m²",
    palette: [
      { name: "Rift oak", color: "#A47E57" },
      { name: "Olive velvet", color: "#5E5B3B" },
      { name: "Terracotta", color: "#9A5A3C" },
      { name: "Ivory linen", color: "#E9E3D7" },
    ],
    plan: {
      walls: ["M50 40 H350 V260 H50 Z", "M240 40 V140"],
      lines: [
        "M58 50 H232",
        "M58 50 V250",
        "M70 50 V58",
        "M90 50 V58",
        "M110 50 V58",
        "M130 50 V58",
        "M150 50 V58",
        "M170 50 V58",
        "M190 50 V58",
        "M210 50 V58",
        "M120 252 H280",
      ],
      dashed: ["M240 140 V200"],
      circles: [
        [120, 150, 18],
        [180, 170, 18],
        [150, 118, 6],
        [300, 90, 22],
      ],
      rects: [
        [120, 232, 160, 18],
        [270, 170, 60, 70],
      ],
    },
  },
];
