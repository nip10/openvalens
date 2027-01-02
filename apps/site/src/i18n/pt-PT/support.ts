/**
 * `/pt/support` (#595): `/support` in pt-PT. Menu and button names are the
 * app's own pt-PT labels (Definições › Plano e faturação, Eliminar tudo).
 */
import type { Article } from "../article";
import { APP_URL, CONTACT_EMAIL, GITHUB_URL } from "../../lib/site";

const MAIL = `<a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>`;

export const support: Article = {
  title: "Suporte · OpenValens",
  description:
    "Ajuda com o OpenValens: iniciar sessão, faturação, exportar os seus dados e eliminar a sua conta.",
  eyebrow: "Ajuda",
  heading: "Suporte",
  crumb: "Suporte",
  byline: false,
  intro: [
    {
      p: `Escreva para ${MAIL} a partir do endereço de email da sua conta. Respondemos em dias úteis, normalmente no prazo de dois. Diga-nos se usa o OpenValens Cloud ou o seu próprio servidor, e que aplicação (web, iPhone ou Android) e versão usa.`,
    },
    {
      p: 'O OpenValens Cloud está em baixo? A <a href="https://stats.uptimerobot.com/hYgbJCzAWr" id="status">página de estado</a> mostra se o site, a aplicação, o servidor e o email estão a funcionar, com uma verificação a cada cinco minutos.',
    },
    {
      p: "<strong>O OpenValens não pode ajudar com questões médicas.</strong> Fale com um profissional de saúde qualificado sobre a sua saúde. Numa emergência, ligue 112.",
      note: true,
    },
  ],
  sections: [
    {
      id: "sign-in",
      heading: "Iniciar sessão",
      blocks: [
        {
          p: "Ao abrir a aplicação pela primeira vez, escolha <strong>Criar conta na Cloud</strong> ou <strong>Iniciar sessão</strong>. Se já criou conta na web, inicie sessão com a mesma conta.",
        },
        { h3: "Criar conta na Cloud por email" },
        {
          p: "Na aplicação, introduza o código de registo de seis dígitos que recebeu por email. Na web, abra a ligação de registo. O código ou a ligação só funciona uma vez, durante uma hora. Se o email indicar que a conta já existe, volte a Iniciar sessão com esse endereço.",
        },
        { h3: "Voltar à sua conta" },
        {
          p: "Use o endereço com que se registou. Abra a ligação de início de sessão no dispositivo onde a pediu ou introduza o código de início de sessão na aplicação, se o email incluir um. Expiram em dez minutos. Se usou o Google ou a Apple, escolha o mesmo serviço e a mesma conta. Com a opção «Ocultar o meu e-mail», a Apple pode ter usado um endereço de reencaminhamento.",
        },
        { h3: "Endereço errado ou email expirado" },
        {
          p: "Confirme o endereço apresentado e verifique a pasta de spam. Escolha <strong>Usar outro email</strong> para corrigir o endereço. Se o código de registo expirou, escolha <strong>Enviar um novo código</strong>. Se a ligação expirou, peça outro email no mesmo ecrã. O email de início de sessão só funciona para uma conta existente.",
        },
        { h3: "Conta noutro servidor" },
        {
          p: "Confirme o servidor antes de introduzir o email. A aplicação guarda o último servidor e pode abrir diretamente o início de sessão. Escolha <strong>Mudar de servidor</strong> para voltar ao início e depois <strong>Usar outro servidor</strong> se já tem conta noutro servidor. Use o endereço desse servidor e o email ou método de início de sessão que registou nele. A conta Cloud é separada.",
        },
        { h3: "Versões anteriores da aplicação" },
        {
          p: "Se o primeiro ecrã pedir um servidor, escolha OpenValens Cloud para uma conta Cloud ou introduza o endereço que o operador do seu servidor lhe deu. Depois inicie sessão.",
        },
      ],
    },
    {
      id: "billing",
      heading: "Subscrição e faturas",
      blocks: [
        {
          p: "O proprietário do espaço de trabalho gere a subscrição na web, em <strong>Definições › Plano e faturação</strong>: plano, período experimental, cartão, faturas e cancelamento. Os membros convidados estão incluídos no plano do proprietário e nunca pagam.",
        },
      ],
    },
    {
      id: "export",
      heading: "Exportar os seus dados",
      blocks: [
        {
          p: "Em <strong>Definições › Exportar registos</strong>, prepare uma exportação completa da sua conta e transfira-a como ficheiro ZIP quando estiver pronta. Também pode transferir o registo clínico em JSON e secções individuais em CSV ou numa página para imprimir.",
        },
      ],
    },
    {
      id: "delete-account",
      heading: "Eliminar a sua conta e os dados",
      blocks: [
        {
          p: "Pode eliminar a sua conta OpenValens Cloud e todos os dados a qualquer momento, em qualquer estado da subscrição, também depois de terminar o período experimental. Há três formas de o fazer.",
        },
        { h3: "Na aplicação" },
        {
          ol: [
            "Abra a aplicação OpenValens no seu iPhone ou telemóvel Android e inicie sessão.",
            "Abra as <strong>Definições</strong> e vá a <strong>Eliminar conta</strong>.",
            "Escreva o texto pedido e toque em <strong>Eliminar tudo</strong>. Pode ser-lhe pedido que inicie sessão novamente antes.",
          ],
        },
        { h3: "Na web" },
        {
          ol: [
            `Inicie sessão em <a href="${APP_URL}">app.openvalens.com</a>.`,
            "Abra as <strong>Definições</strong> e escolha <strong>Eliminar a conta e todos os dados</strong>.",
            "Confirme escrevendo o texto pedido. Pode ser-lhe pedido que inicie sessão novamente antes.",
          ],
        },
        { h3: "Por email" },
        {
          p: `Escreva para ${MAIL} a partir do endereço de email da sua conta e peça-nos que a eliminemos. Também funciona se não conseguir iniciar sessão. Confirmamos que é o titular e eliminamos a conta no prazo de um mês.`,
        },
        { h3: "O que é eliminado" },
        {
          p: "A sua conta e tudo o que foi registado sobre si (registos de saúde, fotografias, conversas com a IA, sessões e tokens de notificações push), e todos os espaços de trabalho de que é proprietário, com tudo o que contêm. A sua participação nos espaços de trabalho de outras pessoas termina. Uma subscrição ativa é cancelada. Se outra pessoa também for proprietária de um dos seus espaços de trabalho, a aplicação pede-lhe que a remova ou que transfira primeiro o espaço de trabalho. Se um espaço de trabalho de que é proprietário guardar entradas próprias de outro membro, como os treinos, o sono, as pesagens ou a composição corporal dele, a eliminação é recusada até esse membro ser removido, para que os registos dele nunca sejam eliminados com os seus.",
        },
        { h3: "O que é mantido" },
        {
          ul: [
            "<strong>As faturas</strong>, que a Stripe guarda durante 10 anos, como exige a lei fiscal portuguesa. Contêm o seu email e a sua morada de faturação, nunca dados de saúde.",
            "<strong>As cópias de segurança</strong>, até 14 dias após a eliminação, e depois são substituídas. Se alguma vez uma cópia de segurança for reposta, a sua eliminação volta a ser aplicada.",
            "<strong>Eventos de segurança e registos de eliminação</strong>, apenas com identificadores e contagens, sem conteúdo. A referência ao seu utilizador é removida dos eventos de segurança; os registos de eliminação são mantidos para que uma eliminação possa ser repetida depois de uma reposição.",
          ],
        },
        {
          p: "Para deixar de sincronizar sem eliminar nada, retire o acesso do OpenValens no Apple Health ou no Health Connect e termine sessão na aplicação.",
        },
      ],
    },
    {
      id: "privacy",
      heading: "Pedidos de privacidade",
      blocks: [
        {
          p: `Para pedidos de acesso, retificação, oposição ou qualquer outro pedido ao abrigo do RGPD, escreva para ${MAIL}. A <a href="/privacy" hreflang="en">política de privacidade</a> (em inglês) explica o que recolhemos e os seus direitos.`,
        },
      ],
    },
    {
      id: "self-hosting",
      heading: "Alojamento próprio",
      blocks: [
        {
          p: `Se gere o seu próprio servidor, o <a href="${GITHUB_URL}/blob/main/docs/self-hosting/install.md">guia de instalação</a> e a <a href="${GITHUB_URL}/tree/main/docs/self-hosting">documentação de alojamento próprio</a> (em inglês) explicam a instalação, as cópias de segurança e as atualizações. Comunique erros e faça perguntas nas <a href="${GITHUB_URL}/issues">issues do GitHub</a>. É o operador do servidor, e não o OpenValens, o responsável pelos dados que lá estão.`,
        },
      ],
    },
    {
      id: "security",
      heading: "Problemas de segurança",
      blocks: [
        {
          p: `Não comunique vulnerabilidades em issues públicas. Siga a <a href="${GITHUB_URL}/blob/main/SECURITY.md">política de segurança</a>.`,
        },
      ],
    },
  ],
};
