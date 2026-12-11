---
title: Ligar uma aplicação de IA aos seus registos OpenValens
description: Deixe o Claude, o ChatGPT, o Cursor ou um modelo local ler os seus registos OpenValens por MCP. Escolhe o que cada aplicação vê e pode revogar o acesso.
---

Pode deixar uma aplicação de IA, como o Claude, o ChatGPT, o Cursor ou um
modelo a correr no seu próprio computador, ler os seus registos OpenValens para
responder a perguntas sobre o seu sono, treino, análises e outras medições. A
aplicação lê apenas **os seus próprios registos num espaço de trabalho**, e só o
que permitir. Não altera nada, a não ser que também a deixe adicionar entradas,
e nesse caso só pode eliminar as entradas que ela própria adicionou.

Abra **Definições → Aplicações de IA ligadas** na aplicação web OpenValens para
ver o que está ligado, criar uma chave pessoal, consultar a atividade recente de
cada aplicação e revogar o acesso.

## Escolha a sua aplicação

Os guias de cada aplicação estão em inglês.

| Aplicação                                            | Como inicia sessão                                 | Precisa de um servidor HTTPS público |
| ---------------------------------------------------- | -------------------------------------------------- | ------------------------------------ |
| [claude.ai](/ai-apps/claude)                         | Iniciar sessão com o OpenValens                    | Sim                                  |
| [Claude Desktop](/ai-apps/claude-desktop)            | Iniciar sessão com o OpenValens (como o claude.ai) | Sim                                  |
| [Claude Code](/ai-apps/claude-code)                  | Iniciar sessão com o OpenValens, ou uma chave      | Não, com uma chave                   |
| [Cursor](/ai-apps/cursor)                            | Uma chave pessoal, ou iniciar sessão               | Não, com uma chave                   |
| [ChatGPT](/ai-apps/chatgpt)                          | Iniciar sessão com o OpenValens                    | Sim                                  |
| [Um modelo ou aplicação local](/ai-apps/local-model) | Uma chave pessoal                                  | Não                                  |

## Guias por dispositivo

Do seu relógio ou telemóvel até uma aplicação de IA, passo a passo (em inglês):

- [Os seus dados Garmin no Claude, sem a nuvem da Garmin](/ai-apps/guides/garmin-claude)
- [Os dados do Amazfit (Zepp) no ChatGPT](/ai-apps/guides/amazfit-zepp-chatgpt)
- [Os dados do Apple Health no Claude](/ai-apps/guides/apple-health-claude)
- [Os dados do Health Connect no Claude, no Android](/ai-apps/guides/health-connect-claude)
- [Os dados de um relógio Huawei no ChatGPT](/ai-apps/guides/huawei-chatgpt)

## Antes de começar

- **O endereço do seu servidor.** Termina em `/api/mcp`, por exemplo
  `https://openvalens.example.com/api/mcp`. Definições → Aplicações de IA
  ligadas mostra o seu em "Como ligar uma aplicação".
- **Está ativado?** No OpenValens Cloud, está. Num servidor próprio, o operador
  tem de definir `MCP_ENABLED=true`; até lá, a página das definições fica
  oculta. Veja o [guia para operadores](https://github.com/nip10/openvalens/blob/main/docs/ai-apps.md)
  (em inglês).
- **Por agora, só o proprietário do espaço de trabalho pode ligar aplicações**,
  porque um espaço de trabalho guarda os registos de uma pessoa. O proprietário
  também pode desligar **Os membros podem ligar aplicações de IA** nas
  Definições, o que suspende todas as chaves e ligações desse espaço de
  trabalho.
- **As aplicações web precisam de um servidor público.** O claude.ai, os
  conectores do Claude Desktop e o ChatGPT ligam-se a partir dos servidores do
  próprio fornecedor, não do seu computador. O seu servidor OpenValens tem de
  estar acessível a partir da internet por HTTPS. Um servidor numa rede
  doméstica ou numa VPN funciona com uma chave pessoal a partir de uma aplicação
  no seu próprio computador (Claude Code, Cursor, um modelo local).

## O que a aplicação pode ler

Escolhe quando liga:

- **Os seus registos** (sempre): análises, sono, treinos, passos, sinais
  vitais, peso e composição corporal, suplementos e objetivos, incluindo o que
  o seu telemóvel sincroniza do Apple Health ou do Health Connect.
- **Nutrição**, **medições privadas**, **notas**, **acompanhamentos
  personalizados** (incluindo os minutos de atenção plena e o humor diário do
  Apple Health ou do Health Connect) e o seu **registo de dor**: cada um fica
  desligado a não ser que o assinale.

Os dados do ciclo e as fotografias de progresso nunca são partilhados com
nenhuma aplicação.

Antes de ligar, o ecrã de consentimento (e o formulário da chave pessoal)
diz-lhe que:

- a aplicação é de terceiros, e pode ser um serviço de IA. O OpenValens não a
  gere e não tem nenhum acordo com ela. Quando tiver os seus dados, aplicam-se
  os termos e a política de privacidade dela, que podem permitir-lhe guardar os
  seus dados ou usá-los para treinar modelos;
- que dados do Apple Health ou do Health Connect incluem as permissões que
  escolheu;
- os seus dados só são partilhados para que a aplicação o possa ajudar com a
  sua própria saúde e forma física, e nunca são usados para publicidade nem
  vendidos;
- desligar impede novas leituras de imediato, mas não apaga o que a aplicação
  já tem.

**Ligar** (ou **Criar chave**) só funciona depois de assinalar "Quero enviar
estes dados de saúde para …", que nunca vem assinalado por si. Este
consentimento (`mcp-v2`) é separado do consentimento do Coach de IA. A
aplicação móvel mostra o mesmo aviso em Definições → Aplicações de IA ligadas,
onde também pode revogar uma ligação.

## Chaves pessoais

Uma chave funciona como uma palavra-passe para uma aplicação. Crie uma em
**Definições → Aplicações de IA ligadas → Chaves pessoais → Criar chave**: dê-lhe
um nome, escolha o que pode ler e quando expira (30, 90 ou 365 dias, ou nunca)
e aceite o consentimento. A chave começa por `ov_` e só é mostrada **uma vez**;
copie-a nessa altura. Pode ter até dez chaves ativas. Criar uma chave envia-lhe
um email de segurança.

## Revogar o acesso

Em **Definições → Aplicações de IA ligadas**, selecione **Revogar** junto à
ligação ou à chave. A aplicação deixa de ler os seus registos no pedido
seguinte. O que já leu fica com a aplicação. Também pode remover o servidor na
própria aplicação (cada guia acima explica como), mas é revogar no OpenValens
que corta o acesso.

Se receber um email sobre uma chave ou ligação que não criou, revogue-a a
partir da ligação nesse email e altere os seus dados de início de sessão.
