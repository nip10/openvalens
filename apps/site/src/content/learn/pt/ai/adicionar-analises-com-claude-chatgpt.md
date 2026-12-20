---
title: "Como adicionar análises ao OpenValens com o Claude ou o ChatGPT"
description: "Fotografe o boletim de análises, deixe o Claude ou o ChatGPT lê-lo e confirme cada resultado antes de ficar guardado no OpenValens. Passos, limites e erros."
updated: 2026-12-20
reviewed: OpenValens team
category: ai
translationKey: lab-report-via-ai
related:
  - blood-tests-in-chatgpt
  - read-lab-report
  - ai-health-data-europe
sources:
  - title: "Claude Help Center: Upload files to Claude (em inglês)"
    url: https://support.claude.com/en/articles/8241126-uploading-files-to-claude
  - title: "OpenAI Help Center: Uploading files, audio, and videos to ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/8555545-file-uploads-faq
  - title: "Claude Help Center: Get started with custom connectors using remote MCP (em inglês)"
    url: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
  - title: "OpenAI Help Center: Connecting custom MCP servers in ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt
  - title: "MedlinePlus: How to Understand Your Lab Results (em inglês)"
    url: https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/
faq:
  - q: "O Claude ou o ChatGPT podem criar um marcador novo no OpenValens?"
    a: "Podem propô-lo. Um resultado de um marcador que ainda não tem chega com o marcador, na unidade que a aplicação leu no boletim, e o marcador só é adicionado quando guardar esse resultado. Se o descartar, nada é adicionado."
  - q: "A aplicação de IA converte mmol/L em mg/dL?"
    a: "Não. O OpenValens recusa um resultado numa unidade que o marcador não usa e nunca o converte. Para a glicose, o colesterol, os triglicerídeos e a creatinina pode escolher ver os resultados em mg/dL ou mmol/L nas Definições; o valor guardado não muda."
  - q: "O meu boletim diz <0,5. Posso guardar isso?"
    a: "Não tal como está escrito. O OpenValens guarda um número, por isso um resultado impresso como abaixo ou acima de um limite não pode ser guardado com o sinal < ou >. Deixe-o de fora em vez de guardar o limite como se fosse o resultado."
  - q: "A aplicação de IA vê o boletim inteiro?"
    a: "Sim, se o anexar: a fotografia ou o PDF vai para a empresa de IA, nos termos dela. Recorte-o primeiro à tabela de resultados. O que a aplicação envia depois ao OpenValens é só o marcador, o valor, a unidade, a data e o intervalo impresso de cada resultado."
---

Pode fotografar um boletim de análises, anexá-lo a uma conversa com o Claude
ou o ChatGPT e pedir à aplicação que envie cada resultado para o OpenValens.
Nada fica guardado de imediato: cada resultado fica à espera no ecrã
**Análises** até o comparar com o boletim e o guardar. Um resultado de um
marcador que ainda não tem chega com esse marcador, na unidade impressa no
boletim, e o marcador só é adicionado quando guardar o resultado. Esta página
dá os passos, o que o OpenValens aceita e recusa e os erros de leitura a
procurar. Verificado a 20 de dezembro de 2026.

## O que precisa

- **Uma conta OpenValens**, na web ou na aplicação para iPhone ou Android.
- **O Claude ou o ChatGPT, ligados ao OpenValens.** O Claude oferece
  conectores personalizados no plano Free (um conector) e nos planos pagos
  ([Claude Help Center](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp),
  em inglês). A OpenAI documenta servidores MCP personalizados para os
  espaços de trabalho Business, Enterprise e Edu, na web
  ([OpenAI](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt),
  em inglês).
