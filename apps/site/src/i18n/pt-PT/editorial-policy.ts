/** `/pt/editorial-policy` (#595): `/editorial-policy` in pt-PT. */
import type { Article } from "../article";
import { CONTACT_EMAIL, GITHUB_URL, LEGAL_ENTITY } from "../../lib/site";

const SITE_SOURCE = `${GITHUB_URL}/tree/main/apps/site`;

export const editorialPolicy: Article = {
  title: "Política editorial · OpenValens",
  description:
    "Como o OpenValens verifica o que o site diz: números contados no código, regras de redação, fontes primárias de saúde, páginas datadas e correções.",
  eyebrow: "Sobre",
  heading: "Política editorial",
  crumb: "Política editorial",
  byline: true,
  intro: [
    {
      p: "Os motores de pesquisa e os assistentes de IA repetem o que um produto diz sobre si próprio, por isso cada afirmação em openvalens.com tem de ser verdade no produto tal como é distribuído hoje. Esta página explica como o verificamos, de onde vêm os factos de saúde e como pedir uma correção.",
    },
  ],
  sections: [
    {
      id: "product-claims",
      heading: "Como são verificadas as afirmações sobre o produto?",
      blocks: [
        {
          ul: [
            "<strong>Os números são contados, não escritos à mão.</strong> O número de dispositivos vem da própria lista de dispositivos da aplicação, o número e as datas das versões vêm das notas de versão, e os idiomas vêm da lista de idiomas da aplicação, sempre que o site é gerado. Cada número na página inicial indica a sua fonte.",
            "<strong>A lista de dispositivos é gerada a partir do código da aplicação</strong>, com o estado de cada modelo. O suporte no iPhone e no Android é indicado em separado, porque alguns modelos só sincronizam no Android.",
            `<strong>Regras de redação.</strong> A geração do site falha quando uma página usa expressões da nossa <a href="${SITE_SOURCE}/scripts/wording-rules.ts">lista de termos proibidos</a>: afirmações sobre resultados de saúde, afirmações regulamentares ou de certificação, e promessas de segurança ou de conformidade que não podem ser verificadas. As mesmas regras, em inglês e em português, aplicam-se às fichas das lojas e às descrições das ferramentas que as aplicações de IA usam.`,
            "<strong>Os dados estruturados correspondem à página.</strong> A geração verifica que os preços, a versão e as ligações nos dados estruturados de cada página são os que a página mostra.",
            "<strong>As páginas têm data.</strong> A data de “Última atualização” de uma página é o dia em que o seu texto, ou os dados que mostra, mudaram pela última vez, a mesma data que o mapa do site indica aos motores de pesquisa.",
            "<strong>As páginas em português</strong> traduzem as páginas em inglês e passam pelas mesmas verificações. Quando uma página só existe em inglês, dizemo-lo junto à ligação.",
          ],
        },
      ],
    },
    {
      id: "not-a-medical-device",
      heading: "O OpenValens é um dispositivo médico?",
      blocks: [
        {
          p: "Não. O OpenValens guarda os seus registos e mostra o que mudou neles. A sua finalidade prevista diz:",
        },
        { purpose: true },
      ],
    },
    {
      id: "health-sources",
      heading: "De onde vêm os factos de saúde?",
      blocks: [
        {
          p: 'Só de fontes primárias, com ligação onde são usados: autoridades de saúde pública como a USPSTF, o NHS, o <a href="https://www.nice.org.uk/">NICE</a> e a DGS, e organismos de valores de referência como a EFSA e as NASEM. Na aplicação:',
        },
        {
          ul: [
            'Os cuidados preventivos mostram o que a <a href="https://www.uspreventiveservicestaskforce.org/">USPSTF</a> (EUA), o <a href="https://www.nhs.uk/">NHS England</a> e a <a href="https://www.dgs.pt/">DGS</a> (Portugal) publicam, sem alterações, com a fonte e a data de cada item.',
            'Os valores de referência de nutrientes vêm da <a href="https://www.efsa.europa.eu/">EFSA</a> e das <a href="https://www.nationalacademies.org/">US National Academies</a> (NASEM), com a citação de cada valor.',
          ],
        },
        {
          p: "Não publicamos textos explicativos sobre parâmetros de análises, sintomas ou doenças. Esses textos precisam da revisão de um clínico, e os organismos acima já os publicam.",
        },
      ],
    },
    {
      id: "comparisons",
      heading: "Como são verificadas as comparações com outros produtos?",
      blocks: [
        {
          p: "Quando uma página compara o OpenValens com outro produto, cada afirmação sobre esse produto tem uma ligação para a documentação ou a página de preços do próprio produto, com a data em que a verificámos. Se o produto mudar, atualizamos a comparação.",
        },
        {
          ul: [
            'Os outros produtos só são nomeados nas <a href="/compare" hreflang="en">comparações</a> (em inglês). Cada uma diz em que é que o outro produto é melhor, e a quem convém cada um.',
            "Voltamos a verificar cada afirmação todos os trimestres. A geração do site avisa quando as afirmações de uma comparação têm mais de 120 dias e falha aos 180 dias, por isso uma página desatualizada não pode ser publicada.",
            "Sobre o que outra empresa faz com os seus dados, dizemos apenas o que diz a política dessa empresa, com uma ligação para ela.",
            `A pesquisa por trás de cada comparação, com uma citação para cada afirmação, é pública <a href="${GITHUB_URL}/tree/main/docs/research/comparisons">no repositório</a>.`,
          ],
        },
      ],
    },
    {
      id: "writing",
      heading: "Quem escreve estas páginas?",
      blocks: [
        {
          p: `A equipa OpenValens, para a ${LEGAL_ENTITY} (<a href="/pt/about">sobre nós</a>). Os rascunhos podem ser escritos com a ajuda de ferramentas de IA. Seja qual for a forma como uma página é redigida, é verificada face às suas fontes e passa as verificações da geração acima antes de ser publicada. O histórico de cada página é público no <a href="${SITE_SOURCE}/src/pages">código-fonte do site</a>.`,
        },
      ],
    },
    {
      id: "corrections",
      heading: "Como comunico um erro?",
      blocks: [
        {
          p: `Abra uma issue no <a href="${GITHUB_URL}/issues">GitHub</a> ou envie um email para <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> com a página e o que está errado. Corrigimos os erros confirmados, e a data de “Última atualização” da página muda com a correção.`,
        },
      ],
    },
  ],
};
