/**
 * Os conversores de unidades de análises em pt-PT (#618): `/pt/tools/lab-units`
 * e uma página por análise, com `LabUnitsHub.astro` e `LabUnitPage.astro`. Os
 * números vêm de `lib/labUnits.ts` através de `n` (com vírgula decimal). Os
 * termos são os dos boletins e da DGS: glicemia, triglicéridos, hemoglobina
 * glicada, valores de referência. Nenhum intervalo de referência é dado como
 * conselho: cada página diz que se aplicam os do laboratório.
 */
import type { LabUnitsCopy } from "../lab-units";
import {
  B12_PMOL_L_PER_PG_ML as B12,
  CHOLESTEROL_MG_DL_PER_MMOL_L as CHOLESTEROL,
  CREATININE_UMOL_L_PER_MG_DL as CREATININE,
  ESTRADIOL_PMOL_L_PER_PG_ML as ESTRADIOL,
  FERRITIN_PMOL_L_PER_NG_ML as FERRITIN_PMOL,
  GLUCOSE_MG_DL_PER_MMOL_L as GLUCOSE,
  TESTOSTERONE_NG_DL_PER_NMOL_L as TESTOSTERONE,
  TRIGLYCERIDES_MMOL_L_PER_MG_DL as TRIGLYCERIDES,
  URIC_ACID_UMOL_L_PER_MG_DL as URIC_ACID,
  VITAMIN_D2_NMOL_L_PER_NG_ML as VITAMIN_D2,
  VITAMIN_D_IU_PER_UG as IU_PER_UG,
  VITAMIN_D_NMOL_L_PER_NG_ML as VITAMIN_D,
} from "../../lib/labUnits";

const hub = "/pt/tools/lab-units";
const link = (slug: string, text: string) => `<a href="${hub}/${slug}">${text}</a>`;
const US = "Estados Unidos";
const UK = "Reino Unido";
const PT = "Portugal";
/** O catálogo nacional de análises (CPAL), que indica a unidade de cada análise. */
const CPAL = "no Catálogo Português de Análises de Laboratório (CPAL)";

