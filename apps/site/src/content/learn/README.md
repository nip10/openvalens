# Writing a `/learn` article

The `/learn` section of openvalens.com (#617, part of #615) holds educational
articles in English and European Portuguese. Each article is one Markdown
file per language in this folder. The site builds the pages, hubs, sitemap
entries, `hreflang` pairs, JSON-LD, `llms.txt` lines and Markdown copies from
them. You don't register an article anywhere else.

## Where files go

```
apps/site/src/content/learn/
  en/<category>/<slug>.md   → https://openvalens.com/learn/<category>/<slug>
  pt/<category>/<slug>.md   → https://openvalens.com/pt/learn/<category>/<slug>
```

- `<category>` is one of the categories below, and it must match the front
  matter's `category`.
- `<slug>` is the file name in kebab case (`reference-range-vs-optimal-range`).
  The pt-PT file may have a Portuguese slug (`valores-de-referencia`). A slug
  must be unique within its language, across all categories.
- The English and pt-PT files of one article share a `translationKey`. That
  key, not the slug, pairs them for `hreflang` and the language switch.

## Front matter

```yaml
---
title: "Optimal range vs reference range: why labs' ranges differ"
description: "One or two sentences, at most 160 characters: the meta description and the lede under the H1."
updated: 2026-12-19 # the day you last checked the article against its sources
reviewed: OpenValens team # who checked it; the default
category: labs
translationKey: reference-ranges # the same in en/ and pt/
sources: # at least 2 for a YMYL category; all https
  - title: "MedlinePlus: How to Understand Your Lab Results" # the source's own title
    url: https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/
faq: # optional; plain text, no Markdown
  - q: "Why was my result flagged at one lab and not at another?"
    a: "Each lab sets or checks its range for its own method…"
related: # optional; other articles' translationKeys
  - ai-health-data-europe
enOnly: true # optional; an English article with no pt-PT version, on purpose
---
```

The schema is `learnArticleSchema` in `apps/site/src/lib/learn.ts`. The build
fails when a file doesn't match it.

## Categories

| `category`   | English label                  | pt-PT label                         | YMYL |
| ------------ | ------------------------------ | ----------------------------------- | ---- |
| `labs`       | Lab results                    | Análises clínicas                   | Yes  |
| `wearables`  | Wearable metrics               | Métricas dos dispositivos vestíveis | Yes  |
| `devices`    | Device guides                  | Guias de dispositivos               | No   |
| `ai`         | AI and your health data        | A IA e os seus dados de saúde       | No   |
| `data`       | Moving and exporting your data | Mover e exportar os seus dados      | No   |
| `nutrition`  | Nutrition                      | Nutrição                            | Yes  |
| `prevention` | Preventive care                | Cuidados preventivos                | Yes  |
| `privacy`    | Health data privacy            | Privacidade dos dados de saúde      | No   |

The labels and the one-line hub intros are in `LEARN_CATEGORIES`. A category
hub appears once it has an article. YMYL ("your money or your life") articles
are marked up as `MedicalWebPage` with `lastReviewed` and `reviewedBy`. Under
their body they show the general-information note: "This page is general
information, not medical advice…". The page adds that note itself, so don't
repeat it in the body.

## What the page adds around your Markdown

The page adds the breadcrumbs, the H1 (from `title`), the lede (from
`description`), "Checked on `updated` by `reviewed`", your body, the FAQ, the
YMYL note, the numbered "Sources" list, related articles, and the call to
action with `?src=site-learn`. So:

- Start the body with a paragraph. Use `##` and `###` headings, never `#`.
- No raw HTML. Tables are fine: they scroll on a phone.
- Link site pages by path (`/ai-apps`). In a pt-PT article, link the pt-PT
  page where one exists (`/pt/ai-apps`), and mark an English-only page
  "(em inglês)". The tests check both.
- Cite inline, linking the source next to the fact it supports, and list
  every source you used in `sources`.

## Sourcing rules

- **YMYL categories (labs, wearables, nutrition, prevention):** at least two
  primary sources. Use guidelines and public bodies: MedlinePlus, NHS, DGS or
  SNS, CDC, EFSA, NASEM, NIH ODS, a standards body (CLSI, IFCC), or a
  peer-reviewed review. A consumer site can support a source but can't
  replace one.
- **Date what changes.** For a product's availability, a price or a feature,
  cite the vendor's own page and give the date the statement was true.
- **No diagnosis or treatment claims, and no ranges of our own.** Present
  ranges as "the range your lab printed is the one that applies", and send
  readers to a qualified healthcare professional about their own results.
- **pt-PT is written natively, for Portugal.** Use Portuguese units, lab
  terms and sources where they exist (DGS, SNS, INSA). Write "análises",
  "utilizador", "ecrã" and "telemóvel", never "exames de sangue", "usuário",
  "tela" or "celular". Decimals take a comma (6,5%). Use the app's own terms
  (`packages/i18n/src/locales/pt-PT/messages.po`).

## Own facts on every page

Google's scaled-content-abuse policy applies to every article. A template
with the marker or brand name swapped is not an article. Each page needs facts,
numbers, a table or steps that no other page on the site has, and it must link
at least two related pages. If two planned articles would say the same thing,
merge them.

## Wording rules

Both languages are checked against `apps/site/scripts/wording-rules.ts`. That
means no "diagnose", "detect", "treat", "prevent", "monitor", "interpret",
"abnormal", "at risk", "understand your…" and the rest of the list, with the
pt-PT equivalents and Brazilian-Portuguese words. A source's own title in
`sources` is exempt, because it is another publisher's words. Your text,
including link text, is not exempt.

## Adding an article

1. Write `en/<category>/<slug>.md` and `pt/<category>/<slug-pt>.md` with the
   same `translationKey`, or only the English file with `enOnly: true`.
2. Set `updated` to the day you checked the sources.
3. Run the checks from the repository root:

   ```sh
   bun run --cwd apps/site lastmod        # record the new files' dates; commit lastmod.json
   cd apps/site
   bun test scripts/learn.test.ts         # pairing, sources, wording, dates (fast, no build)
   bun test                               # everything, including the built pages
   bun run check-types
   cd ../..
   bunx oxfmt --check apps/site && bunx oxlint apps/site
   ```

`scripts/learn.test.ts` checks the Markdown: pairs, sources, unique slugs, no
future `updated` date, descriptions of at most 160 characters, and the wording
rules. The `/learn` block in `scripts/build.test.ts` checks the built site:
every article is on its category hub, the `hreflang` pairs, the JSON-LD, the
sitemap and `llms.txt`.
