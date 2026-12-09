"use client";

import { useI18n } from "@/components/I18nProvider";
import { usePageCopy } from "@/components/site/usePageCopy";
import { useSiteContent } from "@/components/site/useSiteContent";
import { H3, MaybeLink, Notice, PageTop, TwoCol, Wrap } from "@/components/site/ui";
import type { PageDoc } from "@/lib/pageContent";

export default function ContactView({ copy }: { copy: PageDoc | null }) {
  const { tx } = useI18n();
  const c = usePageCopy("contact", copy);
  const { data } = useSiteContent();
  const settings = data?.settings;

  const email = (address: string | undefined, pending: string) =>
    address ? (
      <a href={`mailto:${address}`} className="text-cw-green underline underline-offset-4">
        {address}
      </a>
    ) : (
      pending
    );

  return (
    <>
      <PageTop
        eyebrow={c.text("topEyebrow")}
        title={c.text("topTitle")}
        lead={c.text("topLead")}
      />
      <Wrap>
        <TwoCol>
          <div className="rounded-lg border border-dashed border-[#a5b8aa] p-6">
            <H3>{c.text("teamTitle")}</H3>
            <p className="mb-5">{email(settings?.contactEmail, tx("Contact email — to be confirmed", "អ៊ីមែលទំនាក់ទំនង — នឹងត្រូវបញ្ជាក់"))}</p>
            <p className="mb-5">
              {settings?.contactPhone ? (
                <a href={`tel:${settings.contactPhone.replace(/[^\d+]/g, "")}`} className="text-cw-green underline underline-offset-4">
                  {settings.contactPhone}
                </a>
              ) : (
                tx("Telephone — to be confirmed", "លេខទូរសព្ទ — នឹងត្រូវបញ្ជាក់")
              )}
            </p>
            <H3>{c.text("mediaTitle")}</H3>
            <p className="mb-0">
              {email(settings?.mediaEmail, tx("Communications contact — to be confirmed", "អ្នកទំនាក់ទំនងផ្នែកទំនាក់ទំនង — នឹងត្រូវបញ្ជាក់"))}
            </p>
          </div>
          <div>
            <H3>{c.text("attendingTitle")}</H3>
            <p className="mb-5">
              {c.text("attendingText")}
            </p>
            <H3>{c.text("accessibilityTitle")}</H3>
            <p className="mb-5">
              {c.text("accessibilityText")}
            </p>
          </div>
        </TwoCol>
        <Notice>
          <H3 className="mt-0">{c.text("concernTitle")}</H3>
          <p className="mb-4">
            {c.text("concernText")}
          </p>
          <MaybeLink url={settings?.safeguardingUrl} label={tx("Reporting Channel", "មធ្យោបាយរាយការណ៍")} secondary />
        </Notice>
      </Wrap>
    </>
  );
}
