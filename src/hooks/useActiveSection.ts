"use client";

import { useEffect, useState } from "react";

/**
 * Tracks which page section is currently in view, for nav highlighting.
 * A section counts as active when it crosses the band 35%–55% down the viewport.
 * Sections without a nav link can borrow one with `data-nav-section="<id>"` (e.g. the FAQ
 * highlights "Services"), so the highlight never sticks on a section the reader has left.
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string>(ids[0] ?? "");

  useEffect(() => {
    const els = [
      ...ids.map((id) => document.getElementById(id)),
      ...Array.from(document.querySelectorAll<HTMLElement>("[data-nav-section]")),
    ].filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const id = el.dataset.navSection ?? el.id;
          if (ids.includes(id)) setActive(id);
        }
      },
      { rootMargin: "-35% 0px -45% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}
