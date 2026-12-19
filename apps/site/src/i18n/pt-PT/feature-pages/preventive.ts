/**
 * `/pt/features/preventive-care` (#621): a mesma página que
 * `../../en/feature-pages/preventive.ts`, verificada nas mesmas fontes, com os
 * termos da aplicação ("Cuidados preventivos", "Não mostrados para si").
 * "Rastreio" é o nome que a DGS e a aplicação dão a um programa.
 */
import type { FeatureText } from "../../../lib/features";

export const preventive: FeatureText = {
  name: "Cuidados preventivos",
  summary:
    "Consultas e rastreios que as autoridades de saúde pública publicam para a sua idade, nos EUA, em Inglaterra ou em Portugal.",
  title: "Cuidados preventivos por idade: EUA, Inglaterra e Portugal",
  description:
    "Os rastreios e as consultas que a USPSTF, o NHS em Inglaterra e a DGS em Portugal publicam para a sua idade e sexo, com fontes, datas e lembretes opcionais.",
  h1: "As consultas que as autoridades de saúde pública publicam para si",
  lede: "Escolha a sua região e o OpenValens lista os rastreios e as consultas que a autoridade publica para o seu escalão etário e sexo, cada um com a fonte e a data.",
  can: [
    "Ver as orientações para os EUA (USPSTF), Inglaterra (programas de rastreio do NHS) ou Portugal (DGS).",
    "Ler o grau de cada item tal como a autoridade o indica, com a fonte, a data de publicação e a ligação.",
    "Registar a data em que fez algo pela última vez e definir a próxima data.",
    "Ativar um lembrete para essa data, por notificação push ou e-mail.",
    "Responder “Decidido: sim, não ou mais tarde” nos itens que a autoridade deixa a si e ao seu médico.",
    "Ver os itens que não se aplicam a si, em “Não mostrados para si”.",
  ],
  how: [
    {
      title: "Quatro dados, nada deduzido",
      text: "A lista usa a sua região, o seu escalão etário, o seu sexo e as respostas que der às perguntas de que um item precisa, como se alguma vez fumou. Não lê mais nada do seu registo.",
    },
    {
      title: "As suas datas, sem contagem decrescente",
      text: "Só é sugerida uma próxima data quando a fonte indica um único intervalo, e só se aplica se a aceitar. O OpenValens nunca diz que algo está em atraso.",
    },
    {
      title: "Lembretes discretos",
      text: "O texto de um lembrete nunca nomeia o item, e recebe no máximo uma notificação push por dia e um e-mail por semana.",
    },
  ],
  privacy: [
    "Os cuidados preventivos são para adultos, e só o proprietário do espaço de trabalho, de quem é o registo, os vê.",
    "As aplicações de IA ligadas não têm acesso a eles, e a lista não passa por nenhuma IA.",
    "Cada item diz que é uma orientação geral de saúde pública que pode não se aplicar a si. Fale com o seu médico sobre os seus cuidados.",
    "Para Portugal, a lista tem por agora um item, o rastreio do cancro do colo do útero. As vacinas, a Escócia, o País de Gales e a Irlanda do Norte ainda não estão incluídos.",
  ],
  faq: [
    {
      q: "Que países abrange o OpenValens?",
      a: "Os Estados Unidos (USPSTF), Inglaterra (programas de rastreio do NHS) e Portugal (DGS). Escolhe a sua região no seu perfil.",
    },
    {
      q: "O OpenValens usa as minhas análises para sugerir exames?",
      a: "Não. A lista só lê a sua região, o escalão etário, o sexo e as respostas que der. Nunca lê o valor de uma análise.",
    },
    {
      q: "Posso receber um lembrete?",
      a: "Sim. Defina a próxima data e ative um lembrete por notificação push ou e-mail. O texto do lembrete não nomeia o item.",
    },
  ],
};
