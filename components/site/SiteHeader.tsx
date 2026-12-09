"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { usePageCopy } from "@/components/site/usePageCopy";
import type { PageDoc } from "@/lib/pageContent";

export const NAV_LINKS: { href: string; en: string; km: string }[] = [
  { href: "/", en: "Home", km: "ទំព័រដើម" },
  { href: "/about", en: "About", km: "អំពីកម្មវិធី" },
  { href: "/programme", en: "Programme", km: "កម្មវិធី" },
  { href: "/watch", en: "Watch", km: "ទស្សនា" },
  { href: "/resources", en: "Resources", km: "ឯកសារ" },
  { href: "/voices", en: "Children’s Voices", km: "សំឡេងកុមារ" },
  { href: "/outcomes", en: "Outcomes", km: "លទ្ធផល" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`) || (href === "/programme" && pathname.startsWith("/events/"));
}

/** "Children Week 2026" → ["CHILDREN WEEK", "2026"]: the year is shown in bold. */
function brandParts(name: string): [string, string] {
  const match = name.trim().match(/^(.*?)\s*(\d{4})$/);
  return match ? [match[1].toUpperCase(), match[2]] : [name.trim().toUpperCase(), ""];
}

export default function SiteHeader({ site }: { site: PageDoc | null }) {
  const pathname = usePathname();
  const { locale, setLocale, tx } = useI18n();
  const c = usePageCopy("site", site);
  const [brand, year] = brandParts(c.text("brandName"));
  // The open menu belongs to the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const menuOpen = openOn === pathname;

  return (
    <header className="sticky top-0 z-40 flex h-[78px] items-center gap-[15px] border-b border-cw-line bg-white px-[3%] min-[801px]:h-[94px] min-[1101px]:gap-6 min-[1101px]:px-[5%]">
      <Link href="/" className="flex items-center gap-2.5 font-bold leading-[1.3] tracking-[0.5px] no-underline">
        <span aria-hidden className="text-[39px] leading-none text-cw-red">
          ✳
        </span>
        <span className="text-[13px] min-[801px]:text-[12px] min-[1101px]:text-[15px]">
          {brand} {year && <b>{year}</b>}
          <small className="mt-1.5 block text-[10px] tracking-[1.4px] text-cw-muted min-[801px]:text-[11px]">{c.text("brandSub")}</small>
        </span>
      </Link>

      <nav
        id="site-nav"
        aria-label={tx("Main navigation", "ការរុករកមេ")}
        className={`${
          menuOpen ? "grid" : "hidden"
        } absolute inset-x-0 top-[78px] grid-cols-2 bg-white p-[22px] shadow-[0_12px_20px_#0001] min-[801px]:static min-[801px]:ml-auto min-[801px]:flex min-[801px]:gap-[13px] min-[801px]:bg-transparent min-[801px]:p-0 min-[801px]:shadow-none min-[1101px]:gap-[22px]`}
      >
        {NAV_LINKS.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`p-2 text-[16px] font-semibold no-underline min-[801px]:p-0 min-[801px]:text-[12px] min-[1101px]:text-[14px] ${
                active ? "text-cw-red" : "text-cw-ink hover:text-cw-red"
              }`}
            >
              {tx(link.en, link.km)}
            </Link>
          );
        })}
      </nav>

      <div className="ml-auto flex rounded-[30px] border border-cw-line p-[3px] min-[801px]:ml-0">
        {(["en", "km"] as const).map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={locale === code}
            aria-label={code === "en" ? "English" : "ភាសាខ្មែរ"}
            className={`rounded-[20px] px-2.5 py-1.5 text-[14px] ${locale === code ? "bg-cw-green text-white" : "text-cw-ink"}`}
          >
            {code === "en" ? "EN" : "ខ្មែរ"}
          </button>
        ))}
      </div>

      <button
        type="button"
        aria-label={tx("Toggle navigation", "បើក/បិទម៉ឺនុយ")}
        aria-expanded={menuOpen}
        aria-controls="site-nav"
        onClick={() => setOpenOn(menuOpen ? null : pathname)}
        className="text-2xl min-[801px]:hidden"
      >
        {menuOpen ? "×" : "☰"}
      </button>
    </header>
  );
}
