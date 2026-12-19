/**
 * Banned marketing terms from "Legal and clinical gate decisions" (decision
 * 10), extended with the claims checklist of Issue #445. The intended-purpose
 * statement is the one place some of them appear — as negations — so it is
 * removed before scanning. Shared by the landing site and the store listings
 * (`apps/native/store`, #307).
 *
 * The #445 checklist, reviewed against the intended-purpose statement before
 * each publish: no "improve your health", "detect", "monitor conditions" or
 * "prevent"; insights are "what changed in your records"; labs copy says "keep
 * and compare your results", never "understand what's wrong"; no claim that
 * other companies sell data.
 */
export const BANNED_TERMS = [
  /\bdiagnos/i,
  /\bdetect/i,
  /\bscreen for\b/i,
  /\bpredict/i,
  /\binterpret/i,
  /\btreat/i,
  /\bcure/i,
  /early warning/i,
  /\bcatch .* early\b/i,
  /(clinical|medical)[- ]grade/i,
  /clinically (validated|proven)/i,
  /doctor[- ]approved/i,
  /\bFDA\b/,
  /CE[- ]marked/i,
  /\babnormal/i,
  /\bat risk\b/i,
  /risk score/i,
  /biological age/i,
  /AI (doctor|clinician)/i,
  /medical advice/i,
  /personali[sz]ed medical/i,
  /improves? your health/i,
  /\bimprov(e|es|ing) (your )?(health|wellbeing|well-being)/i,
  /\bhealthier\b/i,
  /\bmonitor/i,
  /\bprevent(s|ed|ing|ion)?\b/i,
  /what'?s wrong/i,
  /\bunderstand (your|what)/i,
  /\bsell(s|ing)?\b.{0,40}\bdata\b/i,
  /longevity/i,
  /optimi[sz]e your/i,
  /\breverse\b/i,
  /HIPAA/i,
  /GDPR[- ]certified/i,
  /we never share/i,
  // Security and compliance guarantees nobody can check (#585, from Wonder Money's
  // claims guard). The privacy policy names the GDPR as law, which stays allowed.
  /GDPR[- ]?compliant/i,
  /(GDPR|RGPD)[- ]conform/i,
  /bank[- ](level|grade)/i,
  /military[- ]grade/i,
  /\b100 ?% (secure|safe|private)/i,
  /\bunhackable\b/i,
  // A freshness promise: records reach the server when a device syncs, not as
  // they happen, so no copy claims real time (#585).
  /\breal[- ]time\b/i,
];

/** Allowed exact phrases that contain a banned term (gate decisions, "Allowed"). */
export const ALLOWED_PHRASES = [
  /It is not medical advice and can be wrong\./g,
  // The FAQ question the #445 design names; its answer is "No."
  /Is it medical advice\?/g,
  // The note on the `/learn` lab, wearable, nutrition and preventive-care articles (#617).
  /This page is general information, not medical advice\./g,
  // Device and tool names, not health claims.
  /\bBlood Pressure Monitor\b/g,
  /\buptime monitors?\b/g,
  // Operator and client wording in the guides rendered from docs/ (#587, #588).
  /\breverse prox(y|ies)\b/gi,
  /\bClaude marks Detected\b/g,
];

/**
 * The same rules in European Portuguese, for the pt-PT pages (#595) and the
 * pt-PT store listing: each pattern mirrors an English one above. A pt-PT
 * page is scanned against both lists (product and device names stay English).
 *
 * "Rastreio" (a screening programme, as the DGS and the app name them: "Rastreio
 * do colo do útero") is allowed as a noun; the verb "rastrear" (to screen for)
 * is not. "Preventivo" ("Cuidados preventivos", the app's section) is allowed;
 * "prevenir" and "prevenção" are not. "Tratar dados" (the GDPR's "processing")
 * is allowed; "tratar" a condition and "tratamento" are not.
 */
