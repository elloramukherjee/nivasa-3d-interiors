/**
 * Phase 6 content: social proof, engagement packages and FAQ.
 *
 * Honesty rules (PRD §08 / master brief):
 *  - No testimonials, client logos, awards, ratings or project counts — none exist for a
 *    demonstration brand. The "social proof" section is a set of working COMMITMENTS that a
 *    visitor can hold the studio to, plus a plain statement of the testimonial policy.
 *  - No fixed prices. Packages describe scope; fees are proposed after a consultation.
 *  - FAQ answers describe process, never guarantees (no "X weeks", no "N-year warranty").
 */

export type IconName = "eye" | "file" | "user" | "leaf";

export const proof = {
  eyebrow: "Our Commitments",
  heading: "What you can hold us to.",
  intro:
    "We would rather show you how we work than tell you who we have worked for. These are the commitments behind every NIVASA engagement.",
  items: [
    {
      icon: "eye" as IconName,
      title: "See it before it's built",
      text: "Every scheme is presented as a 3D walkthrough, so you can feel the room — light, scale and material — before a single order is placed.",
    },
    {
      icon: "file" as IconName,
      title: "A written scope, up front",
      text: "After the consultation you receive a written proposal: what is included, what is not, and how the fee is structured. No surprises later.",
    },
    {
      icon: "user" as IconName,
      title: "One point of contact",
      text: "A single lead designer stays with your home from the first conversation to the final styling, so nothing is lost in hand-offs.",
    },
    {
      icon: "leaf" as IconName,
      title: "Materials you can trace",
      text: "We tell you where each stone, timber and textile comes from, and how it will age — so you choose with your eyes open.",
    },
  ],
  policy:
    "Client stories are published only after a project is complete and only with the homeowner's written permission. As a demonstration studio, NIVASA has none to show yet — so we show none.",
} as const;

export type Package = {
  id: string;
  name: string;
  tagline: string;
  bestFor: string;
  includes: string[];
  featured?: boolean;
  /** Pre-selects the project type in the contact form (Phase 7). */
  projectType: string;
};

export const packagesCopy = {
  eyebrow: "Engagement Packages",
  heading: "Three ways to begin.",
  intro:
    "Every home is different, so we don't publish fixed prices. Choose the depth of engagement that fits — your fee is proposed in writing after a consultation.",
  feeNote: "Fee proposed after consultation",
  cta: "Request a Consultation",
} as const;

export const packages: Package[] = [
  {
    id: "essential",
    name: "Essential Interiors",
    tagline: "Design direction for a single room or a compact home.",
    bestFor: "Apartments and single-room refreshes",
    includes: [
      "In-home design consultation",
      "Layout and furniture planning",
      "Material and colour palette",
      "3D visualisation of the key room",
      "Curated furniture and lighting list",
    ],
    projectType: "Apartment",
  },
  {
    id: "signature",
    name: "Signature Living",
    tagline: "A complete, considered home — designed and detailed room by room.",
    bestFor: "Whole-home interiors",
    includes: [
      "Everything in Essential Interiors",
      "Full spatial planning for every room",
      "Custom joinery and storage drawings",
      "Layered lighting design",
      "Full 3D walkthrough",
      "Site coordination through execution",
    ],
    featured: true,
    projectType: "Full home",
  },
  {
    id: "bespoke",
    name: "Bespoke Luxury",
    tagline: "A fully bespoke residence, from architecture-led planning to the last object.",
    bestFor: "Villas and large residences",
    includes: [
      "Everything in Signature Living",
      "Bespoke furniture design",
      "Art and object curation",
      "Turnkey execution management",
      "Styling for the first evening home",
    ],
    projectType: "Villa",
  },
];

export const faq = {
  eyebrow: "Questions",
  heading: "Before you begin.",
  items: [
    {
      q: "How does a project with NIVASA begin?",
      a: "With a conversation. Send a short enquiry through the form below and we arrange a consultation to understand your home, how you live in it and what you want it to feel like. From there we send a written proposal with scope and fee.",
    },
    {
      q: "Why don't you publish prices?",
      a: "Because no two homes have the same scope. Area, condition, the depth of design and the materials you choose all change the fee. Rather than quote a misleading starting number, we propose a fee in writing once we understand the project.",
    },
    {
      q: "Will I be able to see the design before work starts?",
      a: "Yes. Every scheme is presented as a 3D visualisation — and for whole-home and villa projects, a walkthrough — so you can review layout, light and materials and ask for changes before anything is ordered or built.",
    },
    {
      q: "How long does a typical project take?",
      a: "It depends on scope: a single-room scheme moves far faster than a full villa with bespoke joinery. We set out a realistic timeline in your proposal and review it with you at each stage, rather than promise a number up front.",
    },
    {
      q: "Do you manage execution, or only design?",
      a: "Both are possible. Essential Interiors is design-led, with a curated list you can buy from. Signature Living adds site coordination, and Bespoke Luxury is fully turnkey — we manage the craftspeople and site teams through to styling.",
    },
    {
      q: "Do you work outside Bengaluru?",
      a: "The studio is based in Bengaluru. Projects elsewhere are considered case by case — mention your city in the enquiry and we will tell you honestly whether we can serve it well.",
    },
  ],
} as const;
