---
title: "É seguro enviar os resultados das suas análises ao ChatGPT?"
description: "O que as definições e os termos da OpenAI dizem sobre os boletins de análises que carrega: treino, retenção, regras da UE e dos EUA, e cinco passos práticos."
updated: 2026-12-19
reviewed: OpenValens team
category: privacy
translationKey: blood-tests-in-chatgpt
related:
  - lab-report-via-ai
  - ai-health-data-europe
  - reference-ranges
  - oura-to-ai
sources:
  - title: "OpenAI Help Center: Data controls in ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/7730893-data-controls-faq
  - title: "OpenAI Help Center: Temporary chat in ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/8914046-temporary-chat-faq
  - title: "OpenAI Help Center: Chat and file retention in ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/8983778-chat-and-file-retention-policies-in-chatgpt
  - title: "OpenAI Help Center: Health in ChatGPT (em inglês)"
    url: https://help.openai.com/en/articles/20001036-health-in-chatgpt
  - title: "OpenAI: Launching Health in ChatGPT, 23 de julho de 2026 (em inglês)"
    url: https://openai.com/index/health-in-chatgpt/
  - title: "OpenAI: EU Privacy Policy, atualizada a 24 de agosto de 2026 (em inglês)"
    url: https://openai.com/policies/eu-privacy-policy/
  - title: "Regulamento (UE) 2016/679 (Regulamento Geral sobre a Proteção de Dados), artigos 4.º, n.º 15, e 9.º"
    url: https://eur-lex.europa.eu/legal-content/PT/TXT/?uri=CELEX:32016R0679
  - title: "HHS: Covered Entities and Business Associates (em inglês)"
    url: https://www.hhs.gov/hipaa/for-professionals/covered-entities/index.html
  - title: "Anthropic Privacy Center: Is my data used for model training? (em inglês)"
    url: https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training
faq:
  - q: "A OpenAI treina os seus modelos com os boletins de análises que carrego?"
    a: "Pode fazê-lo, nas contas pessoais. Nas contas pessoais Free, Plus e Pro, a opção Improve the model for everyone está ativa por predefinição e abrange o conteúdo que partilha. Desative-a nas definições de controlo de dados, ou use uma conversa temporária. Por predefinição, a OpenAI não treina com os espaços de trabalho Business, Enterprise ou Edu."
  - q: "Uma conversa temporária é apagada de imediato?"
    a: "Não. A OpenAI diz que pode guardar uma cópia de uma conversa temporária até 30 dias, por motivos de segurança. Não é usada para treinar modelos, não aparece no histórico e não cria memórias."
  - q: "O ChatGPT Health está disponível na Europa?"
    a: "Não. Em dezembro de 2026, a OpenAI indica o Health no ChatGPT apenas para utilizadores elegíveis nos EUA. Na UE e no Reino Unido, um boletim de análises que carregue vai para uma conversa normal, com as definições de controlo de dados habituais."
---

Carregar um boletim de análises no ChatGPT é comum, e ser seguro ou não
depende de duas coisas que controla: **o que está no ficheiro** e **as
definições com que a conversa decorre**. Em dezembro de 2026, nas contas
pessoais Free, Plus e Pro, a OpenAI pode usar o que partilha para treinar os
seus modelos, a não ser que desative a opção **Improve the model for
everyone**; as conversas e os ficheiros ficam guardados até os apagar; e um
boletim leva o seu nome, a data de nascimento e números de utente, a não ser
que os retire. Portanto: retire os dados que o identificam, desative o treino
ou use uma conversa temporária, e apague a conversa quando terminar. Esta
página resume o que dizem as páginas de ajuda da OpenAI, o enquadramento
legal na UE e nos EUA, e cinco passos práticos, sem lhe dizer que não o
faça.

## O que dizem as páginas da OpenAI, em dezembro de 2026