/** A whole word or phrase, case-insensitive: `\b` does not see accented letters. */
function ptWord(source: string): RegExp {
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${source})(?![\\p{L}\\p{N}])`, "iu");
}

export const BANNED_TERMS_PT = [
  /diagn[oó]stic/iu,
  ptWord("dete(t|c|ç)\\p{L}*"),
  ptWord("rastre(ar|a|am|amos|e|ie|iem)"),
  ptWord("prev(er|ê|eem|emos|isão|isões)"),
  ptWord("interpret\\p{L}*"),
  ptWord("trat(ar|a|e|am|amos|amentos?)"),
  ptWord("cura(r|s)?"),
  /(aviso|deteção|detecção) precoce/iu,
  /(grau|qualidade|nível) (clínic|médic)|de (nível|grau) médico/iu,
  /clinicamente (validad|comprovad)/iu,
  /aprovad[oa]s? por médicos/iu,
  ptWord("anorma(l|is)"),
  ptWord("em risco"),
  /(pontuação|índice) de risco/iu,
  /idade biológica/iu,
  /médico (de|com) IA|IA médica/iu,
  /(aconselhamento|conselho)s? médico/iu,
  /melhora(r|rá)? (a sua |o seu )?(saúde|bem-estar)/iu,
  ptWord("mais saudáve(l|is)"),
  ptWord("monitoriz\\p{L}*"),
  ptWord("prev(en|in)(ir|ção|ções|e|em|ido|ida|imos)"),
  /o que (está|há) de errado/iu,
  /(?<![\p{L}])vend(e|em|emos|er|a|am)(?![\p{L}]).{0,40}(?<![\p{L}])dados(?![\p{L}])/iu,
  /longevidade/iu,
  /otimiz(e|ar|a) (o seu|a sua|os seus|as suas)/iu,
  ptWord("revert(er|e|a)"),
  /(conforme|em conformidade) com o RGPD|RGPD[- ]?(certificad|conform)|certificad[oa] (pelo )?RGPD/iu,
  /nunca partilhamos/iu,
  /(grau|nível) (bancário|militar)/iu,
  /100 ?% (segur|privad)/iu,
  ptWord("inviolável"),
  /impossível de piratear/iu,
  ptWord("em tempo real"),
];

/** Allowed exact phrases that contain a banned pt-PT term: the disclaimer, the FAQ question, the GDPR term. */
export const ALLOWED_PHRASES_PT = [
  /Não é aconselhamento médico e pode estar errado\./g,
  /É aconselhamento médico\?/g,
  // The note on the `/learn` YMYL articles (#617).
  /Esta página é informação geral, não é aconselhamento médico\./g,
  // The GDPR's "processing": the subprocessors "tratam dados pessoais".
  /tratam dados pessoais/g,
];

/**
 * Common Brazilian Portuguese words a pt-PT page must not use (#595), with
 * the Portugal word in the comment: the site is written for Portugal.
 */
export const PT_BR_MARKERS = [
  ptWord("vocês?"), // o utilizador, or no pronoun
  ptWord("celular(es)?"), // telemóvel
  ptWord("telas?"), // ecrã
  ptWord("arquivos?"), // ficheiro
  ptWord("usuári[oa]s?"), // utilizador
  ptWord("baixar"), // transferir
  ptWord("registros?"), // registo
  ptWord("aplicativos?"), // aplicação
  ptWord("senhas?"), // palavra-passe
  ptWord("contatos?"), // contacto
  ptWord("equipe"), // equipa
];

/**
 * Competitors that are never named anywhere (#445): only a generic "closed
 * apps / OpenValens" contrast. Assembled from parts so this file does not name
 * one either. Matched case-insensitively, also inside domains. The help guides
 * (`scripts/docs-wording.test.ts`) are scanned against this list too.
 */
export const COMPETITOR_NAMES: readonly string[] = [["health", "maxx"].join("")];

/**
 * The products the `/compare` section compares OpenValens with (#589). On
 * 2026-12-11 the owner lifted the #445 rule for that section only: these names
 * may appear on `/compare` pages (and in their research,
 * `docs/research/comparisons`), and otherwise only on pages that are about the
 * product itself (`PRODUCT_SUBJECT_SECTIONS`): never on the home page, pricing,
 * about or the legal pages.
 *
 * Patterns name the product, not the device brand: "Garmin", "Huawei" and
 * "Zepp OS" are device families the site lists, so only "Garmin Connect",
 * "Huawei Health" and Zepp's apps are matched. Gadgetbridge is not here: it is
 * the open-source project OpenValens's Bluetooth support builds on, credited
 * on the home, about and devices pages.
 */
export const COMPARED_PRODUCTS: readonly { name: string; pattern: RegExp }[] = [
  { name: "Garmin Connect", pattern: /\bgarmin connect\b/i },
  { name: "Zepp app", pattern: /\bzepp (app|aura|flow|health|coach)\b/i },
  { name: "Huawei Health", pattern: /\bhuawei health\b/i },
  { name: "MyFitnessPal", pattern: /\bmyfitnesspal\b/i },
  { name: "Cronometer", pattern: /\bcronometer\b/i },
  { name: "Exist", pattern: /\bexist\.io\b/i },
  { name: "Bearable", pattern: /\bbearable\b/i },
  { name: "Fasten Health", pattern: /\bfasten ?(health|onprem)\b|\bfastenhealth\b/i },
  { name: "Oura", pattern: /\boura\b/i },
  { name: "WHOOP", pattern: /\bwhoop\b/i },
];

/**
 * Mentions of a compared product allowed outside `/compare`: the home page's
 * answer that a Garmin watch syncs "with no Garmin Connect app" names the
 * maker's own companion app only to say it is not needed (#583).
 */
export const COMPARED_PRODUCT_MENTIONS: readonly RegExp[] = [
  /\bwithout Garmin Connect\b/gi,
  /\bno Garmin Connect app\b/gi,
  // The same answer on the pt-PT home page (#595).
  /\bsem (o|a aplicação) Garmin Connect\b/gi,
];

/** The site section where compared products may be named. */
export const COMPARE_SECTION = "/compare";

/**
 * Sections whose pages are about a named product, so they must name it: the
 * export guides ("How to export your Oura data", #590), the device hubs and
 * model pages (what stays in the maker's app, #586), the AI-app guides that
 * start from a maker's app (#587), the self-hosting configuration of the
 * wearable integrations (#588), and the `/learn` articles: device guides ("Use
 * a Huawei watch on Android without installing Huawei Health", #620) and guides
 * to moving off a maker's app or exporting its data ("Export Oura data to
 * Claude", #619), and the wearable-metric explainers (#625). They still
 * never name `COMPETITOR_NAMES`.
 */
export const PRODUCT_SUBJECT_SECTIONS = [
  "/export",
  "/devices",
  "/ai-apps",
  "/self-hosting",
  "/learn",
];

/**
 * Built files that only list other pages (their titles and URLs): a product
 * named there comes from a page in one of the sections above. The `/learn`
 * hub lists the latest articles' titles and descriptions, so a device guide's
 * title shows there too (#620); its own words are `LEARN_WORDS`.
 */
export const PAGE_INDEX_FILES = ["/sitemap.xml", "/llms.txt", "/llms-full.txt", "/learn"];

/** Whether a site path (`/compare/zepp`, `/pt/compare`) is in the `/compare` section. */
export function isComparePath(path: string): boolean {
  return /^(\/[a-z]{2})?\/compare(\/|$)/.test(path);
}

/** Whether compared products may be named at `path` (see `PRODUCT_SUBJECT_SECTIONS`). */
export function mayNameComparedProducts(path: string): boolean {
  if (isComparePath(path)) return true;
  const unlocalized = path.replace(/^\/[a-z]{2}(?=\/)/, "").replace(/\.md$/, "");
  if (PAGE_INDEX_FILES.includes(path) || PAGE_INDEX_FILES.includes(unlocalized)) return true;
  return PRODUCT_SUBJECT_SECTIONS.some(
    (section) => unlocalized === section || unlocalized.startsWith(`${section}/`),
  );
}

/**
 * The competitor names `text` uses that the page at `path` may not: the
 * never-named list anywhere, and compared products outside `/compare` and the
 * sections about a named product (`mayNameComparedProducts`). Links
 * to `/compare` pages are allowed everywhere (the sitemap lists them, footers
 * link the hub), so their URLs are not scanned.
 */
export function competitorNameHits(text: string, path: string): string[] {
  const hits = COMPETITOR_NAMES.filter((name) => text.toLowerCase().includes(name));
  if (mayNameComparedProducts(path)) return hits;
  let scanned = text.replace(
    /(https:\/\/openvalens\.com)?(\/[a-z]{2})?\/compare\/[a-z0-9-]+/g,
    " ",
  );
  for (const mention of COMPARED_PRODUCT_MENTIONS) scanned = scanned.replace(mention, " ");
  return [
    ...hits,
    ...COMPARED_PRODUCTS.filter(({ pattern }) => pattern.test(scanned)).map(({ name }) => name),
  ];
}
