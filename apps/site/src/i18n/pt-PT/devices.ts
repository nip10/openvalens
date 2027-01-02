/**
 * The device pages in pt-PT (#595), the same shape as `../en/devices.ts`.
 * Every sentence is built from the same device data as the English one
 * (`packages/health-record/src/device-*.ts`), so the two languages never state
 * different figures or platform support. Metric and menu names are the app's
 * own pt-PT labels (Definições, Dispositivos diretos, Sincronizar passos).
 */
import {
  familyModels,
  featuredFacts,
  gadgetbridgeFamilyPages,
  hubPath as englishHubPath,
  modelPageName,
  modelPath as englishModelPath,
  vendorLabel,
  type DeviceModel,
  type Faq,
  type ModelFact,
  type ModelPage,
  type PlatformSummary,
  type SetupStep,
} from "../../lib/device-pages";
import type { DeviceListText } from "../../lib/devices";
import { listText } from "..";
import type { DeviceText } from "../en/devices";
import {
  DEVICE_METRICS,
  deviceCapabilities,
  deviceMetrics,
  FAMILY_CAPABILITIES,
  type DeviceCaptureMode,
  type DeviceMetric,
  type DeviceSetupStep,
} from "../../../../../packages/health-record/src/device-capabilities";
import {
  familyPlatformSupport,
  isGarminEdge,
  type PlatformCaveat,
  type PlatformSupport,
  type PlatformSupportLevel,
} from "../../../../../packages/health-record/src/device-platform-support";
import type { ExperimentalReason } from "../../../../../packages/health-record/src/device-support-status";
import type { DirectDeviceFamily } from "../../../../../packages/health-record/src/direct-device-models";

/**
 * What a hub says about a family besides the data. Portuguese needs the
 * article with each name ("o seu Garmin", "a sua Mi Band"), so the phrases are
 * stored whole.
 */
type FamilyPagePt = Readonly<{
  /** "o seu Garmin", "a sua balança inteligente". */
  yours: string;
  /** "do seu Garmin", "da sua balança inteligente". */
  ofYours: string;
  /** The maker's app with its article ("o Garmin Connect", "a aplicação Zepp"), or null. */
  makerApp: string | null;
  /** "no Garmin Connect", "na aplicação Zepp". */
  inMakerApp: string | null;
  /** The account name in "uma conta Garmin", or null. */
  makerAccount: string | null;
  /** The maker with its article, where records are not sent ("a Garmin"), or null. */
  maker: string | null;
  heading: string;
  /** Meta description, at most 160 characters. */
  description: string;
  makerScores?: string;
  syncNote?: string;
  keyGuideUrl?: string;
  /** How the records arrive, for the popular models' pages (#628), as `device-pages.ts` has it. */
  dataNote?: string;
}>;

const HUAMI_KEY_GUIDE = "https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/";
const FOSSIL_KEY_GUIDE = "https://gadgetbridge.org/basics/pairing/fossil-server/";
const HARDWARE_REPORT =
  "https://github.com/nip10/openvalens/issues/new?template=hardware-report.yml";

const FAMILY_LABELS: Readonly<Record<DirectDeviceFamily, string>> = {
  garmin: "Garmin",
  huawei: "Huawei e Honor",
  zepp_os: "Amazfit (Zepp OS)",
  huami_legacy: "Amazfit, Zepp e Mi Band mais antigos",
  xiaomi: "Xiaomi, Mi e Redmi",
  pebble: "Pebble",
  fossil_hr: "Híbridos Fossil e Skagen",
  casio: "Casio",
  bangle_js: "Bangle.js",
  colmi_ring: "Anéis Colmi e Yawell",
  gloryfit: "Relógios GloryFit (Haylou, IMIKI, Kieslect e outros)",
  moyoung: "Relógios Moyoung",
  fitpro: "Pulseiras FitPro",
  ble_gatt: "Cintas de frequência cardíaca, medidores de tensão arterial, termómetros e PineTime",
  ble_scale: "Balanças inteligentes",
};

