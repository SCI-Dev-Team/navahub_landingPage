"use client";

import { usePathname } from "next/navigation";
import { useI18n } from "@/components/I18nProvider";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";

type SiteChromeProps = {
  children: React.ReactNode;
};

export default function SiteChrome({ children }: SiteChromeProps) {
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
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
