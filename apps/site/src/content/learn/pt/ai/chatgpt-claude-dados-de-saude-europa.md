---
title: "Usar o ChatGPT ou o Claude com os seus dados de saúde na Europa"
description: "O ChatGPT Health e as integrações de saúde do Claude só existem nos EUA. Como ligar uma aplicação de IA aos seus registos na UE e no Reino Unido."
updated: 2026-12-19
reviewed: OpenValens team
category: ai
translationKey: ai-health-data-europe
related:
  - reference-ranges
  - blood-tests-in-chatgpt
  - oura-to-ai
  - garmin-to-chatgpt
sources:
  - title: "OpenAI Help Center: Health in ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/20001036-health-in-chatgpt
  - title: "OpenAI: Introducing ChatGPT Health, 7 de janeiro de 2026 (em inglês)"
    url: https://openai.com/index/introducing-chatgpt-health/
  - title: "OpenAI: Launching Health in ChatGPT, 23 de julho de 2026 (em inglês)"
    url: https://openai.com/index/health-in-chatgpt/
  - title: "Notebookcheck: ChatGPT now reads health data, just not in Germany, 24 de julho de 2026 (em inglês)"
    url: https://www.notebookcheck.net/ChatGPT-now-reads-health-data-just-not-in-Germany.1350736.0.html
  - title: "Anthropic: Advancing Claude in healthcare and the life sciences, 11 de janeiro de 2026 (em inglês)"
    url: https://www.anthropic.com/news/healthcare-life-sciences
  - title: "Claude Help Center: Use Claude with iOS apps (em inglês)"
    url: https://support.claude.com/en/articles/11869619-use-claude-with-ios-apps
  - title: "Claude Help Center: Use Claude with Android apps (em inglês)"
    url: https://support.claude.com/en/articles/11869629-use-claude-with-android-apps
  - title: "Claude Help Center: Get started with custom connectors using remote MCP (em inglês)"
    url: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
  - title: "OpenAI Help Center: Connecting custom MCP servers in ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt
faq:
  - q: "O ChatGPT Health está disponível na UE ou no Reino Unido?"
    a: "Não. Em dezembro de 2026, a central de ajuda da OpenAI indica o Health no ChatGPT apenas para utilizadores elegíveis nos EUA. A OpenAI deixou de fora o Espaço Económico Europeu, a Suíça e o Reino Unido quando anunciou a funcionalidade, em janeiro de 2026."
  - q: "O Claude pode ler os meus dados do Apple Health na Europa?"
    a: "Não pela integração do Claude com o Apple Health, que a Anthropic só oferece nos EUA. Se o seu iPhone sincronizar o Apple Health com o OpenValens, o Claude pode ler esses registos através de um conector OpenValens, também na UE e no Reino Unido."
  - q: "O OpenValens partilha os meus dados do ciclo ou as minhas fotografias com a aplicação de IA?"
    a: "Não. Os dados do ciclo e as fotografias de progresso nunca são partilhados com nenhuma aplicação ligada."
---

Em 2026, a OpenAI e a Anthropic lançaram formas de levar os seus dados de
saúde para as respetivas aplicações de conversação: o Apple Health, o Health
Connect no Android, processos clínicos e resultados de análises. Nenhuma está
disponível na União Europeia, na Suíça ou no Reino Unido. Esta página resume o
que cada uma oferece, onde, e o que pode usar quem vive na Europa. A
disponibilidade foi verificada na data acima; as duas empresas mudam-na com
frequência, por isso as páginas de ajuda delas, indicadas abaixo, têm a última
palavra.

## ChatGPT Health: só nos EUA

