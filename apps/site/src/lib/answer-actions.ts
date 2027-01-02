/** Build-time next steps after an article's opening answer. No visitor data. */
import { fileURLToPath } from "node:url";
import type { SatteriProcessorOptions } from "@astrojs/markdown-satteri";
import type { Element } from "hast";
import { cloudOffer, localHref, UI } from "../i18n";
import { learnFileParts, type LearnCategory } from "./learn";
import { signupUrl, type Locale } from "./site";

function link(href: string, label: string): Element {
  return {
    type: "element",
    tagName: "a",
    properties: { href },
    children: [{ type: "text", value: label }],
  };
}

function learnAction(locale: Locale, folder: string, slug: string): Element {
  const pt = locale === "pt";
  const categories: Record<LearnCategory, string> = {
    devices: pt
      ? "Confirme o modelo e o telemóvel antes de experimentar."
      : "Check your model and phone before starting a trial.",
    wearables: pt
      ? "Veja que registos o seu dispositivo pode sincronizar."
      : "Check which records your device can sync.",
    labs: pt
      ? "Guarde e compare os resultados com as unidades do boletim."
      : "Keep and compare results in the units on your report.",
    nutrition: pt
      ? "Guarde refeições e nutrientes no seu diário alimentar."
      : "Keep a food diary with meals and nutrients.",
    data: pt
      ? "Veja o que pode importar e como guardar uma cópia."
      : "See what you can import and how to keep a copy.",
    privacy: pt
      ? "Veja o que fica guardado e quem tem acesso."
      : "See what’s stored and who can access it.",
    ai: pt
      ? "Escolha que registos a sua aplicação de IA pode ler."
      : "Choose the records your AI app can read.",
    prevention: pt
      ? "Guarde as datas das suas consultas e exames."
      : "Keep a record of your checkups and appointments.",
  };
  const links: Element[] = [];
  if (folder === "devices" || folder === "wearables") {
    const hub = slug.includes("huawei")
      ? "/huawei"
      : slug.includes("mi-band")
        ? "/mi-band"
        : slug.includes("mi-fitness")
          ? "/xiaomi"
          : slug.includes("garmin")
            ? "/garmin"
            : slug.includes("amazfit")
              ? "/amazfit"
              : "";
    links.push(
      link(
        localHref(`/devices${hub}${hub ? "#models" : ""}`, locale),
        pt ? "Verificar compatibilidade" : "Check compatibility",
      ),
    );
  } else if (folder === "data") {
    links.push(
      link(
        localHref("/features/import-and-export", locale),
        pt ? "Importar e exportar" : "Import and export",
      ),
    );
  } else if (folder === "privacy") {
    links.push(link("/privacy", pt ? "Privacidade (em inglês)" : "Privacy policy"));
  }
  links.push(link(signupUrl("learn", locale), UI[locale].trial));
  return {
    type: "element",
    tagName: "aside",
    properties: { className: ["answer-action"] },
    children: [
      { type: "text", value: `OpenValens Cloud · ${categories[folder as LearnCategory]}` },
      { type: "element", tagName: "div", properties: { className: ["actions"] }, children: links },
    ],
  };
}

/** Pilot only in the two Mi Fitness export guides. No file or upload field. */
function exportAction(locale: Locale): Element {
  const pt = locale === "pt";
  return {
    type: "element",
    tagName: "details",
    properties: { className: ["record-example"] },
    children: [
      {
        type: "element",
        tagName: "summary",
        properties: {},
        children: [
          {
            type: "text",
            value: pt
              ? "Como guardar os próximos passos no OpenValens Cloud"
              : "How to keep future steps in OpenValens Cloud",
          },
        ],
      },
      {
        type: "element",
        tagName: "div",
        properties: {},
        children: [
          {
            type: "element",
            tagName: "strong",
            properties: {},
            children: [
              {
                type: "text",
                value: pt
                  ? "Exemplo fictício · 12 de maio · 6 240 passos"
                  : "Synthetic example · 12 May · 6,240 steps",
              },
            ],
          },
          {
            type: "element",
            tagName: "p",
            properties: {},
            children: [
              {
                type: "text",
                value: pt
                  ? "Guarde a exportação como cópia. O Cloud não importa este ficheiro. Pode sincronizar novos passos de uma pulseira compatível por Bluetooth com a chave de emparelhamento."
                  : "Keep the export as a backup. Cloud can’t import this file. You can sync new steps from a compatible band over Bluetooth with its pairing key.",
              },
            ],
          },
          {
            type: "element",
            tagName: "div",
            properties: { className: ["actions"] },
            children: [
              link(
                localHref("/devices/xiaomi#models", locale),
                pt ? "Verificar compatibilidade" : "Check compatibility",
              ),
              link(signupUrl("export-mi-fitness", locale), UI[locale].trial),
            ],
          },
        ],
      },
    ],
  };
}

/** Prices in Learn cost tables use the same published amounts as the site. */
export const learnPricesPlugin: NonNullable<SatteriProcessorOptions["mdastPlugins"]>[number] = ({
  fileURL,
}) => {
  const article = fileURL?.protocol === "file:" && learnFileParts(fileURLToPath(fileURL));
  if (!article) return null;
  return {
    name: "openvalens-learn-prices",
    text(node, ctx) {
      if (node.value.includes("{{cloud-price}}")) {
        ctx.setField(
          node,
          "value",
          node.value.replaceAll("{{cloud-price}}", cloudOffer(article.locale).prices),
        );
      }
    },
  };
};

// A Markdown plugin places the action after the actual answer, even when
// the description is just a search preview. Never interrupt a list or quote.
export const answerActionsPlugin: NonNullable<SatteriProcessorOptions["hastPlugins"]>[number] = ({
  fileURL,
}) => {
  if (fileURL?.protocol !== "file:") return null;
  const file = fileURLToPath(fileURL).replaceAll("\\", "/");
  const learn = learnFileParts(file);
  const action = learn
    ? learnAction(learn.locale, learn.folder, learn.slug)
    : file.endsWith("/docs/help/export/mi-fitness.md")
      ? exportAction("en")
      : file.endsWith("/src/content/pt/export/mi-fitness.md")
        ? exportAction("pt")
        : null;
  if (!action) return null;
  let added = false;
  return {
    name: "openvalens-answer-actions",
    element: {
      filter: ["p"],
      visit(node, ctx) {
        if (added || ctx.parent(node).type !== "root") return;
        ctx.insertAfter(node, action);
        added = true;
      },
    },
  };
};
