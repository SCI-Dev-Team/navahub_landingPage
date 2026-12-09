"use client";

import { usePathname } from "next/navigation";
import { useI18n } from "@/components/I18nProvider";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import type { PageDoc } from "@/lib/pageContent";

type SiteChromeProps = {
  children: React.ReactNode;
  /** Site-wide text (header brand, footer) from Firestore. */
  site: PageDoc | null;
};

export default function SiteChrome({ children, site }: SiteChromeProps) {
  const pathname = usePathname();
  const { tx } = useI18n();
  const isAdminPage = pathname.startsWith("/admin");
  const isRegisterPage = pathname.startsWith("/register");
  const hideChrome = isAdminPage || isRegisterPage;

  if (hideChrome) return <div className="flex-1">{children}</div>;

  return (
    <>
      <a
        href="#main"
        className="absolute -top-20 left-0 z-50 bg-white p-3 focus:top-0"
      >
        {tx("Skip to content", "រំលងទៅមាតិកា")}
      </a>
      <SiteHeader site={site} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter site={site} />
    </>
  );
}
