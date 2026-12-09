"use client";

import { useEffect, useState } from "react";

// Fixed navbar (64px) + this bar: a section counts as "current" once its top passes here.
const ACTIVE_LINE_PX = 140;

/** Sticky in-page links (Overview · Agenda · Mentors · Documents) that track the section in view. */
export default function EventSectionNav({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const idsKey = sections.map((s) => s.id).join(",");

  useEffect(() => {
    const ids = idsKey.split(",");
    function pick() {
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= ACTIVE_LINE_PX) current = id;
      }
      // A short last section may never reach the line, so the page bottom selects it.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = ids[ids.length - 1];
      }
      setActive(current);
    }
    window.addEventListener("scroll", pick, { passive: true });
    return () => window.removeEventListener("scroll", pick);
  }, [idsKey]);

  return (
    <nav aria-label="Event sections" className="sticky top-[78px] z-30 min-[801px]:top-[94px] border-y border-cw-line bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
        {sections.map((section) => {
          const isActive = section.id === active;
          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              aria-current={isActive ? "true" : undefined}
              className={`shrink-0 border-b-2 px-4 py-3.5 text-sm font-semibold transition-colors ${
                isActive ? "border-cw-green text-cw-green" : "border-transparent text-cw-muted hover:text-cw-ink"
              }`}
            >
              {section.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