const FAMILY_PAGES: Readonly<Record<DirectDeviceFamily, FamilyPagePt>> = {
  garmin: {
    yours: "o seu Garmin",
    ofYours: "do seu Garmin",
    makerApp: "o Garmin Connect",
    inMakerApp: "no Garmin Connect",
    makerAccount: "Garmin",
    maker: "a Garmin",
    heading: "Use o seu Garmin sem o Garmin Connect",
    description:
      "Sincronize passos, frequência cardíaca, sono, VFC, SpO₂ e treinos do seu Garmin para os seus registos por Bluetooth. Sem Garmin Connect, sem conta Garmin.",
    makerScores: "O Body Battery e o Training Readiness",
    dataNote:
      "A aplicação lê os ficheiros de atividade do próprio relógio (ficheiros FIT), os mesmos que o Garmin Connect lê. O Body Battery e o Training Readiness ficam no Garmin Connect.",
  },
  huawei: {
    yours: "o seu Huawei ou Honor",
    ofYours: "do seu Huawei ou Honor",
    makerApp: "o Huawei Health",
    inMakerApp: "no Huawei Health",
    makerAccount: "Huawei",
    maker: "a Huawei",
    heading: "Use o seu Huawei ou Honor sem o Huawei Health",
    description:
      "Sincronize passos, frequência cardíaca e sono da sua pulseira ou relógio Huawei ou Honor para os seus registos por Bluetooth. Sem Huawei Health, sem Huawei ID.",
  },
  zepp_os: {
    yours: "o seu Amazfit",
    ofYours: "do seu Amazfit",
    makerApp: "a aplicação Zepp",
    inMakerApp: "na aplicação Zepp",
    makerAccount: "Zepp",
    maker: "a Zepp",
    heading: "Use o seu Amazfit sem a aplicação Zepp",
    description:
      "Sincronize passos, frequência cardíaca e sono do seu relógio Amazfit para os seus registos por Bluetooth, sem a aplicação Zepp. Precisa da chave uma vez.",
    makerScores: "O PAI e a Readiness",
    syncNote: "Nos modelos mais antigos, o sono é estimado a partir dos minutos de atividade.",
    keyGuideUrl: HUAMI_KEY_GUIDE,
    dataNote: "Os passos chegam minuto a minuto, cada minuto com a sua frequência cardíaca.",
  },
  huami_legacy: {
    yours: "a sua Mi Band ou o seu Amazfit mais antigo",
    ofYours: "da sua Mi Band ou do seu Amazfit mais antigo",
    makerApp: "o Zepp Life",
    inMakerApp: "no Zepp Life",
    makerAccount: "Zepp ou Mi",
    maker: "a Zepp ou a Xiaomi",
    heading: "Use a sua Mi Band ou Amazfit antigo sem o Zepp Life",
    description:
      "Sincronize passos, frequência cardíaca e sono da sua Mi Band, Amazfit Bip, GTR ou GTS para os seus registos por Bluetooth, sem o Zepp Life.",
    makerScores: "O PAI",
    keyGuideUrl: HUAMI_KEY_GUIDE,
  },
  xiaomi: {
    yours: "o seu Xiaomi ou Redmi",
    ofYours: "do seu Xiaomi ou Redmi",
    makerApp: "o Mi Fitness",
    inMakerApp: "no Mi Fitness",
    makerAccount: "Xiaomi",
    maker: "a Xiaomi",
    heading: "Use o seu Xiaomi ou Redmi sem o Mi Fitness",
    description:
      "Sincronize os passos da sua Xiaomi Smart Band, Redmi Watch ou Xiaomi Watch para os seus registos por Bluetooth, sem o Mi Fitness.",
    syncNote: "Por agora, só os passos sincronizam.",
    keyGuideUrl: HUAMI_KEY_GUIDE,
    dataNote:
      "Por agora, só os passos sincronizam: a aplicação lê-os dos ficheiros diários de atividade da pulseira. A frequência cardíaca e o sono ainda não sincronizam.",
  },
  pebble: {
    yours: "o seu Pebble",
    ofYours: "do seu Pebble",
    makerApp: "a aplicação Pebble",
    inMakerApp: "na aplicação Pebble",
    makerAccount: null,
    maker: null,
    heading: "Sincronize os passos e o sono do seu Pebble",
    description:
      "Sincronize passos, sono e frequência cardíaca do Pebble Classic 2, Pebble 2 Duo e Pebble Time 2 para os seus registos por Bluetooth.",
    dataNote: "A aplicação lê o registo de saúde do relógio quando toca em “Sincronizar passos”.",
  },
  fossil_hr: {
    yours: "o seu híbrido Fossil ou Skagen",
    ofYours: "do seu híbrido Fossil ou Skagen",
    makerApp: "a aplicação Fossil Smartwatches",
    inMakerApp: "na aplicação Fossil Smartwatches",
    makerAccount: "Fossil",
    maker: "a Fossil",
    heading: "Use o seu híbrido Fossil sem a aplicação Fossil",
    description:
      "Sincronize passos e frequência cardíaca do seu relógio híbrido Fossil ou Skagen para os seus registos por Bluetooth. Precisa da chave de emparelhamento uma vez.",
    syncNote: "O sono não sincroniza a partir destes relógios.",
    keyGuideUrl: FOSSIL_KEY_GUIDE,
  },
  casio: {
    yours: "o seu Casio",
    ofYours: "do seu Casio",
    makerApp: "a aplicação Casio",
    inMakerApp: "na aplicação Casio",
    makerAccount: "Casio",
    maker: "a Casio",
    heading: "Use o seu Casio G-Shock sem a aplicação Casio",
    description:
      "Sincronize os passos por hora do seu Casio G-Shock para os seus registos por Bluetooth, sem a aplicação Casio nem uma conta Casio.",
    syncNote:
      "Os passos chegam em totais por hora. Estes relógios não têm dados de frequência cardíaca nem de sono.",
  },
  bangle_js: {
    yours: "o seu Bangle.js",
    ofYours: "do seu Bangle.js",
    makerApp: null,
    inMakerApp: null,
    makerAccount: null,
    maker: null,
    heading: "Passos e frequência cardíaca do seu Bangle.js",
    description:
      "Sincronize passos e frequência cardíaca do seu Bangle.js 1 ou 2 para os seus registos por Bluetooth, e a frequência cardíaca em direto enquanto está ligado.",
    syncNote: "A frequência cardíaca em direto também é guardada enquanto a aplicação está ligada.",
  },
  colmi_ring: {
    yours: "o seu anel Colmi ou Yawell",
    ofYours: "do seu anel Colmi ou Yawell",
    makerApp: "a aplicação QRing",
    inMakerApp: "na aplicação QRing",
    makerAccount: null,
    maker: null,
    heading: "Use o seu anel Colmi sem a aplicação QRing",
    description:
      "Sincronize passos, frequência cardíaca e sono do seu anel inteligente Colmi ou Yawell para os seus registos por Bluetooth, sem a aplicação QRing.",
    dataNote:
      "Os passos chegam em blocos de 15 minutos e a frequência cardíaca a cada 5 minutos. O sono chega por noites, com as suas fases: acordado, leve, profundo e REM.",
  },
  gloryfit: {
    yours: "o seu relógio GloryFit",
    ofYours: "do seu relógio GloryFit",
    makerApp: "a aplicação GloryFit",
    inMakerApp: "na aplicação GloryFit",
    makerAccount: null,
    maker: null,
    heading: "Use o seu relógio GloryFit sem a aplicação GloryFit",
    description:
      "Sincronize passos, frequência cardíaca e sono dos relógios GloryFit (Haylou, IMIKI, Kieslect e outros) para os seus registos por Bluetooth.",
  },
  moyoung: {
    yours: "o seu relógio Moyoung",
    ofYours: "do seu relógio Moyoung",
    makerApp: "o Da Fit",
    inMakerApp: "no Da Fit",
    makerAccount: null,
    maker: null,
    heading: "Use o seu relógio Moyoung sem o Da Fit",
    description:
      "Sincronize frequência cardíaca e sono dos relógios Moyoung (Colmi, Fireboltt e outros) para os seus registos por Bluetooth, sem o Da Fit.",
    syncNote: "Os passos não sincronizam: estes relógios só indicam um total diário.",
  },
  fitpro: {
    yours: "a sua pulseira FitPro",
    ofYours: "da sua pulseira FitPro",
    makerApp: "a aplicação FitPro",
    inMakerApp: "na aplicação FitPro",
    makerAccount: null,
    maker: null,
    heading: "Use a sua pulseira FitPro sem a aplicação FitPro",
    description:
      "Sincronize passos em blocos de 15 minutos, sono e frequência cardíaca da sua pulseira FitPro para os seus registos por Bluetooth, sem a aplicação FitPro.",
    syncNote: "Os passos chegam em blocos de 15 minutos.",
  },
  ble_gatt: {
    yours: "a sua cinta, medidor de tensão ou termómetro",
    ofYours: "da sua cinta, medidor de tensão ou termómetro",
    makerApp: null,
    inMakerApp: null,
    makerAccount: null,
    maker: null,
    heading: "Cintas cardíacas, medidores de tensão e termómetros",
    description:
      "Guarde a frequência cardíaca, a tensão arterial e a temperatura corporal de cintas, medidores e termómetros Bluetooth padrão e do PineTime nos seus registos.",
    syncNote: "Estes dispositivos não guardam histórico.",
  },
  ble_scale: {
    yours: "a sua balança inteligente",
    ofYours: "da sua balança inteligente",
    makerApp: "a aplicação do fabricante",
    inMakerApp: "na aplicação do fabricante",
    makerAccount: null,
    maker: null,
    heading: "Use a sua balança sem a aplicação do fabricante",
    description:
      "Guarde o seu peso das balanças Bluetooth Xiaomi e Lefu nos seus registos, sem a aplicação nem a conta do fabricante.",
    makerScores: "Os valores de composição corporal, como a massa gorda,",
    syncNote:
      "Algumas balanças também enviam leituras que guardaram enquanto a aplicação estava fechada.",
  },
};

