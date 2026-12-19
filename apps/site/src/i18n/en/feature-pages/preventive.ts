/**
 * `/features/preventive-care` (#621). Checked against: `docs/preventive-care.md`
 * (region first; adults only, owner only; exactly region, age range, sex and
 * self-declarations; grades as the authority states them; done date, next
 * date, reminder, decisions; "overdue" never used; cited and dated items;
 * generic reminders) and `packages/api/src/preventive-care-pack.ts` (USPSTF
 * items for the US, NHS for England, the DGS cervical screening norm for
 * Portugal; no tool for connected AI apps).
 */
import type { FeatureText } from "../../../lib/features";

export const preventive: FeatureText = {
  name: "Preventive care",
  summary:
    "Checkups and screening that public-health authorities publish for your age, in the US, England or Portugal.",
  title: "Preventive care checklist by age: US, England and Portugal",
  description:
    "See the screening and checkups the USPSTF, the NHS in England and the DGS in Portugal publish for your age and sex, with sources, dates and opt-in reminders.",
  h1: "The checkups public-health authorities publish for you",
  lede: "Pick your region and OpenValens lists the screening and checkups its authority publishes for your age range and sex, each one cited and dated.",
  can: [
    "See the guidance for the US (USPSTF), England (NHS screening programmes) or Portugal (DGS).",
    "Read each item’s grade as the authority states it, with its source, publication date and link.",
    "Record the date you last had something done, and set your own next date.",
    "Turn on a reminder for that date, by push or email.",
    "Answer “Decided: yes, no or later” on items the authority leaves to you and your clinician.",
    "See the items that don’t apply to you, under “Not shown for you”.",
  ],
  how: [
    {
      title: "Four inputs, nothing inferred",
      text: "The list uses your region, your age range, your sex and the answers you give to questions an item needs, such as whether you have ever smoked. It reads nothing else from your record.",
    },
    {
      title: "Your dates, not a countdown",
      text: "A next date is suggested only when the source states a single interval, and it applies only if you accept it. OpenValens never calls anything overdue.",
    },
    {
      title: "Reminders that say little",
      text: "A reminder’s text never names the item, and you get at most one push a day and one email a week.",
    },
  ],
  privacy: [
    "Preventive care is for adults, and only the workspace owner, whose record it is, can see it.",
    "Connected AI apps have no access to it, and no AI is involved in the list.",
    "Every item says it is general public-health guidance that may not apply to you. Talk to your clinician about your own care.",
    "Portugal’s list has one item so far, cervical screening. Vaccinations, and Scotland, Wales and Northern Ireland, are not covered yet.",
  ],
  faq: [
    {
      q: "Which countries does OpenValens cover?",
      a: "The United States (USPSTF), England (NHS screening programmes) and Portugal (DGS). You choose your region in your profile.",
    },
    {
      q: "Does OpenValens use my lab results to suggest tests?",
      a: "No. The list reads only your region, age range, sex and the answers you give. It never reads a lab value.",
    },
    {
      q: "Can I get a reminder?",
      a: "Yes. Set your own next date and turn on a reminder by push or email. The reminder text does not name the item.",
    },
  ],
};
