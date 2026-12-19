/**
 * `/pt/features/dashboard-and-timeline` (#621): a mesma página que
 * `../../en/feature-pages/dashboard.ts`, verificada nas mesmas fontes, com os
 * termos da aplicação ("Painel de controlo", "Hoje até agora", "Cronologia",
 * "Pontuações", "Índice de prontidão", "Não é útil").
 */
import type { FeatureText } from "../../../lib/features";

export const dashboard: FeatureText = {
  name: "Painel, cronologia e pontuações",
  summary:
    "O dia de hoje num relance, o que mudou face ao habitual, todos os registos por dia e um índice de prontidão experimental.",
  title: "Painel de saúde e cronologia: o que mudou nos seus registos",
  description:
    "O painel do OpenValens mostra o dia de hoje, as tendências e o que mudou face ao seu habitual, por regras fixas; a cronologia lista todos os registos por dia.",
  h1: "Hoje, o que mudou e todos os dias antes",
  lede: "O painel de controlo mostra o dia de hoje e como os últimos dias se comparam com o seu habitual; a cronologia lista tudo o que registou, dia a dia.",
  shot: {
    alt: "O painel de controlo do OpenValens com os mosaicos de sono, passos, frequência cardíaca e peso sobre um gráfico de peso de 90 dias",
    caption:
      "O painel de controlo na aplicação web, numa conta de demonstração sintética; escuro quando o seu sistema o está.",
  },
  can: [
    "Ver o dia até agora: sono, passos, refeições e água, e depois os mosaicos de sono, passos, frequência cardíaca em repouso e peso.",
    "Ler notas curtas sobre o que mudou no seu sono, frequência cardíaca em repouso, passos, tendência do peso ou num acompanhamento, face ao seu habitual.",
    "Marcar uma nota como “Não é útil” para esconder esse tipo durante 30 dias.",
    "Percorrer a cronologia dia a dia, filtrá-la por tipo ou origem, pesquisá-la ou saltar para um dia (aplicação web).",
    "Ver que entradas uma aplicação de IA ligada adicionou, marcadas com o nome da aplicação.",
    "Consultar o índice de prontidão, um número experimental feito com o seu sono, frequência cardíaca em repouso e passos face aos seus últimos 28 dias.",
  ],
  how: [
    {
      title: "Regras fixas, sem IA",
      text: "As notas sobre o que mudou vêm de regras documentadas e com versão, não de IA. Uma nota precisa de 14 dias de histórico e de dados em 5 dos últimos 7 dias, e é calculada de novo de cada vez, sem ser guardada.",
    },
    {
      title: "A sua própria referência",
      text: "As notas e o índice de prontidão comparam-no com o seu próprio habitual. As comparações com valores de referência publicados ficam desligadas até as ativar. O índice de prontidão também funciona sem dispositivo, com o sono e os passos escritos à mão.",
    },
  ],
  privacy: [
    "As notas dizem “diferente do seu habitual”, nunca o que isso significa para a sua saúde.",
    "O índice de prontidão está marcado como experimental e não validado, e nunca é juntado numa pontuação única de saúde.",
    "As notas e o índice de prontidão não aparecem a quem indicou ter menos de 18 anos.",
    "Uma aplicação de IA ligada só vê contagens da cronologia, nunca os títulos nem as notas.",
  ],
  faq: [
    {
      q: "É uma IA que escreve as notas do painel?",
      a: "Não. Vêm de regras fixas e com versão, que comparam os seus últimos dias com o seu habitual. Com a IA ativada, uma nota pode oferecer uma ligação para perguntar ao Coach.",
    },
    {
      q: "O que é o índice de prontidão?",
      a: "Um número experimental que compara o seu sono, frequência cardíaca em repouso e passos, e opcionalmente a VFC e o humor, com as suas medianas dos 28 dias anteriores.",
    },
    {
      q: "Posso ver tudo o que registei num dia?",
      a: "Sim. A cronologia lista todos os registos por dia, e na aplicação web pode saltar para uma data, filtrar por tipo e pesquisar.",
    },
  ],
};
