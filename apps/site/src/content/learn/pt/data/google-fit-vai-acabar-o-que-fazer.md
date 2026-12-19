---
title: "O Google Fit vai acabar: o que fazer aos seus dados"
description: "A Google vai juntar o Google Fit à aplicação Google Health. As datas que deu, como guardar o histórico do Fit com o Takeout e para onde levar os dados."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: google-fit-retirement
related:
  - google-health-app-alternatives
  - apple-health-to-android
  - fitbit-to-garmin
sources:
  - title: "Google: A new era for your wellness: Introducing the Google Health app, 7 de maio de 2026 (em inglês)"
    url: https://blog.google/products-and-platforms/products/google-health/google-health-app/
  - title: "Android Developers: Fit migration guide (em inglês)"
    url: https://developer.android.com/health-and-fitness/health-connect/migration/fit
  - title: "Android Developers: Google Fit migration FAQ (em inglês)"
    url: https://developer.android.com/health-and-fitness/guides/health-connect/migrate/migration-faq
  - title: "Google Fit Help: Health Connect on Google Fit (em inglês)"
    url: https://support.google.com/fit/answer/12830119?hl=en
  - title: "Google Account Help: How to download your Google data (em inglês)"
    url: https://support.google.com/accounts/answer/3024190?hl=en
  - title: "Android Help: Get started with Health Connect (em inglês)"
    url: https://support.google.com/android/answer/12201227?hl=en
  - title: "Android Help: Back up and restore your Health Connect data (em inglês)"
    url: https://support.google.com/android/answer/15323271?hl=en
  - title: "Oura Member Care: Health Connect by Android Integration (em inglês)"
    url: https://support.ouraring.com/hc/en-us/articles/10786105824531-Health-Connect-by-Android-Integration
  - title: "9to5Google: Google Fit will shut down in favor of Health, migration tool coming later this year, 7 de maio de 2026 (em inglês)"
    url: https://9to5google.com/2026/05/07/google-fit-shut-down-health-replacement-migration-tool-coming/
faq:
  - q: "Quando é que o Google Fit deixa de funcionar?"
    a: "A 19 de dezembro de 2026, a Google ainda não tinha publicado uma data para o fim da aplicação Google Fit. O guia para programadores diz que a Google vai concentrar as suas aplicações de consumo na aplicação Google Health ao longo de 2027, a começar por uma forma de os utilizadores do Fit passarem para a Google Health, e que avisará com antecedência antes de descontinuar as APIs do Fit."
  - q: "O OpenValens importa o ficheiro do Google Fit tirado com o Takeout?"
    a: "Ainda não. No Android, ative a sincronização do Fit com o Health Connect: a aplicação OpenValens lê do Health Connect os passos, a frequência cardíaca, o sono, o peso e os treinos, os últimos 30 dias na primeira sincronização e tudo o que é novo a partir daí."
  - q: "Preciso do Google Fit para usar o Health Connect?"
    a: "Não. No Android 14 e posteriores, o Health Connect está nas definições do telemóvel; no Android 13 e anteriores é uma aplicação da Google Play. A Google diz que os dados ficam guardados no dispositivo, e as aplicações partilham-nos aí, com ou sem o Google Fit."
---

O Google Fit está a ser integrado na **aplicação Google Health**, a mesma que
substituiu a aplicação Fitbit em maio de 2026. A 19 de dezembro de 2026, a
Google ainda não tinha publicado a data em que o Fit deixa de funcionar, mas
disse que vai convidar os utilizadores do Fit a passar os dados para a Google
Health e que vai retirar as APIs do Fit depois de avisar. Para guardar os seus
dados aconteça o que acontecer: **descarregue-os já com o Google Takeout** e,
no Android, **ative a sincronização do Fit com o Health Connect**, para que os
dados recentes fiquem também no telemóvel, onde outras aplicações os podem
ler. Esta página reúne as datas que a Google publicou, os passos e para onde
podem ir os seus dados.

## O que a Google disse, com datas

