/**
 * `/pt/features/food-diary` (#621): a mesma página que `../../en/feature-pages/food.ts`,
 * verificada nas mesmas fontes, com os termos da aplicação ("Diário de
 * refeições", "Os meus alimentos", "Ler código de barras", "Objetivos
 * nutricionais", "Micronutrientes", "Água simples").
 */
import type { FeatureText } from "../../../lib/features";

export const food: FeatureText = {
  name: "Diário de refeições",
  summary:
    "Refeições dos catálogos USDA e Open Food Facts ou por código de barras, com nutrientes e objetivos seus.",
  title: "Diário alimentar com USDA e Open Food Facts: códigos de barras e nutrientes",
  description:
    "Registe refeições no OpenValens com os catálogos USDA FoodData Central e Open Food Facts ou o código de barras, com nutrientes e objetivos seus.",
  h1: "Um diário de refeições que mostra de onde vem cada número",
  lede: "Registe o pequeno-almoço, o almoço, o jantar e os lanches a partir de catálogos abertos ou do código de barras, e veja a energia e os nutrientes do dia face aos objetivos que definir.",
  shot: {
    alt: "Diário de refeições, com os totais de hoje de energia, proteína, hidratos de carbono, gordura e fibra",
    caption: "O diário de refeições na aplicação web, numa conta de demonstração sintética.",
  },
  can: [
    "Pesquisar nos catálogos USDA FoodData Central e Open Food Facts, e nos seus próprios alimentos.",
    "Ler um código de barras com a câmara do telemóvel, ou num navegador que o suporte, ou escrever o número.",
    "Ver a energia, a proteína, os hidratos de carbono, a gordura, a gordura saturada, a fibra, os açúcares, o sódio e o sal por refeição e por dia.",
    "Definir os seus próprios objetivos para qualquer um deles, como mínimo, máximo ou ambos.",
    "Guardar favoritos, copiar um dia e, na aplicação do telemóvel, guardar refeições e receitas.",
    "Ativar cartões opcionais para água simples, cafeína e álcool, e um resumo de 8 micronutrientes.",
  ],
  how: [
    {
      title: "Cada alimento mostra a origem",
      text: "Cada resultado do catálogo indica de onde vem e a nota de licença, e um alimento registado guarda essa cópia. Um nutriente que o catálogo não indica fica como desconhecido, nunca como zero.",
    },
    {
      title: "Rascunhos que confirma",
      text: "Descreva uma refeição por palavras, ou deixe uma aplicação de IA ligada enviar uma refeição, e ela fica como rascunho. Nada é registado até associar e confirmar cada alimento.",
    },
    {
      title: "Objetivos escolhidos por si",
      text: "Nada muda um objetivo sozinho. Um balanço semanal opcional pode propor uma alteração, que aceita ou ignora. Os valores de referência dos micronutrientes vêm da EFSA ou da NASEM, à sua escolha.",
    },
  ],
  privacy: [
    "O diário é seu. Uma aplicação de IA ligada só lê médias diárias de nutrição com uma permissão própria de nutrição, e o Coach só com um consentimento de nutrição à parte.",
    "No seu próprio servidor, os catálogos de alimentos são uma transferência opcional: até os adicionar, a pesquisa só encontra os seus alimentos. A consulta de códigos de barras no Open Food Facts está desligada até o operador a ativar, e só envia o código.",
    "Os seus alimentos ainda não aceitam valores de micronutrientes, e os nutrientes de uma receita são escritos por porção, não calculados.",
    "Um modo para ocultar números esconde todos os valores de ingestão e de objetivos.",
  ],
  faq: [
    {
      q: "Que bases de dados de alimentos usa o OpenValens?",
      a: "A USDA FoodData Central (alimentos Foundation, SR Legacy e de marca) e o Open Food Facts, além dos alimentos que criar. Cada resultado mostra a origem.",
    },
    {
      q: "Posso ler códigos de barras?",
      a: "Sim. As aplicações para iPhone e Android leem com a câmara, e a aplicação web também, nos navegadores que suportam a leitura de códigos de barras; caso contrário, escreve o número.",
    },
    {
      q: "O OpenValens define o meu objetivo de calorias?",
      a: "Não. Os objetivos são definidos por si. Um balanço semanal opcional pode propor uma alteração, que só se aplica se a aceitar.",
    },
  ],
};
