---
title: "Aplicações para registar suplementos: as opções comparadas"
description: "Aplicações que registam os suplementos que toma, comparadas em dezembro de 2026: Apple Health, Medisafe, MyTherapy, Cronometer, Bearable, MedTimer e OpenValens."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: supplement-tracker-apps
related:
  - open-source-calorie-counters
  - open-source-health-apps
  - self-hosted-health-trackers
sources:
  - title: "Apple: Seguir os medicamentos na aplicação Saúde no iPhone"
    url: https://support.apple.com/pt-pt/guide/iphone/iph811670c81/ios
  - title: "Google Play: Medisafe Pill & Med Reminder"
    url: https://play.google.com/store/apps/details?id=com.medisafe.android.client
  - title: "App Store: Medisafe"
    url: https://apps.apple.com/us/app/medisafe-pill-med-reminder/id573916946
  - title: "MyTherapy"
    url: https://www.mytherapyapp.com/
  - title: "Google Play: MyTherapy"
    url: https://play.google.com/store/apps/details?id=eu.smartpatient.mytherapy
  - title: "Cronometer Help: How do I log my medications and supplements in Cronometer? (em inglês)"
    url: https://support.cronometer.com/hc/en-us/articles/55986548740756-How-do-I-log-my-medications-and-supplements-in-Cronometer
  - title: "Cronometer: Gold (em inglês)"
    url: https://cronometer.com/gold/
  - title: "Bearable: Pricing (em inglês)"
    url: https://bearable.app/pricing
  - title: "App Store: Bearable"
    url: https://apps.apple.com/us/app/bearable-symptom-tracker/id1482581097
  - title: "App Store: SuppCo"
    url: https://apps.apple.com/us/app/suppco/id6504838951
  - title: "MedTimer (GitHub, em inglês)"
    url: https://github.com/Futsch1/medTimer
  - title: "F-Droid: MedTimer"
    url: https://f-droid.org/pt_PT/packages/com.futsch1.medtimer/
faq:
  - q: "O Apple Health regista suplementos?"
    a: "Sim. O guia da Apple diz que a funcionalidade Medicamentos da aplicação Saúde regista os medicamentos, vitaminas e suplementos que toma, com lembretes e um histórico, e exporta a lista em PDF."
  - q: "Existe alguma aplicação de código aberto para suplementos?"
    a: "Não encontrámos nenhuma feita só para suplementos. O MedTimer é uma aplicação de lembretes de medicação para Android, de código aberto, que também serve para suplementos, e o OpenValens, que é de código aberto, tem uma secção de suplementos com horários e registo de tomas."
  - q: "O OpenValens lembra-me de tomar os suplementos?"
    a: "Pode enviar um lembrete diário com os suplementos ativos por email, que ativa nas definições de notificações, ou pelo Telegram, quando o servidor tem um bot configurado. Não envia uma notificação no telemóvel para cada toma."
---

A maioria das aplicações para registar suplementos são aplicações de
lembretes de medicação que também aceitam vitaminas e suplementos. Algumas
são diários alimentares, onde um suplemento se regista como um alimento e
soma os seus nutrientes ao dia. A que serve depende de querer um lembrete à
hora certa ou um registo do que tomou ao lado dos restantes dados de saúde.
Esta página compara as opções que conseguimos verificar nas páginas e nas
lojas de cada uma, a 19 de dezembro de 2026. O OpenValens é uma delas, e
somos nós que o fazemos.

## A comparação