const METRIC_LABELS: Readonly<Record<DeviceMetric, string>> = {
  steps: "Passos",
  heart_rate: "Frequência cardíaca",
  sleep: "Sono",
  spo2: "Oxigénio no sangue (SpO₂)",
  respiration: "Frequência respiratória",
  hrv: "Variabilidade da frequência cardíaca (VFC)",
  resting_heart_rate: "Frequência cardíaca em repouso",
  workouts: "Treinos",
  weight: "Peso",
  blood_pressure: "Tensão arterial",
  body_temperature: "Temperatura corporal",
};

const LEVEL_LABELS: Readonly<Record<PlatformSupportLevel, string>> = {
  sync: "Sincroniza",
  connection_only: "Só verificação da ligação",
  unavailable: "Não disponível",
};

const CAVEAT_TEXT: Readonly<Record<PlatformCaveat, string>> = {
  already_paired:
    "No iPhone, a aplicação não consegue iniciar o emparelhamento Bluetooth. Emparelhe primeiro o relógio com o iPhone, por exemplo na aplicação Pebble.",
  mac_address_bonding:
    "Alguns relógios emparelham com um método mais antigo que precisa do endereço Bluetooth do relógio, que o iPhone mantém oculto. Esses relógios não conseguem concluir a primeira sincronização no iPhone. É o relógio que escolhe o método, por isso não conseguimos dizer de antemão que modelos são.",
};

const BT_CLASSIC_TEXT =
  "Estes modelos só conseguem enviar os registos por Bluetooth Classic, que as aplicações para iPhone não podem usar com eles. Por isso, no iPhone, a aplicação apenas verifica a ligação.";
const CONNECTION_ONLY_TEXT =
  "A aplicação liga-se ao dispositivo e verifica-o, mas ainda não sincroniza registos dele.";
const UNAVAILABLE_TEXT = "A aplicação não consegue ligar-se a estes modelos.";

