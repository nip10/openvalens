/**
 * `/pt/features/workspaces-and-family` (#621): a mesma página que
 * `../../en/feature-pages/workspaces.ts`, verificada nas mesmas fontes, com os
 * termos da aplicação ("Espaço de trabalho", "Partilha", "Convites",
 * "Proprietário", "Membro"). Não há papel de visualizador.
 */
import type { FeatureText } from "../../../lib/features";

export const workspaces: FeatureText = {
  name: "Espaços de trabalho e família",
  summary:
    "Convide a família ou o seu parceiro para o seu espaço de trabalho por e-mail; o que é privado continua privado.",
  title: "Partilhar o registo de saúde com a família: espaços e convites",
  description:
    "Convide a família para o seu espaço de trabalho OpenValens por e-mail. Ciclo, medições privadas, fotografias e conversas com o Coach ficam só de cada pessoa.",
  h1: "Partilhe o seu registo com quem escolher",
  lede: "Um espaço de trabalho guarda o registo de saúde de uma pessoa. Convide a família ou o seu parceiro por e-mail, e cada pessoa mantém privado o que é privado.",
  can: [
    "Convidar alguém por e-mail como membro, ou como outro proprietário, depois de uma confirmação.",
    "Ver quem está no espaço de trabalho e remover alguém; perde o acesso de imediato.",
    "Aceitar um convite por e-mail, ou em Partilha ou Convites na aplicação.",
    "Usá-lo na aplicação web e nas aplicações para iPhone e Android.",
    "No Cloud, os membros convidados ficam cobertos pelo plano do proprietário: só o proprietário paga.",
  ],
  how: [
    {
      title: "Dois papéis",
      text: "Os proprietários têm controlo total, incluindo convidar e remover pessoas e eliminar dados. Os membros veem o registo do espaço de trabalho, mas não lhe podem adicionar entradas. Não há um papel de visualizador à parte.",
    },
    {
      title: "Convites",
      text: "A pessoa convidada precisa de uma conta OpenValens com o e-mail confirmado. Um convite expira ao fim de 2 dias. Se o servidor não conseguir enviar e-mails, o convite fica guardado na mesma, pronto a aceitar na aplicação.",
    },
  ],
  privacy: [
    "Só de cada pessoa, também para os proprietários: os dados do ciclo, as medições privadas e as fotografias de progresso, as conversas com o Coach e os acompanhamentos que não partilhar.",
    "Os membros não veem os treinos, o sono nem as medidas corporais do proprietário. Os passos, a frequência cardíaca e os outros sinais vitais pertencem ao espaço de trabalho.",
    "Só o proprietário vê os cuidados preventivos e pode ligar aplicações de IA, porque o espaço de trabalho guarda o registo dele.",
    "Se o plano Cloud do proprietário terminar, o espaço de trabalho fica só de consulta, e a exportação e a eliminação continuam a funcionar.",
  ],
  faq: [
    {
      q: "A minha família pode usar o OpenValens em conjunto?",
      a: "Sim. O proprietário do espaço de trabalho convida as pessoas por e-mail. No Cloud só o proprietário paga, e os membros convidados ficam cobertos.",
    },
    {
      q: "O que vê um membro?",
      a: "O registo de saúde do proprietário, exceto os treinos, o sono e as medidas corporais dele, e tudo o que é privado: os dados do ciclo, as medições privadas, as fotografias de progresso, as conversas com o Coach e os acompanhamentos que não partilha.",
    },
    {
      q: "Há um papel só de consulta?",
      a: "Não. Há proprietários e membros; os membros já não podem adicionar entradas ao registo do proprietário.",
    },
  ],
};