| Aplicação                                                                                                                               | Plataformas             | Preço (como indicado)                                                                                                         | Suplementos                                                          | Lembretes                                        | Exportação                       |
| --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------ | -------------------------------- |
| [Apple Health, Medicamentos](https://support.apple.com/pt-pt/guide/iphone/iph811670c81/ios)                                             | iPhone                  | Incluída no iOS                                                                                                               | "Medicamentos, vitaminas e suplementos"                              | Sim, com um segundo aviso após uma toma em falta | PDF da lista                     |
| [Medisafe](https://play.google.com/store/apps/details?id=com.medisafe.android.client)                                                   | iPhone, Android         | Gratuita nos EUA, com uma subscrição Premium opcional                                                                         | Medicamentos, vitaminas e suplementos, incluindo "quando necessário" | Sim, e lembretes de reposição                    | Relatório em PDF                 |
| [MyTherapy](https://www.mytherapyapp.com/)                                                                                              | iPhone, Android         | Gratuita                                                                                                                      | Medicação, suplementos ou vitaminas                                  | Sim                                              | Relatório de saúde para o médico |
| [Cronometer](https://support.cronometer.com/hc/en-us/articles/55986548740756-How-do-I-log-my-medications-and-supplements-in-Cronometer) | Web, iPhone, Android    | Plano básico gratuito; Gold desde 4,99 dólares por mês, pago ao ano                                                           | Registados no diário "da mesma forma que um alimento"                | Lembretes para registar, não por toma            | CSV                              |
| [Bearable](https://bearable.app/pricing)                                                                                                | iPhone, Android         | Quase tudo gratuito; opcional 34,99 dólares por ano ou 6,99 por mês                                                           | Registados com a medicação, para comparar antes e depois             | Sim                                              | Exportação "a qualquer momento"  |
| [SuppCo](https://apps.apple.com/us/app/suppco/id6504838951)                                                                             | iPhone                  | Gratuita para descarregar; preços dentro da aplicação não verificados                                                         | Feita para o "regime diário de suplementos e vitaminas"              | Lembretes diários                                | Não verificado                   |
| [MedTimer](https://github.com/Futsch1/medTimer) (código aberto, MIT)                                                                    | Android (F-Droid, Play) | Gratuita, sem anúncios                                                                                                        | Medicamentos e comprimidos; também serve para suplementos            | Sim, com intervalos flexíveis                    | CSV, cópia JSON                  |
| [OpenValens](/pt#pricing) (código aberto, AGPL-3.0)                                                                                     | Web, iPhone, Android    | Cloud {{cloud-price}} após 30 dias grátis. No [servidor próprio](/pt/self-hosting) o software é gratuito e paga o alojamento. | Uma secção de suplementos com dose e horário                         | Um lembrete diário por email ou Telegram         | JSON, CSV, resumo para imprimir  |

As citações são as palavras de cada aplicação, das páginas na lista de
fontes, traduzidas por nós. Os preços são os preços nos EUA que essas
páginas mostram; confirme na loja os do seu país.

## Qual serve para quê

- **Quer um lembrete a cada toma.** Serve uma aplicação de lembretes de
  medicação: os Medicamentos do Apple Health no iPhone, o Medisafe ou o
  MyTherapy nos dois sistemas, ou o MedTimer no Android, se a quer de
  código aberto e sem internet.
- **Quer os nutrientes contados.** O Cronometer regista o suplemento no
  diário alimentar, por isso as vitaminas e os minerais entram nos totais do
  dia.
- **Quer comparar antes e depois.** O Bearable gira à volta de registar o
  que toma ao lado dos sintomas e do humor.
- **Quer uma aplicação só para suplementos.** O SuppCo é uma, no iPhone.

## Onde entra o OpenValens

O OpenValens guarda os suplementos como parte de um registo de saúde
completo, ao lado das análises, do sono, dos treinos e das refeições. O que
a secção de suplementos faz em dezembro de 2026, segundo o código:

- Cada suplemento tem nome, dose e horário: uma altura do dia, e todos os
  dias ou nos dias da semana que escolher.
- Regista cada toma, e pode corrigi-la depois.
- Um objetivo pode contar os dias em que o tomou, nos últimos sete.
- Um lembrete diário lista os suplementos ativos: por email, se o ativar,
  ou pelo Telegram, quando o servidor tem um bot.
- O widget do ecrã principal da aplicação tem um botão para registar um
  suplemento.
- Os medicamentos ficam na mesma página, com a sua dose e o seu horário.
- Tudo se exporta em JSON ou CSV.

O que não faz: não envia uma notificação no telemóvel para cada toma, nem
soma os nutrientes de um suplemento ao diário de refeições. Se precisa de
alguma destas coisas, uma aplicação de lembretes de medicação ou o
Cronometer servem melhor. Para a alimentação, veja os
[contadores de calorias de código aberto](/pt/learn/data/contadores-de-calorias-codigo-aberto).
