---
title: "Levar os dados do Huawei Health para o Apple Health ou o Health Connect"
description: "Como passar os dados do Huawei Health para o Apple Health ou o Health Connect: a partilha da Huawei, uma aplicação ponte, ou dispensar o Huawei Health."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: huawei-health-data
related:
  - huawei-android
  - gadgetbridge-iphone
  - colmi-ring-iphone
sources:
  - title: "Huawei: Statement About Huawei Health and Privacy, Huawei Services (Hong Kong), última atualização a 9 de setembro de 2026 (em inglês)"
    url: https://privacy-dre.dbankcdn.com/agreement/scope/huawei/health/privacy-statement/hkgroup_b0_20260910_0/default/privacy-statement-en-us.htm
  - title: "Apple Support: Share your data in Health on iPhone (em inglês)"
    url: https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios
  - title: "Android Help: Get started with Health Connect (em inglês)"
    url: https://support.google.com/android/answer/12201227?hl=en
  - title: "Androidworld: Zo werkt Google Health met Garmin, Huawei en andere smartwatches, 26 de agosto de 2026 (em neerlandês)"
    url: https://androidworld.nl/achtergrond/zo-werkt-google-health-met-garmin-huawei-en-andere-smartwatches/
faq:
  - q: "O Huawei Health sincroniza com o Apple Health?"
    a: "A Huawei diz que sim. A declaração de privacidade do Huawei Health, atualizada a 9 de setembro de 2026, diz que pode partilhar os seus dados de atividade física e sono com o Apple Health, só depois de o autorizar, e que altera isso no menu que a declaração, em inglês, chama Me, Privacy management, Data sharing and authorization."
  - q: "O Huawei Health sincroniza com o Health Connect?"
    a: "A mesma declaração diz que o Huawei Health pode partilhar dados de atividade física e sono com o Health Connect no Android, com o seu consentimento. Se a opção aparece depende da versão da aplicação e da região: em agosto de 2026, um artigo neerlandês ainda descrevia a ligação ao Health Connect através da aplicação de terceiros Health Sync."
  - q: "O OpenValens escreve os dados do meu relógio Huawei no Apple Health ou no Health Connect?"
    a: "Não. O OpenValens apenas lê do Apple Health e do Health Connect. Se sincronizar o relógio diretamente com o OpenValens, os registos vão para o seu registo OpenValens, e não para o armazenamento de saúde do telemóvel."
---

Há três caminhos honestos. **Primeiro**, o próprio Huawei Health pode
partilhar dados de atividade física e sono com o Apple Health e com o Health
Connect, segundo a declaração de privacidade da Huawei, depois de o permitir
na aplicação. **Segundo**, se o seu Huawei Health não tiver a opção do Health
Connect, há quem use aplicações ponte de terceiros. **Terceiro**, se o
objetivo é guardar os registos do relógio fora da nuvem da Huawei, pode
dispensar o Huawei Health e sincronizar o relógio diretamente com o
OpenValens. Este terceiro caminho **não** preenche o Apple Health nem o
Health Connect: o OpenValens apenas lê deles.

## Caminho 1: a partilha do próprio Huawei Health

A [declaração de privacidade do Huawei Health](https://privacy-dre.dbankcdn.com/agreement/scope/huawei/health/privacy-statement/hkgroup_b0_20260910_0/default/privacy-statement-en-us.htm)
(da Huawei Services (Hong Kong), atualizada a 9 de setembro de 2026) diz:

- que pode usar o Huawei Health para partilhar os seus dados de atividade
  física e sono com o Apple Health ("Apple Health Kit"), só com a sua
  autorização prévia;
- que o Huawei Health pode partilhar os seus dados de atividade física e
  sono com o Health Connect no seu Android, só com o seu consentimento;
- que ajusta isto em **Me > Privacy management > Data sharing and
  authorization**, como escreve a declaração, em inglês; na aplicação em
  português, os nomes dos menus podem ser outros.

A Huawei publica mais do que uma versão desta declaração, por região, e não
conseguimos verificar os ecrãs de todas as versões da aplicação, por isso
veja o caminho do menu como a descrição da Huawei, e não como uma garantia
para a sua.

Depois, confirme do lado do telemóvel:

- **iPhone:** na app Saúde, toque na sua fotografia de perfil, depois, em
  Privacidade, toque em Apps e escolha o Huawei Health para ver o que pode
  escrever ([Suporte Apple](https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios),
  em inglês).
- **Android:** no Android 14 e posteriores, o Health Connect está nas
  Definições, em Segurança e privacidade, nos controlos de privacidade; no
  Android 13 e anteriores, é uma aplicação do Google Play. Nas autorizações
  das aplicações, escolhe o que cada uma pode partilhar
  ([Ajuda do Android](https://support.google.com/android/answer/12201227?hl=en),
  em inglês).

## Caminho 2: uma aplicação ponte, se o Health Connect não aparecer

Se o seu Huawei Health não oferecer o Health Connect, uma aplicação de
terceiros pode copiar os dados. Em agosto de 2026, o
[Androidworld](https://androidworld.nl/achtergrond/zo-werkt-google-health-met-garmin-huawei-en-andere-smartwatches/)
(em neerlandês) descreveu a ligação da Huawei ao Health Connect através da
aplicação Health Sync. Não a testámos e não recomendamos nenhuma em
particular; leia os termos de privacidade, porque os seus dados de saúde
passam por ela.

## Caminho 3: dispensar o Huawei Health e sincronizar o relógio com o OpenValens

A aplicação OpenValens comunica com relógios e pulseiras Huawei e Honor
diretamente por Bluetooth e guarda passos, frequência cardíaca e sono no seu
próprio registo, no [OpenValens Cloud](/pt#pricing) ou no seu próprio
servidor:

- **No Android**, todos os modelos Huawei e Honor que o OpenValens lista
  sincronizam, incluindo os relógios Bluetooth Classic mais recentes. Veja
  [relógios Huawei no Android](/pt/learn/devices/relogio-huawei-android-sem-huawei-health).
- **No iPhone**, só as pulseiras e os relógios Bluetooth LE mais antigos
  podem sincronizar, e alguns desses não conseguem concluir lá a primeira
  sincronização. Os relógios mais recentes têm apenas verificação da
  ligação. A [página da Huawei](/pt/devices/huawei) indica cada modelo.

Este caminho coloca os registos no OpenValens, e não no Apple Health nem no
Health Connect. Se quer as duas coisas, use o caminho 1 para o armazenamento
de saúde do telemóvel e deixe o OpenValens ler também o Apple Health ou o
Health Connect.

## Que caminho para cada objetivo

| O seu objetivo                                              | Caminho                                                                          |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Dados da Huawei no Apple Health, mantendo o Huawei Health   | 1                                                                                |
| Dados da Huawei no Health Connect, mantendo o Huawei Health | 1, ou 2 se faltar a opção                                                        |
| Um registo fora da nuvem da Huawei, sem aplicação da Huawei | 3                                                                                |
| Tudo num só sítio: Huawei, outras aplicações, análises      | 3 para o relógio, e o OpenValens lê o resto do Apple Health ou do Health Connect |

Para uma cópia completa do que a Huawei guarda, veja
[exportar os dados do Huawei Health](/export/huawei-health) (em inglês).