- **7 de maio de 2026.** Ao anunciar a aplicação Google Health, a Google
  escreveu que ia convidar os utilizadores do Google Fit a migrar os dados
  para a Google Health "ainda este ano"
  ([Google](https://blog.google/products-and-platforms/products/google-health/google-health-app/),
  em inglês). Na mesma semana, o
  [9to5Google](https://9to5google.com/2026/05/07/google-fit-shut-down-health-replacement-migration-tool-coming/)
  noticiou que o Fit vai acabar a favor da Google Health, sem data certa.
- **Ao longo de 2027.** O
  [guia de migração do Fit](https://developer.android.com/health-and-fitness/health-connect/migration/fit)
  para programadores diz que a Google vai concentrar as suas aplicações de
  consumo na aplicação Google Health durante 2027. Vai começar por uma forma
  de os utilizadores do Fit passarem para a Google Health, e avisará os
  programadores com antecedência antes de descontinuar as APIs do Fit,
  incluindo a API REST.
- **Desde 1 de maio de 2024**, os programadores já não se podem inscrever nas
  APIs do Fit. Terminado o período de migração, diz a Google, as APIs do Fit
  deixam de estar disponíveis
  ([FAQ do Android Developers](https://developer.android.com/health-and-fitness/guides/health-connect/migrate/migration-faq)).

Há aplicações que já saíram: a página de ajuda da Oura, atualizada a 19 de
agosto de 2026, diz que a integração com o Google Fit "já não está
disponível" e encaminha os membros para o Health Connect
([Oura Member Care](https://support.ouraring.com/hc/en-us/articles/10786105824531-Health-Connect-by-Android-Integration),
em inglês). Se uma aplicação de que depende ainda envia dados para o Fit,
confirme se também escreve no Health Connect.

## 1. Descarregue os dados do Fit com o Google Takeout

1. Abra o [Google Takeout](https://takeout.google.com) e inicie sessão com a
   conta que usa no Google Fit.
2. Desmarque todos os produtos e assinale apenas o **Fit**.
3. Escolha como quer receber o ficheiro (um link por email, ou o Google
   Drive, o Dropbox, o OneDrive ou o Box) e o tipo de ficheiro. O ZIP abre em
   quase todos os computadores.
4. Crie a exportação e descarregue-a quando estiver pronta
   ([Google Account Help](https://support.google.com/accounts/answer/3024190?hl=en),
   em inglês).

As páginas de ajuda da Google não descrevem a organização do ficheiro do Fit,
por isso abra o ZIP uma vez e confirme que os anos que lhe interessam estão
lá. Guarde-o fora da sua Conta Google: é a sua cópia, caso a migração deixe
alguma coisa para trás.

## 2. Envie os dados recentes para o Health Connect (Android)

O Health Connect guarda os dados de saúde no telemóvel e deixa as aplicações
que escolher lê-los e escrevê-los
([Android Help](https://support.google.com/android/answer/12201227?hl=en), em
inglês). Para o Fit escrever lá
([Google Fit Help](https://support.google.com/fit/answer/12830119?hl=en), em
inglês):

1. No Android 13 ou anterior, instale o Health Connect a partir da Google
   Play. No Android 14 e posteriores já está nas definições do telemóvel.
2. Abra o Google Fit, toque no seu perfil e depois em **Definições**.
3. Nas definições do Health Connect, ative a opção que sincroniza o Fit com o
   Health Connect (em inglês, "Sync Fit with Health Connect").

O Health Connect também guarda uma cópia de segurança programada de tudo o
que tem, numa aplicação de armazenamento na nuvem à sua escolha. Procure
"Health Connect" nas Definições do telemóvel e, em "Gerir dados", abra a cópia
de segurança e a exportação programada (os nomes podem variar de telemóvel
para telemóvel). Exige o Android 14 ou posterior
([Android Help](https://support.google.com/android/answer/15323271?hl=en), em
inglês). Esse ZIP serve para restaurar o Health Connect num telemóvel. Para o
ver, o nosso [visualizador de exportações de saúde](/tools/health-export-viewer)
(em inglês) abre-o no browser sem o enviar para lado nenhum e pode guardar um
CSV diário.

## Para onde podem ir os seus dados

| Opção                                             | O que é preciso                                           | A saber                                                                                                                          |
| ------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Aceitar a passagem para a aplicação Google Health | Esperar pelo convite da Google na aplicação Fit           | A Google não disse que tipos de dados vão passar. Guarde a cópia do Takeout na mesma.                                            |
| Qualquer aplicação que leia o Health Connect      | A sincronização do Fit com o Health Connect ativada       | Cada aplicação pede os tipos que lê. Os dados ficam no telemóvel, a não ser que uma aplicação os envie para outro lado.          |
| Um registo que controla, como o OpenValens        | A aplicação OpenValens no Android, a ler o Health Connect | Guarda os dados do Fit junto das análises, da alimentação e das medidas corporais, no OpenValens Cloud na UE ou no seu servidor. |

O que o OpenValens lê, em dezembro de 2026: passos, frequência cardíaca,
calorias ativas, distância, peso, gordura corporal, sono e sessões de
exercício do Health Connect. Na primeira sincronização lê os últimos 30 dias,
e depois tudo o que é novo. Ainda não importa o ficheiro do Takeout nem o ZIP
do Health Connect, por isso esses ficam como as suas cópias de longo prazo. Um
relógio Garmin, Amazfit, Huawei ou Xiaomi também pode sincronizar
diretamente com a aplicação por Bluetooth: veja a
[lista de dispositivos](/pt/devices).

Vem de um iPhone? Veja
[como passar os dados do Apple Health para o Android](/pt/learn/data/passar-dados-apple-health-para-android).