export const labUnits: LabUnitsCopy = {
  ui: {
    eyebrow: "Conversor de unidades de análises",
    hubCrumb: "Conversor de unidades de análises",
    free: "É gratuita, funciona no navegador sem criar conta, e nada do que escrever sai desta página.",
    calculator: "Converter um resultado",
    hint: "Escreva em qualquer caixa e as outras atualizam-se. Pode usar vírgula ou ponto como separador decimal.",
    invalid: "Introduza um número, como 30 ou 4,5.",
    noscript:
      "A calculadora precisa de JavaScript. A fórmula e as tabelas abaixo funcionam sem ele.",
    formula: "A fórmula",
    table: "Valores comuns",
    regions: "Que unidade usa o seu laboratório",
    place: "Onde",
    unit: "Unidade habitual nos boletins",
    example: "Exemplo passo a passo",
    notes: "Antes de comparar resultados",
    faq: "Perguntas",
    sources: "Fontes",
    otherLanguage: "(em inglês)",
    related: "Outros conversores",
    checked: (date) => `Fatores confirmados nestas fontes a ${date}.`,
    scope:
      "Esta página só converte unidades. Não diz o que um resultado significa para si: aplicam-se os valores de referência impressos pelo seu laboratório, e o seu médico pode explicá-los.",
    doseScope:
      "Esta página só converte unidades de dose. Não diz quanta vitamina D deve tomar: siga o rótulo do produto ou o seu médico.",
    cta: {
      heading: "Guarde as suas análises num registo privado",
      text: "O OpenValens guarda os seus resultados parâmetro a parâmetro, para os acompanhar ao longo dos anos, e pode mostrar a glicose, o colesterol, os triglicéridos e a creatinina em mg/dL ou mmol/L, como preferir.",
      trial: "Começar o período experimental",
      demo: "Experimentar a demonstração",
    },
    browserRequirements: "A calculadora precisa de JavaScript; as tabelas funcionam sem ele.",
  },

  hub: {
    title: "Conversor de unidades de análises clínicas",
    description:
      "Converta resultados de análises entre mg/dL e mmol/L, ng/mL e nmol/L: glicemia, colesterol, HbA1c, vitamina D, B12, ferritina, creatinina e outras.",
    heading: "Conversor de unidades de análises",
    lede: "Converta um resultado de análises entre as unidades de massa que os laboratórios portugueses costumam usar (mg/dL, ng/mL) e as unidades SI (mmol/L, nmol/L) dos boletins do Reino Unido e de outros países. Cada conversor indica o fator e de onde vem, com uma tabela de valores comuns nos dois sentidos.",
    listHeading: "Os conversores",
    columns: { marker: "Análise", units: "Unidades", factor: "Fator" },
    factors: (n) => ({
      glucose: `mmol/L = mg/dL ÷ ${n(GLUCOSE, 3)}`,
      cholesterol: `mmol/L = mg/dL ÷ ${n(CHOLESTEROL, 2)}`,
      triglycerides: `mmol/L = mg/dL × ${n(TRIGLYCERIDES, 4)}`,
      hba1c: "mmol/mol = 10,93 × % − 23,5",
      "vitamin-d": `nmol/L = ng/mL × ${n(VITAMIN_D, 3)}`,
      "vitamin-d-dose": `UI = µg × ${n(IU_PER_UG, 0)}`,
      "vitamin-b12": `pmol/L = pg/mL × ${n(B12, 3)}`,
      ferritin: "µg/L = ng/mL (o mesmo número)",
      creatinine: `µmol/L = mg/dL × ${n(CREATININE, 1)}`,
      "uric-acid": `µmol/L = mg/dL × ${n(URIC_ACID, 2)}`,
      testosterone: `nmol/L = ng/dL ÷ ${n(TESTOSTERONE, 2)}`,
      estradiol: `pmol/L = pg/mL × ${n(ESTRADIOL, 3)}`,
    }),
    systemsHeading: "Porque é que a mesma análise aparece em duas unidades",
    systems: [
      "As unidades convencionais indicam a massa de uma substância num volume de sangue, como miligramas por decilitro (mg/dL). As unidades SI, do Sistema Internacional de Unidades, indicam a quantidade de substância, como milimoles por litro (mmol/L). Passar de uma para a outra usa a massa molar da substância, por isso cada análise tem o seu fator: não há um fator único para todas.",
      "Em Portugal, os laboratórios usam sobretudo unidades de massa. O Catálogo Português de Análises de Laboratório (CPAL) indica mg/dL para a glicose, o colesterol e a creatinina, ng/mL para a vitamina D e a ferritina, e pg/mL para a vitamina B12; a DGS pede a HbA1c em mmol/mol e em %. No Reino Unido usam-se unidades SI, e nos Estados Unidos sobretudo unidades convencionais. As unidades podem variar de laboratório para laboratório: confirme sempre a unidade impressa ao lado do valor.",
      "A HbA1c é a exceção: as suas duas unidades, % (NGSP) e mmol/mol (IFCC), vêm de dois sistemas de referência e ligam-se por uma equação, não por um fator. A ferritina tem o mesmo número em ng/mL e em µg/L.",
    ],
    compareHeading: "Antes de comparar dois resultados",
    compare: [
      "Confirme a unidade impressa ao lado de cada valor. Uma glicemia de 100 está em mg/dL; uma glicemia de 5,6 está em mmol/L. As duas podem descrever a mesma amostra de sangue.",
      "Se precisar do resultado e dos valores de referência na mesma unidade, converta-os juntos, com o mesmo fator.",
      "Os valores de referência são do laboratório que os definiu: os métodos diferem, por isso os valores impressos em cada boletim aplicam-se a esse boletim.",
      "O arredondamento mexe no último algarismo. Uma glicemia de 5,6 mmol/L volta a dar 101 mg/dL, e não 100, porque o laboratório já arredondou o resultado.",
    ],
    faqs: [
      {
        question: "Porque não há um fator único para todas as análises?",
        answer:
          "Porque cada fator vem da massa molar da substância medida. A partir de mg/dL, a glicose divide por 18,016 e o colesterol por 38,67; a creatinina e o ácido úrico multiplicam por 88,4 e 59,48 para dar µmol/L.",
      },
      {
        question: "Que unidade usa o meu laboratório?",
        answer:
          "A que está impressa ao lado de cada resultado no boletim. Em Portugal são sobretudo mg/dL, ng/mL e pg/mL; no Reino Unido, mmol/L, nmol/L ou µmol/L; nos Estados Unidos, mg/dL ou ng/mL. As unidades podem variar de laboratório para laboratório.",
      },
      {
        question: "Converter um resultado muda o que ele significa?",
        answer:
          "Não. Um valor convertido é a mesma medição noutra unidade. Compare-o com valores de referência na mesma unidade, de preferência os do laboratório que fez a análise.",
      },
    ],
  },

  markers: {
    glucose: {
      name: "Glicemia (glicose)",
      title: "Glicemia: converter mg/dL em mmol/L",
      description:
        "Converta a glicemia entre mg/dL e mmol/L: mmol/L = mg/dL ÷ 18,016. Calculadora, tabela de 70 a 300 mg/dL e a fonte do fator, para boletins portugueses.",
      heading: "Conversor de glicemia: mg/dL para mmol/L",
      answer: (n) =>
        `Para converter a glicemia de mg/dL para mmol/L, divida por <strong>${n(GLUCOSE, 3)}</strong> (ou multiplique por 0,0555). Para passar de mmol/L para mg/dL, multiplique por ${n(GLUCOSE, 3)}. Assim, 100 mg/dL são ${n(100 / GLUCOSE, 1)} mmol/L, e 7,0 mmol/L são ${n(7 * GLUCOSE, 0)} mg/dL.`,
      inputLabels: ["Glicemia em mg/dL", "Glicemia em mmol/L"],
      formulas: (n) => [`mmol/L = mg/dL ÷ ${n(GLUCOSE, 3)}`, `mg/dL = mmol/L × ${n(GLUCOSE, 3)}`],
      formulaText: (n) => [
        `A glicose (C₆H₁₂O₆) tem uma massa molar de 180,16 g/mol (PubChem). Uma milimole por litro são 180,16 mg por litro, e um decilitro é a décima parte de um litro, por isso 1 mmol/L são ${n(GLUCOSE, 3)} mg/dL.`,
        "As tabelas de referência arredondam o fator: a tabela SI da Labcorp usa 18,02, e o NIDDK multiplica mg/dL por 0,0555. Os resultados coincidem até à primeira casa decimal em mmol/L.",
      ],
      tableCaptions: ["mg/dL para mmol/L", "mmol/L para mg/dL"],
      regions: [
        {
          place: PT,
          text: `mg/dL, ${CPAL}; as normas da DGS acrescentam mmol/L entre parênteses. Nos boletins aparece como <em>glicemia</em> (ou <em>glicémia</em>) ou <em>glucose</em>.`,
        },
        { place: UK, text: "mmol/L" },
        { place: US, text: "mg/dL" },
      ],
      example: (n) => [
        `Um boletim português indica uma glicemia em jejum de 95 mg/dL. Divida por ${n(GLUCOSE, 3)}: 95 ÷ ${n(GLUCOSE, 3)} = ${n(95 / GLUCOSE, 3)}, que arredonda para <strong>${n(95 / GLUCOSE, 1)} mmol/L</strong>.`,
        `No sentido inverso, um resultado do Reino Unido de 6,1 mmol/L: 6,1 × ${n(GLUCOSE, 3)} = ${n(6.1 * GLUCOSE, 2)}, ou seja, <strong>${n(6.1 * GLUCOSE, 0)} mg/dL</strong>.`,
      ],
      notes: () => [
        "Os laboratórios dão a glicemia em mg/dL sem casas decimais e em mmol/L com uma, por isso um valor convertido e reconvertido pode mudar 1 mg/dL.",
        "O fator é o mesmo para a glicemia em jejum, ocasional ou depois de uma refeição: só muda a colheita. O boletim indica qual é.",
        "Um glucómetro ou um sensor mostra a unidade definida para o país onde é vendido; confirme a unidade no ecrã antes de comparar com uma análise do laboratório.",
        `A HbA1c não é a glicemia e tem as suas próprias unidades: veja o ${link("hba1c", "conversor de HbA1c")}.`,
      ],
      faqs: (n) => [
        {
          question: "Como converto a glicemia de mg/dL para mmol/L?",
          answer: `Divida por ${n(GLUCOSE, 3)}. Por exemplo, 100 mg/dL ÷ ${n(GLUCOSE, 3)} = ${n(100 / GLUCOSE, 1)} mmol/L.`,
        },
        {
          question: "Porque é que algumas tabelas dividem por 18?",
          answer: `18 é o fator arredondado. A massa molar da glicose é 180,16 g/mol, por isso o fator exato é ${n(GLUCOSE, 3)}; os dois dão o mesmo resultado com uma casa decimal em quase todos os casos.`,
        },
        {
          question: "5,5 mmol/L é o mesmo que 100 mg/dL?",
          answer: `Quase: 5,5 mmol/L são ${n(5.5 * GLUCOSE, 0)} mg/dL, e 100 mg/dL são ${n(100 / GLUCOSE, 1)} mmol/L.`,
        },
      ],
      features: [
        "Converte a glicemia entre mg/dL e mmol/L nos dois sentidos",
        "Tabela de valores comuns de 70 a 300 mg/dL",
      ],
    },

    cholesterol: {
      name: "Colesterol (total, LDL, HDL)",
      title: "Colesterol: mg/dL em mmol/L (LDL, HDL)",
      description:
        "Converta o colesterol total, LDL e HDL entre mg/dL e mmol/L: mmol/L = mg/dL ÷ 38,67. Calculadora, tabelas de valores comuns e as fontes.",
      heading: "Conversor de colesterol: mg/dL para mmol/L",
      answer: (n) =>
        `Para converter o colesterol total, LDL ou HDL de mg/dL para mmol/L, divida por <strong>${n(CHOLESTEROL, 2)}</strong> (ou multiplique por 0,02586). Para passar de mmol/L para mg/dL, multiplique por ${n(CHOLESTEROL, 2)}. Assim, um LDL de 100 mg/dL são ${n(100 / CHOLESTEROL, 2)} mmol/L.`,
      inputLabels: ["Colesterol em mg/dL", "Colesterol em mmol/L"],
      formulas: (n) => [
        `mmol/L = mg/dL ÷ ${n(CHOLESTEROL, 2)}`,
        `mg/dL = mmol/L × ${n(CHOLESTEROL, 2)}`,
      ],
      formulaText: () => [
        "O colesterol (C₂₇H₄₆O) tem uma massa molar de cerca de 386,7 g/mol (PubChem), por isso 1 mmol/L são 38,67 mg/dL. A tabela SI do Manual Merck multiplica mg/dL por 0,02586, que é o mesmo fator.",
        "O mesmo fator serve para o colesterol total, LDL, HDL e não-HDL: o laboratório mede o colesterol que cada fração transporta. A Norma 066/2011 da DGS, o NIDDK e a Labcorp arredondam para 0,0259; os resultados diferem no máximo 0,01 mmol/L nos valores habituais.",
      ],
      tableCaptions: ["mg/dL para mmol/L", "mmol/L para mg/dL"],
      regions: [
        {
          place: PT,
          text: `mg/dL, ${CPAL}. A Norma 066/2011 da DGS dá a conversão: mg/dL × 0,0259 = mmol/L.`,
        },
        { place: UK, text: "mmol/L" },
        { place: US, text: "mg/dL" },
      ],
      example: (n) => [
        `Um boletim indica um colesterol LDL de 130 mg/dL: 130 ÷ ${n(CHOLESTEROL, 2)} = ${n(130 / CHOLESTEROL, 3)}, ou seja, <strong>${n(130 / CHOLESTEROL, 2)} mmol/L</strong>.`,
        `Um colesterol total de 5,2 mmol/L num boletim do Reino Unido: 5,2 × ${n(CHOLESTEROL, 2)} = ${n(5.2 * CHOLESTEROL, 2)}, ou seja, <strong>${n(5.2 * CHOLESTEROL, 0)} mg/dL</strong>.`,
      ],
      notes: () => [
        `Os triglicéridos têm outra massa molar e outro fator: use o ${link("triglycerides", "conversor de triglicéridos")}.`,
        "O colesterol não-HDL é o colesterol total menos o HDL, e converte-se com o mesmo fator.",
        "O LDL pode ser medido ou calculado a partir dos outros valores; em ambos os casos é colesterol, e o fator é o mesmo.",
        "Em mmol/L, o colesterol vem com uma ou duas casas decimais, por isso um valor reconvertido para mg/dL pode mudar 1 ou 2.",
      ],
      faqs: (n) => [
        {
          question: "O fator é o mesmo para o LDL e o HDL?",
          answer: `Sim. O colesterol total, LDL, HDL e não-HDL convertem-se todos com ${n(CHOLESTEROL, 2)}, porque cada um é uma medida de colesterol.`,
        },
        {
          question: "Quanto é um LDL de 100 mg/dL em mmol/L?",
          answer: `${n(100 / CHOLESTEROL, 2)} mmol/L (100 ÷ ${n(CHOLESTEROL, 2)}).`,
        },
        {
          question: "Posso usar este fator para os triglicéridos?",
          answer: `Não. Os triglicéridos convertem-se com mg/dL × ${n(TRIGLYCERIDES, 4)}, cerca de 2,3 vezes o fator do colesterol.`,
        },
      ],
      features: [
        "Converte o colesterol total, LDL e HDL entre mg/dL e mmol/L",
        "Tabelas de valores comuns nos dois sentidos",
      ],
    },

    triglycerides: {
      name: "Triglicéridos",
      title: "Triglicéridos: converter mg/dL em mmol/L",
      description:
        "Converta os triglicéridos entre mg/dL e mmol/L: mmol/L = mg/dL × 0,0113. Calculadora, tabelas e porque é que o fator é diferente do do colesterol.",
      heading: "Conversor de triglicéridos: mg/dL para mmol/L",
      answer: (n) =>
        `Para converter os triglicéridos de mg/dL para mmol/L, multiplique por <strong>${n(TRIGLYCERIDES, 4)}</strong>. Para passar de mmol/L para mg/dL, divida por ${n(TRIGLYCERIDES, 4)} (cerca de × ${n(1 / TRIGLYCERIDES, 1)}). Assim, 150 mg/dL são ${n(150 * TRIGLYCERIDES, 2)} mmol/L.`,
      inputLabels: ["Triglicéridos em mg/dL", "Triglicéridos em mmol/L"],
      formulas: (n) => [
        `mmol/L = mg/dL × ${n(TRIGLYCERIDES, 4)}`,
        `mg/dL = mmol/L ÷ ${n(TRIGLYCERIDES, 4)}`,
      ],
      formulaText: (n) => [
        `Os triglicéridos do sangue são uma mistura de moléculas, por isso as tabelas de conversão usam uma delas como referência: a trioleína, com uma massa molar de 885,4 g/mol (PubChem). O NIDDK, a Labcorp e o Manual Merck dão todos mg/dL × ${n(TRIGLYCERIDES, 4)} = mmol/L; a Labcorp dá ${n(1 / TRIGLYCERIDES, 1)} para o sentido inverso.`,
        "A massa molar da trioleína dá 0,01129, por isso o fator publicado é o mesmo até ao terceiro algarismo significativo.",
      ],
      tableCaptions: ["mg/dL para mmol/L", "mmol/L para mg/dL"],
      regions: [
        { place: PT, text: `mg/dL, ${CPAL} e na Norma 066/2011 da DGS.` },
        { place: UK, text: "mmol/L" },
        { place: US, text: "mg/dL" },
      ],
      example: (n) => [
        `Um boletim indica triglicéridos de 180 mg/dL: 180 × ${n(TRIGLYCERIDES, 4)} = ${n(180 * TRIGLYCERIDES, 3)}, ou seja, <strong>${n(180 * TRIGLYCERIDES, 2)} mmol/L</strong>.`,
        `Um resultado do Reino Unido de 1,2 mmol/L: 1,2 ÷ ${n(TRIGLYCERIDES, 4)} = ${n(1.2 / TRIGLYCERIDES, 1)}, ou seja, <strong>${n(1.2 / TRIGLYCERIDES, 0)} mg/dL</strong>.`,
      ],
      notes: () => [
        `Não use aqui o fator do colesterol. O colesterol divide por 38,67; os triglicéridos, uma molécula mais pesada, dividem por cerca de 88,5. Veja o ${link("cholesterol", "conversor de colesterol")}.`,
        "O boletim indica se a colheita foi em jejum. Um resultado em jejum e outro sem jejum são medições diferentes, por isso compare resultados equivalentes.",
        "Em mmol/L, os triglicéridos vêm com uma ou duas casas decimais; um valor reconvertido para mg/dL pode mudar algumas unidades.",
      ],
      faqs: (n) => [
        {
          question: "Quanto são 150 mg/dL de triglicéridos em mmol/L?",
          answer: `${n(150 * TRIGLYCERIDES, 2)} mmol/L (150 × ${n(TRIGLYCERIDES, 4)}).`,
        },
        {
          question: "Porque é que o fator é diferente do do colesterol?",
          answer:
            "Porque as moléculas têm massas diferentes. Os triglicéridos convertem-se como trioleína, com cerca de 885 g/mol, e o colesterol tem cerca de 387 g/mol.",
        },
      ],
      features: [
        "Converte os triglicéridos entre mg/dL e mmol/L nos dois sentidos",
        "Tabelas de valores comuns nos dois sentidos",
      ],
    },

    hba1c: {
      name: "Hemoglobina glicada (HbA1c)",
      title: "HbA1c: converter % em mmol/mol e glicemia média",
      description:
        "Converta a HbA1c entre % (NGSP) e mmol/mol (IFCC): mmol/mol = 10,93 × % − 23,5, ou seja, 7% = 53. Mostra também a glicemia média estimada.",
      heading: "Conversor de HbA1c: % para mmol/mol",
      answer: (n) =>
        `HbA1c em mmol/mol (IFCC) = <strong>10,93 × HbA1c em % (NGSP) − 23,5</strong>. Assim, 7% são ${n(10.93 * 7 - 23.5, 0)} mmol/mol, e 48 mmol/mol são ${n(0.09148 * 48 + 2.152, 1)}%. A calculadora mostra também a glicemia média estimada para o resultado.`,
      inputLabels: ["HbA1c em % (NGSP)", "HbA1c em mmol/mol (IFCC)"],
      derivedHeading: "Glicemia média estimada (ADAG)",
      formulas: () => [
        "mmol/mol = 10,93 × % − 23,5",
        "% = 0,09148 × mmol/mol + 2,152",
        "glicemia média estimada (mg/dL) = 28,7 × % − 46,7",
        "glicemia média estimada (mmol/L) = 1,5944 × % − 2,594",
      ],
      formulaText: () => [
        "A HbA1c não tem um fator de massa molar. As suas duas unidades vêm de dois sistemas de referência: a percentagem é a escala do NGSP, alinhada com o estudo DCCT, e mmol/mol é o método de referência da IFCC. O NGSP publica a equação mestra que as liga, nos dois sentidos, como acima.",
        "A glicemia média estimada vem do estudo ADAG (Nathan e colegas, <em>Diabetes Care</em>, 2008), que comparou a HbA1c com medições frequentes da glicemia ao longo de três meses. As suas retas de regressão dão a glicemia média estimada em mg/dL e em mmol/L; a calculadora da American Diabetes Association e o NGSP usam as mesmas retas.",
      ],
      tableCaptions: [
        "% (NGSP) para mmol/mol (IFCC)",
        "mmol/mol (IFCC) para % (NGSP)",
        "% para glicemia média estimada",
      ],
      regions: [
        {
          place: PT,
          text: "As duas. A Norma 033/2011 da DGS pede que os resultados sejam apresentados em mmol/mol (IFCC) e em percentagem (NGSP/DCCT), e recomenda indicar também a glicemia média estimada. Alguns boletins mostram só uma das unidades, por isso confirme qual é.",
        },
        {
          place: UK,
          text: "mmol/mol (IFCC). A Diabetes UK diz que mmol/mol é a unidade padrão desde 2009.",
        },
        { place: US, text: "% (NGSP)" },
      ],
      example: (n) => [
        `Um boletim indica HbA1c de 6,8%. Em mmol/mol: 10,93 × 6,8 − 23,5 = ${n(10.93 * 6.8 - 23.5, 2)}, ou seja, <strong>${n(10.93 * 6.8 - 23.5, 0)} mmol/mol</strong>.`,
        `A glicemia média estimada correspondente: 28,7 × 6,8 − 46,7 = ${n(28.7 * 6.8 - 46.7, 2)}, ou seja, <strong>${n(28.7 * 6.8 - 46.7, 0)} mg/dL</strong>; em mmol/L, 1,5944 × 6,8 − 2,594 = <strong>${n(1.5944 * 6.8 - 2.594, 1)} mmol/L</strong>.`,
        `No sentido inverso, um boletim que indica 42 mmol/mol: 0,09148 × 42 + 2,152 = ${n(0.09148 * 42 + 2.152, 3)}, ou seja, <strong>${n(0.09148 * 42 + 2.152, 1)}%</strong>.`,
      ],
      notes: () => [
        "As equações valem para resultados de métodos certificados pelo NGSP, que a maioria dos laboratórios usa. Um boletim que indique outro método pode precisar da conversão do próprio laboratório.",
        "mmol/mol (HbA1c) e mmol/L (glicemia) são grandezas diferentes. Uma HbA1c de 48 mmol/mol não é uma glicemia de 48.",
        "A glicemia média estimada é a média que o estudo ADAG encontrou para cada HbA1c, com grande variação entre pessoas. É uma estimativa, não uma medição da sua glicemia.",
        "Em mmol/mol a HbA1c é um número inteiro e em % tem uma casa decimal, por isso um valor convertido pode diferir 1 mmol/mol do valor do laboratório.",
      ],
      faqs: (n) => [
        {
          question: "Quanto é uma HbA1c de 7% em mmol/mol?",
          answer: `${n(10.93 * 7 - 23.5, 0)} mmol/mol (10,93 × 7 − 23,5 = ${n(10.93 * 7 - 23.5, 2)}).`,
        },
        {
          question: "Quanto são 48 mmol/mol em %?",
          answer: `${n(0.09148 * 48 + 2.152, 1)}% (0,09148 × 48 + 2,152 = ${n(0.09148 * 48 + 2.152, 2)}).`,
        },
        {
          question: "O que é a glicemia média estimada?",
          answer: `É a glicemia média que corresponde a um resultado de HbA1c, segundo o estudo ADAG. Para 7% são ${n(28.7 * 7 - 46.7, 0)} mg/dL (${n(1.5944 * 7 - 2.594, 1)} mmol/L).`,
        },
      ],
      features: [
        "Converte a HbA1c entre % (NGSP) e mmol/mol (IFCC) nos dois sentidos",
        "Mostra a glicemia média estimada (ADAG) em mg/dL e mmol/L",
        "Tabelas de valores comuns",
      ],
    },

    "vitamin-d": {
      name: "Vitamina D (25-OH)",
      title: "Vitamina D: converter ng/mL em nmol/L (25-OH)",
      description:
        "Converta a 25-hidroxivitamina D entre ng/mL e nmol/L: nmol/L = ng/mL × 2,496, ou seja, 30 ng/mL = 74,9 nmol/L. Calculadora e tabela de 10 a 150 ng/mL.",
      heading: "Conversor de vitamina D: ng/mL para nmol/L",
      answer: (n) =>
        `Para converter um resultado de vitamina D (25-hidroxivitamina D) de ng/mL para nmol/L, multiplique por <strong>${n(VITAMIN_D, 3)}</strong>. Para passar de nmol/L para ng/mL, divida por ${n(VITAMIN_D, 3)} (ou multiplique por 0,4006). Assim, 30 ng/mL são ${n(30 * VITAMIN_D, 1)} nmol/L, e 50 nmol/L são ${n(50 / VITAMIN_D, 1)} ng/mL.`,
      inputLabels: ["Vitamina D (25-OH) em ng/mL", "Vitamina D (25-OH) em nmol/L"],
      formulas: (n) => [
        `nmol/L = ng/mL × ${n(VITAMIN_D, 3)}`,
        `ng/mL = nmol/L ÷ ${n(VITAMIN_D, 3)}`,
      ],
      formulaText: (n) => [
        `A análise da vitamina D mede a 25-hidroxivitamina D, escrita 25(OH)D, a forma que circula no sangue; no CPAL chama-se calcifediol. A nota analítica do CDC para o inquérito NHANES dá 1 ng/mL = 2,4959 nmol/L para a 25(OH)D total e a 25(OH)D3, e o Manual Merck usa ${n(VITAMIN_D, 3)}.`,
        "Muitas tabelas arredondam para 2,5, ou dizem que 1 nmol/L = 0,4 ng/mL. A diferença é inferior a 0,2%, menos do que o arredondamento da maioria dos boletins.",
      ],
      tableCaptions: ["ng/mL para nmol/L", "nmol/L para ng/mL"],
      regions: [
        {
          place: PT,
          text: `ng/mL, ${CPAL}; a Norma 004/2019 da DGS escreve as duas unidades.`,
        },
        { place: UK, text: "nmol/L" },
        { place: US, text: "ng/mL (a MedlinePlus indica as duas unidades)" },
      ],
      example: (n) => [
        `Um boletim indica vitamina D total de 22 ng/mL: 22 × ${n(VITAMIN_D, 3)} = ${n(22 * VITAMIN_D, 3)}, ou seja, <strong>${n(22 * VITAMIN_D, 1)} nmol/L</strong>.`,
        `Um boletim do Reino Unido indica 60 nmol/L: 60 ÷ ${n(VITAMIN_D, 3)} = ${n(60 / VITAMIN_D, 3)}, ou seja, <strong>${n(60 / VITAMIN_D, 1)} ng/mL</strong>.`,
      ],
      notes: (n) => [
        `Vitamina D2 e D3: o CDC dá um fator um pouco diferente para a 25(OH)D2 sozinha, 1 ng/mL = ${n(VITAMIN_D2, 4)} nmol/L. Os resultados de 25(OH)D total usam ${n(VITAMIN_D, 3)}. Se o boletim indicar a D2 e a D3 em separado, o CDC soma-as em nmol/L, não em ng/mL.`,
        `Esta página é para análises ao sangue. As doses de suplementos em UI ou µg são outra conversão: veja o ${link("vitamin-d-iu", "conversor de vitamina D de UI para µg")}.`,
        "A 1,25-di-hidroxivitamina D é outra análise, em pg/mL ou pmol/L; este fator não se aplica a ela.",
        "Métodos diferentes podem dar valores diferentes na mesma amostra, por isso, sempre que possível, compare resultados do mesmo laboratório.",
      ],
      faqs: (n) => [
        {
          question: "Quanto são 30 ng/mL de vitamina D em nmol/L?",
          answer: `${n(30 * VITAMIN_D, 1)} nmol/L (30 × ${n(VITAMIN_D, 3)}).`,
        },
        {
          question: "Quanto são 50 nmol/L de vitamina D em ng/mL?",
          answer: `${n(50 / VITAMIN_D, 1)} ng/mL (50 ÷ ${n(VITAMIN_D, 3)}).`,
        },
        {
          question: "Porque é que algumas tabelas multiplicam por 2,5?",
          answer: `2,5 é ${n(VITAMIN_D, 3)} arredondado. Os resultados diferem menos de 0,2%, abaixo do arredondamento da maioria dos boletins.`,
        },
      ],
      features: [
        "Converte a 25-hidroxivitamina D entre ng/mL e nmol/L nos dois sentidos",
        "Tabela de valores comuns de 10 a 150 ng/mL",
      ],
    },

    "vitamin-d-dose": {
      name: "Dose de vitamina D (UI e µg)",
      title: "Vitamina D: converter UI em µg (microgramas)",
      description:
        "Converta doses de vitamina D entre UI e microgramas: 1 µg = 40 UI, ou seja, 1000 UI = 25 µg. Para rótulos de suplementos; não é uma unidade de análises.",
      heading: "Conversor de doses de vitamina D: UI para µg",
      answer: (n) =>
        `Na vitamina D, <strong>1 µg = ${n(IU_PER_UG, 0)} UI</strong>. Divida as UI por ${n(IU_PER_UG, 0)} para obter microgramas (µg, também escrito mcg), ou multiplique os µg por ${n(IU_PER_UG, 0)} para obter UI. Assim, ${n(1000, 0)} UI são ${n(1000 / IU_PER_UG, 0)} µg, e 400 UI são ${n(400 / IU_PER_UG, 0)} µg. São unidades de dose, não de análises ao sangue.`,
      inputLabels: ["Vitamina D em microgramas (µg)", "Vitamina D em unidades internacionais (UI)"],
      formulas: (n) => [`UI = µg × ${n(IU_PER_UG, 0)}`, `µg = UI ÷ ${n(IU_PER_UG, 0)}`],
      formulaText: (n) => [
        "O NHS indica que 1 micrograma de vitamina D equivale a 40 UI, por isso 10 microgramas são 400 UI. As orientações de rotulagem da Food and Drug Administration dos EUA dão o mesmo fator: 1 mcg de colecalciferol (D3) são 40 UI, ou seja, µg = UI × 0,025. A Norma 004/2019 da DGS escreve as doses da mesma forma, como 400 UI (10 µg).",
        `São unidades de dose, do que está num comprimido, numa cápsula ou em gotas. Um resultado de análises em ng/mL ou nmol/L converte-se com outro fator: veja o ${link("vitamin-d", "conversor da análise de vitamina D")}. ${n(IU_PER_UG, 0)} UI por µg vale só para a vitamina D.`,
      ],
      tableCaptions: ["UI para µg", "µg para UI"],
      regions: [
        {
          place: PT,
          text: "A DGS escreve as doses em UI com µg entre parênteses, como 400 UI (10 µg); os folhetos dos medicamentos fazem muitas vezes o mesmo.",
        },
        { place: UK, text: "Microgramas; o NHS indica as UI ao lado." },
        {
          place: US,
          text: "Os rótulos de suplementos indicam a vitamina D em mcg, e podem acrescentar as UI, segundo as regras da Food and Drug Administration dos EUA.",
        },
      ],
      example: (n) => [
        `Um frasco indica ${n(2000, 0)} UI por cápsula: ${n(2000, 0)} ÷ ${n(IU_PER_UG, 0)} = <strong>${n(2000 / IU_PER_UG, 0)} µg</strong>.`,
        `Um rótulo indica 25 µg: 25 × ${n(IU_PER_UG, 0)} = <strong>${n(25 * IU_PER_UG, 0)} UI</strong>.`,
      ],
      notes: () => [
        "As 40 UI por µg valem só para a vitamina D. As vitaminas A e E têm as suas próprias definições de UI, por isso este fator não se aplica a elas.",
        "As gotas vêm muitas vezes indicadas por gota e por mililitro: confirme a que se refere cada número.",
        "mcg e µg são a mesma unidade, a milionésima parte de um grama. O mg (miligrama) é mil vezes maior: não os confunda.",
      ],
      faqs: (n) => [
        {
          question: "Quantos µg são 1000 UI de vitamina D?",
          answer: `${n(1000 / IU_PER_UG, 0)} µg (1000 ÷ ${n(IU_PER_UG, 0)}).`,
        },
        {
          question: "mcg é o mesmo que µg?",
          answer:
            "Sim. Os dois significam micrograma, a milionésima parte de um grama; usa-se mcg quando o símbolo µ é difícil de imprimir.",
        },
        {
          question: "Posso usar as UI para converter a minha análise de vitamina D?",
          answer:
            "Não. As UI e os µg medem uma dose. A análise ao sangue indica uma concentração em ng/mL ou nmol/L, que se converte com 2,496.",
        },
      ],
      features: [
        "Converte doses de vitamina D entre UI e µg nos dois sentidos",
        "Tabelas de doses comuns",
      ],
    },

    "vitamin-b12": {
      name: "Vitamina B12",
      title: "Vitamina B12: converter pg/mL em pmol/L",
      description:
        "Converta a vitamina B12 entre pg/mL e pmol/L: pmol/L = pg/mL × 0,738. Um resultado em ng/L é o mesmo número que em pg/mL. Calculadora e tabelas.",
      heading: "Conversor de vitamina B12: pg/mL para pmol/L",
      answer: (n) =>
        `Para converter a vitamina B12 de pg/mL para pmol/L, multiplique por <strong>${n(B12, 3)}</strong>. Para passar de pmol/L para pg/mL, divida por ${n(B12, 3)} (ou multiplique por ${n(1 / B12, 3)}). Assim, 300 pg/mL são ${n(300 * B12, 0)} pmol/L. Um resultado em ng/L é o mesmo número que em pg/mL.`,
      inputLabels: ["Vitamina B12 em pg/mL (ou ng/L)", "Vitamina B12 em pmol/L"],
      formulas: (n) => [`pmol/L = pg/mL × ${n(B12, 3)}`, `pg/mL = pmol/L ÷ ${n(B12, 3)}`],
      formulaText: () => [
        "A vitamina B12 mede-se como cobalamina; a cianocobalamina tem uma massa molar de 1355,4 g/mol (PubChem), por isso 1 pg/mL são 0,738 pmol/L. A tabela SI da Labcorp usa 0,738 (738 por ng/mL); o Manual Merck usa 0,7373. Os dois diferem menos de 0,1%.",
        "Um picograma por mililitro é o mesmo que um nanograma por litro: um litro tem 1000 mililitros, e um nanograma tem 1000 picogramas. Alguns laboratórios escrevem ng/L.",
      ],
      tableCaptions: ["pg/mL (ou ng/L) para pmol/L", "pmol/L para pg/mL (ou ng/L)"],
      regions: [
        { place: PT, text: `pg/mL, ${CPAL}; alguns laboratórios escrevem ng/L.` },
        { place: UK, text: "ng/L, o mesmo número que em pg/mL; alguns laboratórios usam pmol/L." },
        { place: US, text: "pg/mL (a MedlinePlus indica também pmol/L)" },
      ],
      example: (n) => [
        `Um boletim indica vitamina B12 de 450 pg/mL: 450 × ${n(B12, 3)} = ${n(450 * B12, 2)}, ou seja, <strong>${n(450 * B12, 0)} pmol/L</strong>.`,
        `Um boletim em pmol/L indica 250: 250 ÷ ${n(B12, 3)} = ${n(250 / B12, 1)}, ou seja, <strong>${n(250 / B12, 0)} pg/mL</strong>.`,
      ],
      notes: () => [
        "ng/L e pg/mL não precisam de conversão: 400 ng/L são 400 pg/mL.",
        "A B12 ativa (holotranscobalamina) é outra análise, em pmol/L. Este conversor é para a vitamina B12 total.",
        "O ácido fólico (folato) aparece muitas vezes ao lado da B12, mas tem as suas próprias unidades e o seu fator.",
      ],
      faqs: (n) => [
        {
          question: "Quanto são 300 pg/mL de B12 em pmol/L?",
          answer: `${n(300 * B12, 0)} pmol/L (300 × ${n(B12, 3)}).`,
        },
        {
          question: "ng/L é o mesmo que pg/mL?",
          answer: "Sim. 1 ng/L = 1 pg/mL, por isso uma B12 de 400 ng/L são 400 pg/mL.",
        },
      ],
      features: [
        "Converte a vitamina B12 entre pg/mL (ng/L) e pmol/L nos dois sentidos",
        "Tabelas de valores comuns nos dois sentidos",
      ],
    },

    ferritin: {
      name: "Ferritina",
      title: "Ferritina: ng/mL e µg/L são o mesmo número",
      description:
        "A ferritina em ng/mL e em µg/L é o mesmo número: 1 ng/mL = 1 µg/L. Porque é que as unidades parecem diferentes, quando aparece pmol/L, e uma tabela.",
      heading: "Conversor de ferritina: ng/mL para µg/L",
      answer: () =>
        "A ferritina não precisa de conversão entre ng/mL e µg/L: <strong>1 ng/mL = 1 µg/L</strong>, por isso 50 ng/mL são 50 µg/L. As unidades escrevem-se de forma diferente, mas medem o mesmo.",
      inputLabels: ["Ferritina em ng/mL", "Ferritina em µg/L"],
      formulas: () => ["µg/L = ng/mL", "ng/mL = µg/L"],
      formulaText: (n) => [
        "Um nanograma é a milésima parte de um micrograma, e um mililitro é a milésima parte de um litro. As duas milésimas anulam-se, por isso um nanograma por mililitro é um micrograma por litro. A tabela SI da Labcorp indica a ferritina com fator 1.",
        `A ferritina é uma proteína grande, e os laboratórios quase nunca a indicam em moles. O conversor do Manual Merck dá 1 ng/mL = ${n(FERRITIN_PMOL, 3)} pmol/L; se um boletim usar pmol/L, divida por ${n(FERRITIN_PMOL, 3)} para obter ng/mL.`,
      ],
      tableCaptions: ["ng/mL para µg/L"],
      regions: [
        { place: PT, text: `ng/mL, ${CPAL}` },
        { place: UK, text: "µg/L" },
        { place: US, text: "ng/mL" },
      ],
      example: () => [
        "Um boletim português indica ferritina de 85 ng/mL. Um boletim do Reino Unido imprime o mesmo resultado como <strong>85 µg/L</strong>.",
        "Escrito com mcg, como em alguns boletins, são 85 mcg/L: outra vez a mesma unidade.",
      ],
      notes: () => [
        "mcg/L e µg/L são a mesma unidade.",
        "O ferro sérico é outra análise, em µg/dL ou µmol/L, com o seu próprio fator. Não o converta como a ferritina.",
        "A ferritina, o ferro e a saturação da transferrina aparecem muitas vezes juntos, cada um na sua unidade.",
      ],
      faqs: (n) => [
        {
          question: "Na ferritina, ng/mL é o mesmo que µg/L?",
          answer: "Sim. 1 ng/mL = 1 µg/L, por isso o número não muda.",
        },
        {
          question: "A ferritina aparece alguma vez em pmol/L?",
          answer: `Raramente. O Manual Merck dá 1 ng/mL = ${n(FERRITIN_PMOL, 3)} pmol/L; os laboratórios em Portugal, no Reino Unido e nos Estados Unidos usam ng/mL ou µg/L.`,
        },
      ],
      features: ["Mostra a ferritina em ng/mL e µg/L", "Tabela de valores comuns"],
    },

    creatinine: {
      name: "Creatinina",
      title: "Creatinina: converter mg/dL em µmol/L",
      description:
        "Converta a creatinina entre mg/dL e µmol/L: µmol/L = mg/dL × 88,4. Calculadora, tabelas de valores comuns e a fonte do fator.",
      heading: "Conversor de creatinina: mg/dL para µmol/L",
      answer: (n) =>
        `Para converter a creatinina de mg/dL para µmol/L, multiplique por <strong>${n(CREATININE, 1)}</strong>. Para passar de µmol/L para mg/dL, divida por ${n(CREATININE, 1)}. Assim, 1,2 mg/dL são ${n(1.2 * CREATININE, 0)} µmol/L, e 88 µmol/L são ${n(88 / CREATININE, 2)} mg/dL.`,
      inputLabels: ["Creatinina em mg/dL", "Creatinina em µmol/L"],
      formulas: (n) => [
        `µmol/L = mg/dL × ${n(CREATININE, 1)}`,
        `mg/dL = µmol/L ÷ ${n(CREATININE, 1)}`,
      ],
      formulaText: () => [
        "A creatinina (C₄H₇N₃O) tem uma massa molar de 113,12 g/mol (PubChem), por isso 1 mg/dL são 88,4 µmol/L. O NIDDK e a guideline KDIGO dividem ambos µmol/L por 88,4 para obter mg/dL.",
        "As equações que estimam a função renal a partir da creatinina, como a CKD-EPI, estão escritas com a creatinina em mg/dL, e é por isso que o NIDDK indica o fator junto delas.",
      ],
      tableCaptions: ["mg/dL para µmol/L", "µmol/L para mg/dL"],
      regions: [
        { place: PT, text: `mg/dL, ${CPAL}` },
        { place: UK, text: "µmol/L" },
        { place: US, text: "mg/dL" },
      ],
      example: (n) => [
        `Um boletim indica creatinina de 0,9 mg/dL: 0,9 × ${n(CREATININE, 1)} = ${n(0.9 * CREATININE, 2)}, ou seja, <strong>${n(0.9 * CREATININE, 0)} µmol/L</strong>.`,
        `Um boletim do Reino Unido indica 75 µmol/L: 75 ÷ ${n(CREATININE, 1)} = ${n(75 / CREATININE, 3)}, ou seja, <strong>${n(75 / CREATININE, 2)} mg/dL</strong>.`,
      ],
      notes: () => [
        "Em µmol/L a creatinina é um número inteiro, e em mg/dL tem duas casas decimais, por isso um valor reconvertido pode mudar 1 µmol/L.",
        "A creatinina na urina e a relação albumina/creatinina (mg/mmol ou mg/g) usam outras unidades; este conversor é para a creatinina no sangue.",
        "A TFG estimada calcula-se a partir da creatinina, com a idade e o sexo; não é uma conversão de unidades.",
      ],
      faqs: (n) => [
        {
          question: "Quanto é 1 mg/dL de creatinina em µmol/L?",
          answer: `${n(CREATININE, 1)} µmol/L.`,
        },
        {
          question: "Como converto a creatinina de µmol/L para mg/dL?",
          answer: `Divida por ${n(CREATININE, 1)}. Por exemplo, 70 µmol/L ÷ ${n(CREATININE, 1)} = ${n(70 / CREATININE, 2)} mg/dL.`,
        },
      ],
      features: [
        "Converte a creatinina entre mg/dL e µmol/L nos dois sentidos",
        "Tabelas de valores comuns nos dois sentidos",
      ],
    },

    "uric-acid": {
      name: "Ácido úrico",
      title: "Ácido úrico: converter mg/dL em µmol/L",
      description:
        "Converta o ácido úrico entre mg/dL e µmol/L: µmol/L = mg/dL × 59,48. Calculadora, tabelas de valores comuns e a fonte do fator.",
      heading: "Conversor de ácido úrico: mg/dL para µmol/L",
      answer: (n) =>
        `Para converter o ácido úrico de mg/dL para µmol/L, multiplique por <strong>${n(URIC_ACID, 2)}</strong>. Para passar de µmol/L para mg/dL, divida por ${n(URIC_ACID, 2)}. Assim, 6 mg/dL são ${n(6 * URIC_ACID, 0)} µmol/L, e 360 µmol/L são ${n(360 / URIC_ACID, 1)} mg/dL.`,
      inputLabels: ["Ácido úrico em mg/dL", "Ácido úrico em µmol/L"],
      formulas: (n) => [
        `µmol/L = mg/dL × ${n(URIC_ACID, 2)}`,
        `mg/dL = µmol/L ÷ ${n(URIC_ACID, 2)}`,
      ],
      formulaText: () => [
        "O ácido úrico (C₅H₄N₄O₃) tem uma massa molar de 168,11 g/mol (PubChem), por isso 1 mg/dL são 59,48 µmol/L. O Manual Merck arredonda o fator para 59,5.",
        "Algumas tabelas usam 60, que se afasta menos de 1%: 6 mg/dL passam a 360 µmol/L em vez de 357.",
      ],
      tableCaptions: ["mg/dL para µmol/L", "µmol/L para mg/dL"],
      regions: [
        { place: PT, text: `mg/dL, ${CPAL}` },
        { place: UK, text: "µmol/L; a análise chama-se muitas vezes <em>urate</em>." },
        { place: US, text: "mg/dL" },
      ],
      example: (n) => [
        `Um boletim indica ácido úrico de 5,4 mg/dL: 5,4 × ${n(URIC_ACID, 2)} = ${n(5.4 * URIC_ACID, 2)}, ou seja, <strong>${n(5.4 * URIC_ACID, 0)} µmol/L</strong>.`,
        `Um boletim do Reino Unido indica 420 µmol/L: 420 ÷ ${n(URIC_ACID, 2)} = ${n(420 / URIC_ACID, 2)}, ou seja, <strong>${n(420 / URIC_ACID, 1)} mg/dL</strong>.`,
      ],
      notes: () => [
        "Nos boletins ingleses, <em>urate</em> e <em>uric acid</em> são o mesmo resultado: ácido úrico.",
        "Com o fator arredondado 60, um resultado perto de um limite pode passar para o outro lado. Compare com os valores de referência na unidade do próprio boletim.",
        "O ácido úrico na urina indica-se normalmente por 24 horas, noutras unidades; este conversor é para o sangue.",
      ],
      faqs: (n) => [
        {
          question: "Quanto são 6 mg/dL de ácido úrico em µmol/L?",
          answer: `${n(6 * URIC_ACID, 0)} µmol/L (6 × ${n(URIC_ACID, 2)}).`,
        },
        {
          question: "Porque é que algumas tabelas multiplicam por 60?",
          answer: `60 é ${n(URIC_ACID, 2)} arredondado para fazer contas de cabeça. Afasta-se menos de 1%.`,
        },
      ],
      features: [
        "Converte o ácido úrico entre mg/dL e µmol/L nos dois sentidos",
        "Tabelas de valores comuns nos dois sentidos",
      ],
    },

    testosterone: {
      name: "Testosterona",
      title: "Testosterona: converter ng/mL, ng/dL e nmol/L",
      description:
        "Converta a testosterona total entre ng/mL, ng/dL e nmol/L: 1 ng/mL = 100 ng/dL, e nmol/L = ng/dL ÷ 28,84. Calculadora e tabelas de valores comuns.",
      heading: "Conversor de testosterona: ng/mL, ng/dL e nmol/L",
      answer: (n) =>
        `Para converter a testosterona total de ng/dL para nmol/L, divida por <strong>${n(TESTOSTERONE, 2)}</strong> (ou multiplique por 0,0347). Para passar de nmol/L para ng/dL, multiplique por ${n(TESTOSTERONE, 2)}. Muitos laboratórios portugueses usam ng/mL: 1 ng/mL = 100 ng/dL, por isso 3,5 ng/mL são 350 ng/dL e ${n(350 / TESTOSTERONE, 1)} nmol/L.`,
      inputLabels: ["Testosterona em ng/dL", "Testosterona em nmol/L", "Testosterona em ng/mL"],
      formulas: (n) => [
        `nmol/L = ng/dL ÷ ${n(TESTOSTERONE, 2)}`,
        `ng/dL = nmol/L × ${n(TESTOSTERONE, 2)}`,
        "ng/dL = ng/mL × 100",
      ],
      formulaText: () => [
        "A testosterona (C₁₉H₂₈O₂) tem uma massa molar de 288,4 g/mol (PubChem), por isso 1 nmol/L são 28,84 ng/dL. A tabela SI da Labcorp e o Manual Merck multiplicam ng/dL por 0,0347, que é 1 ÷ 28,84 arredondado.",
        "Um decilitro é a décima parte de um litro e um mililitro a milésima, por isso 1 ng/mL são 100 ng/dL.",
      ],
      tableCaptions: [
        "ng/dL para nmol/L e ng/mL",
        "nmol/L para ng/dL e ng/mL",
        "ng/mL para ng/dL e nmol/L",
      ],
      regions: [
        {
          place: PT,
          text: `ng/mL, ${CPAL}; também aparece ng/dL. Confirme a unidade no seu boletim.`,
        },
        { place: UK, text: "nmol/L" },
        { place: US, text: "ng/dL (a MedlinePlus indica também nmol/L)" },
      ],
      example: (n) => [
        `Um boletim indica testosterona total de 4,5 ng/mL. Em ng/dL: 4,5 × 100 = 450 ng/dL. Em nmol/L: 450 ÷ ${n(TESTOSTERONE, 2)} = ${n(450 / TESTOSTERONE, 2)}, ou seja, <strong>${n(450 / TESTOSTERONE, 1)} nmol/L</strong>.`,
        `Um resultado do Reino Unido de 18 nmol/L: 18 × ${n(TESTOSTERONE, 2)} = ${n(18 * TESTOSTERONE, 2)}, ou seja, <strong>${n(18 * TESTOSTERONE, 0)} ng/dL</strong> (${n((18 * TESTOSTERONE) / 100, 2)} ng/mL).`,
      ],
      notes: () => [
        "ng/dL e ng/mL diferem num fator de 100. Um resultado de 4,5 está em ng/mL; 450 está em ng/dL.",
        "Este conversor é para a testosterona total. A testosterona livre é um número muito menor, em pg/mL ou pmol/L, e não se compara com a total.",
        "Os valores variam ao longo do dia, por isso os boletins indicam muitas vezes a hora da colheita.",
      ],
      faqs: (n) => [
        {
          question: "Como converto a testosterona de ng/mL para nmol/L?",
          answer: `Multiplique por 100 para obter ng/dL e divida por ${n(TESTOSTERONE, 2)}. Por exemplo, 3,5 ng/mL são 350 ng/dL, ou ${n(350 / TESTOSTERONE, 1)} nmol/L.`,
        },
        {
          question: "Quanto são 300 ng/dL de testosterona em nmol/L?",
          answer: `${n(300 / TESTOSTERONE, 1)} nmol/L (300 ÷ ${n(TESTOSTERONE, 2)}).`,
        },
        {
          question: "Quanto são 20 nmol/L em ng/mL?",
          answer: `${n((20 * TESTOSTERONE) / 100, 2)} ng/mL (20 × ${n(TESTOSTERONE, 2)} = ${n(20 * TESTOSTERONE, 0)} ng/dL).`,
        },
      ],
      features: [
        "Converte a testosterona total entre ng/dL, nmol/L e ng/mL",
        "Tabelas de valores comuns a partir de cada unidade",
      ],
    },

    estradiol: {
      name: "Estradiol",
      title: "Estradiol: converter pg/mL em pmol/L",
      description:
        "Converta o estradiol (E2) entre pg/mL e pmol/L: pmol/L = pg/mL × 3,671. Calculadora, tabelas de valores comuns e a fonte do fator.",
      heading: "Conversor de estradiol: pg/mL para pmol/L",
      answer: (n) =>
        `Para converter o estradiol de pg/mL para pmol/L, multiplique por <strong>${n(ESTRADIOL, 3)}</strong>. Para passar de pmol/L para pg/mL, divida por ${n(ESTRADIOL, 3)} (ou multiplique por 0,2724). Assim, 50 pg/mL são ${n(50 * ESTRADIOL, 0)} pmol/L.`,
      inputLabels: ["Estradiol em pg/mL", "Estradiol em pmol/L"],
      formulas: (n) => [
        `pmol/L = pg/mL × ${n(ESTRADIOL, 3)}`,
        `pg/mL = pmol/L ÷ ${n(ESTRADIOL, 3)}`,
      ],
      formulaText: () => [
        "O estradiol (17β-estradiol, E2, C₁₈H₂₄O₂) tem uma massa molar de 272,4 g/mol (PubChem), por isso 1 pg/mL são 3,671 pmol/L. O Manual Merck usa 3,671; a tabela da Labcorp arredonda para 3,67.",
        "pg/mL é o mesmo que ng/L, por isso um resultado em ng/L converte-se com o mesmo fator.",
      ],
      tableCaptions: ["pg/mL para pmol/L", "pmol/L para pg/mL"],
      regions: [
        { place: PT, text: `pg/mL, ${CPAL}` },
        { place: UK, text: "pmol/L; nos boletins ingleses escreve-se <em>oestradiol</em>." },
        { place: US, text: "pg/mL" },
      ],
      example: (n) => [
        `Um boletim indica estradiol de 120 pg/mL: 120 × ${n(ESTRADIOL, 3)} = ${n(120 * ESTRADIOL, 2)}, ou seja, <strong>${n(120 * ESTRADIOL, 0)} pmol/L</strong>.`,
        `Um boletim do Reino Unido indica 250 pmol/L: 250 ÷ ${n(ESTRADIOL, 3)} = ${n(250 / ESTRADIOL, 2)}, ou seja, <strong>${n(250 / ESTRADIOL, 0)} pg/mL</strong>.`,
      ],
      notes: () => [
        "O estradiol muda ao longo do ciclo menstrual, por isso os boletins indicam muitas vezes valores de referência por fase do ciclo; aplicam-se os da fase indicada no seu.",
        "Os valores muito baixos medem-se com mais precisão por espectrometria de massa do que pelos imunoensaios habituais, por isso aí os métodos podem não coincidir.",
        "A estrona e o estriol são outros estrogénios, com as suas massas molares; este fator é só para o estradiol.",
      ],
      faqs: (n) => [
        {
          question: "Quanto são 100 pg/mL de estradiol em pmol/L?",
          answer: `${n(100 * ESTRADIOL, 0)} pmol/L (100 × ${n(ESTRADIOL, 3)}).`,
        },
        {
          question: "Oestradiol é o mesmo que estradiol?",
          answer: "Sim. Oestradiol é a grafia britânica da mesma hormona, o E2.",
        },
      ],
      features: [
        "Converte o estradiol entre pg/mL e pmol/L nos dois sentidos",
        "Tabelas de valores comuns nos dois sentidos",
      ],
    },
  },
};
