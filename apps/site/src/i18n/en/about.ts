/** `/about` in English (#585); rendered by `components/pages/ArticlePage.astro`. */
import type { Article } from "../article";
import { CLOUD_PRICES, CONTACT_EMAIL, GITHUB_URL, LEGAL_ENTITY, LICENSE_URL } from "../../lib/site";

export const about: Article = {
  title: "About OpenValens: who builds it, where it runs and how it is funded",
  description:
    "Who builds OpenValens, where OpenValens Cloud is hosted, how the project is funded, its open-source licence, how to reach us, and the projects and public sources it builds on.",
  eyebrow: "About",
  heading: "About OpenValens",
  crumb: "About",
  byline: true,
  intro: [
    {
      p: `OpenValens is an open-source private health record. It is built by ${LEGAL_ENTITY}, a company registered in Portugal that runs OpenValens Cloud, and developed in the open on <a href="${GITHUB_URL}">GitHub</a>.`,
    },
  ],
  sections: [
    {
      id: "who",
      heading: "Who builds OpenValens?",
      blocks: [
        {
          p: `${LEGAL_ENTITY} runs OpenValens Cloud and is responsible for it under the <a href="/terms">terms</a> and the <a href="/privacy">privacy policy</a>. The project is maintained on GitHub by <a href="https://github.com/nip10">nip10</a>. Anyone can read the code, report a problem or propose a change there; the <a href="${GITHUB_URL}/blob/main/CONTRIBUTING.md">contributing guide</a> explains how.`,
        },
      ],
    },
    {
      id: "hosting",
      heading: "Where does OpenValens Cloud run?",
      blocks: [
        {
          p: 'In the EU. Cloud runs on servers of netcup GmbH in Nuremberg, Germany, with its database, file storage and backups. The service providers that handle personal data, and what each one receives, are on the <a href="/subprocessors">subprocessors</a> page. If you self-host OpenValens, your records stay on the server you choose.',
        },
      ],
    },
    {
      id: "funding",
      heading: "How is OpenValens funded?",
      blocks: [
        {
          p: `By OpenValens Cloud subscriptions: ${CLOUD_PRICES.monthly.label} or ${CLOUD_PRICES.yearly.label}, VAT included, paid by the workspace owner. There are no ads, and your records are never sold or used for advertising. Self-hosting the software is free.`,
        },
      ],
    },
    {
      id: "licence",
      heading: "What is the licence?",
      blocks: [
        {
          p: `The GNU Affero General Public License, version 3.0 or later (<a href="${LICENSE_URL}">LICENSE</a>), with an <a href="${GITHUB_URL}/blob/main/LICENSE-APP-STORE">app-store permission</a> so the phone apps can be published in the stores. Cloud runs the same code. The OpenValens name and logo are covered by the <a href="${GITHUB_URL}/blob/main/TRADEMARK.md">trademark policy</a>.`,
        },
      ],
    },
    {
      id: "contact",
      heading: "How do I reach you?",
      blocks: [
        {
          ul: [
            `Email <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>, also for privacy requests. We reply on working days (<a href="/support">support</a>).`,
            `Report a bug or a wrong claim on this site in <a href="${GITHUB_URL}/issues">GitHub issues</a>.`,
            `Report a vulnerability privately, as the <a href="${GITHUB_URL}/blob/main/SECURITY.md">security policy</a> describes.`,
          ],
        },
      ],
    },
    {
      id: "credits",
      heading: "What does OpenValens build on?",
      blocks: [
        { p: "OpenValens stands on the work of these projects and public bodies:" },
        {
          ul: [
            '<a href="https://gadgetbridge.org/">Gadgetbridge</a>, the free and open-source app for wearables: most of the Bluetooth protocols the OpenValens app speaks are ported from it.',
            '<a href="https://fdc.nal.usda.gov/">USDA FoodData Central</a> and <a href="https://world.openfoodfacts.org/">Open Food Facts</a>: the food catalogs of the meal diary.',
            '<a href="https://wger.de/">wger</a>: the public exercise catalog and its images.',
            'The public-health authorities whose published guidance the app shows, attributed and unaltered: the <a href="https://www.uspreventiveservicestaskforce.org/">US Preventive Services Task Force</a> (USPSTF), <a href="https://www.nhs.uk/">NHS England</a> and Portugal’s <a href="https://www.dgs.pt/">Direção-Geral da Saúde</a> (DGS).',
            '<a href="https://www.efsa.europa.eu/">EFSA</a> and the <a href="https://www.nationalacademies.org/">US National Academies</a> (NASEM): the nutrient reference values behind the optional nutrition targets.',
          ],
        },
        {
          p: 'How we check what this site says is in the <a href="/editorial-policy">editorial policy</a>.',
        },
      ],
    },
  ],
};
