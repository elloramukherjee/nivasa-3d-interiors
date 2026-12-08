/**
 * Page copy, kept out of components so it can be edited in one place (PRD FR-16).
 */
export const hero = {
  eyebrow: "Interior Architecture · Bengaluru",
  // Each entry is one line of the masked headline reveal.
  headlineLines: ["Spaces That", "Tell Your Story."],
  supporting:
    "Bespoke interiors. Timeless materials. Thoughtful architecture. Designed around the way you live.",
  primaryCta: { label: "Explore the Experience", href: "#experience" },
  secondaryCta: { label: "Begin Your Project", href: "#contact" },
  image: {
    src: "/images/stitch/07-your-room-your-mood.png",
    alt: "Cutaway of a finished living room at dusk: walnut-panelled walls, a low ecru sofa, travertine floor and a brass pendant, open to a garden",
    // The render is a design visualisation, not a completed client project.
    caption: "Villa 01 · Concept visualisation",
  },
} as const;

/**
 * Section 4 — Features. Visuals are detail crops of the Villa 01 concept render:
 * `focus` is the crop centre (x% y%) and `zoom` the magnification.
 */
export const features = {
  eyebrow: "The NIVASA Approach",
  heading: "Every layer, considered.",
  intro: "Three principles shape every space we draw, from the first sketch to the final placed object.",
  items: [
    {
      title: "Bespoke Architecture",
      description: "Every space is designed around the individual, not a template.",
      meta: "Plan · Proportion · Light",
      image: {
        focus: "58% 14%",
        zoom: 1.9,
        alt: "Detail of a timber-beamed ceiling and brass pendant above the living room",
      },
    },
    {
      title: "Material Excellence",
      description: "Carefully selected natural materials, textures and finishes.",
      meta: "Stone · Timber · Linen · Brass",
      image: {
        focus: "72% 58%",
        zoom: 2.1,
        alt: "Detail of walnut-panelled wall, stone hearth and a brass side lamp",
      },
    },
    {
      title: "Thoughtful Living",
      description: "Functional, elegant interiors that balance aesthetics and everyday comfort.",
      meta: "Comfort · Flow · Daily ritual",
      image: {
        focus: "42% 66%",
        zoom: 1.9,
        alt: "Detail of a low ecru sofa with cushions, a throw and a round coffee table",
      },
    },
  ],
  caption: "Details from Villa 01 · Concept visualisation",
} as const;

/**
 * About (Section 6). Philosophy and process only — no founding year, team size, project
 * counts or awards, because none are verified (PRD §08).
 */
export const about = {
  eyebrow: "About NIVASA",
  headingLines: ["Design Is Not Decoration.", "It Is How a Space Makes You Feel."],
  lead:
    "NIVASA is a Bengaluru interior architecture studio concept built on one belief: a home should feel like the people who live in it — calm in the morning, warm in the evening, and entirely their own.",
  body: [
    "We start with how you live, not with a mood board. Where the light falls at four o'clock. Where you read, where you gather, where you put the keys down. The plan follows the life, and the materials follow the plan.",
    "Every surface is chosen to be touched — honed stone, oiled timber, natural linen, brass that softens with use. Nothing is applied for effect; everything earns its place.",
  ],
  principles: [
    { title: "Light first", text: "We plan daylight, evening light and lamplight before we choose a single finish." },
    { title: "Honest materials", text: "Stone, timber, linen and metal, specified for how they age — not how they photograph." },
    { title: "Made to measure", text: "Joinery and furniture designed for the room, so storage disappears and proportions feel right." },
  ],
  process: [
    { step: "01", title: "Listen", text: "A conversation about how you live, what you love and what the space must do." },
    { step: "02", title: "Plan", text: "Spatial planning, light studies and a 3D walkthrough so you can feel the room before it exists." },
    { step: "03", title: "Detail", text: "Materials, joinery drawings and lighting specified down to the last brass fixing." },
    { step: "04", title: "Realise", text: "Coordinated execution with craftspeople and site teams, then styling for the first evening home." },
  ],
  image: {
    src: "/images/stitch/07-your-room-your-mood.png",
    alt: "Detail of a walnut-panelled living room lit by a brass pendant at dusk — concept visualisation",
    focus: "70% 40%",
    zoom: 1.7,
  },
  disclosure: "NIVASA is a demonstration brand. The studio, its process and the work shown are concepts for this website.",
} as const;

/** Contact (Section 10). */
export const contact = {
  eyebrow: "Begin Your Home",
  heading: "Begin Your Home.",
  intro:
    "Tell us a little about your space and how you want it to feel. A short enquiry is all it takes to start the conversation.",
  steps: [
    { title: "Share your brief", text: "A few details about the home, the scope and your timing." },
    { title: "We review it", text: "A designer reads every enquiry personally — no automated replies." },
    { title: "A consultation", text: "We arrange a conversation, then send a written proposal with scope and fee." },
  ],
  submit: "Request a Consultation",
  privacy:
    "We use these details only to respond to your enquiry. They are never sold or shared for marketing.",
  success: {
    heading: "Thank you",
    body: "Your enquiry has reached the studio. We'll read your brief and reply by email to arrange a consultation.",
  },
} as const;
