/**
 * `/pt/features/cycle-tracking` (#621): a mesma página que
 * `../../en/feature-pages/cycle.ts`, verificada nas mesmas fontes, com os
 * termos da aplicação ("Ciclo", "Registar um período", "Fluxo", "Perdas
 * ligeiras", "Fase lútea estimada", "Desligar e apagar").
 */
import type { FeatureText } from "../../../lib/features";

export const cycle: FeatureText = {
  name: "Registo do ciclo",
  summary: "Registo do período desligado por predefinição, só seu e nunca partilhado com IA.",
  title: "Registo do ciclo menstrual privado, nunca partilhado com IA",
  description:
    "Registe períodos e fluxo no OpenValens, desligado até o ativar. Os dados do ciclo ficam só seus, fora da IA, do Coach, da partilha e das exportações clínicas.",
  h1: "Um registo do ciclo que fica só seu",
  lede: "Registe os seus períodos e o fluxo, veja o histórico dos ciclos e saiba que mais ninguém, nem nenhuma IA, os pode ler.",
  can: [
    "Registar o início e o fim de um período, o fluxo (perdas ligeiras, ligeiro, moderado ou abundante) e uma nota.",
    "Tocar num dia da faixa do ciclo para o registar.",
    "Ver o dia do ciclo de hoje, os ciclos anteriores com a sua duração e o intervalo dos mais recentes.",
    "Ver uma fase lútea estimada, contada para trás a partir do período seguinte registado, marcada como de baixa confiança.",
    "Desligar as estimativas se usar contraceção hormonal ou não tiver um ciclo natural.",
    "Desligar o registo do ciclo e apagar todos os períodos registados, num só passo.",
  ],
  how: [
    {
      title: "Um consentimento próprio",
      text: "O registo do ciclo está desligado por predefinição e tem um consentimento próprio, separado de todas as outras definições. Ao desligá-lo, os seus períodos são apagados em todos os espaços de trabalho.",
    },
    {
      title: "Conta o que regista",
      text: "O OpenValens conta a partir dos períodos que regista. Nada na aplicação estima a ovulação, uma janela fértil ou dias seguros, e nada altera as suas calorias ou objetivos.",
    },
  ],
  privacy: [
    "<strong>Só seu:</strong> os proprietários e os outros membros do espaço de trabalho não veem nada.",
    "<strong>Nunca partilhado com IA:</strong> o Coach não o lê, e as aplicações de IA ligadas nunca lhe chegam. O servidor di-lo a cada aplicação ligada, e um teste automático confirma que nenhum código das aplicações de IA lê dados do ciclo.",
    "Fica fora das exportações clínicas, do Telegram, do e-mail e da análise de utilização. A sua exportação completa inclui-o, como a sua cópia.",
    "A aplicação ainda não lê períodos do Apple Health nem do Health Connect.",
  ],
  faq: [
    {
      q: "O ChatGPT ou o Claude podem ler os meus dados do ciclo no OpenValens?",
      a: "Não. Os dados do ciclo nunca ficam disponíveis para aplicações de IA ligadas, seja qual for o acesso que lhes der, e o Coach também não os lê.",
    },
    {
      q: "O proprietário do espaço de trabalho vê os meus períodos?",
      a: "Não. O registo do ciclo é só de quem o regista. Os proprietários e os outros membros do espaço de trabalho não veem nada.",
    },
    {
      q: "O OpenValens indica os meus dias férteis?",
      a: "Não. Mostra os períodos registados, a duração dos ciclos e uma fase lútea estimada marcada como de baixa confiança, e nada sobre ovulação ou fertilidade.",
    },
  ],
};
