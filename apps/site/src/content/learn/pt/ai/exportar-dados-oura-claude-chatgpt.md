---
title: "Como exportar os seus dados Oura para o Claude ou o ChatGPT"
description: "Duas formas de dar os seus dados Oura ao Claude ou ao ChatGPT: carregar a exportação da Oura ou ligar um registo por MCP. Passos, limites e o que partilha."
updated: 2026-12-19
reviewed: OpenValens team
category: ai
translationKey: oura-to-ai
related:
  - ai-health-data-europe
  - whoop-to-ai
  - blood-tests-in-chatgpt
sources:
  - title: "Oura Member Care: Export & Share Your Oura Data (em inglês)"
    url: https://support.ouraring.com/hc/en-us/articles/360025441594
  - title: "Oura Member Care: Apple Health Integration (em inglês)"
    url: https://support.ouraring.com/hc/en-us/articles/360025438734-Apple-Health-Integration
  - title: "Oura Member Care: Health Connect by Android Integration (em inglês)"
    url: https://support.ouraring.com/hc/en-us/articles/10786105824531-Health-Connect-by-Android-Integration
  - title: "OpenAI Help Center: Uploading files, audio, and videos to ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/8555545-file-uploads-faq
  - title: "Claude Help Center: Upload files to Claude (em inglês)"
    url: https://support.claude.com/en/articles/8241126-uploading-files-to-claude
  - title: "OpenAI Help Center: Data controls in ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/7730893-data-controls-faq
  - title: "Anthropic Privacy Center: Is my data used for model training? (em inglês)"
    url: https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training
  - title: "Claude Help Center: Get started with custom connectors using remote MCP (em inglês)"
    url: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
  - title: "OpenAI Help Center: Connecting custom MCP servers in ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt
faq:
  - q: "A exportação da Oura exige uma subscrição ativa?"
    a: "Não. A Oura diz que a transferência a partir do Membership Hub está disponível para todos os utilizadores Oura, com ou sem subscrição ativa. Pode demorar até 10 dias a ficar pronta."
  - q: "O OpenValens sincroniza um anel Oura por Bluetooth?"
    a: "Não. Em dezembro de 2026, os anéis Oura não estão na lista de dispositivos do OpenValens. Os dados Oura chegam ao OpenValens através do Apple Health ou do Health Connect, o que exige um anel Gen2 ou uma subscrição ativa nos Gen3 e posteriores."
  - q: "Porque é que os tempos de sono aparecem como números enormes no ficheiro da Oura?"
    a: "A exportação da Oura dá as durações em segundos, não em horas e minutos. Diga-o à aplicação de IA, ou divida por 3600 para obter horas."
---

Há duas formas de dar os seus dados Oura ao Claude ou ao ChatGPT. **Carregar
o ficheiro de exportação da Oura numa conversa:** peça-o no Membership Hub da
Oura (pode demorar até 10 dias), anexe o ficheiro e faça a sua pergunta.
Funciona para qualquer utilizador Oura, em qualquer plano das duas
aplicações, mas é um retrato único e partilha o ficheiro inteiro. **Ou ligar
um registo por MCP:** deixe a Oura escrever no Apple Health ou no Health
Connect, deixe um registo de saúde pessoal como o OpenValens ler esses dados e
ligue esse registo ao Claude ou ao ChatGPT, para que a aplicação leia só o que
autorizar e veja as novas noites à medida que sincronizam. Esta página dá os
passos das duas formas e o que cada uma partilha. Verificado a 19 de dezembro
de 2026.

## Opção 1: carregar o ficheiro de exportação da Oura

### Obter o ficheiro

