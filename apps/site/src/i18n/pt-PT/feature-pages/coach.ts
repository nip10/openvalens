/**
 * `/pt/features/coach-and-ai` (#621): a mesma página que
 * `../../en/feature-pages/coach.ts`, verificada nas mesmas fontes, com os
 * termos da aplicação ("Coach", "IA neste espaço de trabalho", "Aplicações de
 * IA ligadas", "Chaves pessoais", "Revogar"). A definição pessoal de IA é
 * descrita sem o nome da aplicação, que as regras de redação não deixam usar.
 */
import type { FeatureText } from "../../../lib/features";

export const coach: FeatureText = {
  name: "Coach e aplicações de IA",
  summary:
    "Uma conversa com IA opcional sobre os seus registos, e aplicações de IA que liga por MCP. Desligado por predefinição.",
  title: "Coach e aplicações de IA: IA nos seus registos, desligada por predefinição",
  description:
    "Pergunte ao Coach sobre os seus registos, ou ligue o Claude, o ChatGPT ou outro cliente MCP. Desligado por predefinição; escolhe o que cada um pode ler.",
  h1: "IA nos seus registos, só se a ativar",
  lede: "Pergunte ao Coach o que mudou nos seus registos, ou deixe uma aplicação de IA que já usa lê-los e adicionar entradas, com as permissões que escolher.",
  shot: {
    alt: "As definições do OpenValens na aplicação web, com o Coach e a IA entre as secções",
    caption: "As definições na aplicação web: o Coach e a IA têm secções próprias.",
  },
  can: [
    "Conversar com o Coach sobre as suas análises, frequência cardíaca, passos, sono, peso e composição corporal, suplementos, objetivos e um resumo da cronologia.",
    "Deixar o Coach ler os totais de nutrição, os acompanhamentos ou o registo de dor só se ativar cada um deles.",
    "Ligar o claude.ai, o ChatGPT, o Claude Code ou outro cliente MCP ao seu registo, com início de sessão ou uma chave pessoal.",
    "Escolher o que cada aplicação pode ler, e se pode adicionar entradas como água, treinos, sono ou doses de suplementos.",
    "Rever as refeições e os resultados de análises que uma aplicação envia como rascunhos antes de entrarem no seu registo.",
    "Ver o que cada aplicação adicionou, eliminar tudo o que uma aplicação escreveu e revogá-la a qualquer momento.",
  ],
  how: [
    {
      title: "Três interruptores",
      text: "A IA está desligada por predefinição. O servidor precisa de um fornecedor de IA, o proprietário ativa a IA no espaço de trabalho, e cada pessoa ativa a IA para si.",
    },
    {
      title: "O modelo que escolher",
      text: "No seu próprio servidor, o Coach funciona com a Anthropic ou qualquer serviço compatível com OpenAI, incluindo um modelo no seu próprio computador. No Cloud funciona com o Azure OpenAI (Microsoft), com um limite mensal de utilização por pessoa.",
    },
    {
      title: "Lê, nunca escreve",
      text: 'O Coach lê os seus registos através de ferramentas e não altera nada. As aplicações de IA ligadas funcionam por MCP, o protocolo aberto para ferramentas de IA. <a href="/pt/ai-apps">Como ligar uma aplicação de IA</a>.',
    },
  ],
  privacy: [
    "Os dados do ciclo e as fotografias de progresso nunca são partilhados, nem com o Coach nem com nenhuma aplicação de IA ligada. As suas notas nunca são enviadas ao Coach.",
    "As suas conversas com o Coach são só suas, também num espaço de trabalho partilhado.",
    "Só o proprietário do espaço de trabalho pode ligar aplicações de IA, porque um espaço de trabalho guarda os registos de uma pessoa. Quando uma aplicação de IA tem os seus dados, aplicam-se os termos dela.",
    "Não é aconselhamento médico e pode estar errado.",
  ],
  faq: [
    {
      q: "A IA está ligada por predefinição?",
      a: "Não. O Coach precisa de um fornecedor de IA no servidor, do interruptor do proprietário e do seu próprio consentimento. As aplicações de IA ligadas precisam que ligue cada uma.",
    },
    {
      q: "Posso usar um modelo local?",
      a: "Sim, no seu próprio servidor: o Coach funciona com qualquer serviço compatível com OpenAI, como um modelo a correr no seu próprio computador.",
    },
    {
      q: "Uma aplicação de IA ligada pode alterar os meus registos?",
      a: "Só se o permitir. Por omissão só lê; cada tipo de entrada que pode adicionar é uma permissão à parte, as refeições e os resultados de análises chegam como rascunhos que confirma, e uma aplicação só pode eliminar o que escreveu.",
    },
  ],
};
