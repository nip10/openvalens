---
title: "Há um Apple Health para Android? O que o Android oferece"
description: "O Android tem o Health Connect, um armazenamento de dados de saúde, não uma aplicação como o Apple Health. O que faz e o que juntam a Google Health e a Samsung."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: apple-health-alternative-android
related:
  - apple-health-to-android
  - google-health-app-alternatives
  - samsung-health-alternatives
  - open-source-health-apps
sources:
  - title: "Android Developers: Health Connect availability (em inglês)"
    url: https://developer.android.com/health-and-fitness/guides/health-connect/plan/availability
  - title: "Android Developers: Health Connect data types (em inglês)"
    url: https://developer.android.com/health-and-fitness/guides/health-connect/plan/data-types
  - title: "Ajuda do Android: Get started with Health Connect (em inglês)"
    url: https://support.google.com/android/answer/12201227?hl=en
  - title: "Ajuda do Android: Manage your Health Connect data (em inglês)"
    url: https://support.google.com/android/answer/12201872?hl=en
  - title: "Ajuda do Android: Export and import your Health Connect data (em inglês)"
    url: https://support.google.com/android/answer/15323271?hl=en
  - title: "Google Health Help: Track activity with your phone (em inglês)"
    url: https://support.google.com/googlehealth/answer/14236404?hl=en
  - title: "Google Health Help: Changes in the Google Health app (em inglês)"
    url: https://support.google.com/googlehealth/answer/17068213?hl=en
  - title: "Google Health Help: What is Health Connect? (em inglês)"
    url: https://support.google.com/googlehealth/answer/14506680?hl=en
  - title: "Samsung: Samsung Health (em inglês)"
    url: https://www.samsung.com/us/apps/samsung-health/
  - title: "Samsung Developer: Accessing Samsung Health data through Health Connect, 18 de fevereiro de 2025 (em inglês)"
    url: https://developer.samsung.com/health/blog/en/accessing-samsung-health-data-through-health-connect
  - title: "Health Sync: About (em inglês)"
    url: https://healthsync.app/about/
  - title: "Gadgetbridge: Health Connect integration (em inglês)"
    url: https://gadgetbridge.org/basics/integrations/health-connect/
  - title: "Apple: Share your health data in Health on iPhone (em inglês)"
    url: https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios
  - title: "Apple: Download health records on iPhone (em inglês)"
    url: https://support.apple.com/guide/iphone/download-health-records-iphc30019594/ios
faq:
  - q: "O Android tem uma aplicação de saúde como a do iPhone?"
    a: "Não uma que venha em todos os telemóveis. O Android 14 e posteriores incluem o Health Connect, que guarda no telemóvel os dados de saúde das suas aplicações e permite consultá-los e apagá-los, mas não tem painel nem gráficos. Para isso usa-se uma aplicação por cima, como a Google Health ou a Samsung Health."
  - q: "Posso fazer uma cópia de segurança do Health Connect?"
    a: "Sim, no Android 14 e posteriores. A página de ajuda da Google descreve uma exportação agendada, diária, semanal ou mensal, que guarda um ficheiro ZIP numa aplicação de armazenamento na nuvem, e uma importação a partir desse ficheiro. Os registos clínicos não entram na exportação."
  - q: "Porque é que uma aplicação nova só vê os meus últimos 30 dias do Health Connect?"
    a: "Por predefinição, uma aplicação que ligar lê os últimos 30 dias e tudo o que for novo. Para ler mais para trás, tem de pedir uma autorização própria para o histórico, que pode dar ou recusar."
---

O Android não tem uma aplicação incluída que corresponda ponto por ponto ao
Apple Health. O que todos os telemóveis com Android 14 ou posterior têm é o
**Health Connect**: um armazenamento de dados de saúde no telemóvel, onde as
aplicações escrevem e de onde leem, com ecrãs para consultar e apagar
registos, mas sem painel. O painel vem de uma aplicação por cima: a Google
Health em qualquer Android, a Samsung Health nos Samsung e noutros, ou uma
aplicação à sua escolha. Esta página explica o que faz cada peça, a partir
das páginas da Google, da Samsung e da Apple, verificadas a 19 de dezembro
de 2026.

## O que é o Health Connect