const CAPTURE_TEXT: Readonly<Record<DeviceCaptureMode, string>> = {
  history: "Os registos guardados sincronizam quando a aplicação se liga.",
  live: "As leituras são guardadas enquanto a aplicação está ligada, por isso mantenha-a aberta enquanto mede. Depois toque em “Tentar enviar novamente” para as enviar.",
  history_and_live:
    "Os registos guardados sincronizam quando a aplicação se liga, e as leituras em direto são guardadas enquanto se mantém ligada.",
};

const CATEGORY_LABELS: Readonly<Record<string, string>> = {
  wearables: "relógios e pulseiras",
  rings: "anéis",
  "bike-computers": "ciclocomputadores",
  navigations: "navegadores",
  "hr-bands": "cintas de frequência cardíaca",
  "blood-monitors": "medidores de tensão arterial",
  thermometers: "termómetros",
  scales: "balanças",
};

const hubPath = (family: DirectDeviceFamily) => `/pt${englishHubPath(family)}`;
const modelPath = (model: DeviceModel) => `/pt${englishModelPath(model)}`;

function metricLabels(metrics: readonly DeviceMetric[]): string[] {
  return DEVICE_METRICS.filter((metric) => metrics.includes(metric)).map(
    (metric) => METRIC_LABELS[metric],
  );
}

/** "frequência cardíaca", for the middle of a sentence; "SpO₂" and "VFC" stay as they are. */
function metricPhrase(metrics: readonly DeviceMetric[]): string {
  return listText(
    metricLabels(metrics).map((label) =>
      label.replace(/^\p{Lu}(?=\p{Ll})/u, (start) => start.toLowerCase()),
    ),
    "pt",
  );
}

function metricSentence(metrics: readonly DeviceMetric[]): string {
  const phrase = metricPhrase(metrics);
  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}

function familyPlatformSummaries(family: DirectDeviceFamily): PlatformSummary[] {
  const support = familyPlatformSupport(family);
  return (["ios", "android"] as const).map((platform) => {
    const tally = support.counts[platform];
    const syncing = tally.sync + tally.syncWithCaveat;
    const models = support.counts.models;
    const parts = [
      `${syncing} de ${models} ${models === 1 ? "modelo sincroniza" : "modelos sincronizam"}.`,
    ];
    if (tally.syncWithCaveat > 0) parts.push(`${tally.syncWithCaveat} com um limite, abaixo.`);
    if (tally.connectionOnly > 0) {
      parts.push(`${tally.connectionOnly} só com verificação da ligação.`);
    }
    if (tally.unavailable > 0) {
      parts.push(
        `${tally.unavailable} ${tally.unavailable === 1 ? "não se consegue ligar" : "não se conseguem ligar"}.`,
      );
    }
    return {
      platform,
      level: support[platform],
      syncing,
      withCaveat: tally.syncWithCaveat,
      models,
      line: parts.join(" "),
    };
  });
}

function familyAnswer(family: DirectDeviceFamily): string {
  const page = FAMILY_PAGES[family];
  const caps = deviceCapabilities(family);
  const metrics = metricPhrase(caps.metrics);
  if (familyPlatformSupport(family).iosCaveat === "already_paired") {
    return `No Android, a aplicação OpenValens emparelha com ${page.yours} e sincroniza ${metrics} para os seus próprios registos. No iPhone, emparelhe primeiro o relógio, por exemplo ${page.inMakerApp ?? "na aplicação do fabricante"}; depois o OpenValens sincroniza-o.`;
  }
  const [ios, android] = familyPlatformSummaries(family);
  const parts = [
    `${page.makerApp ? "Sim. " : ""}A aplicação OpenValens comunica diretamente por Bluetooth com ${page.yours} e guarda ${metrics} nos seus próprios registos${page.makerApp ? `, sem ${page.makerApp}` : ""}.`,
    ios!.syncing === android!.syncing && ios!.withCaveat === 0
      ? "Funciona no iPhone e no Android."
      : `A sincronização funciona em ${android!.syncing} modelos no Android e ${ios!.syncing} no iPhone${ios!.withCaveat > 0 ? ", alguns com um limite" : ""}.`,
  ];
  if (caps.setup.includes("auth_key")) {
    parts.push("Precisa da chave de emparelhamento do dispositivo uma vez.");
  }
  return parts.join(" ");
}

