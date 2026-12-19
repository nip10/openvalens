---
title: "Como exportar os seus dados Garmin para o ChatGPT"
description: "Carregue no ChatGPT as exportações CSV do Garmin Connect, ou sincronize o Garmin com um registo e ligue o ChatGPT por MCP. Que ficheiros usar e o que ele vê."
updated: 2026-12-19
reviewed: OpenValens team
category: ai
translationKey: garmin-to-chatgpt
related:
  - fitbit-to-garmin
  - oura-to-ai
  - ai-health-data-europe
sources:
  - title: "Garmin Support: How Do I Export Data Out of Garmin Connect? (em inglês)"
    url: https://support.garmin.com/en-US/?faq=W1TvTPW8JZ6LfJSfK512Q8
  - title: "OpenAI Help Center: Uploading files, audio, and videos to ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/8555545-file-uploads-faq
  - title: "OpenAI Help Center: Data controls in ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/7730893-data-controls-faq
  - title: "OpenAI Help Center: Connecting custom MCP servers in ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt
  - title: "OpenAI Help Center: Health in ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/20001036-health-in-chatgpt
faq:
  - q: "O ChatGPT consegue ler os ficheiros FIT da Garmin?"
    a: "O FIT é o formato binário da Garmin, não é uma folha de cálculo, por isso o ChatGPT não o lê como tabela. As exportações CSV do Garmin Connect (a lista de atividades, os relatórios, o peso e a tensão arterial) são os ficheiros mais fáceis de carregar."
  - q: "Quanto tempo demora a exportação completa da Garmin?"
    a: "A Garmin diz que o link para descarregar costuma chegar em 48 horas, mas pode demorar até 30 dias. As exportações CSV do site do Garmin Connect descarregam de imediato."
  - q: "O ChatGPT vê os treinos que o meu Garmin registou através do OpenValens?"
    a: "Não como lista. Através da ligação ao OpenValens, a lista de treinos do ChatGPT tem os treinos que regista no OpenValens. Vê o sono, a frequência cardíaca diária, a frequência cardíaca em repouso, a variabilidade da frequência cardíaca, o oxigénio no sangue e a frequência respiratória do relógio, e uma média de passos de 7 dias."
---

Há duas formas de levar os seus dados Garmin para o ChatGPT. **Carregar as
exportações CSV do Garmin Connect:** no site do Garmin Connect, exporte a
lista de atividades, um relatório ou o histórico de peso em CSV, anexe o
ficheiro a uma conversa e pergunte. Descarrega de imediato e funciona em
qualquer plano do ChatGPT, mas é um retrato único. **Ou ligar um registo por
MCP:** deixe a aplicação OpenValens sincronizar o seu Garmin por Bluetooth,
sem conta Garmin, e ligue o ChatGPT ao seu registo OpenValens, para que leia
o sono, a frequência cardíaca e a variabilidade da frequência cardíaca à
medida que sincronizam, dentro das permissões que definir. Esta página
explica que ficheiros da Garmin usar, como funciona a ligação e o que o
ChatGPT vê em cada caso. Verificado a 19 de dezembro de 2026.

## Opção 1: carregar as exportações CSV da Garmin

