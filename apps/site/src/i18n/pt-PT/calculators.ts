/**
 * As calculadoras de saúde em pt-PT (#630): `/pt/tools` e uma página por
 * calculadora, com `ToolsHub.astro` e `CalculatorPage.astro`. Os números vêm
 * de `lib/calculatorMath.ts` através de `n` (com vírgula decimal), por isso o
 * texto, as tabelas e a calculadora coincidem sempre. Nenhum resultado é dado
 * como bom ou mau, e nenhum valor de corte é dado como conselho: cada página
 * diz qual é a fórmula, quando não se aplica, e que é o médico que avalia o
 * resultado com tudo o resto.
 */
import type { CalculatorsCopy } from "../calculators";
import {
  CHOLESTEROL_MG_PER_MMOL as CHOL,
  ckdEpi2021,
  EXAMPLES,
  homaIr,
  INSULIN_PMOL_PER_UIU_LEGACY as LEGACY,
  ldlEstimates,
  type LdlEstimate,
  maxHrFox,
  maxHrTanaka,
  karvonen,
  sleepDebt,
  TG_HDL_MG_PER_MMOL_RATIO as TG_HDL_FACTOR,
  tgHdlRatio,
  TRIGLYCERIDES_MMOL_PER_MG as TG,
} from "../../lib/calculatorMath";

const converter = (slug: string, text: string) =>
  `<a href="/pt/tools/lab-units/${slug}">${text}</a>`;
const calc = (slug: string, text: string) => `<a href="/pt/tools/${slug}">${text}</a>`;

const value = (estimate: LdlEstimate) =>
  "value" in estimate && estimate.value !== undefined ? estimate.value : Number.NaN;
const PANEL_MG = ldlEstimates(200, 50, 150, "mg/dL");
const PANEL_MMOL = ldlEstimates(5.2, 1.3, 1.7, "mmol/L");
const HIGH_TG = ldlEstimates(160, 40, 300, "mg/dL");
const HOMA = homaIr(5, "mmol/L", 10, "µIU/mL");
const HOMA_LEGACY = homaIr(5, "mmol/L", 60 / LEGACY, "µIU/mL");
const EGFR_F = ckdEpi2021(1, 50, "female");
const EGFR_M = ckdEpi2021(1, 50, "male");
const WEEK = sleepDebt(EXAMPLES.sleepTarget, EXAMPLES.sleepWeek);

// Os guias das análises (#645) que cada calculadora liga primeiro.
const NON_HDL = {
  href: "/pt/learn/labs/colesterol-nao-hdl",
  text: "Colesterol não-HDL: como se calcula",
};
const APOB = { href: "/pt/learn/labs/apob-vs-colesterol-ldl", text: "ApoB e colesterol LDL" };
const TG_HDL = {
  href: "/pt/learn/labs/razao-trigliceridos-hdl",
  text: "Razão triglicéridos/HDL: porque a unidade muda o número",
};
const EGFR = {
  href: "/pt/learn/labs/taxa-de-filtracao-glomerular",
  text: "Taxa de filtração glomerular estimada: o que significa",
};
const HBA1C = {
  href: "/pt/learn/labs/hemoglobina-glicada-hba1c",
  text: "Hemoglobina glicada (HbA1c): o que mostra a média de 3 meses",
};

const LIPID_LEARN = [
  {
    href: "/pt/learn/labs/analises-em-jejum",
    text: "Análises ao sangue em jejum: quantas horas e se pode beber água",
  },
  {
    href: "/pt/learn/labs/valores-de-referencia",
    text: "Valores de referência: porque mudam de laboratório para laboratório",
  },
  {
    href: "/pt/learn/data/guardar-comparar-resultados-laboratorios",
    text: "Guardar e comparar resultados de laboratórios diferentes",
  },
];

const LAB_MEANING =
  "O seu médico avalia o resultado em conjunto com as suas outras análises, a sua história clínica e os valores de referência impressos pelo laboratório. Guardar cada resultado com a data e a unidade facilita essa conversa.";