function familyFaqs(family: DirectDeviceFamily): Faq[] {
  const page = FAMILY_PAGES[family];
  const caps = deviceCapabilities(family);
  const [ios, android] = familyPlatformSummaries(family);
  const metrics = metricPhrase(caps.metrics);
  const needsKey = caps.setup.includes("auth_key");
  const faqs: Faq[] = [];
  faqs.push({
    question: page.makerApp
      ? `Posso usar ${page.yours} sem ${page.makerApp}?`
      : `Posso usar ${page.yours} com o OpenValens?`,
    answer:
      family === "pebble"
        ? "Sim, no Android: a aplicação OpenValens emparelha com o relógio e sincroniza-o. No iPhone, emparelhe primeiro o relógio, por exemplo na aplicação Pebble; depois o OpenValens sincroniza-o."
        : `Sim. A aplicação OpenValens comunica diretamente por Bluetooth e guarda ${metrics} nos seus registos.${needsKey ? " Precisa da chave de emparelhamento uma vez." : ""}`,
  });
  faqs.push({
    question: "Funciona no iPhone?",
    answer:
      ios!.syncing === android!.syncing && ios!.withCaveat === 0
        ? ios!.syncing === 1
          ? "Sim. O modelo sincroniza no iPhone e no Android."
          : `Sim. Os mesmos ${ios!.syncing} modelos sincronizam no iPhone e no Android.`
        : `${ios!.syncing} de ${ios!.models} modelos sincronizam no iPhone, e ${android!.syncing} no Android. A secção iPhone e Android explica porquê.`,
  });
  const someSyncLess = familyModels(family).some(
    (model) =>
      deviceMetrics(model).length > 0 &&
      deviceMetrics(model).join() !== FAMILY_CAPABILITIES[family].metrics.join(),
  );
  faqs.push({
    question: `O que sincroniza ${page.ofYours}?`,
    answer: `${metricSentence(caps.metrics)}.${page.syncNote ? ` ${page.syncNote}` : ""}${
      someSyncLess ? " Alguns modelos sincronizam menos: veja a tabela." : ""
    }`,
  });
  if (page.makerAccount) {
    faqs.push({
      question: `Preciso de uma conta ${page.makerAccount}?`,
      answer: needsKey
        ? "Só uma vez, para obter a chave de emparelhamento. Depois disso, o OpenValens já não precisa dela."
        : "Não. O OpenValens nunca a pede.",
    });
  }
  faqs.push({
    question: "Para onde vão os meus registos?",
    answer: `Os seus registos ficam no OpenValens Cloud, na UE, salvo se escolher outro servidor. O OpenValens não os envia para ${page.maker ?? "o fabricante"}.`,
  });
  faqs.push({
    question: "O meu modelo é suportado?",
    answer:
      "Veja a tabela. Suportado quer dizer que os registos sincronizam. Experimental quer dizer que pode ainda não funcionar, e a nota diz porquê.",
  });
  return faqs;
}

function keepAndLose(family: DirectDeviceFamily): { keep: string[]; lose: string[] } {
  const page = FAMILY_PAGES[family];
  const caps = deviceCapabilities(family);
  const keep = [
    `${metricSentence(caps.metrics)}, nos seus próprios registos`,
    page.makerAccount
      ? `Sem conta ${page.makerAccount} para sincronizar${caps.setup.includes("auth_key") ? " (só uma vez, para a chave)" : ""}`
      : "Sem conta do fabricante",
    "O seu histórico junto dos seus outros registos, exportável a qualquer momento",
  ];
  const lose = [
    page.makerScores && page.inMakerApp ? `${page.makerScores} ficam ${page.inMakerApp}` : null,
    page.makerApp && family !== "ble_gatt"
      ? `Definições do dispositivo, mostradores e atualizações de firmware: use ${page.makerApp} para isso`
      : null,
  ].filter((item): item is string => item !== null);
  return { keep, lose };
}

function setupSteps(
  family: DirectDeviceFamily,
  steps: readonly DeviceSetupStep[] = FAMILY_CAPABILITIES[family].setup,
  capture: DeviceCaptureMode = FAMILY_CAPABILITIES[family].capture,
): SetupStep[] {
  const page = FAMILY_PAGES[family];
  const list: SetupStep[] = [
    { text: "Instale a aplicação OpenValens no seu iPhone ou telemóvel Android e inicie sessão." },
    {
      text: "Abra as Definições e depois Dispositivos. Em Dispositivos diretos, escolha o seu dispositivo e ligue-o.",
    },
  ];
  for (const step of steps) {
    if (step === "auth_key") {
      list.push({
        text: `Introduza a chave de emparelhamento do dispositivo (32 caracteres). Obtém-na uma vez na sua conta ${page.makerAccount ?? "do fabricante"}.`,
        link: page.keyGuideUrl
          ? { href: page.keyGuideUrl, label: "O guia do Gadgetbridge para obter a chave" }
          : undefined,
      });
    } else if (step === "confirm_on_watch") {
      list.push({
        text: "Os relógios mais recentes pedem-lhe que confirme no relógio na primeira vez. Tem 30 segundos.",
      });
    } else if (family === "pebble") {
      list.push({
        text: "No Android, aceite o pedido de emparelhamento. No iPhone, emparelhe primeiro o relógio com o iPhone, por exemplo na aplicação Pebble.",
      });
    } else {
      list.push({
        text: "No Android, os relógios Bluetooth Classic mostram o pedido de emparelhamento do telemóvel: aceite-o.",
      });
    }
  }
  list.push({
    text:
      steps.includes("auth_key") || family === "pebble"
        ? "Toque em “Sincronizar passos” para obter os registos guardados no dispositivo."
        : CAPTURE_TEXT[capture],
  });
  return list;
}

function platformExplanations(models: readonly DeviceModel[]): string[] {
  const texts = new Set<string>();
  for (const model of models) {
    const { ios, android } = model.platforms;
    if (ios.level === "sync" && ios.caveat) texts.add(CAVEAT_TEXT[ios.caveat]);
    if (model.dataPath === "bt_classic") texts.add(BT_CLASSIC_TEXT);
    if (ios.level === "connection_only" && android.level === "connection_only") {
      texts.add(CONNECTION_ONLY_TEXT);
    }
    if (ios.level === "unavailable" && android.level === "unavailable") texts.add(UNAVAILABLE_TEXT);
  }
  return [...texts];
}

