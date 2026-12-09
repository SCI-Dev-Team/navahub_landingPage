"use client";

import Link from "next/link";
import { useI18n } from "@/components/I18nProvider";

export default function SiteFooter() {
  const { tx } = useI18n();
  const linkClass = "mb-[9px] block text-[14px] text-white no-underline hover:underline";

  return (
    <footer className="bg-cw-deep text-white">
      <div className="mx-auto max-w-[1200px] px-[23px] pb-[30px] pt-[45px] md:px-8">
        <div className="grid gap-5 md:grid-cols-[2fr_1fr_1fr] md:gap-10">
          <div>
            <h3 className="my-3 text-[21px] font-bold">{tx("Children Week 2026", "សប្តាហ៍កុមារ ២០២៦")}</h3>
            <p className="mb-5 text-[#b9cdc2]">
              {tx("Safe, Resilient Futures for Every Child", "អនាគតប្រកបដោយសុវត្ថិភាព និងភាពធន់សម្រាប់កុមារគ្រប់រូប")}
            </p>
            <small className="text-[#b9cdc2]">
              {tx("5–11 December · Phnom Penh, Cambodia", "៥–១១ ធ្នូ · រាជធានីភ្នំពេញ កម្ពុជា")}
            </small>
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
          <span>Save the Children Cambodia · Children Week 2026</span>
          <span>{tx("Unconfirmed details and links are clearly labelled.", "ព័ត៌មាន និងតំណដែលមិនទាន់បញ្ជាក់ ត្រូវបានដាក់ស្លាកច្បាស់លាស់។")}</span>
        </div>
      </div>
    </footer>
  );
}
