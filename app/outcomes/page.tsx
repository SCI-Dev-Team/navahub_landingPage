"use client";

import { useI18n } from "@/components/I18nProvider";
import { useSiteContent } from "@/components/site/useSiteContent";
import { BtnLink, Buttons, H2, H3, PageTop, Wrap } from "@/components/site/ui";
import { ACTION_STATUS_LABELS } from "@/lib/siteContent";

export default function OutcomesPage() {
  const { locale, tx } = useI18n();
  const { data } = useSiteContent();
  const actions = data?.actions ?? [];

  return (
    <>
      <PageTop
        eyebrow={tx("Beyond the week", "បន្តពីសប្តាហ៍នេះ")}
        title={tx("Outcomes & next steps", "លទ្ធផល និងជំហានបន្ទាប់")}
        lead={tx(
          "Connecting ideas, evidence and dialogue with practical follow-up. Proposed actions will be distinguished from confirmed commitments.",
          "ផ្សារភ្ជាប់គំនិត ភស្តុតាង និងកិច្ចសន្ទនាជាមួយការតាមដានជាក់ស្តែង។ សកម្មភាពដែលបានស្នើនឹងត្រូវបែងចែកឱ្យច្បាស់ពីការប្តេជ្ញាចិត្តដែលបានបញ្ជាក់។",
        )}
      />
      <Wrap>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            ["Messages from the week", "សារពីសប្តាហ៍នេះ", "Reviewed priorities emerging from children’s activities, research and dialogue will be shared here.", "អាទិភាពដែលបានពិនិត្យពីសកម្មភាពកុមារ ការស្រាវជ្រាវ និងកិច្ចសន្ទនា នឹងចែករំលែកនៅទីនេះ។"],
            ["Recommendations", "អនុសាសន៍", "Session recommendations and the consolidated summary will be added after review.", "នឹងបន្ថែមអនុសាសន៍តាមវគ្គ និងសេចក្តីសង្ខេបរួម ក្រោយការពិនិត្យ។"],
            ["Feedback to children", "មតិត្រឡប់ទៅកុមារ", "Updates will explain how children’s messages were considered and what responses were received.", "បច្ចុប្បន្នភាពនឹងពន្យល់ពីរបៀបដែលសារកុមារត្រូវបានពិចារណា និងការឆ្លើយតបដែលទទួលបាន។"],
          ].map(([en, km, dEn, dKm]) => (
            <article key={en} className="border-t-2 border-cw-green pt-[17px]">
              <H3>{tx(en, km)}</H3>
              <p className="mb-5">{tx(dEn, dKm)}</p>
            </article>
          ))}
        </div>

        <H2 className="mt-[50px]">{tx("Agreed actions & progress", "សកម្មភាពដែលបានឯកភាព និងវឌ្ឍនភាព")}</H2>
        <div className="overflow-auto">
          <table className="w-full border-collapse text-[14px]">
            <thead>
              <tr>
                {[
                  ["Action", "សកម្មភាព"],
                  ["Responsible organisation", "ស្ថាប័នទទួលខុសត្រូវ"],
                  ["Next milestone", "ដំណាក់កាលបន្ទាប់"],
                  ["Status", "ស្ថានភាព"],
                ].map(([en, km]) => (
                  <th key={en} scope="col" className="border-b border-cw-line bg-cw-paper p-[17px] text-left">
                    {tx(en, km)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {actions.length > 0 ? (
                actions.map((a) => (
                  <tr key={a.id}>
                    <td className="border-b border-cw-line p-[17px]">{a.action}</td>
                    <td className="border-b border-cw-line p-[17px]">{a.organisation}</td>
                    <td className="border-b border-cw-line p-[17px]">{a.milestone}</td>
                    <td className="border-b border-cw-line p-[17px]">
                      {a.status ? ACTION_STATUS_LABELS[a.status][locale === "km" ? 1 : 0] : ""}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="border-b border-cw-line p-[17px]">
                    {tx(
                      "No verified commitments have been published yet. Confirmed actions and responsible organisations will be added following review.",
                      "មិនទាន់មានការប្តេជ្ញាចិត្តដែលបានផ្ទៀងផ្ទាត់ត្រូវបានផ្សព្វផ្សាយទេ។ នឹងបន្ថែមសកម្មភាព និងស្ថាប័នទទួលខុសត្រូវដែលបានបញ្ជាក់ ក្រោយការពិនិត្យ។",
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Buttons>
          <BtnLink href="/resources">{tx("View Reports & Summaries", "មើលរបាយការណ៍ និងសេចក្តីសង្ខេប")}</BtnLink>
        </Buttons>
      </Wrap>
    </>
  );
}