const LIST: DeviceListText = {
  familyLabels: FAMILY_LABELS,
  statusLabels: { supported: "Suportado", experimental: "Experimental" },
  statusDescriptions: {
    supported: "Os registos deste modelo sincronizam com a aplicação OpenValens por Bluetooth.",
    experimental:
      "Pode ainda não funcionar. A nota diz porquê: ainda não sincroniza registos, a sincronização Pebble é nova, ou o Gadgetbridge, em cujo trabalho de protocolo o OpenValens assenta, marca-o como experimental.",
  },
  reasonNotes: {
    no_records_yet: "Ainda não sincroniza registos deste modelo",
    upstream_experimental: "Experimental no Gadgetbridge",
    new_capture_path: "A sincronização Pebble é nova",
  },
  androidSyncNew: "A sincronização no Android é nova",
  models: (count) => `${count} ${count === 1 ? "modelo" : "modelos"}`,
  statusCount: (status, count) =>
    status === "supported"
      ? `${count} ${count === 1 ? "suportado" : "suportados"}`
      : `${count} ${count === 1 ? "experimental" : "experimentais"}`,
  platformCounts: ({ android, ios, iosWithLimit }) =>
    `Modelos suportados que sincronizam: <strong>${android} no Android</strong> · <strong>${ios} no iPhone</strong>${iosWithLimit > 0 ? `, mais ${iosWithLimit} no iPhone com um limite` : ""}.`,
  familiesLabel: "Famílias de dispositivos",
  familySync: (ios, android) => `sincronizam no iPhone: ${ios}, no Android: ${android}`,
  hubLink: (label) => `${label}: o que sincroniza, iPhone e Android, configuração`,
  hubPath,
};

function experimentalNote(model: DeviceModel): string {
  if (model.support.status !== "experimental") return "";
  return model.support.reason === "no_records_yet" && model.platforms.android.level === "sync"
    ? LIST.androidSyncNew
    : LIST.reasonNotes[model.support.reason];
}

function modelRowNote(model: DeviceModel): string {
  const notes: string[] = [];
  if (model.support.status === "experimental") notes.push(experimentalNote(model));
  const metrics = deviceMetrics(model);
  if (metrics.length > 0 && metrics.join() !== FAMILY_CAPABILITIES[model.family].metrics.join()) {
    notes.push(`Só ${metricPhrase(metrics)}`);
  }
  return notes.join(" · ");
}

/** Per-model reasons behind a metric override, as `device-pages.ts` gives them in English. */
const MODEL_LIMIT_NOTES: Readonly<Record<string, string>> = {
  colacao_2021: "Sem frequência cardíaca: pedi-la a esta pulseira pode bloqueá-la.",
  colacao_2023: "Sem frequência cardíaca: pedi-la a esta pulseira pode bloqueá-la.",
  pebble_2_duo: "Não tem sensor de frequência cardíaca.",
};

function modelPageFacts(model: DeviceModel): ModelFact[] {
  const facts: ModelFact[] = [];
  const metrics = deviceMetrics(model);
  const familyDefault = FAMILY_CAPABILITIES[model.family].metrics;
  if (metrics.length > 0 && metrics.join() !== familyDefault.join()) {
    const reason = isGarminEdge(model)
      ? "As voltas que grava sincronizam como treinos."
      : MODEL_LIMIT_NOTES[model.modelId];
    const verb = metrics.length === 1 && metrics[0] !== "workouts" ? "sincroniza" : "sincronizam";
    facts.push({
      kind: "metrics",
      text: `Deste modelo só ${verb} ${metricPhrase(metrics)}.${reason ? ` ${reason}` : ""}`,
    });
  }
  const { ios, android } = model.platforms;
  if (ios.level !== "sync" && android.level === "sync") {
    facts.push({
      kind: "ios_connection_only",
      text: `Só sincroniza no Android. ${model.dataPath === "bt_classic" ? BT_CLASSIC_TEXT : ""}`.trim(),
    });
  }
  if (ios.level === "sync" && ios.caveat) {
    facts.push({ kind: "ios_caveat", text: CAVEAT_TEXT[ios.caveat] });
  }
  return facts;
}

function modelHeading(model: DeviceModel): string {
  const { makerApp } = FAMILY_PAGES[model.family];
  const name = modelPageName(model);
  if (makerApp) return `${name} sem ${makerApp}`;
  if (model.modelId.startsWith("generic_")) return `${name} com o OpenValens`;
  return `${name} sem a aplicação do fabricante`;
}

function where(model: DeviceModel, short: boolean): string {
  const { ios, android } = model.platforms;
  if (ios.level === "sync" && android.level === "sync") {
    if (!ios.caveat) return "no iPhone e no Android";
    return short ? "no Android (no iPhone com um limite)" : "no Android, e no iPhone com um limite";
  }
  return android.level === "sync" ? "no Android" : "";
}

/** At most 160 characters: the setup line goes first, then the iPhone limit. */
function modelDescription(model: DeviceModel): string {
  const metrics = metricPhrase(deviceMetrics(model));
  const name = modelPageName(model);
  const { makerApp } = FAMILY_PAGES[model.family];
  const candidates = [
    `${name}: sincronize ${metrics} por Bluetooth ${where(model, true)}, diretamente para os seus registos. Configuração e limites conhecidos.`,
    `${name}: sincronize ${metrics} por Bluetooth ${where(model, true)}, diretamente para os seus registos.`,
    `${name}: sincronize ${metrics} por Bluetooth ${model.platforms.android.level === "sync" ? "no Android" : ""}, para os seus registos.`,
    `${name}${makerApp ? ` sem ${makerApp}` : ""}: o que sincroniza por Bluetooth ${where(model, true)}, a configuração e os limites conhecidos.`,
  ].map((text) => text.replace(/\s+/g, " ").replace(" ,", ",").replace(" :", ":"));
  return candidates.find((text) => text.length <= 160) ?? candidates.at(-1)!;
}

