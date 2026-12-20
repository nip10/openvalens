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
    a: "Não. Em dezembro de 2026, uma aplicação de IA ligada só pode adicionar resultados a marcadores que já tem, na unidade que cada marcador usa. Um marcador novo é adicionado por si, em Análises, da primeira vez que regista um resultado dele."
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
**Análises** até o comparar com o boletim e o guardar. Há uma limitação. A
aplicação de IA só pode adicionar resultados a **marcadores que já tem**, na
unidade que cada um usa, por isso o primeiro boletim com um marcador novo é
registado por si, e os seguintes podem entrar pela aplicação. Esta página dá
os passos, o que a aplicação recusa e os erros de leitura a procurar.
Verificado a 20 de dezembro de 2026.

## O que precisa

- **Uma conta OpenValens.** Adicionar um marcador novo funciona na aplicação
  web.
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

- adicionar resultados dos seus marcadores, numa unidade que o marcador já
  usa;
- eliminar só os resultados que ela própria adicionou.

Se ligou a aplicação antes sem esta permissão, volte a ligá-la e marque-a
desta vez.

## Passo 2: o primeiro boletim, adicionar os seus marcadores

A aplicação não cria marcadores. Se a sua conta não tem o marcador de um
resultado, o OpenValens recusa-o e diz à aplicação que marcadores tem. Por
isso, da primeira vez que um marcador aparece num boletim seu, é o utilizador
que regista esse resultado. A aplicação continua a poupar-lhe a leitura:

1. Anexe o boletim e peça: "Faz uma tabela com todos os resultados deste
   boletim: o nome tal como está impresso, o valor, a unidade, o intervalo de
   referência impresso e a data da colheita. Não convertas nada."
2. No OpenValens, abra **Análises** e selecione **Registar uma análise** (ou
   **+ → Resultado de análises**).
3. Em **Marcador**, escolha **Adicionar um marcador…** e depois escolha-o da
   lista ou selecione **Não está na lista: escreva o nome**.
4. Escolha a **Unidade no boletim**. Quando um marcador existe em mais de uma
   unidade, nenhuma vem escolhida, de propósito.
5. Escreva o valor e a data da colheita e guarde.

A lista tem 44 marcadores comuns, agrupados como na maioria dos boletins:
lípidos, metabolismo, hemograma e ferro, tiroide, vitaminas, inflamação e
outros. Estes são os que aparecem mais vezes em duas unidades:

| Marcador           | Unidades na lista   |
| ------------------ | ------------------- |
| Glicose            | mg/dL, mmol/L       |
| Colesterol total   | mg/dL, mmol/L       |
| HbA1c              | %, mmol/mol         |
| Creatinina         | mg/dL, µmol/L       |
| Vitamina D (25-OH) | ng/mL, nmol/L       |
| Ferritina          | ng/mL, µg/L         |
| Insulina           | µU/mL, mU/L, pmol/L |

A unidade que escolher fica com o marcador: os resultados seguintes ficam
guardados nessa unidade, exatamente como os escreve. Escolha a unidade que o
seu laboratório habitual imprime.

## Passo 3: os boletins seguintes, deixar a aplicação enviá-los

Anexe o boletim seguinte e peça à aplicação que o adicione, por exemplo:

> Adiciona os resultados deste boletim ao OpenValens como resultados de
> análises, com colheita a 12 de março de 2026. Usa cada unidade exatamente
> como está impressa e não convertas. Inclui um intervalo de referência só
> onde o boletim o imprime. Deixa de fora os resultados escritos com < ou >.

O OpenValens verifica cada resultado antes de ele passar a rascunho e diz à
aplicação porquê quando o recusa:

| O que a aplicação envia                      | O que acontece                                                                  |
| -------------------------------------------- | ------------------------------------------------------------------------------- |
| Um marcador que não tem                      | Recusado; a aplicação recebe a lista dos seus marcadores. Adicione-o (passo 2). |
| Uma unidade que o marcador não usa           | Recusado, com a unidade aceite. Nada é convertido.                              |
| `mg/dl` num marcador em `mg/dL`, ou `umol/L` | Aceite: maiúsculas, espaços e o µ escrito como `u` ou `μ` contam como iguais.   |
| Um valor abaixo de 0 ou acima de 100 000     | Recusado, como no formulário em que escreve.                                    |
| Uma colheita há mais de dez anos             | Recusado. O histórico mais antigo entra pelos ecrãs da própria aplicação.       |
| Um intervalo de referência                   | Guardado só se for enviado, identificado como o intervalo do boletim.           |
| Até 100 resultados de uma vez                | Aceites, cada um como rascunho próprio.                                         |

Um resultado para o qual a aplicação não envia intervalo fica sem nenhum: o
OpenValens nunca acrescenta um intervalo seu. O intervalo que o seu
laboratório imprimiu é o que se aplica ao seu resultado, porque cada
laboratório define os intervalos para os seus próprios métodos
([MedlinePlus](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/),
em inglês).

## Passo 4: verificar cada resultado e guardá-lo

Abra **Análises**. Os resultados ficam em **À espera da sua revisão**, cada
um com o nome da aplicação. Tenha o boletim ao lado e, para cada um, escolha
**Guardar nas minhas análises** ou **Descartar**. Funciona na aplicação web e
nas aplicações para iPhone e Android. Nada entra nas suas análises até o
guardar.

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

Em qualquer plano das duas aplicações, peça a tabela do passo 2 e escreva os
resultados em **Análises → Registar uma análise**. Demora mais, mas a
aplicação nunca tem acesso ao seu registo. Em qualquer caso, o que a
aplicação lhe diz sobre os números é uma resposta dela e pode estar errada;
leve as perguntas sobre os seus resultados ao seu médico.