export const calculators: CalculatorsCopy = {
  ui: {
    eyebrow: "Calculadora de saúde",
    hubCrumb: "Calculadoras e conversores de saúde",
    free: "É gratuita, funciona no navegador sem criar conta, e nada do que escrever sai desta página.",
    calculator: "Calcular",
    noscript:
      "A calculadora precisa de JavaScript. A fórmula, o exemplo passo a passo e as tabelas abaixo funcionam sem ele.",
    formula: "A fórmula",
    units: "Unidades: mg/dL, mmol/L e as outras",
    example: "Exemplo passo a passo",
    table: "Tabelas",
    limits: "Quando a fórmula não se aplica",
    meaning: "O que o número não diz",
    faq: "Perguntas",
    sources: "Fontes",
    otherLanguage: "(em inglês)",
    related: "Páginas relacionadas",
    learn: "Guias",
    converters: "Conversores de unidades de análises",
    calculators: "Outras calculadoras",
    allTools: "Todas as calculadoras e conversores",
    checked: (date) => `Fórmulas confirmadas nestas fontes a ${date}.`,
    cta: {
      heading: "Guarde os seus resultados num registo privado",
      text: "O OpenValens guarda as suas análises, o sono e os treinos num só registo, parâmetro a parâmetro e noite a noite, para os acompanhar ao longo dos anos e os levar à consulta.",
      trial: "Começar o período experimental",
      demo: "Experimentar a demonstração",
    },
    browserRequirements:
      "A calculadora precisa de JavaScript; a fórmula e as tabelas funcionam sem ele.",
    words: {
      none: "–",
      kdigo: {
        G1: "Normal ou elevada",
        G2: "Ligeiramente diminuída",
        G3a: "Ligeira a moderadamente diminuída",
        G3b: "Moderada a gravemente diminuída",
        G4: "Gravemente diminuída",
        G5: "Falência renal",
      },
      zones: ["Zona 1", "Zona 2", "Zona 3", "Zona 4", "Zona 5"],
      sleepAges: [
        "Recém-nascidos (0–3 meses)",
        "Bebés (4–11 meses)",
        "Crianças pequenas (1–2 anos)",
        "Idade pré-escolar (3–5 anos)",
        "Idade escolar (6–13 anos)",
        "Adolescentes (14–17 anos)",
        "Jovens adultos (18–25 anos)",
        "Adultos (26–64 anos)",
        "Adultos mais velhos (65 ou mais)",
      ],
      nights: [
        "Segunda-feira",
        "Terça-feira",
        "Quarta-feira",
        "Quinta-feira",
        "Sexta-feira",
        "Sábado",
        "Domingo",
      ],
    },
  },

  island: {
    units: "Unidades",
    glucose: "Glicemia em jejum",
    insulin: "Insulina em jejum",
    total: "Colesterol total",
    hdl: "Colesterol HDL",
    ldl: "Colesterol LDL",
    triglycerides: "Triglicéridos",
    creatinine: "Creatinina sérica",
    age: "Idade (anos)",
    sex: "Sexo",
    female: "Feminino",
    male: "Masculino",
    restingHr: "Frequência cardíaca em repouso (bpm)",
    optional: "opcional",
    measuredMax: "Frequência cardíaca máxima medida (bpm)",
    maxFormula: "Frequência cardíaca máxima pela fórmula",
    target: "Sono que pretende (horas por noite)",
    nights: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],
    hours: "h",
    minutes: "min",
    bpm: "bpm",
    homaIr: "HOMA-IR",
    friedewald: "Friedewald (1972)",
    martinHopkins: "Martin-Hopkins (2013)",
    sampson: "Sampson/NIH (2020)",
    nonHdl: "Colesterol não-HDL",
    remnant: "Colesterol remanescente",
    ratio: "Razão colesterol total/HDL",
    tgHdlMg: "Razão triglicéridos/HDL, mg/dL",
    tgHdlMmol: "Razão triglicéridos/HDL, mmol/L",
    egfr: "TFGe (CKD-EPI 2021)",
    kdigo: "Categoria de TFG da KDIGO",
    kdigoNames: {
      G1: "normal ou elevada",
      G2: "ligeiramente diminuída",
      G3a: "ligeira a moderadamente diminuída",
      G3b: "moderada a gravemente diminuída",
      G4: "gravemente diminuída",
      G5: "falência renal",
    },
    maxFox: "220 − idade",
    maxTanaka: "208 − 0,7 × idade (Tanaka)",
    zone: "Zona",
    zones: ["Zona 1", "Zona 2", "Zona 3", "Zona 4", "Zona 5"],
    zonesHeading: "As suas zonas",
    reserveNote: "Pela reserva de frequência cardíaca (Karvonen), com a sua frequência em repouso.",
    percentNote:
      "Em percentagem da frequência cardíaca máxima. Indique a frequência em repouso para ter as zonas de Karvonen.",
    debt: "Dívida de sono",
    surplus: "Acima do objetivo em",
    average: "Média por noite",
    nightsCounted: "Noites contadas",
    tgLimit: "não se usa com estes triglicéridos",
    negative: "sem resultado: abaixo de zero",
    invalid: "Introduza um número, como 5 ou 4,5.",
    adultsOnly: "A equação é para adultos: indique uma idade de 18 anos ou mais.",
    hint: "Pode usar vírgula ou ponto como separador decimal. Nada do que escrever sai desta página.",
  },

  hub: {
    title: "Calculadoras de saúde e conversores de unidades",
    description:
      "Calculadoras de saúde gratuitas, com fórmula e fontes: HOMA-IR, LDL (Friedewald, Martin-Hopkins, Sampson), TFGe, razões do colesterol, zonas cardíacas.",
    heading: "Calculadoras e conversores de saúde",
    lede: "Calculadoras para os números que se tiram de umas análises ao sangue, de uma cinta peitoral ou de um diário de sono. Cada página indica a fórmula, com o artigo de onde vem e o ano, funciona em mg/dL e em mmol/L quando as unidades mudam o resultado, mostra um exemplo passo a passo e uma tabela, e diz quando a fórmula não se aplica.",
    calculatorsHeading: "Calculadoras",
    columns: { calculator: "Calculadora", computes: "O que calcula", formula: "Fórmula" },
    convertersHeading: "Conversores de unidades de análises",
    converters:
      'Os <a href="/pt/tools/lab-units">conversores de unidades de análises</a> passam um resultado de uma unidade para outra: glicemia e colesterol entre mg/dL e mmol/L, HbA1c entre % e mmol/mol, vitamina D entre ng/mL e nmol/L, e mais nove, cada um com o seu fator e a sua fonte.',
    otherHeading: "Outras ferramentas",
    other:
      'O <a href="/tools/health-export-viewer" hreflang="en">visualizador de exportações de saúde</a> (em inglês) abre no navegador uma exportação do Apple Health ou do Google Health Connect e mostra o que contém, sem enviar o ficheiro para lado nenhum.',
    methodHeading: "Como são feitas estas calculadoras",
    method: [
      "Cada calculadora usa a fórmula tal como os autores a publicaram, com os coeficientes e os limites que indicaram. O código é aberto, e cada fórmula é testada com exemplos calculados a partir da equação publicada.",
      "Os resultados em mmol/L são passados para mg/dL com os mesmos fatores dos conversores de unidades (38,67 para o colesterol, 0,0113 para os triglicéridos), entram na equação tal como foi publicada e voltam a mmol/L. Nenhum resultado é classificado como bom ou mau: aplicam-se os valores de referência do laboratório e a avaliação do seu médico.",
    ],
    faqs: [
      {
        question: "Estas calculadoras são gratuitas?",
        answer:
          "Sim. Funcionam no navegador sem criar conta, e nada do que escrever é enviado. Cada página também funciona sem JavaScript: a fórmula, um exemplo e uma tabela estão na própria página.",
      },
      {
        question: "Uma calculadora pode dizer-me se o meu resultado está bem?",
        answer:
          "Não. A calculadora faz as contas e diz quando a fórmula não se aplica. O que um resultado significa para si depende das suas outras análises e da sua história clínica, que o seu médico avalia em conjunto.",
      },
      {
        question: "Porque é que algumas calculadoras perguntam a unidade?",
        answer:
          "Porque algumas fórmulas foram publicadas em mg/dL e dão outro número em mmol/L. As calculadoras fazem a conversão, e a razão triglicéridos/HDL mostra as duas, porque o seu valor depende da unidade.",
      },
    ],
  },

  calculators: {
    "homa-ir": {
      name: "Calculadora de HOMA-IR",
      summary:
        "Uma estimativa da resistência à insulina a partir da glicemia e da insulina em jejum",
      formulaLine: "glicose (mmol/L) × insulina (µUI/mL) ÷ 22,5; ÷ 405 em mg/dL",
      title: "Calculadora HOMA-IR: glicemia em mg/dL ou mmol/L",
      description:
        "HOMA-IR = glicemia em jejum (mmol/L) × insulina em jejum (µUI/mL) ÷ 22,5, ou ÷ 405 com a glicemia em mg/dL (Matthews, 1985). Insulina em pmol/L ÷ 6,00.",
      heading: "Calculadora de HOMA-IR",
      answer: (n) =>
        `O HOMA-IR é a glicemia em jejum vezes a insulina em jejum, a dividir por uma constante: <strong>glicose (mmol/L) × insulina (µUI/mL) ÷ 22,5</strong>, ou ÷ 405 com a glicemia em mg/dL, como a indicam os boletins portugueses. É a fórmula aproximada do modelo HOMA (homeostasis model assessment) de Matthews e colegas (Diabetologia, 1985). Uma glicemia de ${n(90, 0)} mg/dL (${n(5, 1)} mmol/L) e uma insulina de ${n(10, 0)} µUI/mL dão um HOMA-IR de ${n(HOMA, 2)}.`,
      scope:
        "Esta página só faz as contas. O HOMA-IR não tem um valor de corte que sirva para toda a gente, e a página não diz o que um resultado significa para si.",
      formulas: () => [
        "HOMA-IR = glicose (mmol/L) × insulina (µUI/mL) ÷ 22,5",
        "HOMA-IR = glicose (mg/dL) × insulina (µUI/mL) ÷ 405",
        "insulina (µUI/mL) = insulina (pmol/L) ÷ 6,00",
      ],
      formulaText: (n) => [
        "Matthews e colegas, em Oxford, construíram o HOMA como um modelo de como a glicose e a insulina em jejum se equilibram uma com a outra. O artigo de 1985 deu a fórmula curta que se usa desde então: o produto das duas, a dividir por 22,5. A constante é 4,5 mmol/L × 5 µU/mL, os valores em jejum que os autores tomaram como referência, por isso esses valores dão um HOMA-IR de exatamente 1.",
        `Em mg/dL divide-se por 405, que é 22,5 × 18, o fator da glicose arredondado. Com o fator exato (${n(18.016, 3)}) a constante seria ${n(22.5 * 18.016, 1)}; os dois resultados diferem menos de 0,1%.`,
        "Esta é a fórmula original e linear, muitas vezes chamada HOMA1. O mesmo grupo publicou mais tarde um modelo informático, o HOMA2 (Levy, Matthews e Hermans, 1998), que dá números diferentes a partir dos mesmos valores. Esta página calcula o HOMA1; confirme qual dos dois indica um laboratório ou um estudo antes de comparar.",
      ],
      units: (n) => [
        `<strong>Glicemia.</strong> Em Portugal, os laboratórios indicam sobretudo mg/dL, como os dos Estados Unidos; no Reino Unido usa-se mmol/L. Escolha a unidade impressa no seu boletim, e a calculadora usa 405 ou 22,5 em conformidade. Para converter um valor, veja o ${converter("glucose", "conversor de glicemia")}.`,
        `<strong>Insulina.</strong> Os boletins indicam µUI/mL (também escrito µU/mL ou mU/L, o mesmo número) ou pmol/L. A fórmula precisa de µUI/mL, por isso esta calculadora divide pmol/L por <strong>${n(6, 2)}</strong>. É o fator da insulina humana que Knopp, Holder-Pearson e Chase (2019) obtêm a partir da massa molar e do padrão internacional, e a relação que usa o grupo de trabalho para a padronização da insulina (12 pmol/L são cerca de 2 µU/mL; Staten e colegas, 2010).`,
        `Alguns laboratórios e alguns métodos ainda usam ${n(LEGACY, 3)}. Knopp e colegas mostram que esse fator vem de um padrão de 1959 e de uma massa molar arredondada (6000 g/mol em vez de 5808). Com ele, o mesmo resultado em pmol/L fica cerca de 14% mais baixo em µUI/mL, e o HOMA-IR também. Se o seu boletim dá a insulina em pmol/L, pergunte ao laboratório que fator usa, ou use o valor em µUI/mL se o boletim o indicar.`,
      ],
      example: (n) => [
        `Uma colheita em jejum com glicemia de ${n(5, 1)} mmol/L e insulina de ${n(10, 0)} µUI/mL: ${n(5, 1)} × ${n(10, 0)} = ${n(50, 0)}, e ${n(50, 0)} ÷ 22,5 = <strong>${n(HOMA, 2)}</strong>.`,
        `A mesma amostra num boletim português aparece com glicemia de ${n(90, 0)} mg/dL: ${n(90, 0)} × ${n(10, 0)} ÷ 405 = ${n(HOMA, 2)}, igualmente.`,
        `Se o laboratório indicar a insulina como ${n(60, 0)} pmol/L, divida primeiro por 6,00: ${n(60, 0)} ÷ 6,00 = ${n(10, 0)} µUI/mL. Com ${n(LEGACY, 3)}, a insulina daria ${n(60 / LEGACY, 2)} µUI/mL e o HOMA-IR ${n(HOMA_LEGACY, 2)}.`,
      ],
      tables: (n) => [
        {
          caption: "HOMA-IR por glicemia em jejum e insulina em jejum",
          head: [
            "Glicose (mmol/L)",
            "Glicose (mg/dL)",
            ...[5, 10, 15, 20, 25].map((insulin) => `Insulina ${n(insulin, 0)} µUI/mL`),
          ],
        },
        {
          caption: "Insulina: µUI/mL em pmol/L, com cada fator",
          head: ["µUI/mL", `pmol/L (× ${n(6, 2)})`, `pmol/L (× ${n(LEGACY, 3)})`],
        },
      ],
      limits: () => [
        "Os dois valores têm de vir da mesma colheita em jejum. Uma glicemia e uma insulina de dias diferentes, ou depois de uma refeição, não servem para o modelo.",
        "Se injeta insulina, parte da insulina da amostra é a injetada, que o modelo de 1985 não descreve. Fale com o seu médico antes de tirar conclusões de um HOMA-IR.",
        "Os métodos de doseamento da insulina variam entre laboratórios, e a maioria dos valores de corte publicados é anterior aos esforços para os padronizar (Staten e colegas, 2010); o mesmo sangue pode dar um HOMA-IR diferente em dois laboratórios.",
        "Um único resultado é pouco preciso: Matthews e colegas indicaram um coeficiente de variação de 31% para a estimativa da resistência à insulina. Wallace, Levy e Matthews (2004) descrevem o HOMA como adequado sobretudo a estudos de coortes e de populações.",
      ],
      meaning: () => [
        "O HOMA-IR estima a resistência à insulina a partir de uma colheita em jejum; não a mede. Os estudos que usam um valor de corte escolhem o seu, e esses valores mudam com a população, a idade e o método do laboratório, por isso esta página não indica nenhum.",
        "O seu médico avalia-o em conjunto com a glicemia, a HbA1c, a sua história clínica e as outras análises. Guardar cada resultado com a data e a unidade facilita essa conversa.",
      ],
      faqs: (n) => [
        {
          question: "Qual é a fórmula do HOMA-IR?",
          answer:
            "Glicemia em jejum em mmol/L vezes insulina em jejum em µUI/mL, a dividir por 22,5. Com a glicemia em mg/dL, divide-se por 405. Vem do artigo de Matthews e colegas, publicado em 1985 na Diabetologia.",
        },
        {
          question: "Como passo a insulina de pmol/L para µUI/mL para o HOMA-IR?",
          answer: `Divida por 6,00, o fator da insulina humana. Alguns laboratórios usam ${n(LEGACY, 3)}, um fator antigo que dá valores cerca de 14% mais baixos; pergunte ao seu laboratório qual usa.`,
        },
        {
          question: "O HOMA-IR é igual com a glicemia em mg/dL e em mmol/L?",
          answer: `Sim. Muda a constante, 405 para mg/dL e 22,5 para mmol/L, e o resultado mantém-se: ${n(90, 0)} mg/dL ou ${n(5, 1)} mmol/L de glicemia com ${n(10, 0)} µUI/mL de insulina dão ambos ${n(HOMA, 2)}.`,
        },
        {
          question: "O HOMA2 é o mesmo que o HOMA-IR?",
          answer:
            "Não. O HOMA2 é o modelo informático que o mesmo grupo publicou em 1998. Dá números diferentes a partir dos mesmos valores, por isso um HOMA2 não se compara com um HOMA-IR calculado por esta fórmula.",
        },
      ],
      learn: [
        HBA1C,
        {
          href: "/pt/learn/labs/analises-em-jejum",
          text: "Análises ao sangue em jejum: quantas horas e se pode beber água",
        },
        {
          href: "/pt/learn/labs/hemoglobina-glicada-hba1c-ifcc",
          text: "Hemoglobina glicada (HbA1c): % e mmol/mol (IFCC)",
        },
        {
          href: "/pt/learn/labs/valores-de-referencia",
          text: "Valores de referência: porque mudam de laboratório para laboratório",
        },
      ],
      features: [
        "Calcula o HOMA-IR a partir da glicemia e da insulina em jejum",
        "Glicemia em mg/dL ou mmol/L; insulina em µUI/mL ou pmol/L",
        "Tabela do HOMA-IR por glicemia e insulina",
      ],
    },

    ldl: {
      name: "Calculadora de colesterol LDL",
      summary: "O colesterol LDL por três equações lado a lado",
      formulaLine:
        "Friedewald: CT − HDL − TG/5; Martin-Hopkins: não-HDL − TG/fator; Sampson: equação do NIH",
      title: "Calcular o LDL: Friedewald, Martin-Hopkins e Sampson",
      description:
        "LDL calculado de três formas: Friedewald (CT − HDL − TG/5, 1972), Martin-Hopkins (2013, tabela de 180 fatores) e Sampson/NIH (2020), em mg/dL ou mmol/L.",
      heading: "Calculadora de LDL: Friedewald, Martin-Hopkins e Sampson",
      answer: (n) =>
        `A maioria dos laboratórios não mede o colesterol LDL: calcula-o a partir do colesterol total, do HDL e dos triglicéridos. Esta calculadora mostra as três equações lado a lado: <strong>Friedewald</strong> (1972), LDL = total − HDL − triglicéridos/5 em mg/dL; <strong>Martin-Hopkins</strong> (2013), que troca o 5 por um fator de uma tabela de 180 células; e <strong>Sampson/NIH</strong> (2020). Para um total de ${n(200, 0)}, HDL de ${n(50, 0)} e triglicéridos de ${n(150, 0)} mg/dL dão ${n(value(PANEL_MG.friedewald), 0)}, ${n(value(PANEL_MG.martinHopkins), 0)} e ${n(value(PANEL_MG.sampson), 0)} mg/dL.`,
      scope:
        "Esta página só faz as contas. O LDL do seu boletim pode vir de uma destas equações ou de uma medição direta, e a página não diz o que um resultado significa para si.",
      formulas: () => [
        "Friedewald:     LDL = CT − HDL − TG / 5",
        "Martin-Hopkins: LDL = (CT − HDL) − TG / fator",
        "Sampson (NIH):  LDL = CT/0,948 − HDL/0,971 − (TG/8,56 + TG × (CT − HDL)/2140 − TG²/16100) − 9,44",
      ],
      formulaText: (n) => [
        "As três usam o colesterol total (CT), o colesterol HDL e os triglicéridos (TG) em mg/dL, e estimam o colesterol transportado pelas lipoproteínas de muito baixa densidade (VLDL), que subtraem ao colesterol não-HDL.",
        "<strong>Friedewald, Levy e Fredrickson (Clinical Chemistry, 1972)</strong> estimaram o colesterol VLDL como os triglicéridos a dividir por 5. Desaconselharam o seu uso com triglicéridos acima de 400 mg/dL, com quilomicras na amostra (depois de uma refeição) ou na hiperlipoproteinemia de tipo III.",
        "<strong>Martin e colegas (JAMA, 2013)</strong> mostraram que a razão entre os triglicéridos e o colesterol VLDL não é fixa em 5: muda com os triglicéridos e com o colesterol não-HDL. A partir de mais de um milhão de perfis lipídicos dos Estados Unidos medidos por ultracentrifugação, construíram uma tabela de 180 fatores, 30 escalões de triglicéridos por 6 de não-HDL, reproduzida na íntegra mais abaixo. Esta página usa essa tabela original, para triglicéridos abaixo de 400 mg/dL.",
        `<strong>Sampson e colegas, do NIH (JAMA Cardiology, 2020)</strong> ajustaram uma equação a 8656 doentes com o LDL medido por β-quantificação, o método de referência. Recomendam-na para triglicéridos até ${n(800, 0)} mg/dL.`,
      ],
      units: (n) => [
        "As equações foram publicadas em mg/dL, a unidade em que a maioria dos laboratórios portugueses e dos Estados Unidos indica os lípidos. No Reino Unido usa-se mmol/L.",
        `Em mmol/L, esta calculadora passa cada valor para mg/dL (colesterol × ${n(CHOL, 2)}, triglicéridos ÷ ${n(TG, 4)}), aplica a equação tal como foi publicada e volta a converter o LDL. No caso de Friedewald, isto equivale a dividir os triglicéridos em mmol/L por ${n(5 * CHOL * TG, 2)}; os laboratórios britânicos costumam arredondar para 2,2. A de Martin-Hopkins precisa sempre de mg/dL, porque a tabela está em mg/dL.`,
        `Para converter valores soltos, veja o ${converter("cholesterol", "conversor de colesterol")} e o ${converter("triglycerides", "conversor de triglicéridos")}.`,
      ],
      example: (n) => [
        `Colesterol total ${n(200, 0)}, HDL ${n(50, 0)} e triglicéridos ${n(150, 0)} mg/dL; o não-HDL é ${n(200, 0)} − ${n(50, 0)} = ${n(150, 0)}.`,
        `<strong>Friedewald:</strong> ${n(150, 0)} − ${n(150, 0)}/5 = ${n(150, 0)} − ${n(30, 0)} = <strong>${n(value(PANEL_MG.friedewald), 0)} mg/dL</strong>.`,
        `<strong>Martin-Hopkins:</strong> triglicéridos de ${n(150, 0)} caem na linha 147–154, não-HDL de ${n(150, 0)} na coluna 130–159: o fator é ${n(5.7, 1)}. ${n(150, 0)} − ${n(150, 0)}/${n(5.7, 1)} = ${n(150, 0)} − ${n(150 / 5.7, 1)} = <strong>${n(value(PANEL_MG.martinHopkins), 0)} mg/dL</strong>.`,
        `<strong>Sampson:</strong> ${n(200 / 0.948, 1)} − ${n(50 / 0.971, 1)} − (${n(150 / 8.56, 1)} + ${n((150 * 150) / 2140, 1)} − ${n(150 ** 2 / 16100, 1)}) − 9,44 = <strong>${n(value(PANEL_MG.sampson), 0)} mg/dL</strong>.`,
        `Em mmol/L, um perfil semelhante (total ${n(5.2, 1)}, HDL ${n(1.3, 1)}, triglicéridos ${n(1.7, 1)}) dá ${n(value(PANEL_MMOL.friedewald), 2)}, ${n(value(PANEL_MMOL.martinHopkins), 2)} e ${n(value(PANEL_MMOL.sampson), 2)} mmol/L. A diferença aumenta quando os triglicéridos sobem e o LDL desce: com total ${n(160, 0)}, HDL ${n(40, 0)} e triglicéridos ${n(300, 0)} mg/dL, Friedewald dá ${n(value(HIGH_TG.friedewald), 0)}, Martin-Hopkins ${n(value(HIGH_TG.martinHopkins), 0)} e Sampson ${n(value(HIGH_TG.sampson), 0)} mg/dL.`,
      ],
      tables: () => {
        const head = (unit: string) => [
          `Total (${unit})`,
          `HDL (${unit})`,
          `Triglicéridos (${unit})`,
          `Não-HDL (${unit})`,
          "Friedewald",
          "Martin-Hopkins",
          "Sampson",
        ];
        return [
          {
            caption: "As três equações em perfis de exemplo, mg/dL",
            head: head("mg/dL"),
            note: "Um traço: a equação não se usa com esses triglicéridos (Friedewald e a tabela de 180 células a partir de 400 mg/dL, Sampson acima de 800).",
          },
          { caption: "O mesmo em mmol/L", head: head("mmol/L") },
          {
            caption:
              "Fatores de Martin-Hopkins (Martin e colegas, 2013, figura 2): triglicéridos (linhas) por colesterol não-HDL (colunas), mg/dL",
            head: [
              "Triglicéridos",
              "Não-HDL < 100",
              "100–129",
              "130–159",
              "160–189",
              "190–219",
              "≥ 220",
            ],
          },
        ];
      },
      limits: (n) => [
        `Friedewald e a tabela de 180 células de Martin-Hopkins: triglicéridos abaixo de ${n(400, 0)} mg/dL (${n(400 * TG, 2)} mmol/L). Acima disso, esta calculadora não mostra resultado para elas. O grupo de Martin publicou depois uma tabela alargada para 400 a 799 mg/dL (Sajja e colegas, 2021), que esta página não usa.`,
        `Sampson: triglicéridos até ${n(800, 0)} mg/dL (${n(800 * TG, 2)} mmol/L), o intervalo para o qual os autores a recomendam.`,
        "A de Friedewald também não se aplica com quilomicras na amostra nem na hiperlipoproteinemia de tipo III (disbetalipoproteinemia), como os autores escreveram em 1972. Quando as equações não servem, os laboratórios medem o LDL diretamente.",
        "Com LDL baixo e triglicéridos altos, a de Friedewald tende a dar um LDL mais baixo do que as outras duas; foi essa a diferença que Martin e Sampson procuraram corrigir.",
        "As três precisam do colesterol total, do HDL e dos triglicéridos da mesma colheita. Um resultado abaixo de zero significa que os valores não encaixam na equação; a calculadora não o mostra.",
      ],
      meaning: () => [
        "O LDL calculado é uma estimativa, e as três equações podem dar números diferentes a partir do mesmo perfil. O boletim pode indicar o método; se não indicar, o laboratório sabe dizer qual usa.",
        `${LAB_MEANING} As recomendações da ESC/EAS também olham para o colesterol não-HDL e para a apolipoproteína B (apoB); veja a ${calc("non-hdl-cholesterol-calculator", "calculadora de não-HDL")}.`,
      ],
      faqs: (n) => [
        {
          question: "O que é a fórmula de Friedewald?",
          answer:
            "LDL = colesterol total − HDL − triglicéridos/5, tudo em mg/dL. Friedewald, Levy e Fredrickson publicaram-na em 1972 e desaconselharam o seu uso com triglicéridos acima de 400 mg/dL.",
        },
        {
          question: "Qual é mais exata: Friedewald, Martin-Hopkins ou Sampson?",
          answer:
            "Comparadas com medições de referência, Martin-Hopkins e Sampson ficam mais perto do que Friedewald, sobretudo com triglicéridos altos ou LDL baixo. Com valores habituais, as três costumam coincidir com poucos mg/dL de diferença. É o laboratório que escolhe qual indica.",
        },
        {
          question: "Pode calcular-se o LDL com triglicéridos altos?",
          answer: `Friedewald e a tabela original de Martin-Hopkins param nos 400 mg/dL. A equação de Sampson foi recomendada até ${n(800, 0)} mg/dL. Acima disso, os laboratórios medem o LDL diretamente.`,
        },
        {
          question: "Como uso estas equações com mmol/L?",
          answer: `Passe para mg/dL, aplique a equação e volte a converter; esta calculadora faz isso por si. Só para Friedewald, divida os triglicéridos em mmol/L por cerca de ${n(5 * CHOL * TG, 2)} (2,2 é um arredondamento comum).`,
        },
      ],
      learn: [APOB, NON_HDL, ...LIPID_LEARN],
      features: [
        "LDL por Friedewald, Martin-Hopkins (tabela de 180 células) e Sampson/NIH lado a lado",
        "Valores em mg/dL ou mmol/L",
        "Indica quando uma equação não se usa com os triglicéridos introduzidos",
        "A tabela completa dos fatores de Martin-Hopkins",
      ],
    },

    "non-hdl": {
      name: "Calculadora de colesterol não-HDL",
      summary: "O colesterol de todas as partículas exceto o HDL",
      formulaLine: "não-HDL = colesterol total − colesterol HDL",
      title: "Colesterol não-HDL: calculadora em mg/dL e mmol/L",
      description:
        "Colesterol não-HDL = colesterol total − colesterol HDL, em mg/dL ou mmol/L. Calculadora, tabelas nas duas unidades e porque não precisa de jejum.",
      heading: "Calculadora de colesterol não-HDL",
      answer: (n) =>
        `O colesterol não-HDL é o <strong>colesterol total menos o colesterol HDL</strong>, na mesma unidade. É o colesterol transportado por todas as partículas exceto o HDL: LDL, VLDL, os seus remanescentes e a lipoproteína(a). Um total de ${n(200, 0)} mg/dL e um HDL de ${n(50, 0)} mg/dL dão ${n(150, 0)} mg/dL; ${n(5.2, 1)} e ${n(1.3, 1)} mmol/L dão ${n(3.9, 1)} mmol/L.`,
      scope: "Esta página só faz a subtração, e não diz o que um resultado significa para si.",
      formulas: () => ["não-HDL = colesterol total − colesterol HDL"],
      formulaText: () => [
        "Não há nenhuma equação a estimar: o não-HDL é a diferença entre dois valores medidos, por isso tem o erro dessas duas medições e mais nenhum.",
        "O NHS indica o não-HDL ao lado do colesterol total e do HDL como parte da análise ao colesterol, e o NICE usa-o para acompanhar a medicação que reduz os lípidos (NG238, 2023). As recomendações da ESC/EAS (2019) apresentam-no como alternativa ao LDL, sobretudo quando os triglicéridos estão altos.",
      ],
      units: (n) => [
        "Subtraia numa só unidade: os dois valores em mg/dL (a maioria dos laboratórios portugueses e dos Estados Unidos) ou os dois em mmol/L (Reino Unido). O resultado fica nessa unidade.",
        `Para mudar de unidade, multiplique mmol/L por ${n(CHOL, 2)} para ter mg/dL, ou divida mg/dL por ${n(CHOL, 2)}. O fator é o mesmo para o colesterol total, o HDL e o não-HDL; veja o ${converter("cholesterol", "conversor de colesterol")}.`,
      ],
      example: (n) => [
        `Um boletim português: colesterol total ${n(200, 0)} mg/dL, HDL ${n(50, 0)} mg/dL. Não-HDL = <strong>${n(150, 0)} mg/dL</strong> (${n(150 / CHOL, 2)} mmol/L).`,
        `Um boletim britânico: colesterol total ${n(5.2, 1)} mmol/L, HDL ${n(1.3, 1)} mmol/L. Não-HDL = ${n(5.2, 1)} − ${n(1.3, 1)} = <strong>${n(3.9, 1)} mmol/L</strong>, ou seja ${n(3.9 * CHOL, 0)} mg/dL.`,
      ],
      tables: (n) => [
        {
          caption: "Colesterol não-HDL em mmol/L: total (linhas) menos HDL (colunas)",
          head: ["Total (mmol/L)", ...[1, 1.3, 1.6, 2].map((hdl) => `HDL ${n(hdl, 1)}`)],
        },
        {
          caption: "Colesterol não-HDL em mg/dL",
          head: ["Total (mg/dL)", ...[40, 50, 60, 70].map((hdl) => `HDL ${n(hdl, 0)}`)],
        },
      ],
      limits: () => [
        "Os dois valores têm de vir da mesma colheita e estar na mesma unidade.",
        "O não-HDL não usa os triglicéridos, que sobem depois de uma refeição, por isso muda pouco entre uma colheita em jejum e uma fora de jejum; o LDL calculado usa-os.",
        "O não-HDL inclui a lipoproteína(a), que o perfil lipídico habitual não indica à parte.",
      ],
      meaning: () => [
        "O não-HDL é a soma de vários tipos de partículas, por isso duas pessoas com o mesmo não-HDL podem tê-lo repartido de forma diferente entre o LDL e o resto.",
        LAB_MEANING,
      ],
      faqs: (n) => [
        {
          question: "Como se calcula o colesterol não-HDL?",
          answer: `Subtraia o colesterol HDL ao colesterol total, os dois na mesma unidade. Por exemplo, ${n(200, 0)} − ${n(50, 0)} = ${n(150, 0)} mg/dL.`,
        },
        {
          question: "O colesterol não-HDL é o mesmo que o LDL?",
          answer:
            "Não. O não-HDL inclui o LDL e ainda o colesterol do VLDL, dos remanescentes e da lipoproteína(a), por isso é mais alto do que o LDL da mesma colheita.",
        },
        {
          question: "Preciso de estar em jejum para o colesterol não-HDL?",
          answer:
            "O não-HDL usa só o colesterol total e o HDL, que mudam pouco depois de uma refeição, por isso não precisa de uma colheita em jejum. Siga as instruções do laboratório para o resto das análises.",
        },
      ],
      learn: [NON_HDL, APOB, ...LIPID_LEARN],
      features: [
        "Calcula o colesterol não-HDL a partir do total e do HDL",
        "Funciona em mg/dL ou mmol/L",
        "Tabelas nas duas unidades",
      ],
    },

    remnant: {
      name: "Calculadora de colesterol remanescente",
      summary: "O colesterol das partículas ricas em triglicéridos",
      formulaLine: "remanescente = colesterol total − HDL − LDL",
      title: "Colesterol remanescente: calculadora em mg/dL e mmol/L",
      description:
        "Colesterol remanescente = colesterol total − HDL − LDL, em mg/dL ou mmol/L, como o calculam Varbo e colegas (2013). Calculadora, exemplos e ressalvas.",
      heading: "Calculadora de colesterol remanescente",
      answer: (n) =>
        `O colesterol remanescente é o <strong>colesterol total menos o HDL menos o LDL</strong>: o colesterol das partículas ricas em triglicéridos (o VLDL e os seus remanescentes, e os remanescentes das quilomicras). Com total ${n(5.2, 1)}, HDL ${n(1.3, 1)} e LDL ${n(3.1, 1)} mmol/L dá ${n(0.8, 1)} mmol/L (cerca de ${n(0.8 * CHOL, 0)} mg/dL). É assim que Varbo e colegas o calcularam nos estudos de Copenhaga (2013).`,
      scope: "Esta página só faz a subtração, e não diz o que um resultado significa para si.",
      formulas: () => ["colesterol remanescente = colesterol total − HDL − LDL"],
      formulaText: () => [
        "Varbo e colegas (Journal of the American College of Cardiology, 2013) calcularam desta forma o colesterol remanescente, a partir de um perfil lipídico habitual fora de jejum, em mais de 73 000 pessoas de Copenhaga. A declaração de consenso de 2021 da European Atherosclerosis Society sobre as lipoproteínas ricas em triglicéridos descreve o mesmo cálculo.",
        "Importa saber que LDL se subtrai. Se o LDL do seu boletim foi calculado pela fórmula de Friedewald, a subtração devolve apenas triglicéridos ÷ 5 (em mg/dL): o remanescente não acrescenta nada ao que os triglicéridos já diziam. Diz mais com um LDL medido diretamente, ou calculado pela equação de Martin-Hopkins ou de Sampson.",
      ],
      units: (n) => [
        "Use a mesma unidade nos três valores. A maioria dos estudos sobre colesterol remanescente usa mmol/L; os laboratórios portugueses indicam sobretudo mg/dL.",
        `O fator do colesterol serve para qualquer deles: mg/dL = mmol/L × ${n(CHOL, 2)}. Veja o ${converter("cholesterol", "conversor de colesterol")}.`,
      ],
      example: (n) => [
        `Em mg/dL: total ${n(200, 0)}, HDL ${n(50, 0)} e LDL ${n(120, 0)} dão ${n(30, 0)} mg/dL. Se esse LDL de ${n(120, 0)} veio da fórmula de Friedewald com triglicéridos de ${n(150, 0)}, os ${n(30, 0)} são apenas ${n(150, 0)} ÷ 5. Com o ${calc("ldl-calculator", "LDL de Martin-Hopkins ou de Sampson")} do mesmo perfil (${n(value(PANEL_MG.martinHopkins), 0)} ou ${n(value(PANEL_MG.sampson), 0)}), dá ${n(150 - value(PANEL_MG.martinHopkins), 0)} ou ${n(150 - value(PANEL_MG.sampson), 0)} mg/dL.`,
        `Em mmol/L: total ${n(5.2, 1)}, HDL ${n(1.3, 1)}, LDL ${n(3.1, 1)}: ${n(5.2, 1)} − ${n(1.3, 1)} − ${n(3.1, 1)} = <strong>${n(0.8, 1)} mmol/L</strong>, ou ${n(0.8 * CHOL, 0)} mg/dL.`,
      ],
      tables: () => [
        {
          caption: "Colesterol remanescente em perfis de exemplo",
          head: ["Total (mmol/L)", "HDL", "LDL", "Remanescente (mmol/L)", "Remanescente (mg/dL)"],
        },
      ],
      limits: () => [
        "Os três valores têm de vir da mesma colheita. O colesterol remanescente muda depois de uma refeição; os estudos de Copenhaga usaram colheitas fora de jejum, por isso registe se a sua foi em jejum.",
        "Com um LDL de Friedewald, o resultado é triglicéridos ÷ 5 (mg/dL) e não diz nada de novo; e a própria fórmula de Friedewald não se usa com triglicéridos de 400 mg/dL ou mais.",
        "Um resultado abaixo de zero significa que os valores não encaixam (normalmente, um LDL de outra colheita ou de outro método).",
        "Alguns laboratórios medem diretamente o colesterol das partículas remanescentes; é outra análise, e os números não são intercambiáveis com este cálculo.",
      ],
      meaning: () => [
        "O colesterol remanescente é estudado sobretudo em coortes de investigação, e os laboratórios raramente o indicam. Os estudos que usam um valor de corte escolhem o seu; esta página não indica nenhum.",
        LAB_MEANING,
      ],
      faqs: (n) => [
        {
          question: "Como se calcula o colesterol remanescente?",
          answer: `Colesterol total menos HDL menos LDL, tudo na mesma unidade. Com ${n(5.2, 1)}, ${n(1.3, 1)} e ${n(3.1, 1)} mmol/L dá ${n(0.8, 1)} mmol/L.`,
        },
        {
          question: "Importa a forma como o meu LDL foi obtido?",
          answer:
            "Sim. Com um LDL de Friedewald, o colesterol remanescente é igual aos triglicéridos a dividir por 5 em mg/dL e não acrescenta nada. Um LDL medido, ou de Martin-Hopkins ou de Sampson, dá um número com mais informação.",
        },
        {
          question: "Quanto é o colesterol remanescente em mg/dL?",
          answer: `Multiplique mmol/L por ${n(CHOL, 2)}: ${n(0.8, 1)} mmol/L são ${n(0.8 * CHOL, 0)} mg/dL. Ou faça a subtração em mg/dL desde o início.`,
        },
      ],
      learn: [NON_HDL, TG_HDL, ...LIPID_LEARN],
      features: [
        "Calcula o colesterol remanescente a partir do total, do HDL e do LDL",
        "Funciona em mmol/L ou mg/dL",
        "Explica o efeito de um LDL calculado",
      ],
    },

    "cholesterol-ratio": {
      name: "Calculadora da razão do colesterol",
      summary: "O colesterol total a dividir pelo HDL",
      formulaLine: "razão = colesterol total ÷ colesterol HDL",
      title: "Razão colesterol total/HDL: calculadora em mg/dL ou mmol/L",
      description:
        "Razão colesterol total/HDL = total ÷ HDL, o mesmo número em mg/dL ou mmol/L; os boletins britânicos indicam-na e o QRISK3 usa-a. Calculadora e tabela.",
      heading: "Calculadora da razão do colesterol (total/HDL)",
      answer: (n) =>
        `A razão do colesterol é o <strong>colesterol total a dividir pelo colesterol HDL</strong>. Como os dois são colesterol, a unidade anula-se: ${n(200, 0)} ÷ ${n(50, 0)} mg/dL e ${n(5.2, 1)} ÷ ${n(1.3, 1)} mmol/L dão ambos ${n(4, 1)}. Os boletins britânicos costumam indicá-la, e o QRISK3, a calculadora cardiovascular que os médicos de família usam em Inglaterra, recebe-a como um dos seus dados.`,
      scope:
        "Esta página só faz a divisão. A razão é um dado entre muitos nas ferramentas que os médicos usam, e a página não diz o que um resultado significa para si.",
      formulas: () => ["razão = colesterol total ÷ colesterol HDL"],
      formulaText: () => [
        "O NICE pede que se meçam o colesterol total e o HDL, para a melhor estimativa do risco cardiovascular (NG238, recomendação 1.4.1). O QRISK3 pede a razão colesterol/HDL em vez dos dois valores, por isso os boletins britânicos indicam-na muitas vezes.",
        "A razão não tem unidade, por isso é o único valor dos lípidos que se lê da mesma forma num boletim português, britânico ou dos Estados Unidos.",
      ],
      units: (n) => [
        `Use a mesma unidade nos dois valores; a razão fica igual seja qual for a unidade escolhida. Misturar unidades dá uma razão errada: ${n(200, 0)} mg/dL ÷ ${n(1.3, 1)} mmol/L não são ${n(200 / 1.3, 0)}. Converta primeiro um deles com o ${converter("cholesterol", "conversor de colesterol")}.`,
      ],
      example: (n) => [
        `Total ${n(5.2, 1)} mmol/L e HDL ${n(1.3, 1)} mmol/L: ${n(5.2, 1)} ÷ ${n(1.3, 1)} = <strong>${n(4, 1)}</strong>.`,
        `O mesmo perfil em mg/dL, ${n(5.2 * CHOL, 0)} e ${n(1.3 * CHOL, 0)}: ${n(5.2 * CHOL, 0)} ÷ ${n(1.3 * CHOL, 0)} = ${n(4, 1)}, igualmente.`,
      ],
      tables: (n) => [
        {
          caption: "Razão total/HDL por colesterol total (linhas) e HDL (colunas)",
          head: [
            "Total (mmol/L)",
            "Total (mg/dL)",
            ...[0.9, 1.2, 1.5, 2].map(
              (hdl) => `HDL ${n(hdl, 1)} mmol/L (${n(hdl * CHOL, 0)} mg/dL)`,
            ),
          ],
        },
      ],
      limits: () => [
        "Os dois valores têm de vir da mesma colheita, na mesma unidade.",
        "A razão esconde os dois números que a formam: uma razão de 4 pode ser 4,0 ÷ 1,0 ou 8,0 ÷ 2,0 mmol/L. Guarde também os valores.",
        "Alguns boletins indicam a razão ao contrário, HDL/total, um número abaixo de 1. Confirme em que sentido está a sua.",
      ],
      meaning: () => [
        "A razão é um cálculo, não um veredicto. No QRISK3 é um de mais de uma dúzia de dados, ao lado da idade, da tensão arterial e da história clínica; sozinha, não dá nenhum valor de risco cardiovascular.",
        LAB_MEANING,
      ],
      faqs: (n) => [
        {
          question: "Como calculo a minha razão do colesterol?",
          answer: `Divida o colesterol total pelo colesterol HDL, os dois na mesma unidade. ${n(5.2, 1)} ÷ ${n(1.3, 1)} = ${n(4, 1)}.`,
        },
        {
          question: "A razão do colesterol muda entre mg/dL e mmol/L?",
          answer:
            "Não. Os dois valores são colesterol e partilham o mesmo fator, por isso as unidades anulam-se e a razão é a mesma.",
        },
        {
          question: "Para que usa o NHS a razão do colesterol?",
          answer:
            "É um dos dados do QRISK3, a calculadora que os médicos de família em Inglaterra usam para estimar o risco cardiovascular a 10 anos, juntamente com a idade, a tensão arterial e outros fatores.",
        },
      ],
      learn: [NON_HDL, ...LIPID_LEARN],
      features: [
        "Calcula a razão colesterol total/HDL",
        "Funciona em mmol/L ou mg/dL",
        "Tabela por colesterol total e HDL",
      ],
    },

    "tg-hdl": {
      name: "Calculadora da razão triglicéridos/HDL",
      summary: "Os triglicéridos a dividir pelo HDL, nas duas unidades",
      formulaLine: "TG ÷ HDL; a razão em mg/dL é 2,29 × a razão em mmol/L",
      title: "Razão triglicéridos/HDL: calculadora em mg/dL e mmol/L",
      description:
        "Razão TG/HDL = triglicéridos ÷ HDL. Ao contrário da total/HDL, depende da unidade: em mg/dL é 2,29 vezes a de mmol/L. A calculadora mostra as duas.",
      heading: "Calculadora da razão triglicéridos/HDL",
      answer: (n) =>
        `A razão triglicéridos/HDL é <strong>os triglicéridos a dividir pelo colesterol HDL</strong>, mas, ao contrário da razão total/HDL, depende da unidade: a razão em mg/dL é <strong>${n(TG_HDL_FACTOR, 2)} vezes</strong> a razão em mmol/L. Triglicéridos de ${n(150, 0)} e HDL de ${n(50, 0)} mg/dL dão ${n(3, 2)}; o mesmo sangue em mmol/L (${n(150 * TG, 2)} e ${n(50 / CHOL, 2)}) dá ${n(tgHdlRatio(150, 50, "mg/dL").mmol, 2)}. Esta calculadora mostra as duas.`,
      scope: "Esta página só faz a divisão, e não diz o que um resultado significa para si.",
      formulas: (n) => [
        "razão = triglicéridos ÷ colesterol HDL (no mesmo sistema de unidades)",
        `razão (mg/dL) = razão (mmol/L) × ${n(TG_HDL_FACTOR, 2)}`,
      ],
      formulaText: (n) => [
        `Os triglicéridos e o colesterol têm massas molares diferentes, por isso convertem-se com fatores diferentes: triglicéridos × ${n(TG, 4)} e colesterol ÷ ${n(CHOL, 2)} para ter mmol/L. Dividindo um pelo outro, sobra 1 ÷ (${n(TG, 4)} × ${n(CHOL, 2)}) = ${n(TG_HDL_FACTOR, 3)} entre as duas razões.`,
        "McLaughlin e colegas (Annals of Internal Medicine, 2003) estudaram a razão em 258 adultos com excesso de peso, como marcador de resistência à insulina. O resumo do artigo indica um valor de corte de 3,0 em unidades tradicionais e de 1,8 em unidades SI; convertendo 3,0 com os fatores desta página dá 1,3, por isso confirme a unidade, e a conversão, de qualquer número que leia.",
      ],
      units: (n) => [
        `Introduza os dois valores em mg/dL ou os dois em mmol/L; a calculadora converte e mostra a razão nas duas unidades. Para converter valores soltos veja o ${converter("triglycerides", "conversor de triglicéridos")} e o ${converter("cholesterol", "conversor de colesterol")}.`,
        `Os laboratórios portugueses e dos Estados Unidos indicam mg/dL, os do Reino Unido mmol/L. Uma razão sem unidade não se pode comparar: ${n(3, 1)} em mg/dL e ${n(3, 1)} em mmol/L são perfis diferentes.`,
      ],
      example: (n) => {
        const mg = tgHdlRatio(150, 50, "mg/dL");
        const mmol = tgHdlRatio(1.7, 1.3, "mmol/L");
        return [
          `Triglicéridos ${n(150, 0)} mg/dL e HDL ${n(50, 0)} mg/dL: ${n(150, 0)} ÷ ${n(50, 0)} = <strong>${n(mg.mg, 2)}</strong> (mg/dL). Em mmol/L são ${n(150 * TG, 2)} ÷ ${n(50 / CHOL, 2)} = <strong>${n(mg.mmol, 2)}</strong>, ou seja ${n(mg.mg, 2)} ÷ ${n(TG_HDL_FACTOR, 2)}.`,
          `Um boletim britânico com triglicéridos de ${n(1.7, 1)} e HDL de ${n(1.3, 1)} mmol/L: ${n(mmol.mmol, 2)} em mmol/L, ou ${n(mmol.mg, 2)} em mg/dL.`,
        ];
      },
      tables: () => [
        {
          caption: "Os mesmos perfis, com a razão em cada unidade",
          head: [
            "TG (mg/dL)",
            "TG (mmol/L)",
            "HDL (mg/dL)",
            "HDL (mmol/L)",
            "Razão, mg/dL",
            "Razão, mmol/L",
          ],
        },
      ],
      limits: () => [
        "Os dois valores têm de vir da mesma colheita. Os triglicéridos sobem depois de uma refeição, por isso uma colheita fora de jejum dá uma razão mais alta; registe de que tipo foi a sua.",
        "A maioria dos estudos sobre esta razão foi feita em grupos específicos (como os adultos com excesso de peso do estudo de McLaughlin), e os valores de corte não são intercambiáveis entre populações nem entre unidades.",
      ],
      meaning: () => [
        "A razão é um cálculo a partir de dois resultados dos lípidos; não é uma análise da resistência à insulina e não tem um valor de corte que sirva para toda a gente.",
        LAB_MEANING,
      ],
      faqs: (n) => [
        {
          question: "Como se calcula a razão triglicéridos/HDL?",
          answer: `Divida os triglicéridos pelo colesterol HDL, os dois em mg/dL ou os dois em mmol/L, e registe a unidade: ${n(150, 0)} ÷ ${n(50, 0)} mg/dL = ${n(3, 1)}.`,
        },
        {
          question: "Porque é que a minha razão TG/HDL é diferente em mmol/L?",
          answer: `Porque os triglicéridos e o colesterol se convertem com fatores diferentes. A razão em mg/dL é ${n(TG_HDL_FACTOR, 2)} vezes a razão em mmol/L.`,
        },
        {
          question: "Como passo uma razão TG/HDL de mmol/L para mg/dL?",
          answer: `Multiplique por ${n(TG_HDL_FACTOR, 2)}. Uma razão de ${n(1, 1)} em mmol/L é ${n(TG_HDL_FACTOR, 2)} em mg/dL.`,
        },
      ],
      learn: [TG_HDL, ...LIPID_LEARN],
      features: [
        "Calcula a razão triglicéridos/HDL",
        "Mostra a razão em mg/dL e em mmol/L",
        "Valores em qualquer das duas unidades",
      ],
    },

    egfr: {
      name: "Calculadora da TFGe (CKD-EPI 2021)",
      summary: "Taxa de filtração glomerular estimada a partir da creatinina, da idade e do sexo",
      formulaLine: "142 × min(Scr/κ;1)^α × max(Scr/κ;1)^−1,200 × 0,9938^idade × 1,012 (mulheres)",
      title: "Taxa de filtração glomerular: calculadora CKD-EPI 2021",
      description:
        "TFGe pela equação CKD-EPI 2021, sem raça (Inker e colegas, NEJM): 142 × min(Scr/κ;1)^α × max(Scr/κ;1)^−1,2 × 0,9938^idade, × 1,012 nas mulheres.",
      heading: "Calculadora da taxa de filtração glomerular: CKD-EPI 2021",
      answer: (n) =>
        `A TFGe, taxa de filtração glomerular estimada, calcula-se a partir da creatinina sérica, da idade e do sexo. A equação atual é a <strong>CKD-EPI 2021</strong> (Inker e colegas, New England Journal of Medicine), que retirou o termo de raça da versão de 2009: TFGe = 142 × min(Scr/κ; 1)^α × max(Scr/κ; 1)^−1,200 × 0,9938^idade × 1,012 nas mulheres. Uma mulher de ${n(50, 0)} anos com creatinina de ${n(1, 1)} mg/dL (${n(88, 0)} µmol/L) tem uma TFGe de ${n(EGFR_F, 0)} mL/min/1,73 m²; um homem com a mesma idade e a mesma creatinina, ${n(EGFR_M, 0)}.`,
      scope:
        "Esta página só faz as contas, para adultos. Uma TFGe isolada não estabelece doença renal, e a página não diz o que um resultado significa para si.",
      formulas: () => [
        "TFGe = 142 × min(Scr/κ; 1)^α × max(Scr/κ; 1)^−1,200 × 0,9938^idade × 1,012 [se mulher]",
        "mulheres: κ = 0,7, α = −0,241    homens: κ = 0,9, α = −0,302",
        "Scr em mg/dL = Scr em µmol/L ÷ 88,4",
      ],
      formulaText: () => [
        "Scr é a creatinina sérica em mg/dL, medida por um método rastreável à espectrometria de massa por diluição isotópica (IDMS), como são hoje os métodos dos laboratórios. O resultado vem em mL/min por 1,73 m² de superfície corporal, o tamanho para o qual a equação normaliza.",
        "Inker e colegas, do grupo CKD-EPI (2021), voltaram a ajustar a equação de 2009 sem o coeficiente para a raça negra, que tinha sido criticado. A National Kidney Foundation indica a equação de 2021 como o método recomendado para adultos, e o NIDDK publica os mesmos coeficientes.",
        "Abaixo de κ, a creatinina entra com o expoente pequeno α; acima de κ, com −1,200. É por isso que a TFGe muda devagar com a creatinina baixa e depressa acima desse ponto.",
      ],
      units: (n) => [
        `<strong>Creatinina.</strong> Os laboratórios portugueses e dos Estados Unidos indicam sobretudo mg/dL, os do Reino Unido µmol/L. A equação precisa de mg/dL, por isso esta calculadora divide µmol/L por ${n(88.4, 1)}. Veja o ${converter("creatinine", "conversor de creatinina")}.`,
        "<strong>Idade</strong> em anos completos, e <strong>sexo</strong> tal como a equação o define (foi ajustada para mulheres e homens). O resultado vem em mL/min/1,73 m², que os boletins escrevem muitas vezes mL/min/1,73m2.",
      ],
      example: (n) => [
        `Uma mulher de ${n(50, 0)} anos, creatinina ${n(1, 1)} mg/dL. Scr/κ = ${n(1, 1)} ÷ ${n(0.7, 1)} = ${n(1 / 0.7, 3)}, acima de 1, por isso o termo mínimo é 1 e o termo máximo é ${n(1 / 0.7, 3)}^−1,200 = ${n((1 / 0.7) ** -1.2, 4)}. O termo da idade é 0,9938^50 = ${n(0.9938 ** 50, 4)}.`,
        `142 × ${n((1 / 0.7) ** -1.2, 4)} × ${n(0.9938 ** 50, 4)} × 1,012 = <strong>${n(EGFR_F, 1)}</strong>, indicado como ${n(EGFR_F, 0)} mL/min/1,73 m².`,
        `Com a creatinina indicada como ${n(88, 0)} µmol/L: ${n(88, 0)} ÷ ${n(88.4, 1)} = ${n(88 / 88.4, 3)} mg/dL, o que dá ${n(ckdEpi2021(88 / 88.4, 50, "female"), 0)}.`,
      ],
      tables: () => {
        const head = ["Creatinina (mg/dL)", "(µmol/L)", "Idade 30", "40", "50", "60", "70", "80"];
        return [
          { caption: "TFGe (mL/min/1,73 m²) nas mulheres, CKD-EPI 2021", head },
          { caption: "TFGe (mL/min/1,73 m²) nos homens, CKD-EPI 2021", head },
          {
            caption: "Categorias de TFG da KDIGO (recomendações KDIGO 2024), mL/min/1,73 m²",
            head: ["Categoria", "TFG", "Designação da KDIGO"],
            note: "A KDIGO define a doença renal crónica por marcadores de lesão renal ou por uma TFG abaixo de 60 que se mantêm mais de 3 meses, com a albumina na urina como segundo eixo. Uma TFGe isolada não coloca ninguém numa categoria.",
          },
        ];
      },
      limits: () => [
        "Só para adultos: a equação foi desenvolvida em pessoas com 18 ou mais anos. Nas crianças usam-se outras equações.",
        "A função renal tem de estar estável. Durante uma doença aguda, a creatinina atrasa-se em relação às mudanças da filtração, e a estimativa pode ficar muito longe.",
        "A creatinina vem do músculo, por isso uma massa muscular muito alta ou muito baixa (culturistas, amputação, fragilidade), suplementos de creatina ou uma refeição com muita carne pouco antes da colheita alteram-na sem nenhuma mudança nos rins.",
        "É menos fiável na gravidez e nos extremos do tamanho corporal. A cistatina C, ou a equação combinada de creatinina e cistatina C do mesmo artigo, é uma alternativa que o seu médico pode usar.",
      ],
      meaning: () => [
        "A TFGe estima a filtração; não é a filtração medida, e numa pessoa as duas podem diferir bastante. Muitos laboratórios já indicam uma TFGe ao lado da creatinina, e o boletim diz que equação usou.",
        "A tabela da KDIGO está aqui como referência, tal como a KDIGO a publica. Se um resultado é relevante, e o que fazer a seguir, cabe ao seu médico, que o avalia com a albumina na urina, as análises anteriores e a sua história clínica.",
      ],
      faqs: (n) => [
        {
          question: "O que é a equação CKD-EPI 2021?",
          answer:
            "TFGe = 142 × min(Scr/κ; 1)^α × max(Scr/κ; 1)^−1,200 × 0,9938^idade, multiplicada por 1,012 nas mulheres, com κ 0,7 e α −0,241 nas mulheres, 0,9 e −0,302 nos homens, e a creatinina em mg/dL. Inker e colegas publicaram-na em 2021.",
        },
        {
          question: "Porque é que a equação de 2021 não usa a raça?",
          answer:
            "A equação de 2009 multiplicava a TFGe dos doentes de raça negra, um coeficiente que foi criticado. O grupo CKD-EPI voltou a ajustar a equação sem ele em 2021, e a National Kidney Foundation recomenda a nova versão.",
        },
        {
          question: "Como uso a creatinina em µmol/L?",
          answer: `Divida por ${n(88.4, 1)} para ter mg/dL: ${n(88, 0)} µmol/L são ${n(88 / 88.4, 2)} mg/dL. Esta calculadora aceita as duas unidades.`,
        },
        {
          question: "Posso usar esta calculadora numa criança?",
          answer:
            "Não. A CKD-EPI 2021 foi desenvolvida em adultos. Nas crianças usam-se outras equações, como a de Schwartz.",
        },
      ],
      learn: [
        EGFR,
        {
          href: "/pt/learn/labs/como-ler-analises-ao-sangue",
          text: "Como ler os resultados das análises ao sangue",
        },
        {
          href: "/pt/learn/labs/valores-de-referencia",
          text: "Valores de referência: porque mudam de laboratório para laboratório",
        },
      ],
      features: [
        "Calcula a TFGe com a equação de creatinina CKD-EPI 2021, sem raça",
        "Creatinina em mg/dL ou µmol/L",
        "Tabelas por creatinina e idade, para mulheres e homens",
        "Categorias de TFG da KDIGO como referência",
      ],
    },

    "heart-rate-zones": {
      name: "Calculadora de zonas de frequência cardíaca",
      summary: "A frequência cardíaca máxima de duas formas, e cinco zonas de treino",
      formulaLine:
        "FC máx. 220 − idade ou 208 − 0,7 × idade; Karvonen: repouso + % × (máx. − repouso)",
      title: "Zonas de frequência cardíaca: Karvonen e FC máxima",
      description:
        "Zonas de frequência cardíaca por Karvonen (repouso + % × (máx. − repouso)) ou % da máxima, com a FC máx. por 220 − idade ou 208 − 0,7 × idade (Tanaka).",
      heading: "Calculadora de zonas de frequência cardíaca",
      answer: (n) =>
        `As zonas de frequência cardíaca partem de uma frequência máxima. A estimativa habitual é <strong>220 − idade</strong>; Tanaka, Monahan e Seals (2001) mostraram que <strong>208 − 0,7 × idade</strong> se ajusta melhor às máximas medidas, sobretudo depois dos 40 anos. O <strong>método de Karvonen</strong> coloca depois cada zona dentro da reserva de frequência cardíaca: repouso + intensidade × (máxima − repouso). Aos ${n(40, 0)} anos as duas fórmulas dão ${n(maxHrFox(40), 0)} bpm; com uma frequência em repouso de ${n(60, 0)}, 70% da reserva são ${n(karvonen(180, 60, 0.7), 0)} bpm.`,
      scope:
        "Esta página só faz as contas. Uma fórmula dá uma média da população, e a página não diz com que intensidade deve fazer exercício.",
      formulas: () => [
        "FC máx. = 220 − idade",
        "FC máx. = 208 − 0,7 × idade (Tanaka, 2001)",
        "Karvonen: FC alvo = FC em repouso + intensidade × (FC máx. − FC em repouso)",
        "% da máxima: FC alvo = intensidade × FC máx.",
      ],
      formulaText: (n) => [
        "A fórmula 220 − idade remonta a Fox e colegas, em 1971, que a tiraram de um punhado de estudos anteriores. Tanaka e colegas notaram que a sua validade nunca tinha sido confirmada numa amostra com adultos mais velhos em número suficiente. Continua a ser a que a maioria das tabelas e muitos relógios usam.",
        `Tanaka, Monahan e Seals (Journal of the American College of Cardiology, 2001) reuniram 351 estudos com 18 712 pessoas e confirmaram o resultado num estudo de laboratório com 514 adultos saudáveis: 208 − 0,7 × idade, igual para mulheres e homens e para pessoas ativas e sedentárias. As duas fórmulas cruzam-se aos 40 anos; antes disso, 220 − idade dá mais, depois dá menos (${n(maxHrFox(60), 0)} contra ${n(maxHrTanaka(60), 0)} bpm aos 60). Gellish e colegas (2007), ao seguirem as mesmas pessoas durante 25 anos, chegaram a uma reta quase igual, 207 − 0,7 × idade.`,
        "Karvonen, Kentala e Mustala (1957) mediram a intensidade do treino como uma parte da reserva de frequência cardíaca, a diferença entre a frequência em repouso e a máxima, e não da máxima sozinha. Para a mesma percentagem, as zonas de Karvonen ficam mais altas do que as zonas em percentagem da máxima, e acompanham a sua frequência em repouso.",
        "As cinco faixas de 10%, dos 50% aos 100%, são uma convenção comum, não fazem parte de nenhum dos artigos; os fabricantes de relógios e os treinadores desenham as zonas de formas diferentes. A MedlinePlus indica 50–70% da máxima para exercício moderado e 70–85% para exercício vigoroso.",
      ],
      units: () => [
        "As frequências cardíacas estão em batimentos por minuto (bpm). Meça a frequência em repouso ao acordar, sentado ou deitado e quieto, ou use o valor em repouso que o seu relógio indica ao longo de vários dias.",
        "Se tem uma frequência cardíaca máxima de uma prova de esforço, introduza-a: substitui as duas fórmulas.",
      ],
      example: (n) => {
        const max = maxHrTanaka(55);
        return [
          `Uma pessoa de ${n(55, 0)} anos: 220 − ${n(55, 0)} = ${n(maxHrFox(55), 0)} bpm; 208 − 0,7 × ${n(55, 0)} = ${n(max, 1)} bpm.`,
          `Com os ${n(max, 1)} de Tanaka e uma frequência em repouso de ${n(65, 0)}, a reserva é de ${n(max - 65, 1)} bpm. Karvonen a 60% dá ${n(65, 0)} + 0,6 × ${n(max - 65, 1)} = <strong>${n(karvonen(max, 65, 0.6), 0)} bpm</strong>, e a 70%, ${n(karvonen(max, 65, 0.7), 0)} bpm. Em percentagem simples da máxima, 60% e 70% seriam ${n(0.6 * max, 0)} e ${n(0.7 * max, 0)} bpm.`,
        ];
      },
      tables: (n) => [
        {
          caption: "Frequência cardíaca máxima por idade, duas fórmulas (bpm)",
          head: ["Idade", "220 − idade", "208 − 0,7 × idade", "Diferença"],
        },
        {
          caption: `Zonas para uma pessoa de ${n(40, 0)} anos com ${n(60, 0)} bpm em repouso (máxima de ${n(180, 0)}, bpm)`,
          head: ["Zona", "Intensidade", "Karvonen (reserva)", "% da máxima"],
        },
      ],
      limits: () => [
        "As fórmulas por idade descrevem médias. As máximas medidas em pessoas da mesma idade espalham-se bastante à volta da reta, por isso a sua pode ser diferente das duas fórmulas.",
        "As duas fórmulas vêm de estudos em adultos.",
        "Os medicamentos que abrandam o coração, como os bloqueadores beta, baixam a frequência em repouso e a máxima; a MedlinePlus aconselha a perguntar ao médico qual é o seu intervalo se toma medicação para a tensão arterial.",
        "Os sensores de pulso podem atrasar-se ou falhar com intensidade alta; uma cinta peitoral costuma ficar mais perto.",
      ],
      meaning: () => [
        "As zonas são uma forma de descrever o esforço, não uma medida da condição física. Uma frequência numa dada zona não é boa nem má em si mesma.",
        "Se tem uma doença cardíaca, ou sintomas como dor no peito, sensação de desmaio ou falta de ar fora do habitual durante o exercício, fale com o seu médico antes de treinar por zonas.",
      ],
      faqs: (n) => [
        {
          question: "O que é a fórmula de Karvonen?",
          answer:
            "Frequência cardíaca alvo = frequência em repouso + intensidade × (frequência máxima − frequência em repouso). A diferença entre a máxima e a de repouso é a reserva de frequência cardíaca.",
        },
        {
          question: "A fórmula 220 menos a idade é exata?",
          answer: `É uma média grosseira. A de Tanaka, 208 − 0,7 × idade, ajusta-se melhor às máximas medidas, sobretudo depois dos 40: aos 60, 220 − idade dá ${n(maxHrFox(60), 0)} bpm e a de Tanaka ${n(maxHrTanaka(60), 0)}.`,
        },
        {
          question: "Porque é que as zonas do meu relógio são diferentes?",
          answer:
            "Cada fabricante escolhe a sua fórmula da frequência máxima, os limites das zonas e se usa a reserva de frequência cardíaca. Para comparar, configure a mesma máxima e a mesma frequência em repouso nos dois.",
        },
      ],
      learn: [],
      features: [
        "Frequência cardíaca máxima por 220 − idade e pela fórmula de Tanaka (208 − 0,7 × idade)",
        "Cinco zonas pela reserva de frequência cardíaca (Karvonen) ou em % da máxima",
        "Aceita uma frequência cardíaca máxima medida",
      ],
    },

    "sleep-debt": {
      name: "Calculadora de dívida de sono",
      summary: "As horas que faltaram ao seu objetivo de sono numa semana",
      formulaLine: "dívida = objetivo × noites − horas dormidas",
      title: "Dívida de sono: calculadora de uma semana",
      description:
        "Dívida de sono = objetivo × noites − horas dormidas, até 7 noites. Com a recomendação da AASM/SRS para adultos (7 h ou mais) e a tabela da NSF por idade.",
      heading: "Calculadora de dívida de sono",
      answer: (n) =>
        `A dívida de sono é a diferença entre o sono que pretende e o sono que teve: <strong>objetivo × noites − horas dormidas</strong>. Com um objetivo de ${n(8, 0)} horas e uma semana de ${EXAMPLES.sleepWeek.map((hours) => n(hours, 1)).join("; ")} horas, a dívida é de ${n(WEEK.total, 1)} horas. Para adultos, a American Academy of Sleep Medicine e a Sleep Research Society recomendam 7 horas ou mais por noite (2015).`,
      scope:
        "Esta página só soma horas. Não diz de quanto sono precisa nem o que uma dívida significa para si.",
      formulas: () => [
        "dívida = objetivo × noites − Σ horas dormidas",
        "cada noite: objetivo − horas dormidas (negativo quando dormiu mais)",
      ],
      formulaText: () => [
        "Não há uma fórmula publicada única para a dívida de sono. Esta calculadora faz um total corrido simples, em que as noites acima do objetivo compensam as noites abaixo. Algumas aplicações limitam o que uma noite longa pode compensar, ou dão mais peso às noites recentes; esta calculadora não faz nenhuma das duas coisas.",
        "O objetivo é seu. Como referência, o consenso da AASM e da SRS (Watson e colegas, 2015) recomenda 7 horas ou mais por noite, de forma regular, para adultos, e o painel da National Sleep Foundation (Hirshkowitz e colegas, 2015) indica intervalos por idade, na tabela abaixo.",
      ],
      units: () => [
        "Horas de sono, não horas na cama: as de um diário de sono ou o total de sono de um relógio, e não o tempo entre apagar a luz e levantar-se. Escreva 7,5 ou 7.5 para sete horas e meia, ou 7:30.",
        "Deixe uma noite em branco se não a souber; a calculadora conta só as noites que introduzir.",
      ],
      example: (n) => [
        `Objetivo de ${n(8, 0)} horas, sete noites: ${EXAMPLES.sleepWeek.map((hours) => n(hours, 1)).join(" + ")} = ${n(
          EXAMPLES.sleepWeek.reduce((a, b) => a + b, 0),
          1,
        )} horas dormidas.`,
        `${n(8, 0)} × 7 = ${n(56, 0)} horas pretendidas, por isso a dívida é ${n(56, 0)} − ${n(52.5, 1)} = <strong>${n(WEEK.total, 1)} horas</strong> (3 h 30 min), uma média de ${n(WEEK.average, 1)} horas por noite. As noites mais longas do fim de semana compensaram ${n(1.5, 1)} horas.`,
      ],
      tables: (n) => [
        {
          caption: "Sono recomendado por idade, em horas (National Sleep Foundation, 2015)",
          head: ["Grupo etário", "Horas"],
          note: "Para pessoas saudáveis e sem perturbações do sono; o painel nota que as necessidades variam de pessoa para pessoa. A AASM e a SRS recomendam 7 horas ou mais para adultos.",
        },
        {
          caption: `A semana do exemplo, objetivo de ${n(8, 0)} horas`,
          head: ["Noite", "Dormiu (h)", "Dívida nessa noite (h)", "Total acumulado (h)"],
        },
      ],
      limits: () => [
        "Os relógios e as pulseiras estimam o sono a partir do movimento e da frequência cardíaca, e podem contar como sono o tempo acordado e quieto; um diário tem os seus próprios erros. Compare sempre o mesmo tipo de registo.",
        "O cálculo dá o mesmo peso a todas as horas. Não diz nada sobre a profundidade ou a regularidade do sono, nem se uma noite longa compensa uma curta.",
        "Os números da NSF e da AASM são para pessoas sem perturbações do sono; o trabalho por turnos, a doença e alguns medicamentos mudam o que se aplica.",
      ],
      meaning: () => [
        "Um valor de dívida de sono é um total corrido, não uma medida do cansaço nem de mais nada.",
        "Se dorme mal na maioria das noites, ressona muito ou sente muito sono durante o dia, fale com o seu médico.",
      ],
      faqs: (n) => [
        {
          question: "Como se calcula a dívida de sono?",
          answer: `Multiplique as horas que pretende dormir pelo número de noites e subtraia as horas que dormiu. ${n(8, 0)} horas × 7 noites = ${n(56, 0)}; depois de ${n(52.5, 1)} horas de sono, a dívida é de ${n(3.5, 1)} horas.`,
        },
        {
          question: "Quantas horas de sono precisa um adulto?",
          answer:
            "A American Academy of Sleep Medicine e a Sleep Research Society recomendam 7 horas ou mais por noite para adultos; a National Sleep Foundation indica 7 a 9 horas para adultos dos 18 aos 64 anos e 7 a 8 a partir dos 65.",
        },
        {
          question: "Dá para recuperar o sono perdido ao fim de semana?",
          answer:
            "Neste cálculo, as horas a mais numa noite compensam as noites curtas. Se isso repõe o sono perdido no corpo é outra questão, a que esta calculadora não responde.",
        },
      ],
      learn: [],
      features: [
        "Soma a dívida de sono em até sete noites",
        "Aceita horas como 7,5, 7.5 ou 7:30",
        "Sono recomendado por idade, segundo a NSF",
      ],
    },
  },
};
