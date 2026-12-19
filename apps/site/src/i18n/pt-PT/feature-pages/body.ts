/**
 * `/pt/features/body-measurements` (#621): a mesma página que
 * `../../en/feature-pages/body.ts`, verificada nas mesmas fontes, com os termos
 * da aplicação ("Corpo", "Mapa corporal", "Medições privadas", "Fotografias de
 * progresso", "Composição corporal", "Registo de dor").
 */
import type { FeatureText } from "../../../lib/features";

export const body: FeatureText = {
  name: "Medidas corporais",
  summary: "Peso, gordura corporal, DEXA, perímetros e fotografias privados, e um mapa corporal.",
  title: "Medidas corporais: peso, gordura corporal, perímetros e fotografias",
  description:
    "Registe o peso e a gordura corporal no OpenValens, guarde exames DEXA, perímetros e fotografias privados, e veja treino e dor num mapa corporal.",
  h1: "Peso, composição corporal e as medidas que guarda só para si",
  lede: "O peso da balança ou do telemóvel, a composição corporal dos exames DEXA, e medidas com fita e fotografias que só o próprio vê.",
  can: [
    "Registar o peso com a percentagem de gordura corporal opcional, ou sincronizá-lo de uma balança, do Apple Health ou do Health Connect.",
    "Ver a tendência de 7 dias do peso e a variação em 7 e em 30 dias.",
    "Guardar exames DEXA: gordura corporal, massa gorda, massa magra e massa óssea.",
    "Registar cintura, anca, pescoço, peito, braço e coxa, em centímetros ou polegadas, como medições privadas.",
    "Adicionar fotografias de progresso (JPEG ou PNG, até 10 MB) na aplicação web.",
    "Abrir o mapa corporal: a composição por região dos exames DEXA, os grupos musculares treinados nos últimos 7 dias e um registo de dor opcional.",
  ],
  how: [
    {
      title: "Medições privadas",
      text: "Os perímetros e as fotografias de progresso estão desligados até os ativar. As fotografias perdem a localização e os dados da câmara ao serem carregadas, são redimensionadas e só lhe são mostradas com sessão iniciada, nunca por uma ligação partilhável.",
    },
    {
      title: "Um registo de dor, se o quiser",
      text: "Marque uma região no mapa corporal, dê-lhe uma nota de 0 a 10 e acrescente o tipo e uma nota. A aplicação guarda o que anotou e não tira conclusões.",
    },
  ],
  privacy: [
    "As medições privadas e as fotografias de progresso são só suas: os proprietários e os outros membros do espaço de trabalho não as veem.",
    "As fotografias de progresso nunca ficam disponíveis para aplicações de IA ligadas. As medições privadas só chegam a uma com a permissão própria, e o Coach nunca as lê.",
    "O seu registo de dor é privado, e o Coach e as aplicações de IA só o leem se o ativar.",
    "As fotografias carregam-se na aplicação web; as aplicações do telemóvel mostram-nas e eliminam-nas, e escondem os valores privados.",
  ],
  faq: [
    {
      q: "As outras pessoas do meu espaço de trabalho veem as minhas medidas?",
      a: "Não as medições privadas nem as fotografias de progresso: são só suas, mesmo para o proprietário do espaço de trabalho.",
    },
    {
      q: "O OpenValens calcula o meu IMC?",
      a: "Não. A página Corpo mostra o peso, a sua tendência e a composição corporal; não mostra o IMC.",
    },
    {
      q: "O mapa corporal mostra onde medi?",
      a: "Não. Mostra a composição por região dos exames DEXA, os grupos musculares que treinou e o registo de dor, cada um na sua camada.",
    },
  ],
};
