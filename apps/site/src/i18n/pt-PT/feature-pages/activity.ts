/**
 * `/pt/features/activity-and-workouts` (#621): a mesma página que
 * `../../en/feature-pages/activity.ts`, verificada nas mesmas fontes, com os
 * termos da aplicação ("Atividade", "Treinos", "Rotinas", "Recordes pessoais",
 * "Pontos de esforço", "Biblioteca de exercícios").
 */
import type { FeatureText } from "../../../lib/features";

export const activity: FeatureText = {
  name: "Atividade e treinos",
  summary:
    "Passos e distância dos seus dispositivos, e um registo de treinos com séries, rotinas e recordes.",
  title: "Registo de atividade e treinos: passos, séries, rotinas e recordes",
  description:
    "Passos, calorias ativas e distância dos seus dispositivos, e um registo de treinos com séries, repetições, rotinas, recordes pessoais e a atividade semanal.",
  h1: "Os seus passos e os seus treinos, num só registo",
  lede: "A atividade diária chega dos seus dispositivos; as sessões, séries e rotinas regista-as o utilizador, na aplicação web ou no ginásio, no telemóvel.",
  shot: {
    alt: "Treinos, com os minutos ativos da semana face ao intervalo da OMS, os pontos de esforço e um gráfico do esforço por dia",
    caption: "Os treinos na aplicação web, numa conta de demonstração sintética.",
  },
  can: [
    "Ver os passos, as calorias ativas e a distância por dia, com médias de 7 dias e gráficos de 30 dias.",
    "Registar uma sessão de musculação, corrida, ciclismo, natação, ténis ou outra, com a duração, a intensidade e um esforço de 0 a 10.",
    "Guardar as repetições, o peso e o RPE de cada série, e ver os recordes pessoais: peso máximo, 1RM estimado e repetições com um dado peso.",
    "Criar rotinas com séries-alvo, um intervalo de repetições, descanso e uma regra de progressão, e ver o peso sugerido para a próxima sessão.",
    "Treinar com a aplicação do telemóvel, um exercício por ecrã, com temporizador de descanso e a série anterior.",
    "Escolher exercícios de uma biblioteca feita a partir do wger, ou criar os seus, com músculos e equipamento.",
  ],
  how: [
    {
      title: "Um cartão de atividade semanal",
      text: "Os minutos ativos somam os minutos moderados e o dobro dos vigorosos, segundo a intensidade que regista, ao lado do intervalo da OMS de 150 a 300 minutos por semana. Os pontos de esforço comparam esta semana com as suas quatro anteriores.",
    },
    {
      title: "Dispositivos e o seu registo, lado a lado",
      text: 'Os passos, a distância e os treinos do dispositivo sincronizam a partir de dispositivos suportados por Bluetooth, do Apple Health ou do Health Connect, e aparecem em Atividade. As sessões que regista, com as séries, ficam em Treinos. <a href="/pt/devices">Dispositivos suportados</a>.',
    },
  ],
  privacy: [
    "Os seus treinos são só seus. Os passos e a frequência cardíaca pertencem ao espaço de trabalho, por isso os membros de um espaço partilhado veem-nos.",
    "Os treinos de um dispositivo aparecem em Atividade, não no registo de sessões, e não contam para os minutos ativos, porque não têm uma intensidade registada por si.",
    "Não há percursos GPS nem mapas, nem frequência cardíaca por treino.",
    "O cartão de atividade semanal não aparece a quem indicou ter menos de 18 anos.",
  ],
  faq: [
    {
      q: "O OpenValens regista séries e repetições de musculação?",
      a: "Sim. Cada série guarda as repetições, o peso em quilogramas e um RPE opcional, e a aplicação guarda os seus recordes pessoais em cada exercício.",
    },
    {
      q: "Sugere o peso a levantar na próxima sessão?",
      a: "Se uma rotina tiver uma regra de progressão, a aplicação mostra um peso sugerido para a próxima sessão a partir da última. A decisão é sua.",
    },
    {
      q: "Mostra as minhas corridas num mapa?",
      a: "Não. O OpenValens guarda o tipo, a hora e a duração de um treino, mas não o percurso GPS.",
    },
  ],
};
