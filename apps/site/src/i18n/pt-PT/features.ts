/**
 * O hub `/pt/features` e as palavras que todas as páginas de funcionalidades
 * partilham (#621), em português de Portugal, com a mesma forma de
 * `../en/features.ts`. Os termos do produto são os da aplicação
 * (`packages/i18n/src/locales/pt-PT/messages.po`).
 */
import type { FeaturesWords } from "../en/features";

export const features: FeaturesWords = {
  section: "Funcionalidades",
  hubTitle: "Funcionalidades do OpenValens: análises, sono, refeições, dispositivos e IA",
  hubDescription:
    "Tudo o que o OpenValens guarda num registo de saúde privado: análises, sono, treinos, refeições, corpo, sinais vitais, ciclo, Coach e família.",
  hubHeading: "Tudo o que cabe no seu registo OpenValens",
  hubLede:
    "Um registo privado para o que mede, regista e analisa. Cada página diz o que pode fazer, como funciona e o que fica privado.",
  hubListLabel: "Funcionalidades do OpenValens",
  hubShotAlt:
    "O painel de controlo do OpenValens com os mosaicos de sono, passos, frequência cardíaca e peso sobre um gráfico de peso de 90 dias",
  hubShotCaption:
    "O painel de controlo de uma conta de demonstração sintética, nunca os registos de uma pessoa real.",
  hubNote:
    "As mesmas funcionalidades no OpenValens Cloud e no seu próprio servidor, na aplicação web e nas aplicações para iPhone e Android, salvo quando a página diz o contrário.",
  readMore: "Saber mais",
  canHeading: "O que pode fazer",
  howHeading: "Como funciona",
  privacyHeading: "Privacidade e limites",
  faqHeading: "Perguntas",
  relatedHeading: "Funcionalidades relacionadas",
  furtherHeading: "Ler a seguir",
  allFeatures: "Todas as funcionalidades",
  ctaHeading: "Experimente com os seus próprios registos",
  ctaText:
    "Comece um período experimental de 30 dias, sem cartão, ou explore primeiro a conta de demonstração. O alojamento próprio é gratuito.",
  trial: "Experimentar grátis",
  demo: "Experimentar a demonstração",
  englishOnly: "em inglês",
  wellness:
    "O OpenValens guarda os seus registos e mostra o que mudou neles. É uma aplicação de bem-estar geral, não um dispositivo médico.",
  pageLabels: {
    "/devices": "Dispositivos suportados",
    "/ai-apps": "Ligar uma aplicação de IA por MCP",
    "/ai-apps/mcp": "Referência MCP: todas as ferramentas e permissões",
    "/export": "Guias de exportação de outras aplicações",
    "/tools/health-export-viewer":
      "Visualizador de exportações: abra uma exportação do Apple Health ou do Health Connect no navegador",
    "/tools/lab-units": "Conversores de unidades de análises",
    "/templates/blood-test-tracker": "Modelo para registar análises ao sangue",
    "/preventive-care": "Listas de cuidados preventivos para os EUA, Inglaterra e Portugal",
    "/preventive-care/portugal": "Cuidados preventivos em Portugal",
    "/privacy": "Política de privacidade",
  },
};
