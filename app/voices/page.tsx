"use client";

import { useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import SessionDialog from "@/components/site/SessionDialog";
import { useRegistrationLinks } from "@/components/site/useRegistrationLinks";
import { useSiteContent } from "@/components/site/useSiteContent";
import { Card, Eyebrow, Grid3, H2, H3, Lead, Notice, PageTop, Tag, Wrap, cardLinkClass } from "@/components/site/ui";
import EventImage from "@/components/events/EventImage";
import { isSafeLink } from "@/lib/siteContent";

export default function VoicesPage() {
  const { tx } = useI18n();
  const { data } = useSiteContent();
  const registration = useRegistrationLinks();
  const [dialogOpen, setDialogOpen] = useState(false);

  // The Drawing & Debate session (imported with the key "creative").
  const creative = data?.events.find((e) => e.key === "creative") ?? null;
  const finalists = data?.projects ?? [];

  return (
    <>
      <PageTop
        eyebrow={tx("Ideas for a safer future", "គំនិតសម្រាប់អនាគតដែលមានសុវត្ថិភាព")}
        title={tx("Children’s voices & innovation", "សំឡេងកុមារ និងនវានុវត្តន៍")}
        lead={tx(
          "Explore creative expression, climate perspectives and innovation ideas from children and young people.",
          "ស្វែងយល់ពីការបញ្ចេញមតិប្រកបដោយការច្នៃប្រឌិត ទស្សនៈអាកាសធាតុ និងគំនិតនវានុវត្តន៍របស់កុមារ និងយុវជន។",
        )}
      />
      <Wrap>
        <div className="mb-6 rounded-[10px] bg-cw-mint p-[30px]">
          <Eyebrow>{tx("Drawing gallery", "វិចិត្រសាលគំនូរ")}</Eyebrow>
          <H2>
            {tx(
              "Our Safe School: Ready for Climate Challenges, Ready to Learn",
              "សាលារៀនមានសុវត្ថិភាពរបស់យើង៖ ត្រៀមខ្លួនសម្រាប់បញ្ហាប្រឈមអាកាសធាតុ និងការរៀនសូត្រ",
            )}
          </H2>
          <p className="mb-5">
            {tx(
              "A space for children’s drawings and their own explanations of safer, inclusive and climate-resilient schools.",
              "ទីតាំងសម្រាប់គំនូររបស់កុមារ និងការពន្យល់របស់ពួកគេអំពីសាលារៀនដែលមានសុវត្ថិភាព បរិយាបន្ន និងភាពធន់នឹងអាកាសធាតុ។",
            )}
          </p>
          <Grid3>
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <div
                  aria-hidden
                  className="flex h-40 items-center justify-center rounded-md text-[44px] text-[#53795e] [background:repeating-linear-gradient(45deg,#edf2e9,#edf2e9_12px,#e4ecdf_12px,#e4ecdf_24px)]"
                >
                  ✿
                </div>
                <H3>{tx("Artwork to be added", "នឹងបន្ថែមស្នាដៃគំនូរ")}</H3>
                <p className="mb-5">
                  {tx(
                    "Approved artwork, the child’s explanation and permitted attribution will appear here.",
                    "ស្នាដៃដែលបានអនុញ្ញាត ការពន្យល់របស់កុមារ និងការបញ្ជាក់ប្រភពដែលអនុញ្ញាត នឹងបង្ហាញនៅទីនេះ។",
                  )}
                </p>
              </Card>
            ))}
          </Grid3>
        </div>

        <div className="grid gap-[25px] md:grid-cols-2 md:gap-[70px]">
          <Card>
            <Eyebrow>{tx("Debate", "ការជជែកដេញដោល")}</Eyebrow>
            <H3>{tx("Thinking together about safer schools", "រួមគ្នាគិតអំពីសាលារៀនដែលមានសុវត្ថិភាព")}</H3>
            <p className="mb-5">
              {tx(
                "Through structured debate, primary-school children practise explaining ideas, considering different priorities and listening respectfully. Reviewed highlights will be added here.",
                "តាមរយៈការជជែកដេញដោលដែលមានរចនាសម្ព័ន្ធ កុមារបឋមសិក្សាហាត់ពន្យល់គំនិត ពិចារណាអាទិភាពផ្សេងៗ និងស្តាប់ប្រកបដោយការគោរព។ នឹងបន្ថែមចំណុចសំខាន់ៗដែលបានពិនិត្យនៅទីនេះ។",
              )}
            </p>
            {creative && (
              <button type="button" className={cardLinkClass} onClick={() => setDialogOpen(true)}>
                {tx("About the activity", "អំពីសកម្មភាព")}
              </button>
            )}
          </Card>
          <Card>
            <Eyebrow>{tx("Mini-COP & youth perspectives", "Mini-COP និងទស្សនៈយុវជន")}</Eyebrow>
            <H3>{tx("Connecting climate conversations", "ផ្សារភ្ជាប់កិច្ចសន្ទនាអាកាសធាតុ")}</H3>
            <p className="mb-5">
              {tx(
                "A space for published messages from the Mini-COP Children and Youth Climate Assembly and youth contributions to Children Week. Verified messages and source materials will be added.",
                "ទីតាំងសម្រាប់សារដែលបានផ្សព្វផ្សាយពីសន្និបាតអាកាសធាតុកុមារ និងយុវជន Mini-COP និងការរួមចំណែករបស់យុវជនក្នុងសប្តាហ៍កុមារ។ នឹងបន្ថែមសារដែលបានផ្ទៀងផ្ទាត់ និងឯកសារប្រភព។",
              )}
            </p>
          </Card>
        </div>

        <div className="mt-[50px]">
          <Eyebrow>NAVA-Thon</Eyebrow>
          <H2>{tx("Turning ideas into possibilities", "ប្រែក្លាយគំនិតទៅជាលទ្ធភាព")}</H2>
          <Lead>
            {tx(
              "Meet the finalist teams, the challenges they are addressing and the solutions they are developing. Project details will be added after confirmation.",
              "ស្គាល់ក្រុមផ្តាច់ព្រ័ត្រ បញ្ហាប្រឈមដែលពួកគេចង់ដោះស្រាយ និងដំណោះស្រាយដែលកំពុងអភិវឌ្ឍ។ ព័ត៌មានគម្រោងនឹងត្រូវបន្ថែមក្រោយការបញ្ជាក់។",
            )}
          </Lead>
          <Grid3>
            {finalists.length > 0
              ? finalists.map((p) => (
                  <Card key={p.id} className="flex flex-col">
                    {p.image && <EventImage src={p.image} alt={p.title} sizes="(min-width: 768px) 33vw, 100vw" className="mb-4 aspect-[16/9] rounded-md" />}
                    <Tag>{p.team || tx("Finalist", "ក្រុមផ្តាច់ព្រ័ត្រ")}</Tag>
                    <H3>{p.title}</H3>
                    {p.description && <p className="mb-5">{p.description}</p>}
                    {p.impact && (
                      <p className="mb-5 text-[14px]">
                        <strong className="text-cw-ink">{tx("Next step: ", "ជំហានបន្ទាប់៖ ")}</strong>
                        {p.impact}
                      </p>
                    )}
                    {isSafeLink(p.externalLink) && (
                      <a href={p.externalLink} target="_blank" rel="noopener noreferrer" className={`${cardLinkClass} mt-auto`}>
                        {tx("View project", "មើលគម្រោង")}
                      </a>
                    )}
                  </Card>
                ))
              : [1, 2, 3].map((i) => (
                  <Card key={i}>
                    <Tag>{tx("Finalist profile pending", "រង់ចាំព័ត៌មានក្រុមផ្តាច់ព្រ័ត្រ")}</Tag>
                    <H3>{tx("Project title to be added", "នឹងបន្ថែមឈ្មោះគម្រោង")}</H3>
                    <p className="mb-5">
                      {tx(
                        "The challenge, idea, approved team attribution and confirmed next step will appear here.",
                        "បញ្ហាប្រឈម គំនិត ការបញ្ជាក់ឈ្មោះក្រុមដែលបានអនុញ្ញាត និងជំហានបន្ទាប់ដែលបានបញ្ជាក់ នឹងបង្ហាញនៅទីនេះ។",
                      )}
                    </p>
                  </Card>
                ))}
          </Grid3>
        </div>

        <Notice>
          {tx(
            "Children’s work, images and words are published only with the necessary permissions. No participant lists, consent records or travel information are published here.",
            "ស្នាដៃ រូបភាព និងពាក្យសម្តីរបស់កុមារ ត្រូវផ្សព្វផ្សាយតែនៅពេលមានការអនុញ្ញាតចាំបាច់។ មិនផ្សព្វផ្សាយបញ្ជីអ្នកចូលរួម កំណត់ត្រាយល់ព្រម ឬព័ត៌មានធ្វើដំណើរនៅទីនេះទេ។",
          )}
        </Notice>
      </Wrap>

      <SessionDialog
        event={dialogOpen ? creative : null}
        registerHref={creative ? registration[creative.id] : undefined}
        onClose={() => setDialogOpen(false)}
      />
    </>
  );
}
