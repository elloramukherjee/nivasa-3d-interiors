import { Footer } from "@/components/navigation/Footer";
import { Navbar } from "@/components/navigation/Navbar";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/contact/Contact";
import { Experience } from "@/components/sections/Experience";
import { Faq } from "@/components/sections/Faq";
import { Features } from "@/components/sections/Features";
import { Hero } from "@/components/sections/Hero";
import { Packages } from "@/components/sections/Packages";
import { Proof } from "@/components/sections/Proof";
import { Projects } from "@/components/sections/projects/Projects";
import { site } from "@/data/site";

// Structured data: only facts the site itself states — no address, phone, ratings or reviews.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${site.url}/#website`, url: `${site.url}/`, name: site.name, inLanguage: "en-IN" },
    {
      "@type": "Organization",
      "@id": `${site.url}/#organization`,
      name: site.name,
      url: `${site.url}/`,
      description: site.description,
      slogan: site.positioning,
      areaServed: { "@type": "City", name: site.city },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        // Static, developer-authored data — safe to inline.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <main>
        <Hero />
        <Experience />
        <Features />
        <Projects />
        <About />
        <Proof />
        <Packages />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
