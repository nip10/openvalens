/** `/editorial-policy` in English (#585); rendered by `components/pages/ArticlePage.astro`. */
import type { Article } from "../article";
import { CONTACT_EMAIL, GITHUB_URL, LEGAL_ENTITY } from "../../lib/site";

const SITE_SOURCE = `${GITHUB_URL}/tree/main/apps/site`;

export const editorialPolicy: Article = {
  title: "Editorial policy · OpenValens",
  description:
    "How OpenValens checks what its website says: figures counted from the code, wording rules, primary sources for health facts, dated pages and corrections.",
  eyebrow: "About",
  heading: "Editorial policy",
  crumb: "Editorial policy",
  byline: true,
  intro: [
    {
      p: "Search engines and AI assistants repeat what a product says about itself, so every claim on openvalens.com has to hold in the product as it ships today. This page explains how we check that, where health facts come from and how to get something corrected.",
    },
  ],
  sections: [
    {
      id: "product-claims",
      heading: "How are product claims checked?",
      blocks: [
        {
          ul: [
            "<strong>Figures are counted, not typed.</strong> Device counts come from the app’s own device list, release counts and dates from the release notes, and languages from the app’s list of languages, each time the site is built. Every figure on the home page links its source.",
            "<strong>The device list is generated from the app’s code</strong>, with each model’s status. iPhone and Android support are stated separately, because some models sync only on Android.",
            `<strong>Wording rules.</strong> The site build fails when a page uses wording on our <a href="${SITE_SOURCE}/scripts/wording-rules.ts">banned list</a>: claims about health outcomes, regulatory or certification claims, and security or compliance promises that cannot be checked. The same rules cover the store listings and the descriptions of the tools AI apps use.`,
            "<strong>Structured data matches the page.</strong> The build checks that the prices, version and links in each page’s structured data are the ones the page shows.",
            "<strong>Pages are dated.</strong> A page’s “Last updated” date is the day its text or the data it shows last changed, the same date the sitemap gives search engines.",
          ],
        },
      ],
    },
    {
      id: "not-a-medical-device",
      heading: "Is OpenValens a medical device?",
      blocks: [
        {
          p: "No. OpenValens keeps your records and shows what changed in them. Its intended purpose reads:",
        },
        { purpose: true },
      ],
    },
    {
      id: "health-sources",
      heading: "Where do health facts come from?",
      blocks: [
        {
          p: 'Only from primary sources, linked where they are used: public-health authorities such as the USPSTF, the NHS and <a href="https://www.nice.org.uk/">NICE</a> and the DGS, and reference-value bodies such as EFSA and NASEM. In the app:',
        },
        {
          ul: [
            'Preventive care shows what the <a href="https://www.uspreventiveservicestaskforce.org/">USPSTF</a> (US), <a href="https://www.nhs.uk/">NHS England</a> and the <a href="https://www.dgs.pt/">DGS</a> (Portugal) publish, attributed and unaltered, with each item’s source and date.',
            'Nutrient reference values come from <a href="https://www.efsa.europa.eu/">EFSA</a> and the <a href="https://www.nationalacademies.org/">US National Academies</a> (NASEM), each value cited.',
          ],
        },
        {
          p: "We don’t publish explainers about lab markers, symptoms or conditions. Those need a clinician’s review, and the bodies above already publish them.",
        },
      ],
    },
    {
      id: "comparisons",
      heading: "How are comparisons with other products checked?",
      blocks: [
        {
          p: "When a page compares OpenValens with another product, each statement about that product links the product’s own documentation or pricing page, with the date we checked it. If the product changes, we update the comparison.",
        },
        {
          ul: [
            'Other products are named only in the <a href="/compare">comparisons</a>. Each one says where the other product is better, and who should pick which.',
            "We check every statement again each quarter. The site build warns when a comparison’s statements are more than 120 days old and fails at 180 days, so a stale page can’t be published.",
            "About what another company does with your data, we say only what its own policy says, and link it.",
            `The research behind each comparison, with a quote for every statement, is public in <a href="${GITHUB_URL}/tree/main/docs/research/comparisons">the repository</a>.`,
          ],
        },
      ],
    },
    {
      id: "writing",
      heading: "Who writes these pages?",
      blocks: [
        {
          p: `The OpenValens team, for ${LEGAL_ENTITY} (<a href="/about">about us</a>). Drafts may be written with the help of AI tools. However a page is drafted, it is checked against its sources and passes the build checks above before it is published. The history of every page is public in the <a href="${SITE_SOURCE}/src/pages">site’s source code</a>.`,
        },
      ],
    },
    {
      id: "corrections",
      heading: "How do I report a mistake?",
      blocks: [
        {
          p: `Open an issue on <a href="${GITHUB_URL}/issues">GitHub</a> or email <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> with the page and what is wrong. We fix confirmed mistakes, and the page’s “Last updated” date changes with the fix.`,
        },
      ],
    },
  ],
};
