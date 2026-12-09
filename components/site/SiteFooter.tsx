"use client";

import Link from "next/link";
import { useI18n } from "@/components/I18nProvider";
import { usePageCopy } from "@/components/site/usePageCopy";
import type { PageDoc } from "@/lib/pageContent";

export default function SiteFooter({ site }: { site: PageDoc | null }) {
  const { tx } = useI18n();
  const c = usePageCopy("site", site);
  const linkClass = "mb-[9px] block text-[14px] text-white no-underline hover:underline";

  return (
    <footer className="bg-cw-deep text-white">
      <div className="mx-auto max-w-[1200px] px-[23px] pb-[30px] pt-[45px] md:px-8">
        <div className="grid gap-5 md:grid-cols-[2fr_1fr_1fr] md:gap-10">
          <div>
            <h3 className="my-3 text-[21px] font-bold">{c.text("footerTitle")}</h3>
            {c.text("footerTagline") && <p className="mb-5 text-[#b9cdc2]">{c.text("footerTagline")}</p>}
            <small className="text-[#b9cdc2]">{c.text("footerDates")}</small>
          </div>
          <div>
            <h3 className="my-3 text-[21px] font-bold">{tx("Explore", "ស្វែងយល់")}</h3>
            <Link href="/programme" className={linkClass}>{tx("Programme", "កម្មវិធី")}</Link>
            <Link href="/watch" className={linkClass}>{tx("Watch", "ទស្សនា")}</Link>
            <Link href="/resources" className={linkClass}>{tx("Resources", "ឯកសារ")}</Link>
          </div>
          <div>
            <h3 className="my-3 text-[21px] font-bold">{tx("Stay connected", "រក្សាទំនាក់ទំនង")}</h3>
            <Link href="/contact" className={linkClass}>{tx("Contact & participation", "ទំនាក់ទំនង និងការចូលរួម")}</Link>
            <Link href="/about" className={linkClass}>{tx("Organisers & supporters", "អ្នករៀបចំ និងអ្នកគាំទ្រ")}</Link>
            <Link href="/outcomes" className={linkClass}>{tx("Outcomes & next steps", "លទ្ធផល និងជំហានបន្ទាប់")}</Link>
          </div>
        </div>
        <div className="mt-[35px] flex flex-col justify-between gap-[15px] border-t border-[#406052] pt-5 text-[12px] md:flex-row">
          <span>{c.text("footerCredit")}</span>
          <span>{c.text("footerNote")}</span>
        </div>
      </div>
    </footer>
  );
}
