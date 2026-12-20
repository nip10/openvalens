/**
 * `/pt/features/labs` (#621): a mesma página que `../../en/feature-pages/labs.ts`,
 * verificada nas mesmas fontes, com os termos da aplicação ("Análises",
 * "Marcador", "Acima do intervalo", "Clínico").
 */
import type { FeatureText } from "../../../lib/features";

export const labs: FeatureText = {
  name: "Análises e registos clínicos",
  summary:
    "Resultados de análises parâmetro a parâmetro, por painel, com todas as leituras anteriores, e os seus exames.",
  title: "Registo de análises clínicas: marcadores, painéis, unidades e histórico",
  description:
    "Guarde os resultados das suas análises no OpenValens, marcador a marcador, agrupados por painel, nas unidades que escolher e com todas as leituras anteriores.",
  h1: "Guarde os resultados das suas análises, marcador a marcador",
  lede: "Cada resultado guarda o valor, a unidade e a data, para comparar as leituras de um marcador ao longo dos anos.",
  shot: {
    alt: "Análises, um cartão por marcador com a leitura mais recente, ao lado do formulário para adicionar uma leitura",
    caption: "As análises na aplicação web, numa conta de demonstração sintética.",
  },
  can: [
    "Adicionar um marcador de uma lista dos mais comuns, ou pelo nome impresso no boletim, com a unidade que o seu laboratório usa.",
    "Registar uma leitura: o valor, na unidade do marcador, o dia da colheita e, se quiser, o intervalo que o laboratório imprimiu.",
    "Ver os marcadores agrupados por painel: lípidos, metabolismo, hemograma e ferro, tiroide, vitaminas, inflamação e outros.",
    "Guardar com cada resultado o intervalo que o laboratório imprimiu, alterá-lo mais tarde e ver se a leitura fica acima ou abaixo.",
    "Abrir um marcador para ver o gráfico e todas as leituras anteriores, cada uma com o seu intervalo (aplicação web).",
    "Ver a glicose, o colesterol, os triglicerídeos e a creatinina em mg/dL ou mmol/L, ou como indicado pelo laboratório.",
    "Guardar exames cardíacos, exames de imagiologia e antecedentes familiares em Clínico, ao lado das análises.",
  ],
  how: [
    {
      title: "Leituras, não juízos",
      text: "Quando um resultado tem o intervalo do próprio laboratório, o OpenValens mostra onde o valor fica em relação a ele, sem o julgar. Nunca acrescenta um intervalo populacional ou “ótimo” seu.",
    },
    {
      title: "As unidades ficam como foram registadas",
      text: "Um valor convertido indica a unidade de origem. O valor guardado nunca muda, e um intervalo noutra unidade não recebe a indicação de acima ou abaixo.",
    },
    {
      title: "De uma aplicação de IA, como rascunho",
      text: 'Se ligar uma aplicação de IA e lhe permitir adicionar resultados de análises, pode enviar cada resultado com o intervalo do seu boletim. Cada um fica à espera no ecrã Análises até o confirmar ou descartar. <a href="/pt/ai-apps">Como ligar uma aplicação de IA</a>.',
    },
  ],
  privacy: [
    "Os resultados das análises fazem parte do seu registo. Uma aplicação de IA ligada só os lê se lhe der acesso de leitura, e o Coach só se ativar a IA.",
    "Os registos clínicos (exames cardíacos, imagiologia e antecedentes familiares) não estão disponíveis para aplicações de IA ligadas.",
    "<strong>Ainda não é possível importar boletins de análises.</strong> Escreve cada resultado e o seu intervalo a partir do boletim, ou uma aplicação de IA ligada envia-o como rascunho que confirma.",
    "Nas aplicações para iPhone e Android, Análises mostra os valores e intervalos mais recentes, e Clínico é só de consulta.",
  ],
  faq: [
    {
      q: "Posso importar o PDF das minhas análises?",
      a: "Ainda não. A importação de boletins de análises ainda não está disponível. As leituras são adicionadas marcador a marcador, ou por uma aplicação de IA ligada, como rascunhos que confirma.",
    },
    {
      q: "Que valores de referência usa o OpenValens?",
      a: "Só os que o seu laboratório imprimiu. Pode escrevê-los ao registar um resultado e alterá-los mais tarde, e uma aplicação de IA ligada pode enviá-los com um resultado. O OpenValens nunca acrescenta um intervalo seu.",
    },
    {
      q: "Posso ver os resultados em mmol/L em vez de mg/dL?",
      a: "Sim, para a glicose, o colesterol, os triglicerídeos e a creatinina. Escolha as unidades nas Definições; o valor guardado nunca muda.",
    },
    {
      q: "E se o meu marcador não estiver na lista?",
      a: "Escreva o nome tal como o boletim o imprime e a unidade que o seu laboratório usa. Os resultados ficam guardados nessa unidade, exatamente como os escreve.",
    },
  ],
};