| Pergunta                         | Resposta                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| O que carrego serve para treino? | Nas contas pessoais Free, Plus e Pro, a partilha de dados está ativa por predefinição. Desative **Improve the model for everyone** nas definições de controlo de dados (**Data controls**). Os espaços de trabalho Business, Enterprise e Edu não servem para treino ([OpenAI](https://help.openai.com/en/articles/7730893-data-controls-faq), em inglês).                                          |
| Desativar cobre tudo?            | Não cobre a avaliação das respostas: dar um polegar para cima ou para baixo pode permitir que toda a conversa seja usada para treino, mesmo com a opção desativada.                                                                                                                                                                                                                                 |
| Quanto tempo fica guardado?      | Até o apagar. Uma conversa apagada fica marcada para eliminação definitiva no prazo de 30 dias, salvo se a OpenAI a tiver de guardar mais tempo por obrigações legais ou de segurança. Os ficheiros guardados na Biblioteca ficam, a não ser que escolha apagar também os ficheiros ([OpenAI](https://help.openai.com/en/articles/8983778-chat-and-file-retention-policies-in-chatgpt), em inglês). |
| E uma conversa temporária?       | Não serve para treino, não fica no histórico e não cria memórias; a OpenAI pode guardar uma cópia até 30 dias por motivos de segurança ([OpenAI](https://help.openai.com/en/articles/8914046-temporary-chat-faq), em inglês).                                                                                                                                                                       |

### A falta do ChatGPT Health na Europa

A funcionalidade Health da OpenAI, lançada nos EUA a
[23 de julho de 2026](https://openai.com/index/health-in-chatgpt/) (em
inglês), liga processos clínicos, o Apple Health e o Health Connect, e a
OpenAI diz que os dados sincronizados através dela não são usados para
treinar os seus modelos de base
([OpenAI](https://help.openai.com/en/articles/20001036-health-in-chatgpt), em
inglês). Só está disponível para utilizadores elegíveis nos EUA. Na UE e no
Reino Unido não há espaço Health: um boletim de análises que carregue vai para
uma conversa normal, e aplicam-se as definições gerais acima. Mesmo nos EUA,
as conversas sobre dados do Health seguem a sua opção de melhoria dos
modelos.

## O enquadramento legal

- **Na UE.** O RGPD considera os dados relativos à saúde uma categoria
  especial de dados pessoais, que só podem ser usados nas condições do artigo
  9.º, como o consentimento explícito
  ([RGPD](https://eur-lex.europa.eu/legal-content/PT/TXT/?uri=CELEX:32016R0679)).
  Para utilizadores do EEE e da Suíça, a política de privacidade da OpenAI
  para a UE indica a **OpenAI Ireland Limited** como responsável, diz que pode
  escolher se o seu conteúdo é usado para treinar os modelos e indica o seu
  direito de se opor quando a base é o interesse legítimo
  ([OpenAI](https://openai.com/policies/eu-privacy-policy/), em inglês).
  Mantém também o direito de pedir uma cópia dos seus dados ou o seu
  apagamento.
- **Nos EUA.** As regras da lei de privacidade da saúde americana (Health
  Insurance Portability and Accountability Act) aplicam-se a prestadores de
  cuidados de saúde, seguradoras de saúde e câmaras de compensação, e aos seus
  subcontratantes. O HHS diz que uma organização que não cabe nessas
  definições não tem de as cumprir
  ([HHS](https://www.hhs.gov/hipaa/for-professionals/covered-entities/index.html),
  em inglês). Um boletim que o próprio utilizador carrega numa aplicação de
  conversação fica sujeito aos termos e à política de privacidade dessa
  aplicação, e não às regras que o laboratório segue.

## Cinco passos antes de carregar

1. **Retire o que o identifica.** Nome, data de nascimento, morada, número de
   utente do SNS, NIF, número do processo, o médico requisitante e qualquer
   código de barras ou QR. Um retângulo preto desenhado num PDF pode deixar o
   texto por baixo, por isso recorte uma captura de ecrã só com a tabela de
   resultados, ou escreva os valores à mão.
2. **Desative o treino ou use uma conversa temporária.** Nas definições de
   controlo de dados, desative **Improve the model for everyone**. Uma
   conversa temporária também fica fora do histórico e da memória.
3. **Não use os botões de avaliação** nessa conversa, se desativou o treino.
4. **Pergunte pelos números, não por um veredicto.** Por exemplo: "Põe estes
   resultados numa tabela com os valores de referência que o laboratório
   imprimiu e indica quais estão fora deles." Os valores de referência que o
   seu laboratório imprimiu são os que contam
   ([porque mudam de laboratório para laboratório](/pt/learn/labs/valores-de-referencia)).
   O que o ChatGPT diz é a resposta dele. Não é aconselhamento médico e pode
   estar errado. Leve as suas perguntas ao seu médico.
5. **Apague depois a conversa e o ficheiro**, escolhendo apagar também os
   ficheiros, se não os quer guardados.

O mesmo raciocínio vale para o Claude: se as conversas servem para treino
depende da opção de privacidade **Model Improvement**, e as conversas
anónimas (incognito) nunca são usadas para isso
([Anthropic](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training),
em inglês).

## A alternativa: um registo ligado

Em vez de carregar o boletim, pode guardar os resultados num registo de saúde
pessoal e deixar a aplicação de IA lê-los através de uma ligação que
autoriza. Com o OpenValens, as suas análises ficam no seu registo, no
OpenValens Cloud na UE ou no seu próprio servidor, e o Claude ou o ChatGPT
podem lê-las por MCP:

- escolhe o que cada ligação pode ler, e ela recebe os valores que pede, em
  vez do boletim digitalizado com a sua morada e os seus números de utente;
- os dados do ciclo e as fotografias de progresso nunca são partilhados com
  nenhuma aplicação;
- pode revogar a ligação a qualquer momento em **Definições → Aplicações de
  IA ligadas**.

Não muda as regras da empresa de IA: depois de a aplicação ler os seus
resultados, aplicam-se os termos dela e as suas definições de treino, tal
como num carregamento. Como configurar está em
[usar o ChatGPT ou o Claude com os seus dados de saúde na Europa](/pt/learn/ai/chatgpt-claude-dados-de-saude-europa).