- **Incluído a partir do Android 14.** Faz parte do sistema, nas Definições,
  em Segurança e privacidade, Controlos de privacidade. No Android 9 a 13 é
  uma aplicação do Google Play
  ([Android Developers](https://developer.android.com/health-and-fitness/guides/health-connect/plan/availability), em inglês).
- **No telemóvel, não na nuvem.** A página de ajuda da Google chama-lhe
  "uma base de dados guardada no seu dispositivo"
  ([ajuda do Android](https://support.google.com/android/answer/12201227?hl=en), em inglês).
- **Muitos tipos de dados.** Atividade, medidas corporais, ciclo menstrual,
  alimentação, sono, sinais vitais e mindfulness, e registos clínicos no
  formato FHIR
  ([tipos de dados](https://developer.android.com/health-and-fitness/guides/health-connect/plan/data-types), em inglês).
- **Para consultar, não um painel.** Pode percorrer cada tipo de dados, ver
  cada registo num calendário e apagá-lo, e ver que aplicações leram os seus
  dados
  ([ajuda do Android](https://support.google.com/android/answer/12201872?hl=en), em inglês).
  A página da Google não refere gráficos nem tendências.
- **Passos contados pelo telemóvel.** No Android 14 e posteriores, conta os
  passos com o próprio telemóvel, depois de alguma aplicação ter autorização
  para os ler.
- **Exportar e importar.** No Android 14 e posteriores, uma exportação
  agendada guarda um ficheiro ZIP numa aplicação de armazenamento na nuvem,
  que pode importar noutro telemóvel. Os registos clínicos não são
  exportados
  ([ajuda do Android](https://support.google.com/android/answer/15323271?hl=en), em inglês).
- **Uma janela de 30 dias para aplicações novas.** Uma aplicação que ligar
  lê os últimos 30 dias e tudo o que for novo, a menos que peça e receba a
  autorização para o histórico.

## O Apple Health e o Android, lado a lado

| O que quer                                   | iPhone                                                                                                                                        | Android                                                                                                                              |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Um armazenamento partilhado pelas aplicações | Apple Health                                                                                                                                  | Health Connect                                                                                                                       |
| Gráficos e tendências desses dados           | A aplicação Saúde                                                                                                                             | Uma aplicação por cima: Google Health, Samsung Health ou outra                                                                       |
| Registos da sua clínica                      | Registos de saúde, em alguns países ([Apple](https://support.apple.com/guide/iphone/download-health-records-iphc30019594/ios), em inglês)     | Registos clínicos no Health Connect, escritos pelas aplicações que os suportam; a Google Health sincroniza registos clínicos nos EUA |
| Medicamentos e suplementos                   | Medicamentos na aplicação Saúde                                                                                                               | Sem funcionalidade incluída; a Samsung Health tem uma nos EUA, na Índia e na Coreia, ou use uma aplicação à parte                    |
| Exportar tudo                                | Exportar todos os dados de saúde, em XML ([Apple](https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios), em inglês) | A exportação agendada do Health Connect, no Android 14 e posteriores                                                                 |

## As aplicações que ficam por cima

| Aplicação                 | Quem a faz                     | Telemóveis                                  | Health Connect                                       | Preço                                                                                                                         |
| ------------------------- | ------------------------------ | ------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Google Health (ex-Fitbit) | Google                         | Android 9 e posteriores; também iPhone      | Lê e escreve                                         | Gratuita; Premium a 9,99 dólares por mês nos EUA                                                                              |
| Samsung Health            | Samsung                        | Android 10 e posteriores, de qualquer marca | Lê e escreve 18 tipos de dados                       | Gratuita; alguns conteúdos pagos                                                                                              |
| Health Sync               | appyhapps.nl B.V.              | Android                                     | Copia dados entre o Health Connect e outros serviços | Uma semana de experiência, depois licença vitalícia ou subscrição                                                             |
| Gadgetbridge              | Projeto de código aberto       | Android                                     | Escreve os dados de relógios e pulseiras             | Gratuita                                                                                                                      |
| OpenValens                | Projeto de código aberto (nós) | Android, iPhone e web                       | Lê                                                   | Cloud {{cloud-price}} após 30 dias grátis. No [servidor próprio](/pt/self-hosting) o software é gratuito e paga o alojamento. |

A Google Health funciona só com o telemóvel: conta passos, distância e
calorias com o próprio telemóvel
([ajuda da Google Health](https://support.google.com/googlehealth/answer/14236404?hl=en), em inglês).
Sem uma Fitbit ou um Pixel Watch, porém, só mostra os separadores Today e
Health, e o acompanhamento do Premium exige um desses relógios
([ajuda da Google Health](https://support.google.com/googlehealth/answer/17068213?hl=en), em inglês).
A Samsung Health é gratuita no Google Play também para telemóveis de outras
marcas ([Samsung](https://www.samsung.com/us/apps/samsung-health/), em
inglês). O blogue de programadores da Samsung lista o que partilha com o
Health Connect, e nota que os dados do contador de atividade não são
sincronizados
([Samsung Developer](https://developer.samsung.com/health/blog/en/accessing-samsung-health-data-through-health-connect), em inglês).
O Health Sync é uma aplicação paga de ligação, sem conta própria
([Health Sync](https://healthsync.app/about/), em inglês), e o Gadgetbridge
pode escrever no Health Connect os dados dos relógios que suporta
([Gadgetbridge](https://gadgetbridge.org/basics/integrations/health-connect/), em inglês).

## Onde entra o OpenValens

Se o que lhe falta do Apple Health é um só registo com tudo, o OpenValens é
uma forma de o ter no Android, em dezembro de 2026:

- A aplicação Android lê do Health Connect os passos, a frequência cardíaca,
  o sono, o peso, a gordura corporal, a distância, as calorias ativas e os
  treinos, e pede a autorização para o histórico, para ler além dos
  primeiros 30 dias.
- Guarda o que o Health Connect não mostra bem: análises marcador a
  marcador, registos clínicos, diário de refeições, ciclo, suplementos e
  registos personalizados, com gráficos no telemóvel e na web.
- Sincroniza muitos dispositivos Garmin, Amazfit, Huawei e Xiaomi por
  Bluetooth, sem a aplicação do fabricante; veja a
  [lista de dispositivos](/pt/devices).
- Exporta tudo em JSON ou CSV, e o mesmo registo abre num iPhone se voltar
  atrás.

Se vem de um iPhone, comece por
[passar os dados do Apple Health para Android](/pt/learn/data/passar-dados-apple-health-para-android):
a ferramenta de transferência da Apple deixa os dados de saúde para trás.
