---
title: "Como exportar os seus dados WHOOP para o Claude ou o ChatGPT"
description: "Carregue a exportação CSV da WHOOP no Claude ou no ChatGPT, ou ligue um registo por MCP. Os passos, o que os ficheiros têm e o que cada caminho partilha."
updated: 2026-12-19
reviewed: OpenValens team
category: ai
translationKey: whoop-to-ai
related:
  - oura-to-ai
  - ai-health-data-europe
  - blood-tests-in-chatgpt
sources:
  - title: "WHOOP: Data Export and New App Integrations for Members, 16 de novembro de 2026 (em inglês)"
    url: https://www.whoop.com/us/en/thelocker/access-your-whoop-data-with-new-integrations-data-export-options/
  - title: "OpenAI Help Center: Uploading files, audio, and videos to ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/8555545-file-uploads-faq
  - title: "Claude Help Center: Upload files to Claude (em inglês)"
    url: https://support.claude.com/en/articles/8241126-uploading-files-to-claude
  - title: "OpenAI Help Center: Temporary chat in ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/8914046-temporary-chat-faq
  - title: "Anthropic Privacy Center: Is my data used for model training? (em inglês)"
    url: https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training
  - title: "Claude Help Center: Get started with custom connectors using remote MCP (em inglês)"
    url: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
  - title: "OpenAI Help Center: Connecting custom MCP servers in ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt
faq:
  - q: "Quanto tempo demora a exportação de dados da WHOOP?"
    a: "A WHOOP diz que a exportação costuma chegar por email em poucos minutos, e pode demorar até 24 horas para um intervalo de datas grande ou para todo o histórico."
  - q: "Porque é que os dias da WHOOP não coincidem com os dias do calendário?"
    a: "A WHOOP organiza a exportação por ciclo fisiológico, de um sono ao seguinte, e não por dia de calendário. Diga-o à aplicação de IA antes de perguntar por uma data."
  - q: "A WHOOP envia a variabilidade da frequência cardíaca ou a Recovery para o Apple Health?"
    a: "Não. A WHOOP diz que não envia a variabilidade da frequência cardíaca para o Apple Health, porque o Apple Health a guarda como SDNN e a WHOOP calcula RMSSD, e as pontuações de Recovery e Strain não estão na lista do que envia. Estão as duas na exportação CSV."
---

Para usar os seus dados WHOOP no Claude ou no ChatGPT, pode **carregar a
exportação CSV da WHOOP**: na aplicação WHOOP, abra o menu, escolha **Data
Export**, indique um intervalo de datas e anexe a uma conversa os ficheiros
CSV que a WHOOP lhe envia por email. É o único caminho que leva a Recovery, o
Strain e a variabilidade da frequência cardíaca, mas é um retrato único, e a
empresa de IA recebe todas as linhas que carregar. O outro caminho é **ligar
um registo por MCP**: deixe a WHOOP escrever no Apple Health ou no Health
Connect, deixe um registo como o OpenValens ler esses dados e ligue esse
registo à aplicação de IA, que passa a ler só o que autorizar. Esta página
explica os dois, com o que os ficheiros da WHOOP têm e o que cada caminho
partilha. Verificado a 19 de dezembro de 2026.

## Opção 1: carregar a exportação CSV da WHOOP

### Obter os ficheiros