Os passos da Oura
([Oura Member Care](https://support.ouraring.com/hc/en-us/articles/360025441594),
em inglês):

1. Inicie sessão no **Membership Hub** com a sua conta Oura.
2. Selecione **Export data** e depois **Request your data**.
3. Espere pelo email da Oura. A Oura diz que pode demorar até 10 dias.
4. Descarregue a exportação no Membership Hub.

Funciona com ou sem subscrição ativa. As durações no ficheiro estão em
**segundos**: 24 030 segundos de sono são 6 horas e 40 minutos. As colunas
seguem os modelos de dados da API V2 da Oura.

### Carregá-lo

| Aplicação | Limites que contam para um ficheiro da Oura (dezembro de 2026)                                                                                                                               |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ChatGPT   | Ficheiros CSV e folhas de cálculo até cerca de 50 MB. As contas Free podem carregar 3 ficheiros por dia ([OpenAI](https://help.openai.com/en/articles/8555545-file-uploads-faq), em inglês). |
| Claude    | Até 20 ficheiros por conversa; dos ficheiros CSV, o Claude extrai o texto ([Claude Help Center](https://support.claude.com/en/articles/8241126-uploading-files-to-claude), em inglês).       |

Depois faça perguntas sobre os próprios dados, por exemplo: "As durações
estão em segundos. Faz uma tabela com a minha média de sono total por mês em
2026." A resposta é da aplicação e pode estar errada; confirme os números no
ficheiro.

### O que partilha

O ficheiro inteiro vai para a empresa de IA, e são as definições dela que
decidem o que acontece a seguir:

- **ChatGPT:** nas contas pessoais Free, Plus e Pro, a opção **Improve the
  model for everyone** está ativa por predefinição. Desative-a em
  **Definições → Controlos de dados**, ou use uma conversa temporária, que
  não serve para treino e pode ser guardada até 30 dias por motivos de
  segurança ([OpenAI](https://help.openai.com/en/articles/7730893-data-controls-faq),
  em inglês).
- **Claude:** se as conversas ajudam a treinar o Claude depende da opção
  **Model Improvement** nas definições de privacidade; as conversas anónimas
  (incognito) nunca são usadas para isso
  ([Anthropic](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training),
  em inglês).

Abra primeiro o ficheiro e apague as linhas ou colunas que não quer
partilhar.

## Opção 2: ligar um registo por MCP

Aqui a aplicação de IA não recebe um ficheiro: pede os seus registos a um
servidor, dentro das permissões que lhe deu. Com o OpenValens, em dezembro de
2026:

1. **Deixe a Oura escrever no telemóvel.** Na aplicação Oura: **Settings →
   Data sharing → Apple Health** no iPhone, ou **Health Connect** no Android.
   A Oura oferece isto nos anéis Gen2, e nos Gen3 e posteriores com
   subscrição ativa
   ([Apple Health](https://support.ouraring.com/hc/en-us/articles/360025438734-Apple-Health-Integration),
   [Health Connect](https://support.ouraring.com/hc/en-us/articles/10786105824531-Health-Connect-by-Android-Integration),
   em inglês).
2. **Deixe o OpenValens ler esses dados.** Na aplicação OpenValens, autorize
   **Definições → Dados de saúde**. Do que a Oura escreve, o OpenValens lê os
   passos, a frequência cardíaca, a energia ativa, o sono, os treinos e o
   peso. No iPhone, a primeira sincronização lê todo o histórico; no Android,
   os últimos 30 dias.
3. **Ligue a aplicação de IA.** Adicione o OpenValens como conector
   personalizado no [Claude](/ai-apps/claude) ou como servidor MCP
   personalizado no [ChatGPT](/ai-apps/chatgpt) (guias em inglês), inicie
   sessão e escolha o que pode ler.

O que muda em relação a um ficheiro:

- **Escolhe o que lê.** Os seus registos estão sempre incluídos; a nutrição,
  as medições privadas, as notas, os acompanhamentos personalizados e o
  registo de dor ficam de fora, a não ser que os assinale. Os dados do ciclo e
  as fotografias de progresso nunca são partilhados com nenhuma aplicação.
  Revogue a ligação em **Definições → Aplicações de IA ligadas**.
- **Mantém-se atual.** As novas noites aparecem quando o telemóvel
  sincroniza.
- **Não são todos os dados da Oura.** As pontuações de Readiness, Sleep e
  Activity e a variabilidade da frequência cardíaca da Oura não chegam ao
  OpenValens por nenhum dos armazenamentos do telemóvel. Num servidor
  OpenValens próprio, uma ligação à conta Oura com a sua própria aplicação de
  programador Oura acrescenta a variabilidade da frequência cardíaca
  noturna, a frequência cardíaca em repouso, o sono e os passos diários, e
  guarda a pontuação de Readiness da Oura.
- **Planos.** O Claude oferece conectores personalizados a partir do plano
  Free
  ([Claude Help Center](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp),
  em inglês). A OpenAI documenta servidores MCP personalizados para espaços
  de trabalho Business, Enterprise e Edu, na versão web
  ([OpenAI](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt),
  em inglês).
- **Depois de lidos, aplicam-se os termos da aplicação de IA** ao que
  recebeu, tal como com um ficheiro.

O OpenValens não sincroniza anéis Oura por Bluetooth. Se quiser um anel sem
subscrição que sincronize, os anéis Colmi suportados ligam-se diretamente à
aplicação: veja a [página dos anéis Colmi](/pt/devices/colmi-rings) e a nossa
[comparação com a Oura e a WHOOP](/compare/oura-whoop) (em inglês).

## O que escolher

- **Uma pergunta sobre o último ano:** carregue a exportação.
- **Perguntas regulares, junto das análises ou da alimentação:** um registo
  ligado.
- **Vive na UE ou no Reino Unido:** as integrações de saúde do ChatGPT e do
  Claude só existem nos EUA, por isso um ficheiro ou uma ligação MCP são os
  dois caminhos que tem. Veja
  [usar o ChatGPT ou o Claude com os seus dados de saúde na Europa](/pt/learn/ai/chatgpt-claude-dados-de-saude-europa).
