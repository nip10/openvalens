/**
 * `/pt/features/sleep` (#621): a mesma página que `../../en/feature-pages/sleep.ts`,
 * verificada nas mesmas fontes, com os termos da aplicação ("Sono", "Défice de
 * sono", "Profundo", "Leve").
 */
import type { FeatureText } from "../../../lib/features";

export const sleep: FeatureText = {
  name: "Sono",
  summary: "Todas as noites do seu relógio, anel ou telemóvel, com fases, médias e défice de sono.",
  title: "Registo do sono: fases, médias e défice de sono num só registo",
  description:
    "Guarde todas as noites no OpenValens: tempo a dormir, fases, média de 7 dias e défice de sono, do relógio, do Apple Health, do Health Connect ou à mão.",
  h1: "Todas as noites, num só lugar",
  lede: "O sono do seu relógio, anel ou telemóvel chega a um só registo, com as fases da última noite, a média da semana e uma tendência de 30 dias.",
  shot: {
    alt: "Sono, com a duração e as fases da última noite, médias e uma tendência de 30 dias",
    caption: "O sono na aplicação web, numa conta de demonstração sintética.",
  },
  can: [
    "Ver a última noite: tempo a dormir, da hora de deitar à hora de acordar, e o tempo em sono profundo, REM, leve e acordado.",
    "Comparar a média de 7 dias e o défice de sono com um objetivo de 8 horas.",
    "Seguir um gráfico de 30 dias e abrir uma tabela com todas as noites.",
    "Ver o oxigénio no sangue e a frequência respiratória durante a noite, quando o dispositivo os regista.",
    "Escrever uma noite à mão: hora de deitar, hora de acordar e uma nota opcional de 1 a 5.",
  ],
  how: [
    {
      title: "Dos seus dispositivos",
      text: 'Os relógios, anéis e pulseiras suportados que registam o sono sincronizam-no diretamente com a aplicação OpenValens por Bluetooth, sem a aplicação do fabricante. A aplicação para iPhone também lê o sono do Apple Health, e a de Android do Health Connect. <a href="/pt/devices">Dispositivos suportados</a>.',
    },
    {
      title: "Uma noite, um resumo",
      text: "As sestas entram no total do dia, com o sono principal à parte. Quando uma noite escrita à mão coincide com uma sincronizada, fica a do dispositivo e a outra é marcada como possível duplicado.",
    },
  ],
  privacy: [
    "O seu sono é só seu, também num espaço de trabalho partilhado.",
    "Uma aplicação de IA ligada só lê o seu sono se lhe der acesso de leitura, e só adiciona noites se também o permitir.",
    "As fases, o oxigénio no sangue e a frequência respiratória só aparecem quando o dispositivo os regista.",
  ],
  faq: [
    {
      q: "Posso registar o sono sem relógio?",
      a: "Sim. Escreva a hora de deitar, a hora de acordar e uma nota opcional, ou deixe a aplicação ler o sono do Apple Health ou do Health Connect.",
    },
    {
      q: "O que é o défice de sono no OpenValens?",
      a: "É a média do seu tempo a dormir nas últimas 7 noites comparada com um objetivo de 8 horas. É um número dos seus próprios registos.",
    },
    {
      q: "Preciso da aplicação do fabricante para ter o sono do meu relógio?",
      a: "Não, nos dispositivos que o OpenValens suporta por Bluetooth: a aplicação OpenValens sincroniza-os diretamente. Confirme o seu modelo na lista de dispositivos.",
    },
  ],
};
