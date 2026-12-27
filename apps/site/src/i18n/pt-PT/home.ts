/**
 * The home page in Portuguese from Portugal (#595), the same shape as
 * `../en/home.ts`. Product terms are the app’s
 * (`packages/i18n/src/locales/pt-PT/messages.po`) and the store listing’s.
 */
import { GITHUB_URL } from "../../lib/site";
import type { HomeFigures, HomeText } from "../en/home";

export const home: HomeText = {
  title: "OpenValens, o seu registo de saúde privado",
  description:
    "Análises, sono, treinos, refeições e o seu relógio num registo de saúde privado. O OpenValens é de código aberto, alojado na UE ou no seu próprio servidor.",
  hero: {
    eyebrow: "Registo de saúde de código aberto",
    title: "Todo o seu registo de saúde, nos seus termos.",
    subtitle:
      "Análises, sono, treinos, refeições e o seu relógio num só registo privado. Alojado na UE, ou no seu próprio servidor.",
    trial: "Começar o período experimental",
    demo: "Experimentar a demonstração",
    note: "30 dias grátis, sem cartão.",
    shotAlt:
      "O painel de controlo do OpenValens com os mosaicos de sono, passos, frequência cardíaca e peso sobre um gráfico de peso de 90 dias",
    phoneAlt: "O mesmo painel de controlo no ecrã de um telemóvel",
    caption: "Uma conta de demonstração sintética, nunca os registos de uma pessoa real.",
    factsLabel: "O OpenValens num relance",
    facts: (figures: HomeFigures) => [
      `<strong>${figures.androidCount} dispositivos</strong> sincronizam por Bluetooth`,
      "<strong>Código aberto</strong>, AGPL",
      "<strong>Alojado na UE</strong>, sem publicidade",
      "<strong>iPhone, Android</strong> e web",
    ],
  },
  why: {
    eyebrow: "Porquê o OpenValens",
    title: "O que distingue o OpenValens de uma aplicação de saúde fechada?",
    answer:
      "O OpenValens é um registo de saúde privado e de código aberto (AGPL) para análises, sono, treinos, refeições e medidas corporais, para quem quer os seus dados de saúde num só lugar sob o seu controlo. Use o OpenValens Cloud, alojado na UE, ou aloje-o no seu próprio servidor com Docker. As aplicações para iPhone e Android sincronizam relógios Garmin, Huawei, Amazfit e outros por Bluetooth, sem a nuvem do fabricante. Aplicações de IA como o Claude ou o ChatGPT só o podem usar se as ligar.",
    pillars: [
      {
        title: "Código aberto e seu",
        paragraphs: [
          "O código é público sob a GNU AGPL, e o Cloud corre o mesmo código. Exporte tudo em JSON, ou os registos que escolher em CSV ou numa página para imprimir, e elimine-o a qualquer momento. Sem amarras.",
        ],
        note: "“Aberto” quer dizer código aberto. Nunca quer dizer que os seus registos são públicos: cada espaço de trabalho é só por convite.",
        link: { href: GITHUB_URL, label: "Ler o código", arrow: "→" },
      },
      {
        title: "Os seus dispositivos, sem a nuvem deles",
        paragraphs: [
          "Muitos relógios Garmin e Amazfit, pulseiras Huawei e anéis, balanças e cintas de frequência cardíaca sincronizam diretamente com a aplicação OpenValens por Bluetooth. Os seus registos vão para o seu servidor OpenValens, não para o do fabricante.",
        ],
        note: "Alguns relógios precisam, uma vez, de uma chave de emparelhamento da conta do fabricante.",
        link: { href: "#devices", label: "Sobre os dispositivos", arrow: "↓" },
      },
      {
        title: "A profundidade do seu registo",
        paragraphs: [
          "Guarde os resultados das suas análises parâmetro a parâmetro e pergunte ao Coach como mudaram. Veja os cuidados preventivos que as autoridades de saúde pública publicam para os EUA, Inglaterra e Portugal, com as fontes. Imprima os registos que escolher para o seu médico, ou partilhe um espaço de trabalho com a sua família.",
        ],
        link: {
          href: "/pt/preventive-care/portugal",
          label: "Cuidados preventivos em Portugal",
          arrow: "→",
        },
      },
      {
        title: "A sua própria IA",
        paragraphs: [
          "Pergunte ao Coach sobre os seus próprios registos e o que mudou neles. No seu próprio servidor, use a Anthropic ou qualquer serviço compatível com OpenAI, incluindo um modelo no seu próprio computador. O Cloud inclui-o, com um limite mensal.",
          "Ou ligue a sua própria aplicação de IA, como o claude.ai, o ChatGPT, o Claude Code ou outro cliente MCP. Lê os seus registos e, se o permitir, adiciona entradas, como rascunhos de refeições que confirma.",
          "Cada ligação é opcional: escolhe o que pode ler e adicionar, e pode revogá-la a qualquer momento. Os dados do ciclo e as fotografias de progresso nunca são partilhados.",
        ],
        note: "Opcional e desligado por predefinição. Não é aconselhamento médico e pode estar errado. Quando uma aplicação de IA tem os seus dados, aplicam-se os termos dela.",
        link: { href: "/pt/ai-apps", label: "Como ligar", arrow: "→" },
      },
    ],
    contrast: {
      title: "Uma aplicação fechada e o OpenValens",
      closed: "Uma aplicação fechada",
      ours: "OpenValens",
      closedLabel: "Fechada",
      oursLabel: "OpenValens",
      rows: [
        ["O código", "Privado", "Público, sob a GNU AGPL"],
        ["Onde corre", "Nos servidores da empresa", "No Cloud, na UE, ou no seu próprio servidor"],
        [
          "Levar os seus registos consigo",
          "O que a aplicação permitir",
          "Tudo, em JSON; os registos que escolher em CSV ou numa página para imprimir",
        ],
        [
          "O seu relógio",
          "Através da aplicação e da conta do fabricante",
          "Muitos modelos diretamente por Bluetooth",
        ],
        [
          "IA",
          "O fornecedor que a empresa escolheu",
          "Desligada até a ativar; no seu próprio servidor, qualquer fornecedor ou um modelo local; ou uma aplicação de IA que ligue",
        ],
      ],
    },
  },
  screens: {
    title: "O que pode guardar no OpenValens?",
    lede: "Sono, atividade, frequência cardíaca e sinais vitais, medidas corporais, um diário de refeições com os catálogos USDA e Open Food Facts, análises, suplementos e objetivos, num só registo.",
    shots: [
      {
        alt: "Sono, com a duração e as fases da última noite, médias e uma tendência de 30 dias",
        caption: "Sono",
      },
      {
        alt: "Diário de refeições, com os totais de hoje de energia, proteína, hidratos de carbono, gordura e fibra",
        caption: "Diário de refeições",
      },
      { alt: "Análises, um cartão por parâmetro com a leitura mais recente", caption: "Análises" },
      { alt: "O painel de controlo no modo escuro", caption: "O painel de controlo à noite" },
    ],
    featuresTitle: "Cada funcionalidade, uma página",
    allFeatures: "Ver todas as funcionalidades",
  },
  devices: {
    eyebrow: "Dispositivos",
    title: (figures: HomeFigures) =>
      `Funciona com ${figures.androidCount} dispositivos no Android e ${figures.iphoneCount} no iPhone, da Garmin, Huawei, Amazfit e outras marcas, sem as aplicações delas.`,
    paragraphs: [
      "A aplicação OpenValens comunica diretamente por Bluetooth com muitos relógios, anéis, balanças e cintas de frequência cardíaca. Nunca lhe pede a conta do fabricante. O Apple Health e o Health Connect também sincronizam.",
      "A lista mostra que modelos são suportados e quais ainda são experimentais. Os ciclocomputadores Garmin Edge só sincronizam com a aplicação para Android. Alguns relógios Amazfit, Xiaomi e Fossil precisam da sua chave de emparelhamento, que obtém uma vez na conta do fabricante.",
    ],
    button: "Ver todos os dispositivos suportados",
  },
  pricing: {
    eyebrow: "Preços simples",
    title: "Quanto custa o OpenValens?",
    text: "Um plano Cloud: €7,99/mês ou €69/ano, quando terminar o período experimental de 30 dias. O alojamento próprio continua gratuito.",
    monthly: { amount: "€7,99", per: "/mês" },
    yearly: { amount: "€69", per: "/ano" },
    vat: "IVA incluído",
    includes: [
      "Período experimental gratuito de 30 dias, sem cartão",
      "Coach de IA com um limite de utilização mensal",
      "Paga o proprietário do espaço de trabalho; os membros convidados estão incluídos",
      "Exporte ou elimine os seus registos a qualquer momento",
      "A mesma aplicação e as mesmas funcionalidades",
    ],
    button: "Começar o período experimental",
    apps: {
      title: "A aplicação para iPhone e Android",
      text: "Inicie sessão no Cloud ou no seu próprio servidor a partir da mesma aplicação.",
      label: "Aplicações móveis",
      appStore: "Descarregar na App Store",
      googlePlay: "Disponível no Google Play",
    },
  },
  selfHost: {
    title: "Prefere o seu próprio servidor?",
    text: "Pode alojar o OpenValens gratuitamente no seu próprio servidor, com Docker. Gere o servidor, as cópias de segurança e as atualizações.",
    link: "Ler o guia de alojamento próprio",
  },
  limits: {
    title: "O que o OpenValens ainda não faz?",
    items: [
      '<strong>Algumas integrações Bluetooth são experimentais.</strong> A <a href="/pt/devices">lista de dispositivos</a> mostra que modelos ainda são experimentais.',
      "<strong>As cópias de segurança fora do servidor são opcionais.</strong> As cópias diárias encriptadas ficam no servidor até adicionar um bucket.",
      "<strong>As contas dos wearables precisam de configuração.</strong> Ligar a conta online de um fabricante é opcional e precisa das credenciais desse fornecedor no servidor. O Cloud ainda não oferece estas ligações.",
    ],
  },
  faq: {
    eyebrow: "Perguntas",
    title: "Perguntas frequentes",
    items: (figures: HomeFigures, signup: string) => [
      {
        id: "faq-free",
        question: "O OpenValens é gratuito?",
        paragraphs: [
          `O software é gratuito: corra-o no seu próprio servidor e paga apenas o alojamento. O OpenValens Cloud, em que gerimos o servidor por si, custa €7,99 por mês ou €69 por ano, IVA incluído, após um período experimental gratuito de 30 dias, sem cartão. Os membros que o proprietário convida para um espaço de trabalho não pagam. <a class="text-link" href="${signup}">Começar o período experimental</a>`,
        ],
      },
      {
        question: "É mesmo de código aberto?",
        paragraphs: [
          `Sim. O servidor, a aplicação web e a aplicação móvel são públicos no <a href="${GITHUB_URL}">GitHub</a> sob a GNU AGPL v3.0 ou posterior, e cada versão tem uma etiqueta. Pode ler o código, corrê-lo no seu próprio servidor e alterá-lo. O Cloud corre o mesmo código.`,
        ],
      },
      {
        id: "faq-iphone",
        question: "Funciona no iPhone?",
        paragraphs: [
          `Sim. A aplicação OpenValens está na App Store e no Google Play, e a aplicação web funciona em qualquer navegador moderno. No iPhone, ${figures.iosSync} dos ${figures.models} dispositivos suportados sincronizam por Bluetooth. Os ciclocomputadores Garmin Edge só sincronizam com a aplicação para Android, e alguns relógios Huawei e Honor só emparelham no Android (<a href="/pt/devices#iphone">que dispositivos</a>). A aplicação para iPhone também sincroniza com o Apple Health, e a aplicação para Android com o Health Connect.`,
        ],
      },
      {
        id: "faq-garmin",
        question: "Posso usar o meu Garmin sem o Garmin Connect?",
        paragraphs: [
          `Sim, em ${figures.garminAndroid} modelos Garmin suportados. A aplicação OpenValens sincroniza-os diretamente por Bluetooth, sem conta Garmin e sem a aplicação Garmin Connect; ${figures.garminIos} deles também sincronizam com a aplicação para iPhone. O trabalho de protocolo vem do Gadgetbridge, a aplicação livre e de código aberto para wearables. Procure o seu modelo na <a href="/pt/devices#garmin">lista de dispositivos</a>.`,
        ],
      },
      {
        id: "faq-ai-apps",
        question: "O ChatGPT ou o Claude podem ler os meus dados de saúde?",
        paragraphs: [
          'Só se os ligar. Pode ligar o claude.ai, o ChatGPT, o Claude Code ou outro cliente MCP ao seu registo; escolhe o que cada um pode ler e adicionar, e pode revogar o acesso a qualquer momento. Os dados do ciclo e as fotografias de progresso nunca são partilhados. Quando uma aplicação de IA tem os seus dados, aplicam-se os termos dela. <a class="text-link" href="/pt/ai-apps">Como ligar uma aplicação de IA</a>',
        ],
      },
      {
        id: "faq-storage",
        question: "Onde ficam guardados os meus dados?",
        paragraphs: [
          'No OpenValens Cloud, na UE: em servidores da netcup GmbH em Nuremberga, na Alemanha, numa base de dados que não está acessível a partir da internet (<a href="/privacy#storage" hreflang="en">política de privacidade, em inglês</a>). No seu próprio servidor, os seus registos ficam na base de dados dele, sem nenhuma porta publicada.',
          "Um servidor próprio continua a comunicar com alguns serviços. A <strong>Resend</strong> envia os emails de início de sessão e de convite, e a <strong>Let’s Encrypt</strong> emite o certificado HTTPS. No primeiro arranque, o servidor transfere o catálogo público de exercícios e as respetivas imagens do wger.de e do GitHub. Os catálogos de alimentos são transferências opcionais que corre por si. Se a aplicação das lojas falhar, envia-nos um relatório de erro sem dados de saúde. A IA, as aplicações de IA ligadas, a pesquisa por código de barras, o armazenamento S3, as notificações push e o início de sessão único ficam desligados até os ativar.",
        ],
      },
      {
        question: "Conseguem ler os meus dados?",
        paragraphs: [
          "No Cloud, os seus registos são encriptados em trânsito, mas não ponto a ponto. Só pessoal autorizado tem acesso aos sistemas de produção, apenas para gerir e proteger o serviço, e só olhamos para a sua conta a seu pedido ou para investigar um abuso ou um incidente de segurança.",
          'Os seus registos nunca são vendidos nem usados para publicidade. O Cloud conta alguns eventos gerais, como a criação da conta, para sabermos quantas pessoas o utilizam. Nunca incluem dados de saúde e pode desligá-los nas Definições. A <a href="/privacy" hreflang="en">política de privacidade</a> (em inglês) tem os pormenores.',
        ],
      },
      {
        id: "faq-self-host",
        question: "Posso alojá-lo no meu servidor?",
        paragraphs: [
          'Sim. O software é gratuito sob a GNU AGPL. Instale-o com Docker Compose num servidor Linux com um domínio e uma chave de API da Resend, e inicie sessão a partir das mesmas aplicações web e móveis. Gere o servidor, as cópias de segurança e as atualizações, e é responsável pelos dados. <a class="text-link" href="/self-hosting/install" hreflang="en">Como instalar (em inglês)</a>',
        ],
      },
      {
        question: "É aconselhamento médico?",
        paragraphs: [
          "Não. O OpenValens guarda os seus registos e mostra o que mudou neles. É uma aplicação de bem-estar geral para os seus próprios registos, não um dispositivo médico, e o coach de IA pode estar errado. Fale com um profissional de saúde qualificado sobre qualquer coisa que o preocupe.",
        ],
      },
      {
        question: "O que acontece se encerrarem?",
        paragraphs: [
          'Se algum dia deixarmos de oferecer o Cloud, avisamos com pelo menos 90 dias de antecedência, reembolsamos o tempo pré-pago que não usou e mantemos a exportação disponível até ao fim do pré-aviso (<a href="/terms" hreflang="en">termos, em inglês</a>). A aplicação é de código aberto, por isso não desaparece connosco: o utilizador, ou qualquer pessoa, pode continuar a corrê-la.',
        ],
      },
    ],
  },
  purpose: { title: "Finalidade prevista" },
  footer: {
    licence: `Software livre sob a <a href="${GITHUB_URL}/blob/main/LICENSE">GNU AGPL v3.0 ou posterior</a>, com uma <a href="${GITHUB_URL}/blob/main/LICENSE-APP-STORE">permissão para as lojas de aplicações</a>.`,
    trademarks:
      "Apple e o logótipo Apple são marcas comerciais da Apple Inc., registadas nos EUA e noutros países. App Store é uma marca de serviço da Apple Inc. Google Play e o logótipo Google Play são marcas comerciais da Google LLC.",
    links: [
      { href: `${GITHUB_URL}/blob/main/CONTRIBUTING.md`, label: "Contribuir" },
      { href: `${GITHUB_URL}/blob/main/SECURITY.md`, label: "Comunicar uma vulnerabilidade" },
      { href: `${GITHUB_URL}/blob/main/TRADEMARK.md`, label: "Política de marca" },
    ],
  },
};