O Garmin Connect tem várias exportações; estas são as que servem para
carregar numa conversa
([Garmin Support](https://support.garmin.com/en-US/?faq=W1TvTPW8JZ6LfJSfK512Q8),
em inglês):

| Sobre o que quer perguntar           | Exportação no site do Garmin Connect                                                                    | Ficheiro                |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------- | ----------------------- |
| As suas atividades                   | **Activities → All Activities → Export CSV**. Desça primeiro até ao fim da lista para as incluir todas. | Uma linha por atividade |
| Tendências, como o sono ou os passos | **Reports**, escolha uma categoria e um período (de 7 dias a 1 ano) e depois **Export**                 | CSV                     |
| Peso ou tensão arterial              | **Health Stats → Weight** ou **Blood Pressure**, escolha as datas e depois **Export**                   | CSV                     |
| Uma corrida em pormenor              | Abra a atividade, selecione o ícone da roda dentada e escolha **Export Splits to CSV**                  | CSV dos parciais        |

A exportação completa da conta, em **Garmin Account Data Management → Export
Your Data**, é um ZIP de ficheiros FIT. O link costuma chegar em 48 horas e
pode demorar até 30 dias. Guarde-o como cópia de segurança, mas o FIT é um
formato binário, não uma tabela, por isso comece pelos ficheiros CSV acima. O
ChatGPT aceita ficheiros CSV até cerca de 50 MB, e uma conta Free pode
carregar 3 ficheiros por dia
([OpenAI](https://help.openai.com/en/articles/8555545-file-uploads-faq), em
inglês).

Uma boa primeira mensagem: "Esta é a minha lista de atividades do Garmin
Connect. Faz uma tabela com a distância e o tempo totais por mês, para
corrida e ciclismo." A resposta é do ChatGPT e pode estar errada; confirme-a
no ficheiro.

**O que partilha:** o ficheiro inteiro vai para a OpenAI. Nas contas
pessoais Free, Plus e Pro, a opção **Improve the model for everyone** está
ativa por predefinição; desative-a nas definições de controlo de dados, ou
use uma conversa temporária
([OpenAI](https://help.openai.com/en/articles/7730893-data-controls-faq), em
inglês).

## Opção 2: o Garmin no OpenValens por Bluetooth, e o ChatGPT por MCP

Com o OpenValens, em dezembro de 2026:

1. **Sincronize o relógio.** Na aplicação OpenValens, abra **Definições →
   Dispositivos → Procurar dispositivo próximo** e ligue o seu Garmin. 157
   modelos Garmin sincronizam por Bluetooth no iPhone e 181 no Android;
   confirme o seu na [página da Garmin](/pt/devices/garmin). Não precisa da
   aplicação nem da conta Garmin Connect.
2. **Ligue o ChatGPT.** Adicione o OpenValens como servidor MCP
   personalizado no site do ChatGPT, com o endereço
   `https://app.openvalens.com/api/mcp` no OpenValens Cloud. O ChatGPT
   envia-o para o OpenValens para iniciar sessão e autorizar o que pode ler.
   O [guia do ChatGPT](/ai-apps/chatgpt) (em inglês) tem todos os passos.

O que o ChatGPT pode ler com a permissão base, a partir do relógio: as
sessões de sono; a frequência cardíaca diária (média, mínima e máxima), a
frequência cardíaca em repouso, a variabilidade da frequência cardíaca, o
oxigénio no sangue e a frequência respiratória; e uma média de 7 dias dos
seus passos. Vê também o peso, as análises, os suplementos e os objetivos, se
os guardar no OpenValens. Não vê os passos de cada dia, os treinos que o
relógio registou (a lista de treinos tem os que regista no OpenValens), os
dados do ciclo nem as fotografias de progresso, nem a nutrição e as notas, a
não ser que as assinale.

Antes de começar, confirme duas coisas:

- **O seu plano do ChatGPT.** A central de ajuda da OpenAI documenta
  servidores MCP personalizados para espaços de trabalho Business, Enterprise
  e Edu, só na versão web
  ([OpenAI](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt),
  em inglês). Se o seu plano não o oferecer, a mesma ligação funciona no
  Claude: veja [os dados Garmin no Claude](/ai-apps/guides/garmin-claude) (em
  inglês).
- **A sincronização direta por Bluetooth é experimental.** Funciona com a
  aplicação OpenValens aberta. O Body Battery e o Training Readiness ficam no
  Garmin Connect.

## Porque não o ChatGPT Health?

A funcionalidade Health da própria OpenAI, que liga o Apple Health, o Health
Connect e processos clínicos, só está disponível para utilizadores elegíveis
nos EUA, em dezembro de 2026
([OpenAI](https://help.openai.com/en/articles/20001036-health-in-chatgpt), em
inglês). Na UE e no Reino Unido, um ficheiro ou uma ligação MCP são os dois
caminhos. Veja
[usar o ChatGPT ou o Claude com os seus dados de saúde na Europa](/pt/learn/ai/chatgpt-claude-dados-de-saude-europa).
