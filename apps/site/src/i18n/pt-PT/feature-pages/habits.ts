/**
 * `/pt/features/supplements-and-habits` (#621): a mesma página que
 * `../../en/feature-pages/habits.ts`, verificada nas mesmas fontes, com os
 * termos da aplicação ("Suplementos", "Medicamentos", "Tomado", "Objetivos",
 * "Ideias de objetivos", "Acompanhamentos").
 */
import type { FeatureText } from "../../../lib/features";

export const habits: FeatureText = {
  name: "Suplementos, objetivos e acompanhamentos",
  summary:
    "As doses de suplementos que toma, objetivos com sequências e acompanhamentos seus para tudo o resto.",
  title: "Registo de suplementos, objetivos e hábitos num só registo",
  description:
    "Registe doses de suplementos e medicamentos, defina objetivos de sono, água, treinos ou peso, e crie acompanhamentos para o humor, a sauna ou outra coisa.",
  h1: "Suplementos, objetivos e os hábitos que acompanha",
  lede: "Guarde os suplementos que toma e quando, defina objetivos sobre os seus próprios registos e acompanhe tudo o resto com um acompanhamento à sua medida.",
  can: [
    "Listar suplementos e medicamentos com a dose, a forma e o horário: manhã, almoço, jantar, antes de dormir ou dias de treino.",
    "Marcar uma dose como tomada, registar outra, e corrigir ou remover uma, com o histórico da semana.",
    "Definir objetivos de sono, água, treinos, peso, um suplemento ou um acompanhamento: uma meta, um objetivo recorrente, uma média móvel ou uma sequência.",
    "Começar por ideias de objetivos feitas a partir dos seus últimos 28 dias, como o seu sono ou a sua água habituais.",
    "Criar acompanhamentos que contam um número, uma escala de 1 a 5, sim ou não, ou uma duração, ou começar por modelos como humor, sauna ou meditação.",
    "Levar as sessões de mindfulness do Apple Health ou do Health Connect para um acompanhamento.",
  ],
  how: [
    {
      title: "Os dias sem dados ficam desconhecidos",
      text: "Um objetivo conta o que está nos seus registos. Um dia sem dados fica desconhecido, não a zero, e pode pausar um objetivo e retomá-lo.",
    },
    {
      title: "Lembretes que escolhe",
      text: "Os lembretes dos suplementos chegam por Telegram ou e-mail, só se ligar o Telegram ou ativar os lembretes diários por e-mail. Os objetivos e os acompanhamentos não enviam notificações.",
    },
  ],
  privacy: [
    "Os objetivos e os registos das doses são só seus. Um acompanhamento é privado, a não ser que o partilhe com o espaço de trabalho.",
    "Cada acompanhamento tem o seu interruptor para o Coach e as aplicações de IA ligadas; começa desligado no humor e no stress.",
    "A sua lista de suplementos pertence ao espaço de trabalho, por isso os membros de um espaço partilhado veem-na.",
    "Pode ter até 50 acompanhamentos ativos.",
  ],
  faq: [
    {
      q: "O OpenValens lembra-me de tomar os suplementos?",
      a: "Sim, por Telegram ou e-mail, se ligar o Telegram ou ativar os lembretes diários por e-mail. Não há notificações push para os suplementos.",
    },
    {
      q: "Posso acompanhar o meu humor?",
      a: "Sim, com um acompanhamento de humor numa escala de 1 a 5. A nota é sua, e o Coach e as aplicações de IA não a leem a não ser que o ative nesse acompanhamento.",
    },
    {
      q: "Como funcionam as sequências dos objetivos?",
      a: "Um objetivo de sequência conta os dias seguidos que o cumprem, a partir dos seus registos ou de um registo diário, e mostra a sequência atual e a melhor.",
    },
  ],
};