Os passos da WHOOP, no seu
[artigo de 16 de novembro de 2026](https://www.whoop.com/us/en/thelocker/access-your-whoop-data-with-new-integrations-data-export-options/)
(em inglês):

1. Abra a aplicação WHOOP e toque no ícone do menu, em baixo à direita.
2. Desça e selecione **Data Export**.
3. Escolha o intervalo de datas e toque em **Export**.
4. Descarregue os ficheiros CSV do email. A WHOOP diz que costuma chegar em
   poucos minutos, e pode demorar até 24 horas para todo o histórico.

Vai deixar a WHOOP? Escolha todo o histórico e descarregue os ficheiros antes
de a subscrição terminar, como a WHOOP aconselha.

### O que os ficheiros têm

- Vários ficheiros CSV: **ciclos fisiológicos** (com a variabilidade da
  frequência cardíaca e a Recovery), **sonos**, **treinos** e **entradas do
  Journal**.
- Pontuações diárias, frequência cardíaca em repouso, variabilidade da
  frequência cardíaca, frequência respiratória e detalhes das fases do sono.
- As linhas estão organizadas por ciclo fisiológico, de um sono ao seguinte,
  e não por dia de calendário.

As entradas do Journal são as respostas que registou sobre os seus dias. Se
não as quer partilhar, deixe esse ficheiro de fora.

### Carregar e perguntar

O ChatGPT aceita ficheiros CSV até cerca de 50 MB, com 3 carregamentos por dia
numa conta Free
([OpenAI](https://help.openai.com/en/articles/8555545-file-uploads-faq), em
inglês). O Claude aceita até 20 ficheiros por conversa
([Claude Help Center](https://support.claude.com/en/articles/8241126-uploading-files-to-claude),
em inglês), por isso os ficheiros de ciclos, sonos e treinos cabem numa só
conversa. Comece por explicar à aplicação como funcionam os ficheiros: "Isto
são exportações da WHOOP. Cada linha é um ciclo fisiológico, de um sono ao
seguinte. Lista a média semanal da minha frequência cardíaca em repouso nas
últimas 12 semanas." A resposta é da aplicação e pode estar errada.

### O que partilha

Os ficheiros vão para a empresa de IA. No ChatGPT, uma **conversa
temporária** não serve para treinar modelos e pode ser guardada até 30 dias
por motivos de segurança
([OpenAI](https://help.openai.com/en/articles/8914046-temporary-chat-faq), em
inglês); nas outras conversas aplica-se a sua opção **Improve the model for
everyone**. No Claude aplica-se a sua opção **Model Improvement**, e as
conversas anónimas (incognito) nunca são usadas para treino
([Anthropic](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training),
em inglês).

## Opção 2: ligar um registo por MCP

O que a WHOOP envia para o telemóvel, segundo a WHOOP:

| Armazenamento            | A WHOOP envia                                                                                                                                        | Não envia                                               |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Apple Health (iPhone)    | Treinos, energia ativa, frequência cardíaca, sono, frequência cardíaca em repouso, frequência respiratória, oxigénio no sangue; passos, se os ativar | Variabilidade da frequência cardíaca, Recovery e Strain |
| Health Connect (Android) | Exercício, calorias, passos, sono, frequência cardíaca em repouso, frequência respiratória, oxigénio no sangue                                       | WHOOP Age, Pace of Aging, VO2 Max                       |

Com o OpenValens, em dezembro de 2026:

1. Na aplicação WHOOP, ative a integração com o Apple Health ou o Health
   Connect em **Integrations**.
2. Na aplicação OpenValens, autorize **Definições → Dados de saúde**. Do que a
   WHOOP envia, lê os passos, o sono e os treinos, e ainda a frequência
   cardíaca e a energia ativa no iPhone.
3. Ligue o [Claude](/ai-apps/claude) ou o [ChatGPT](/ai-apps/chatgpt) (guias
   em inglês) ao OpenValens e escolha o que pode ler. O Claude oferece
   conectores personalizados a partir do plano Free
   ([Claude Help Center](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp),
   em inglês); a OpenAI documenta servidores MCP personalizados para espaços
   de trabalho Business, Enterprise e Edu, na versão web
   ([OpenAI](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt),
   em inglês).

A ligação nunca partilha os dados do ciclo nem as fotografias de progresso,
deixa de fora a nutrição, as notas e os outros extras a não ser que os
assinale, e pode ser revogada em **Definições → Aplicações de IA ligadas**. O
que a aplicação já leu fica sujeito aos termos dela.

Para ter a Recovery e a variabilidade da frequência cardíaca sem ficheiro:
num servidor OpenValens próprio, uma ligação à conta WHOOP com a sua própria
aplicação de programador WHOOP traz a variabilidade da frequência cardíaca
noturna, a frequência cardíaca em repouso e o sono, e guarda a pontuação de
Recovery. As pulseiras WHOOP não sincronizam com o OpenValens por Bluetooth.

## O que escolher

| Quer                                                                      | Caminho                                                                                                   |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| A Recovery, o Strain e a variabilidade da frequência cardíaca na resposta | Carregar a exportação CSV                                                                                 |
| Perguntas que juntam os dados WHOOP às análises ou à alimentação          | Ligar um registo                                                                                          |
| Manter a aplicação de IA longe do seu Journal                             | Ligar um registo, ou deixar de fora o ficheiro do Journal                                                 |
| Uma opção na UE ou no Reino Unido                                         | Qualquer um: veja [a IA e os dados de saúde na Europa](/pt/learn/ai/chatgpt-claude-dados-de-saude-europa) |
