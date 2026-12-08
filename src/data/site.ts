/**
 * Configurable business information (PRD FR-16).
 *
 * NIVASA is a demonstration brand. Contact values below are PLACEHOLDERS and are flagged
 * with `isPlaceholder` so the UI can label them. Replace them with verified studio details
 * before any real deployment — do not publish invented phone numbers, addresses or handles.
 */
export const site = {
  name: "NIVASA",
  positioning: "Luxury Interior Architecture & Bespoke Living",
  description:
    "NIVASA is a Bengaluru interior architecture studio crafting bespoke, material-led homes. Explore the villa in 3D, choose an atmosphere, and begin your project.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  city: "Bengaluru",
  country: "India",
  isDemo: true,
  contact: {
    isPlaceholder: true,
    email: "studio@example.com",
    phone: "",
    address: "Bengaluru, Karnataka",
    instagram: "",
    hours: "By appointment only",
  },
  copyrightYear: new Date().getFullYear(),
} as const;

export const navLinks = [
  { label: "Home", href: "#home" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Services", href: "#services" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;