function modelAnswer(model: DeviceModel): string {
  const { makerApp } = FAMILY_PAGES[model.family];
  return `${modelPageName(model)}: a aplicação OpenValens sincroniza ${metricPhrase(deviceMetrics(model))} ${where(model, false) || "no Android"}, diretamente para os seus próprios registos${makerApp ? `, sem ${makerApp}` : ""}.`;
}

/** A band or strap is "a" (a pulseira); a watch or ring is "o" (o relógio, o anel). */
function isFeminine(model: DeviceModel): boolean {
  return /\b(Band|Strap)\b/.test(model.displayName);
}

/** A model's name with its article: "a Xiaomi Smart Band 9", "o Garmin Venu 3". */
function withArticle(model: DeviceModel): string {
  return `${isFeminine(model) ? "a" : "o"} ${model.displayName}`;
}

/** The pronoun after "marca-": "o", "a", "os" or "as". */
function pronoun(models: readonly DeviceModel[]): string {
  const feminine = models.every(isFeminine);
  return `${feminine ? "a" : "o"}${models.length > 1 ? "s" : ""}`;
}

/** "É" numa página de um modelo, senão "O Garmin Fenix 8 Solar e o Garmin Fenix 8 Pro são". */
function subject(page: ModelPage, models: readonly DeviceModel[]): string {
  if (page.models.length === 1) return "É";
  const names = listText(models.map(withArticle), "pt");
  return `${names.charAt(0).toUpperCase()}${names.slice(1)} ${models.length === 1 ? "é" : "são"}`;
}

const EXPERIMENTAL_REASON_TEXT: Readonly<
  Record<ExperimentalReason, (models: readonly DeviceModel[]) => string>
> = {
  upstream_experimental: (models) =>
    `o Gadgetbridge, em cujo trabalho de protocolo a aplicação assenta, marca-${pronoun(models)} como ${models.length > 1 ? "experimentais" : "experimental"}.`,
  new_capture_path: () => "a sincronização Pebble é nova na aplicação.",
  no_records_yet: () => "ainda não sincroniza registos.",
};

/** A popular model's page in words (#628), as `featuredPageFacts` in `device-pages.ts`. */
function featuredPageFacts(page: ModelPage): ModelFact[] {
  if (!page.group) return [];
  const facts = featuredFacts(page);
  const family = FAMILY_PAGES[page.model.family];
  const list: ModelFact[] = [];
  if (facts.dataNote) list.push({ kind: "data", text: family.dataNote! });
  list.push({
    kind: "transport",
    text:
      facts.dataPath === "bt_classic"
        ? "Envia os registos por Bluetooth Classic, que só a aplicação para Android consegue usar."
        : "Comunica com a aplicação por Bluetooth LE, que as aplicações para iPhone e Android usam.",
  });
  list.push({
    kind: "key",
    text: facts.needsKey
      ? `Precisa da chave de emparelhamento uma vez: 32 caracteres da sua conta ${family.makerAccount ?? "do fabricante"}. Os passos de configuração indicam um guia.`
      : `Não precisa de chave de emparelhamento nem de conta${family.makerAccount ? ` ${family.makerAccount}` : ""}.`,
  });
  if (page.models.length > 1) {
    list.push({
      kind: "variants",
      text: `Esta página abrange ${page.models.length} modelos que sincronizam os mesmos registos da mesma forma: ${listText(page.models.map(withArticle), "pt")}.`,
    });
  }
  for (const { reason, models } of facts.experimental) {
    list.push({
      kind: "experimental",
      text: `${subject(page, models)} ${models.length > 1 ? "experimentais" : "experimental"}: ${EXPERIMENTAL_REASON_TEXT[reason](models)}`,
    });
  }
  for (const model of facts.supportedOverUpstream) {
    list.push({
      kind: "upstream",
      text: `O Gadgetbridge marca ${withArticle(model)} como experimental. Aqui tem o estado Suportado: o emparelhamento e a sincronização do histórico foram verificados no código da aplicação.`,
    });
  }
  return list;
}