- **O boletim**, em fotografia, captura de ecrã ou o PDF do laboratório. As
  duas aplicações leem as imagens e os PDF que anexar
  ([Claude](https://support.claude.com/en/articles/8241126-uploading-files-to-claude),
  [ChatGPT](https://help.openai.com/en/articles/8555545-file-uploads-faq), em
  inglês).

Sem ligação, qualquer plano das duas aplicações consegue passar o boletim
para uma tabela que depois escreve no OpenValens: veja a última secção.

## Passo 1: ligar a aplicação e permitir resultados de análises

Siga a configuração do [Claude](/ai-apps/claude) ou do
[ChatGPT](/ai-apps/chatgpt) (em inglês). No ecrã de consentimento do
OpenValens, em **O que a aplicação pode adicionar**, marque **Sugerir
resultados de análises**. Começa desmarcado, como todas as permissões para
adicionar. Permite à aplicação:

- enviar resultados que esperam que os guarde, na unidade que cada marcador
  já usa, ou com um marcador novo que ainda não tem;
- eliminar só os resultados que ela própria adicionou.

Se ligou a aplicação antes sem esta permissão, volte a ligá-la e marque-a
desta vez.

## Passo 2: enviar o boletim

Anexe o boletim e peça à aplicação que o adicione, por exemplo:

> Adiciona os resultados deste boletim ao OpenValens como resultados de
> análises, com colheita a 12 de março de 2026. Usa cada unidade exatamente
> como está impressa e não convertas. Inclui um intervalo de referência só
> onde o boletim o imprime. Deixa de fora os resultados escritos com < ou >.

O OpenValens verifica cada resultado antes de ele passar a rascunho e diz à
aplicação porquê quando o recusa:

| O que a aplicação envia                      | O que acontece                                                                     |
| -------------------------------------------- | ---------------------------------------------------------------------------------- |
| Um marcador que tem, na unidade dele         | Um rascunho para verificar.                                                        |
| Um marcador que tem, noutra unidade          | Recusado, com a unidade aceite. Nada é convertido.                                 |
| `mg/dl` num marcador em `mg/dL`, ou `umol/L` | Aceite: maiúsculas, espaços e o µ escrito como `u` ou `μ` contam como iguais.      |
| Um marcador que ainda não tem                | Um rascunho que propõe o marcador, na unidade enviada. Só é adicionado ao guardar. |
| Um marcador comum com outro nome             | Reconhecido: "Glicose", "glucose" e "Glucose" são todos o marcador da glicose.     |
| Um marcador novo em duas unidades de uma vez | Recusado. Um marcador tem uma só unidade.                                          |
| Um valor abaixo de 0 ou acima de 100 000     | Recusado, como no formulário em que escreve.                                       |
| Uma colheita há mais de dez anos             | Recusado. O histórico mais antigo entra pelos ecrãs da própria aplicação.          |
| Um intervalo de referência                   | Guardado só se for enviado, identificado como o intervalo do boletim.              |
| Até 100 resultados de uma vez                | Aceites, cada um como rascunho próprio.                                            |

Os marcadores comuns são reconhecidos na lista de 44 do OpenValens pelo
código ou pelo nome em português ou em inglês, para que o mesmo marcador não
apareça duas vezes nas suas análises. Um marcador que não está na lista fica
com o nome que a aplicação enviou, tal como está impresso no boletim.

Um resultado para o qual a aplicação não envia intervalo fica sem nenhum: o
OpenValens nunca acrescenta um intervalo seu. O intervalo que o seu
laboratório imprimiu é o que se aplica ao seu resultado, porque cada
laboratório define os intervalos para os seus próprios métodos
([MedlinePlus](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/),
em inglês).

## Passo 3: verificar cada resultado e guardá-lo

Abra **Análises**. Os resultados ficam em **À espera da sua revisão**, cada
um com o nome da aplicação. Tenha o boletim ao lado e, para cada um, escolha
**Guardar nas minhas análises** ou **Descartar**. Nada entra nas suas
análises até o guardar.

O que procurar, porque uma fotografia lê-se mal com facilidade:

- **A vírgula decimal.** 1,5 lido como 15, ou um 6.5 de um boletim
  estrangeiro lido como 65.
- **Linhas vizinhas.** HDL e LDL, ou T3 e T4, trocados numa página cheia.
- **A coluna errada.** O limite superior do intervalo tomado como o valor.
- **A data.** A data em que o boletim foi emitido, em vez da data da
  colheita.
- **Uma letra de sinalização.** Um H ou L ao lado de um valor lido como parte
  dele.

Se a aplicação adicionou algo errado, descarte o rascunho. Para eliminar tudo
o que uma aplicação adicionou, use **Definições → Aplicações de IA ligadas**.

### A unidade de um marcador novo

Um resultado que adiciona um marcador vem indicado como **Marcador novo**,
com a unidade em que vai ficar guardado. Confirme essa unidade no boletim
antes de guardar, porque todos os resultados seguintes desse marcador têm de
a usar; nada é convertido. Estes são os marcadores que aparecem mais vezes
em duas unidades:

| Marcador           | Unidades nos boletins |
| ------------------ | --------------------- |
| Glicose            | mg/dL, mmol/L         |
| Colesterol total   | mg/dL, mmol/L         |
| HbA1c              | %, mmol/mol           |
| Creatinina         | mg/dL, µmol/L         |
| Vitamina D (25-OH) | ng/mL, nmol/L         |
| Ferritina          | ng/mL, µg/L           |
| Insulina           | µU/mL, mU/L, pmol/L   |

Se mudar de laboratório e o novo imprimir outra unidade, o OpenValens recusa
esses resultados em vez de misturar duas unidades no mesmo marcador.

## O que a aplicação de IA guarda

A fotografia ou o PDF que anexar vai para a empresa de IA e fica guardado
nos termos dela e conforme as definições das suas conversas, seja o que for
que o OpenValens faça com os resultados. Recorte a imagem à tabela de
resultados, para que o seu nome, a data de nascimento e os números de utente
fiquem de fora. O que o OpenValens recebe da aplicação é só o marcador, o
valor, a unidade, a data e o intervalo impresso de cada resultado. As
definições a rever antes de carregar estão em
[é seguro enviar os resultados das suas análises ao ChatGPT?](/pt/learn/privacy/enviar-analises-ao-chatgpt)

## Sem ligação

Em qualquer plano das duas aplicações, peça: "Faz uma tabela com todos os
resultados deste boletim: o nome tal como está impresso, o valor, a unidade,
o intervalo de referência impresso e a data da colheita. Não convertas nada."
Depois escreva os resultados em **Análises → Registar uma análise**, com o
intervalo tal como está impresso, escolhendo **Adicionar um marcador…** para os que ainda não tem. Demora mais,
mas a aplicação nunca tem acesso ao seu registo. Em qualquer caso, o que a
aplicação lhe diz sobre os números é uma resposta dela e pode estar errada;
leve as perguntas sobre os seus resultados ao seu médico.
