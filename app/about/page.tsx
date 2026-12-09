"use client";

import { useI18n } from "@/components/I18nProvider";
import { Card, Grid3, H2, H3, PageTop, StarList, Subtle, TwoCol, Wrap } from "@/components/site/ui";

export default function AboutPage() {
  const { tx } = useI18n();

  return (
    <>
      <PageTop
        eyebrow={tx("Our purpose", "គោលបំណងរបស់យើង")}
        title={tx("About Children Week", "អំពីសប្តាហ៍កុមារ")}
        lead={tx(
          "Bringing children’s ideas, research and dialogue together for safer, more resilient futures.",
          "ប្រមូលផ្តុំគំនិតកុមារ ការស្រាវជ្រាវ និងកិច្ចសន្ទនា ដើម្បីអនាគតប្រកបដោយសុវត្ថិភាព និងភាពធន់។",
        )}
      />

      <Wrap>
        <TwoCol>
          <div>
            <H2>{tx("From ideas to collective action", "ពីគំនិតទៅកាន់សកម្មភាពរួមគ្នា")}</H2>
            <p className="mb-5">
              {tx(
                "Children Week 2026 connects creative expression and innovation with evidence and dialogue. Taking place from 5 to 11 December at Hotel Cambodiana in Phnom Penh, the programme creates space to examine challenges, share learning and identify practical next steps for children’s safety, wellbeing and continued learning.",
                "សប្តាហ៍កុមារ ២០២៦ ផ្សារភ្ជាប់ការបញ្ចេញមតិប្រកបដោយការច្នៃប្រឌិត និងនវានុវត្តន៍ ជាមួយភស្តុតាង និងកិច្ចសន្ទនា។ កម្មវិធីប្រព្រឹត្តទៅពីថ្ងៃទី៥ ដល់ថ្ងៃទី១១ ធ្នូ នៅសណ្ឋាគារកាំបូឌីយ៉ាណា រាជធានីភ្នំពេញ ដើម្បីពិនិត្យបញ្ហាប្រឈម ចែករំលែកការរៀនសូត្រ និងកំណត់ជំហានបន្ទាប់សម្រាប់សុវត្ថិភាព សុខុមាលភាព និងការបន្តការសិក្សារបស់កុមារ។",
              )}
            </p>
          </div>
          <div>
            <H3>{tx("What we aim to achieve", "អ្វីដែលយើងចង់សម្រេច")}</H3>
            <StarList
              items={[
                tx("Bring children’s messages into wider dialogue.", "នាំយកសាររបស់កុមារទៅក្នុងកិច្ចសន្ទនាទូលំទូលាយ។"),
                tx("Share evidence that informs programmes and policy.", "ចែករំលែកភស្តុតាងជាមូលដ្ឋានដល់កម្មវិធី និងគោលនយោបាយ។"),
                tx(
                  "Identify practical actions for resilient education and family support.",
                  "កំណត់សកម្មភាពជាក់ស្តែងសម្រាប់ការអប់រំដែលធន់នឹងអាកាសធាតុ និងការគាំទ្រគ្រួសារ។",
                ),
                tx("Document recommendations and verified next steps.", "កត់ត្រាអនុសាសន៍ និងជំហានបន្ទាប់ដែលបានផ្ទៀងផ្ទាត់។"),
              ]}
            />
          </div>
        </TwoCol>
      </Wrap>

      <section className="bg-cw-paper">
        <Wrap>
          <H2>{tx("Connected themes", "ប្រធានបទដែលផ្សារភ្ជាប់គ្នា")}</H2>
          <Grid3>
            {[
              ["Children’s participation", "ការចូលរួមរបស់កុមារ", "Opportunities to express ideas and influence discussions affecting their lives.", "ឱកាសបញ្ចេញគំនិត និងរួមចំណែកក្នុងកិច្ចពិភាក្សាដែលប៉ះពាល់ដល់ជីវិតរបស់ពួកគេ។"],
              ["Climate-resilient education", "ការអប់រំដែលធន់នឹងអាកាសធាតុ", "Safe, inclusive learning before, during and after disruption.", "ការរៀនសូត្រប្រកបដោយសុវត្ថិភាព និងបរិយាបន្ន មុន អំឡុងពេល និងក្រោយការរំខាន។"],
              ["Rights, evidence & innovation", "សិទ្ធិ ភស្តុតាង និងនវានុវត្តន៍", "Research and creative solutions connected to practical programme and policy choices.", "ការស្រាវជ្រាវ និងដំណោះស្រាយច្នៃប្រឌិតផ្សារភ្ជាប់នឹងជម្រើសកម្មវិធី និងគោលនយោបាយជាក់ស្តែង។"],
            ].map(([en, km, dEn, dKm]) => (
              <Card key={en}>
                <H3>{tx(en, km)}</H3>
                <p className="mb-5">{tx(dEn, dKm)}</p>
              </Card>
            ))}
          </Grid3>
        </Wrap>
      </section>

      <Wrap>
        <H2>{tx("Working together for children", "ធ្វើការរួមគ្នាដើម្បីកុមារ")}</H2>
        <p className="mb-5">
          {tx(
            "Children Week brings together Save the Children Cambodia, government counterparts, civil society partners, children and young people. The week is supported primarily by the Green Climate Fund through BRACE. Sida supports the dedicated child-rights and partner research discussions.",
            "សប្តាហ៍កុមារប្រមូលផ្តុំអង្គការ Save the Children ប្រចាំកម្ពុជា ស្ថាប័នរដ្ឋ ដៃគូសង្គមស៊ីវិល កុមារ និងយុវជន។ សប្តាហ៍នេះទទួលបានការគាំទ្រជាចម្បងពីមូលនិធិអាកាសធាតុបៃតង តាមរយៈគម្រោង BRACE។ Sida គាំទ្រកិច្ចពិភាក្សាសិទ្ធិកុមារ និងការស្រាវជ្រាវរបស់ដៃគូ។",
          )}
        </p>
        <div className="mb-5 flex flex-wrap gap-3">
          {["Save the Children Cambodia", "BRACE", "Green Climate Fund", "Sida"].map((name) => (
            <span key={name} className="border border-cw-line bg-white px-5 py-3 text-[14px]">
              {name}
            </span>
          ))}
        </div>
        <Subtle>
          {tx(
            "Final partner acknowledgements and approved logos to be added.",
            "នឹងបន្ថែមការថ្លែងអំណរគុណដៃគូចុងក្រោយ និងស្លាកសញ្ញាដែលបានអនុញ្ញាត។",
          )}
        </Subtle>
      </Wrap>
    </>
  );
}
