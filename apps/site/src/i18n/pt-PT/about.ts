/** `/pt/about` (#595): `/about` in pt-PT. The legal pages exist in English only. */
import type { Article } from "../article";
import { CLOUD_PRICES, CONTACT_EMAIL, GITHUB_URL, LEGAL_ENTITY, LICENSE_URL } from "../../lib/site";

export const about: Article = {
  title: "Sobre o OpenValens: quem o faz, onde corre e como é financiado",
  description:
    "Quem desenvolve o OpenValens, onde está alojado o Cloud, como é financiado, a licença, como nos contactar e os projetos e fontes públicas em que assenta.",
  eyebrow: "Sobre",
  heading: "Sobre o OpenValens",
  crumb: "Sobre",
  byline: true,
  intro: [
    {
      p: `O OpenValens é um registo de saúde privado e de código aberto. É desenvolvido pela ${LEGAL_ENTITY}, uma empresa registada em Portugal que gere o OpenValens Cloud, e desenvolvido de forma aberta no <a href="${GITHUB_URL}">GitHub</a>.`,
    },
  ],
  sections: [
    {
      id: "who",
      heading: "Quem desenvolve o OpenValens?",
      blocks: [
        {
          p: `A ${LEGAL_ENTITY} gere o OpenValens Cloud e é responsável por ele nos termos dos <a href="/terms" hreflang="en">termos</a> e da <a href="/privacy" hreflang="en">política de privacidade</a> (disponíveis em inglês). O projeto é mantido no GitHub por <a href="https://github.com/nip10">nip10</a>. Qualquer pessoa pode ler o código, comunicar um problema ou propor uma alteração; o <a href="${GITHUB_URL}/blob/main/CONTRIBUTING.md">guia de contribuição</a> explica como.`,
        },
      ],
    },
    {
      id: "hosting",
      heading: "Onde corre o OpenValens Cloud?",
      blocks: [
        {
          p: 'Na UE. O Cloud corre em servidores da netcup GmbH em Nuremberga, na Alemanha, com a base de dados, o armazenamento de ficheiros e as cópias de segurança. Os prestadores de serviços que tratam dados pessoais, e o que cada um recebe, estão na página dos <a href="/subprocessors" hreflang="en">subcontratantes</a> (em inglês). Se alojar o OpenValens no seu servidor, os seus registos ficam no servidor que escolher.',
        },
      ],
    },
    {
      id: "funding",
      heading: "Como é financiado o OpenValens?",
      blocks: [
        {
          p: `Pelas subscrições do OpenValens Cloud: ${CLOUD_PRICES.monthly.labelPt} ou ${CLOUD_PRICES.yearly.labelPt}, IVA incluído, pagas pelo proprietário do espaço de trabalho. Não há anúncios, e os seus registos nunca são vendidos nem usados para publicidade. Alojar o software no seu servidor é gratuito.`,
        },
      ],
    },
    {
      id: "licence",
      heading: "Qual é a licença?",
      blocks: [
        {
          p: `A GNU Affero General Public License, versão 3.0 ou posterior (<a href="${LICENSE_URL}">LICENSE</a>), com uma <a href="${GITHUB_URL}/blob/main/LICENSE-APP-STORE">permissão para as lojas de aplicações</a> para que as aplicações móveis possam ser publicadas nas lojas. O Cloud corre o mesmo código. O nome e o logótipo OpenValens estão abrangidos pela <a href="${GITHUB_URL}/blob/main/TRADEMARK.md">política de marca</a>.`,
        },
      ],
    },
    {
      id: "contact",
      heading: "Como nos contactar?",
      blocks: [
        {
          ul: [
            `Envie um email para <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>, também para pedidos de privacidade. Respondemos em dias úteis (<a href="/pt/support">suporte</a>).`,
            `Comunique um erro, ou uma afirmação errada neste site, nas <a href="${GITHUB_URL}/issues">issues do GitHub</a>.`,
            `Comunique uma vulnerabilidade em privado, como descreve a <a href="${GITHUB_URL}/blob/main/SECURITY.md">política de segurança</a>.`,
          ],
        },
      ],
    },
    {
      id: "credits",
      heading: "Em que assenta o OpenValens?",
      blocks: [
        { p: "O OpenValens assenta no trabalho destes projetos e organismos públicos:" },
        {
          ul: [
            'O <a href="https://gadgetbridge.org/">Gadgetbridge</a>, a aplicação livre e de código aberto para wearables: a maior parte dos protocolos Bluetooth que a aplicação OpenValens fala vem dele.',
            'A <a href="https://fdc.nal.usda.gov/">USDA FoodData Central</a> e o <a href="https://world.openfoodfacts.org/">Open Food Facts</a>: os catálogos de alimentos do diário de refeições.',
            'O <a href="https://wger.de/">wger</a>: o catálogo público de exercícios e as respetivas imagens.',
            'As autoridades de saúde pública cujas orientações publicadas a aplicação mostra, com a fonte indicada e sem alterações: a <a href="https://www.uspreventiveservicestaskforce.org/">US Preventive Services Task Force</a> (USPSTF), o <a href="https://www.nhs.uk/">NHS England</a> e a <a href="https://www.dgs.pt/">Direção-Geral da Saúde</a> (DGS) de Portugal.',
            'A <a href="https://www.efsa.europa.eu/">EFSA</a> e as <a href="https://www.nationalacademies.org/">US National Academies</a> (NASEM): os valores de referência de nutrientes por trás dos objetivos nutricionais opcionais.',
          ],
        },
        {
          p: 'A forma como verificamos o que este site diz está na <a href="/pt/editorial-policy">política editorial</a>.',
        },
      ],
    },
  ],
};
