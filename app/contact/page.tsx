"use client";

import { useI18n } from "@/components/I18nProvider";
import { useSiteContent } from "@/components/site/useSiteContent";
import { H3, MaybeLink, Notice, PageTop, TwoCol, Wrap } from "@/components/site/ui";

export default function ContactPage() {
  const { tx } = useI18n();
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
        eyebrow={tx("Participation & enquiries", "ការចូលរួម និងការសាកសួរ")}
        title={tx("Get in touch", "ទំនាក់ទំនងមកយើង")}
        lead={tx(
          "Programme information, participation, accessibility and media enquiries.",
          "ព័ត៌មានកម្មវិធី ការចូលរួម ភាពងាយស្រួលក្នុងការចូលរួម និងការសាកសួរផ្នែកទំនាក់ទំនង។",
        )}
      />
      <Wrap>
        <TwoCol>
          <div className="rounded-lg border border-dashed border-[#a5b8aa] p-6">
            <H3>{tx("Children Week organising team", "ក្រុមរៀបចំសប្តាហ៍កុមារ")}</H3>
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
            <H3>{tx("Media enquiries", "ការសាកសួរផ្នែកទំនាក់ទំនង")}</H3>
            <p className="mb-0">
              {email(settings?.mediaEmail, tx("Communications contact — to be confirmed", "អ្នកទំនាក់ទំនងផ្នែកទំនាក់ទំនង — នឹងត្រូវបញ្ជាក់"))}
            </p>
          </div>
          <div>
            <H3>{tx("Attending in person", "ការចូលរួមដោយផ្ទាល់")}</H3>
            <p className="mb-5">
              {tx(
                "Participation arrangements differ by session. Submitting a registration form does not confirm a place. The team will contact confirmed participants with practical information.",
                "ការចូលរួមខុសគ្នាតាមវគ្គ។ ការដាក់ពាក្យចុះឈ្មោះមិនមានន័យថាទទួលបានកន្លែងចូលរួមទេ។ ក្រុមរៀបចំនឹងទាក់ទងអ្នកដែលបានបញ្ជាក់ ដើម្បីផ្តល់ព័ត៌មានជាក់ស្តែង។",
              )}
            </p>
            <H3>{tx("Accessibility", "ភាពងាយស្រួលក្នុងការចូលរួម")}</H3>
            <p className="mb-5">
              {tx(
                "Please contact the organising team about access or communication support you require. Available arrangements will be confirmed directly.",
                "សូមទាក់ទងក្រុមរៀបចំអំពីជំនួយសម្រាប់ការចូលរួម ឬការប្រាស្រ័យទាក់ទងដែលអ្នកត្រូវការ។ ការរៀបចំដែលអាចផ្តល់បាននឹងត្រូវបញ្ជាក់ដោយផ្ទាល់។",
              )}
            </p>
          </div>
        </TwoCol>
        <Notice>
          <H3 className="mt-0">{tx("Raise a concern", "រាយការណ៍កង្វល់")}</H3>
          <p className="mb-4">
            {tx(
              "For concerns about conduct, safety or the use of a child’s image or contribution, use the approved reporting channel once it is added below.",
              "សម្រាប់កង្វល់អំពីអាកប្បកិរិយា សុវត្ថិភាព ឬការប្រើប្រាស់រូបភាព ឬការរួមចំណែករបស់កុមារ សូមប្រើមធ្យោបាយរាយការណ៍ដែលបានអនុញ្ញាត នៅពេលត្រូវបានបន្ថែមខាងក្រោម។",
            )}
          </p>
          <MaybeLink url={settings?.safeguardingUrl} label={tx("Reporting Channel", "មធ្យោបាយរាយការណ៍")} secondary />
        </Notice>
      </Wrap>
    </>
  );
}
