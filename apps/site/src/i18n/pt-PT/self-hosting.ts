/**
 * `/pt/self-hosting` (#595): `/self-hosting` in pt-PT. The guides it links
 * are rendered from `docs/self-hosting` and stay in English, so their links
 * say so.
 */
import { GITHUB_URL } from "../../lib/site";
import type { SelfHostingFacts, SelfHostingText } from "../en/self-hosting";

const EN = ' hreflang="en"';

export const selfHosting: SelfHostingText = {
  title: "Registo de saúde no seu servidor: aloje o OpenValens",
  description:
    "Registo de saúde gratuito e de código aberto para o seu servidor Linux, com Docker Compose: um script, cópias de segurança encriptadas e a mesma aplicação.",
  crumb: "Alojamento próprio",
  eyebrow: "Alojamento próprio",
  heading: "Um registo de saúde no seu próprio servidor, sob o seu controlo",
  lede: "O OpenValens é um registo de saúde gratuito e de código aberto (GNU AGPL v3.0 ou posterior) que pode correr no seu próprio servidor Linux com Docker Compose. Tem a mesma aplicação web e a mesma aplicação para iPhone e Android que o OpenValens Cloud, para análises, sono, treinos, refeições e o seu relógio. Um só script instala-o, atualiza-o e faz cópias de segurança encriptadas, e os seus registos ficam na base de dados do seu servidor.",
  facts: {
    label: "O alojamento próprio num relance",
    latest: "Versão mais recente",
    version: (version: string) => `Versão ${version}`,
    images: "Imagens",
    onGhcr: (platforms: string) => `${platforms}, no GHCR`,
    database: "Base de dados",
    postgres: (major: string) => `PostgreSQL ${major}, incluído`,
    planFor: "Conte com",
    resources: (facts: SelfHostingFacts) =>
      `${facts.vcpu} vCPU, ${facts.ramGb} GB de RAM, ${facts.diskGb} GB de disco`,
    guides: "Guias",
    guideCount: (count: number) => `${count} guias (em inglês)`,
  },
  whatYouGet: {
    heading: "O que obtém",
    items: [
      "<strong>Toda a aplicação num só servidor:</strong> a aplicação web, o servidor, o PostgreSQL e o Caddy, que obtém e renova o certificado HTTPS. Só o Caddy publica portas; a base de dados não tem caminho para a internet.",
      '<strong>Imagens publicadas para cada versão</strong>, por isso a instalação e as atualizações transferem as imagens em vez de as compilar (veja <a href="#images">imagens</a>).',
      "<strong>Cópias de segurança encriptadas por predefinição:</strong> diárias e antes de cada atualização, cada uma verificada ao ser reposta numa base de dados temporária.",
      "<strong>As aplicações das lojas funcionam com ele:</strong> a aplicação OpenValens para iPhone e Android inicia sessão no seu servidor, tal como no Cloud.",
      "<strong>IA nos seus termos:</strong> o coach de IA e as aplicações de IA ligadas ficam desligados até os ativar, e o coach pode usar um modelo no seu próprio hardware.",
      "<strong>Só por convite:</strong> a primeira conta passa a ser a de administrador, e todas as outras pessoas entram por convite.",
    ],
  },
  requirements: {
    heading: "Requisitos",
    items: (facts: SelfHostingFacts) => [
      `Um servidor Linux com Docker Engine, o plugin Compose v2 e <code>git</code>. A referência é o Ubuntu 24.04 LTS. Conte com ${facts.vcpu} vCPU, ${facts.ramGb} GB de RAM e ${facts.diskGb} GB de disco livre.`,
      "Um domínio cujo registo DNS aponte para o servidor, com as portas 80 e 443 abertas (ou um proxy à frente que sirva HTTPS).",
      'Uma chave de API da <a href="https://resend.com">Resend</a> e um remetente verificado: a configuração da conta e os convites enviam um código de utilização única por email, por isso o primeiro administrador não consegue concluir a configuração sem ela.',
    ],
    more: (facts: SelfHostingFacts) =>
      `A lista completa, com tempos de instalação e memória medidos, está no <a href="${facts.guide("install.md")}"${EN}>guia de instalação</a> (em inglês).`,
  },
  install: {
    heading: "Instalar",
    text: "Instale a partir da etiqueta da versão mais recente. O script pede o seu domínio e as definições de email, gera todos os segredos no servidor, arranca os serviços e dá-lhe um token de configuração de utilização única para o primeiro administrador. Leia primeiro o script e o guia.",
    button: "Ler o guia de instalação (em inglês)",
  },
  images: {
    heading: "Imagens",
    text: (facts: SelfHostingFacts) =>
      `Desde a versão 1.3.0, cada versão publica as imagens ${facts.images} em <code>${facts.registry}</code> para ${facts.platforms}, com a etiqueta da versão. Numa etiqueta de versão, o <code>deploy/setup.sh</code> transfere-as e verifica que cada imagem foi gerada a partir do commit que obteve; em qualquer outro caso, gera as imagens a partir do seu código. Cada imagem tem uma proveniência de compilação assinada que pode verificar:`,
    version: "versão",
  },
  upgrades: {
    heading: "Atualizações e cópias de segurança",
    text: (facts: SelfHostingFacts) =>
      `Uma atualização é um <code>git checkout</code> da nova etiqueta de versão e um comando. Faz uma cópia de segurança encriptada e verificada antes de migrar, e o servidor só arranca se as migrações tiverem êxito. O guia <a href="${facts.guide("upgrading.md")}"${EN}>Upgrading</a> (em inglês) explica as falhas e como voltar à versão anterior.`,
    backups: (facts: SelfHostingFacts) =>
      `As cópias de segurança correm sozinhas: todos os dias e antes de cada atualização, encriptadas com uma chave que a instalação gera, verificadas, e são mantidas as últimas 14 diárias. <code>deploy/setup.sh backup now</code> faz uma quando quiser e <code>deploy/setup.sh restore</code> repõe uma. Guarde uma cópia da chave das cópias de segurança fora do servidor, e ative a cópia opcional para qualquer bucket compatível com S3. Veja <a href="${facts.guide("backup.md")}"${EN}>Backups</a> (em inglês).`,
  },
  localAi: {
    heading: "IA com um modelo local",
    text: (facts: SelfHostingFacts) =>
      `O coach de IA está desligado por predefinição. Aponte-o para a Anthropic ou para qualquer servidor compatível com OpenAI, como o Ollama, o vLLM, o llama.cpp ou o LM Studio no seu próprio hardware, com três definições em <code>deploy/.env</code> (<a href="${facts.guide("configuration.md")}#ai-provider"${EN}>Configuration</a>, em inglês):`,
    model: "um modelo que o servidor disponibiliza",
    apps: 'Para deixar uma aplicação de IA como o Claude Code ou um modelo local ler os seus registos, defina <code>MCP_ENABLED=true</code>; veja <a href="/pt/ai-apps">Ligar uma aplicação de IA</a> e a <a href="/ai-apps/mcp" hreflang="en">referência MCP</a> (em inglês).',
  },
  phoneApp: {
    heading: "A aplicação móvel no seu servidor",
    text: (facts: SelfHostingFacts) =>
      `Não precisa de compilar a aplicação. Na primeira utilização, a aplicação OpenValens da App Store ou do Google Play pergunta onde está a sua conta: escolha <strong>O meu próprio servidor</strong> e introduza o seu endereço, como <code>https://health.example.org</code>. O seu servidor precisa de HTTPS com um certificado válido, que a instalação configura. Veja <a href="${facts.guide("mobile-app.md")}"${EN}>Connecting the mobile app</a> (em inglês).`,
  },
  limits: {
    heading: "O que ainda falta",
    items: (facts: SelfHostingFacts) => [
      "<strong>Uma instalação suportada.</strong> Os serviços Docker Compose geridos pelo <code>deploy/setup.sh</code>; não há Helm chart nem um binário único.",
      "<strong>As cópias de segurança fora do servidor são opcionais.</strong> As cópias ficam no servidor até adicionar um bucket ou as copiar para outro lado, e não há recuperação para um momento exato.",
      `<strong>As tarefas agendadas ficam a seu cargo.</strong> Os serviços não agendam nada sozinhos: os lembretes e outras tarefas correm a partir do seu crontab (<a href="${facts.guide("configuration.md")}#scheduled-jobs"${EN}>Scheduled jobs</a>, em inglês).`,
      `<strong>Os catálogos de alimentos começam vazios.</strong> A pesquisa de alimentos e a leitura de códigos de barras precisam dos catálogos que importar (<a href="${facts.guide("food-catalogs.md")}"${EN}>Food catalogs</a>, em inglês).`,
      '<strong>Alguns dispositivos Bluetooth são experimentais.</strong> A <a href="/pt/devices">lista de dispositivos</a> mostra quais.',
    ],
  },
  compareLabel: "Cloud ou alojamento próprio",
  guides: {
    heading: "Guias",
    text: `Os guias estão em inglês. Cada página é gerada a partir do Markdown em <a href="${GITHUB_URL}/tree/main/docs/self-hosting">docs/self-hosting</a>, o mesmo texto que no GitHub e na wiki.`,
    listName: "Guias de alojamento próprio",
  },
};