A OpenAI anunciou o ChatGPT Health a
[7 de janeiro de 2026](https://openai.com/index/introducing-chatgpt-health/)
para utilizadores fora do Espaço Económico Europeu, da Suíça e do Reino Unido.
Disse então que as integrações com processos clínicos e algumas aplicações só
existem nos EUA, e que ligar o Apple Health exige iOS.

A [23 de julho de 2026](https://openai.com/index/health-in-chatgpt/), a OpenAI
começou a disponibilizar o Health no ChatGPT a utilizadores com sessão
iniciada, com 18 ou mais anos, nos EUA. A sua [central de
ajuda](https://help.openai.com/en/articles/20001036-health-in-chatgpt) indica
agora o Health para utilizadores elegíveis dos planos Free, Go, Plus e Pro nos
EUA, com processos clínicos de hospitais e portais de prestadores dos EUA. Uma
[notícia da Notebookcheck](https://www.notebookcheck.net/ChatGPT-now-reads-health-data-just-not-in-Germany.1350736.0.html)
sobre o lançamento de julho confirma que a funcionalidade não está disponível
na Alemanha, no resto do EEE, na Suíça nem no Reino Unido.

## As integrações de saúde do Claude: só nos EUA, em beta

A Anthropic anunciou as suas funcionalidades de saúde a
[11 de janeiro de 2026](https://www.anthropic.com/news/healthcare-life-sciences):
nos EUA, os assinantes dos planos Pro e Max do Claude podem dar-lhe acesso aos
seus resultados de análises e processos clínicos, com conectores da HealthEx e
da Function, e com o Apple Health e o Health Connect.

As páginas de ajuda do Claude continuam a dizê-lo. No iPhone, as
funcionalidades de saúde estão em beta, exigem um plano Pro, Max ou Ultra e só
estão disponíveis nos EUA ([Claude Help
Center](https://support.claude.com/en/articles/11869619-use-claude-with-ios-apps)).
No Android, a integração com o Health Connect está em beta nos mesmos planos,
limitada a utilizadores nos EUA e ao Android 14 ou posterior ([Claude Help
Center](https://support.claude.com/en/articles/11869629-use-claude-with-android-apps)).

## O que funciona na UE e no Reino Unido: um conector para o seu próprio registo

As duas aplicações também aceitam **conectores personalizados**, que usam o
Model Context Protocol (MCP). Nenhuma das páginas de ajuda os limita por país:

- O **Claude** oferece conectores personalizados nos planos Free, Pro, Max,
  Ultra, Team e Enterprise; uma conta Free pode adicionar um ([Claude Help
  Center](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)).
- O **ChatGPT** adiciona servidores MCP personalizados na versão web. A OpenAI
  documenta-o para espaços de trabalho Business, Enterprise e Edu, e à
  pergunta "Are there geo restrictions?" responde "No" ([OpenAI Help
  Center](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)).
  Se o seu plano o permite depende do plano e do administrador do seu espaço
  de trabalho.

O OpenValens tem um servidor MCP, por isso qualquer uma das aplicações pode ler
os seus registos OpenValens depois de o ligar. O OpenValens Cloud está alojado
na UE, ou pode correr o servidor por sua conta. As aplicações OpenValens para
iPhone e Android sincronizam o Apple Health ou o Health Connect e os relógios
suportados com o seu registo, por isso a aplicação de IA vê esses dados através
do OpenValens, sem as integrações exclusivas dos EUA.

O que controla, tal como explica a [página das aplicações de IA](/pt/ai-apps):

- **Consentimento em cada ligação.** Escolhe o que cada aplicação pode ler
  quando a liga. Os seus registos (análises, sono, treinos, passos, sinais
  vitais, peso) estão sempre incluídos; a nutrição, as medições privadas,
  as notas, os acompanhamentos personalizados e o registo de dor ficam de
  fora, a não ser que os assinale. Nada fica ligado até ser o próprio
  utilizador a assinalar "Quero enviar estes dados de saúde para …".
- **Nunca partilhados.** Os dados do ciclo e as fotografias de progresso nunca
  são partilhados com nenhuma aplicação.
- **Revogar a qualquer momento.** Definições → Aplicações de IA ligadas mostra
  cada ligação e a sua atividade recente. Revogar impede novas leituras de
  imediato; o que a aplicação já leu fica com ela.
- **Aplicam-se os termos da aplicação de IA.** Depois de ter os seus dados, são
  os termos e a política de privacidade dela que decidem o que guarda, e podem
  permitir-lhe guardar os seus dados ou usá-los para treinar modelos.

O que a aplicação de IA diz sobre os seus registos é a resposta dela. Não é
aconselhamento médico e pode estar errado.

## Como configurar

1. Comece com o [OpenValens Cloud](/pt#pricing) ou o seu próprio servidor, e
   deixe a aplicação do telemóvel sincronizar o armazenamento de saúde ou o
   relógio.
2. Siga o guia da sua aplicação de IA (em inglês): [Claude](/ai-apps/claude)
   ou [ChatGPT](/ai-apps/chatgpt).
3. Ou siga um guia a partir do seu dispositivo (em inglês): [os dados do Apple
   Health no Claude](/ai-apps/guides/apple-health-claude) ou [os dados do
   Health Connect no Claude, no Android](/ai-apps/guides/health-connect-claude).