export const devices: DeviceText = {
  list: LIST,
  index: {
    title: "Dispositivos suportados · OpenValens",
    description:
      "Relógios, anéis, balanças e sensores que sincronizam com a aplicação OpenValens por Bluetooth, sem a aplicação do fabricante, e o estado de cada modelo.",
    eyebrow: "Dispositivos",
    heading: "Dispositivos suportados",
    crumb: "Dispositivos suportados",
    familiesList: "Famílias de dispositivos",
    intro: ({ android, ios }) => ({
      paragraphs: [
        "A aplicação OpenValens comunica diretamente por Bluetooth com estes relógios, anéis, balanças e sensores. Nunca lhe pede a sua conta do fabricante do dispositivo, e guarda os seus registos no OpenValens Cloud, salvo se escolher outro servidor. O que sincroniza depende do dispositivo: passos, frequência cardíaca, sono, peso ou treinos. A aplicação mostra o que um dispositivo envia depois de o ligar.",
      ],
      iphone: `Todos os ${android} modelos suportados sincronizam com a aplicação para Android; ${ios} deles também sincronizam com a aplicação para iPhone. Os ciclocomputadores Garmin Edge usam Bluetooth Classic, que só a aplicação para Android tem, por isso no iPhone a aplicação só consegue verificar a ligação. Alguns relógios Huawei e Honor só conseguem concluir o emparelhamento no Android.`,
      pairing:
        "Alguns relógios Amazfit, Xiaomi e Fossil precisam da sua chave de emparelhamento, que obtém uma vez na conta do fabricante. A aplicação indica um guia quando a pede.",
      note: "O suporte direto por Bluetooth é novo, por isso alguns modelos ainda são experimentais; a nota de cada um diz porquê. A lista é gerada a partir do código da aplicação.",
      report: `Um modelo não sincroniza como devia? Abra um <a href="${HARDWARE_REPORT}" hreflang="en">relatório de hardware</a> no GitHub (em inglês) com o modelo, o firmware, o telemóvel, a versão da aplicação e o que sincronizou. Não inclua dados de saúde, PINs nem endereços MAC.`,
    }),
    credits:
      'A maior parte destes protocolos vem do <a href="https://gadgetbridge.org/">Gadgetbridge</a>, a aplicação livre e de código aberto para wearables. As marcas e os nomes dos modelos pertencem aos respetivos donos; o OpenValens não tem qualquer ligação a eles.',
  },
  familyHeading: (family) => FAMILY_PAGES[family].heading,
  familyDescription: (family) => FAMILY_PAGES[family].description,
  familyAnswer,
  familyFaqs,
  familyPlatformSummaries,
  keepAndLose,
  keepLoseHeading: (family) => {
    const { makerApp } = FAMILY_PAGES[family];
    return makerApp ? `Em comparação com ${makerApp}` : "O que obtém";
  },
  syncNote: (family) => FAMILY_PAGES[family].syncNote,
  setupSteps,
  platformExplanations,
  metricLabels,
  captureText: CAPTURE_TEXT,
  levelLabels: LEVEL_LABELS,
  platformLabels: { ios: "iPhone", android: "Android" },
  withLimit: ", com um limite",
  platformCell: (support: PlatformSupport) =>
    support.caveat ? `${LEVEL_LABELS[support.level]}, com um limite` : LEVEL_LABELS[support.level],
  modelRowNote,
  modelPageFacts,
  featuredPageFacts,
  modelHeading,
  modelDescription,
  modelAnswer,
  pageTitle: (heading) => (heading.includes("OpenValens") ? heading : `${heading} | OpenValens`),
  gadgetbridgeFamilyPages: (family) =>
    gadgetbridgeFamilyPages(
      family,
      (vendor, category) =>
        `${CATEGORY_LABELS[category] ?? category.replaceAll("-", " ")} ${vendorLabel(vendor)}`,
    ),
  hubPath,
  modelPath,
  ui: {
    whatSyncs: "O que sincroniza",
    iphoneAndroid: "iPhone e Android",
    setUp: "Configurar",
    youKeep: "Mantém",
    notInOpenValens: "Não está no OpenValens",
    modelsHeading: (count) => `${count} ${count === 1 ? "modelo" : "modelos"}`,
    columns: {
      model: "Modelo",
      status: "Estado",
      iphone: "iPhone",
      android: "Android",
      note: "Nota",
    },
    legend:
      "Suportado: os registos sincronizam. Experimental: pode ainda não funcionar, e a nota diz porquê. O suporte direto por Bluetooth é novo, por isso nem todos os modelos foram experimentados em hardware real.",
    questions: "Perguntas",
    familyModels: (label) => `Modelos ${label}`,
    credit:
      'O trabalho de protocolo e os dados dos dispositivos por trás desta página vêm do <a href="https://gadgetbridge.org/">Gadgetbridge</a>, a aplicação livre e de código aberto para wearables (AGPL).',
    creditPages: "As páginas dele para estes dispositivos:",
    owners:
      "As marcas e os nomes dos modelos pertencem aos respetivos donos; o OpenValens não tem qualquer ligação a eles.",
    lastUpdated: "Última atualização:",
    hubReport: `Um modelo não sincroniza como devia? Abra um <a href="${HARDWARE_REPORT}" hreflang="en">relatório de hardware</a> (em inglês).`,
    modelReport: `Não sincroniza como devia? Abra um <a href="${HARDWARE_REPORT}" hreflang="en">relatório de hardware</a> (em inglês).`,
    allDevices: "Todos os dispositivos suportados",
    goodToKnow: "Bom saber",
    untried:
      "O suporte direto por Bluetooth é novo: este modelo ainda não foi experimentado em hardware real.",
    untriedMany:
      "O suporte direto por Bluetooth é novo: estes modelos ainda não foram experimentados em hardware real.",
    recordsSync: "Os registos sincronizam.",
    seeLimit: "Veja o limite abaixo.",
    connectionOnly: "A aplicação verifica a ligação; não sincroniza registos.",
    backTo: (label) => `Voltar a ${label}`,
    onGadgetbridge: (name) => `${name} no Gadgetbridge`,
    pageModels: "Modelos nesta página",
    upstreamColumn: "Gadgetbridge",
    upstreamLabels: {
      listed: "Suportado",
      experimental: "Experimental",
      unlisted: "Não listado",
    },
    guide: "Guia:",
  },
};
