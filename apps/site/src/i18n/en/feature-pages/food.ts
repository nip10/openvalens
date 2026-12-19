/**
 * `/features/food-diary` (#621). Checked against: `packages/nutrition/src/local-day.ts`
 * (meal slots), `packages/nutrition/src/nutrients.ts` (core nutrients, unknown
 * never 0), `docs/self-hosting/food-catalogs.md` (USDA FoodData Central and
 * Open Food Facts imports, opt-in on a new server; live barcode lookup off by
 * default), `docs/nutrition-parity.md` (barcode on web and mobile, custom
 * foods, favourites, copy a day), `packages/nutrition/src/templates.ts` and
 * `apps/native/components/nutrition-template-panel.tsx` (saved meals and
 * recipes, mobile only), `docs/food-drafts.md` (described meals and AI-app
 * drafts you confirm), `docs/nutrition-targets.md` (targets you set),
 * `docs/micronutrients.md` (8 nutrients, EFSA or NASEM) and
 * `docs/plain-water-backend.md`.
 */
import type { FeatureText } from "../../../lib/features";

export const food: FeatureText = {
  name: "Food diary",
  summary:
    "Meals from the USDA and Open Food Facts catalogs or a barcode, with nutrients and your own targets.",
  title: "Food diary with USDA and Open Food Facts: barcodes, nutrients, targets",
  description:
    "Log meals in OpenValens from the USDA FoodData Central and Open Food Facts catalogs or a barcode, with energy, macros, fibre and targets you set.",
  h1: "A food diary that shows where each number comes from",
  lede: "Log breakfast, lunch, dinner and snacks from open food catalogs or a barcode, and see each day’s energy and nutrients against targets you set.",
  shot: {
    alt: "Meal diary, with today’s energy, protein, carbohydrate, fat and fibre totals",
    caption: "The meal diary in the web app, from a synthetic demo account.",
  },
  can: [
    "Search the USDA FoodData Central and Open Food Facts catalogs, and your own custom foods.",
    "Scan a barcode with the phone’s camera, or in a browser that supports it, or type the number.",
    "See energy, protein, carbohydrate, fat, saturated fat, fibre, sugars, sodium and salt by meal and by day.",
    "Set your own targets for any of them, as a minimum, a maximum or both.",
    "Keep favourites, copy a day and, in the phone app, save meals and recipes.",
    "Turn on optional cards for plain water, caffeine and alcohol, and a summary of 8 micronutrients.",
  ],
  how: [
    {
      title: "Every food shows its source",
      text: "Each catalog result shows where it comes from and its licence notice, and a logged food keeps that copy. A nutrient the catalog doesn’t list is kept as unknown, never as zero.",
    },
    {
      title: "Drafts you confirm",
      text: "Describe a meal in words, or let a connected AI app send a meal, and it becomes a draft. Nothing is logged until you match and confirm each item.",
    },
    {
      title: "Targets you choose",
      text: "Nothing changes a target by itself. An optional weekly check-in can propose a change, which you accept or ignore. Micronutrient reference values come from EFSA or NASEM, whichever you pick.",
    },
  ],
  privacy: [
    "Your diary is yours. A connected AI app reads daily nutrition averages only with its own nutrition permission, and Coach only with a separate nutrition consent.",
    "On your own server, the food catalogs are an optional download, so search finds only your custom foods until you add them. Live barcode lookup at Open Food Facts is off until the operator turns it on, and sends only the barcode.",
    "Custom foods can’t hold micronutrient values yet, and a recipe’s nutrients are entered per serving, not calculated.",
    "A hide-numbers mode hides every intake and target figure.",
  ],
  faq: [
    {
      q: "Which food databases does OpenValens use?",
      a: "USDA FoodData Central (Foundation, SR Legacy and Branded foods) and Open Food Facts, plus the custom foods you create. Every result shows its source.",
    },
    {
      q: "Can I scan barcodes?",
      a: "Yes. The iPhone and Android apps scan with the camera, and the web app does too in browsers that support barcode reading; otherwise you type the number.",
    },
    {
      q: "Does OpenValens set my calorie target for me?",
      a: "No. You set your targets. An optional weekly check-in can propose a change, and it only applies if you accept it.",
    },
  ],
};
