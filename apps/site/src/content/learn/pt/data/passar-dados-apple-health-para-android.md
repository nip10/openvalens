---
title: "Como passar os dados do Apple Health para o Android"
description: "A ferramenta da Apple para mudar para Android deixa os dados de saúde para trás e o Health Connect não os importa. As opções reais, passo a passo."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: apple-health-to-android
related:
  - apple-watch-to-garmin
  - google-fit-retirement
  - google-health-app-alternatives
sources:
  - title: "Apple Support: Transfer an eSIM and data from your iPhone or iPad to an Android device (em inglês)"
    url: https://support.apple.com/en-us/126058
  - title: "Android Authority: Apple just made it easier to leave the iPhone and move to Android, 12 de fevereiro de 2026 (em inglês)"
    url: https://www.androidauthority.com/apple-ios-26-3-switch-to-android-3640140/
  - title: "Apple: Share your data in Health on iPhone (em inglês)"
    url: https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios
  - title: "Apple Support: Apple Watch and iPhone compatibility (em inglês)"
    url: https://support.apple.com/en-us/118490
  - title: "Android Help: Get started with Health Connect (em inglês)"
    url: https://support.google.com/android/answer/12201227?hl=en
  - title: "Android Help: Back up and restore your Health Connect data (em inglês)"
    url: https://support.google.com/android/answer/15323271?hl=en
faq:
  - q: "A ferramenta Transferir para Android da Apple leva os meus dados de saúde?"
    a: "Não. A ferramenta, que chegou com o iOS 26.3, passa fotografias, contactos, calendários, mensagens e mais, mas o Android Authority noticiou em fevereiro de 2026 que não suporta dados de saúde. A própria página da Apple não inclui a app Saúde no que passa."
  - q: "O Health Connect consegue importar uma exportação do Apple Health?"
    a: "Não. A importação do Health Connect restaura a sua própria cópia de segurança em ZIP. Não tem opção para ler o export.xml do Apple Health."
  - q: "Se usar o OpenValens, o meu histórico do Apple Health aparece noutras aplicações Android?"
    a: "Não. O OpenValens guarda o histórico do Apple Health no seu registo OpenValens, que a aplicação Android mostra. O OpenValens só lê o Health Connect; não escreve lá o seu histórico."
---

Não existe uma forma oficial de passar os dados do Apple Health para um
telemóvel Android. Em dezembro de 2026, a ferramenta **Transferir para
Android** da Apple deixa os dados de saúde para trás, e o Health Connect, o
armazenamento de saúde do Android, não consegue importar a exportação do
Apple Health. O que pode fazer: **exportar os dados da app Saúde**, para
guardar uma cópia completa, e, se quiser continuar a usar o histórico no
Android, **pô-lo num registo que vive num servidor**, e não no telemóvel, para
que o Android o possa abrir. Esta página explica cada opção e o que guarda, e
depois os passos com o OpenValens.

## O que não funciona

- **A ferramenta Transferir para Android da Apple.** Chegou com o iOS 26.3,
  está em **Definições → Geral → Transferir ou repor o iPhone** e exige um
  telemóvel com uma versão compatível do Android 17. Passa fotografias,
  contactos, calendários, histórico de chamadas, mensagens "e mais"
  ([Apple Support](https://support.apple.com/en-us/126058), em inglês), mas
  "não suporta dados de saúde"
  ([Android Authority](https://www.androidauthority.com/apple-ios-26-3-switch-to-android-3640140/),
  12 de fevereiro de 2026, em inglês).
- **Importar para o Health Connect.** A opção de importação do Health Connect
  restaura uma cópia de segurança do próprio Health Connect em ZIP
  ([Android Help](https://support.google.com/android/answer/15323271?hl=en),
  em inglês). Não aceita o `export.xml` da Apple.
- **Levar o Apple Watch.** A
  [tabela de compatibilidade](https://support.apple.com/en-us/118490) da Apple
  (em inglês) só indica modelos de iPhone para cada Apple Watch. Se também vai
  mudar de relógio, veja
  [mudar de Apple Watch para Garmin](/pt/learn/data/mudar-de-apple-watch-para-garmin).

## Opção 1: guardar o ficheiro de exportação

No iPhone, antes de o repor
([Apple](https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios),
em inglês):

1. Abra a app **Saúde**, toque em **Resumo** e depois na sua fotografia ou
   iniciais.
2. Toque em **Exportar todos os dados de saúde** e guarde o ZIP, por exemplo
   na app Ficheiros.

O ZIP contém o `export.xml` com tudo o que a app Saúde guarda. É uma cópia
completa, mas XML não é coisa que se consulte à mão. O nosso
[visualizador de exportações de saúde](/tools/health-export-viewer) (em
inglês) abre-o no browser, sem o enviar para lado nenhum, mostra os passos, o
sono, a frequência cardíaca, o peso e os treinos por dia, e guarda um CSV
diário.

## Opção 2: guardar o histórico num registo que os dois telemóveis abrem

Um registo de saúde pessoal que vive num servidor não quer saber de que
telemóvel usa. O OpenValens funciona assim: o registo está no OpenValens
Cloud, alojado na UE, ou no seu próprio servidor, e as aplicações para iPhone
e Android iniciam sessão nele. Em dezembro de 2026:

1. **No iPhone,** instale o OpenValens, inicie sessão, abra **Definições →
   Dados de saúde** e autorize o acesso. A primeira sincronização lê **todo o
   histórico** de passos, frequência cardíaca, energia ativa, distância a
   andar e a correr, peso, gordura corporal, sono e treinos. Um histórico
   longo pode demorar: deixe a aplicação aberta e confirme, no mesmo ecrã, que
   há uma sincronização recente antes de repor o iPhone.
2. **No Android,** instale o OpenValens e inicie sessão na mesma conta. O seu
   histórico do Apple Health já lá está, junto de tudo o que guarda no
   registo, como análises ou o diário alimentar.
3. **Daqui em diante,** autorize a aplicação Android a ler o Health Connect em
   **Definições → Dados de saúde**. Lê o mesmo tipo de dados de tudo o que
   escreve no Health Connect no novo telemóvel: os últimos 30 dias na
   primeira sincronização e depois tudo o que é novo. Um relógio Garmin,
   Amazfit, Huawei ou Xiaomi suportado também pode sincronizar diretamente
   com a aplicação por Bluetooth
   ([lista de dispositivos](/pt/devices)).

O que não leva:

- **Outros tipos de dados.** Do Apple Health só vêm os tipos indicados acima.
  A variabilidade da frequência cardíaca, o oxigénio no sangue, a medicação,
  os registos clínicos e o resto ficam no seu `export.xml`.
- **Outras aplicações Android.** O OpenValens só lê o Health Connect, por isso
  os seus anos de Apple Health aparecem no OpenValens, não no Health Connect
  nem nas aplicações que o leem.

## O que escolher

| Quer                                                  | Faça isto                                      |
| ----------------------------------------------------- | ---------------------------------------------- |
| Uma cópia completa, aconteça o que acontecer          | Opção 1, sempre                                |
| Ver dias passados ou fazer uma folha de cálculo       | Opção 1 e o visualizador de exportações        |
| O histórico e os dados novos num só sítio, no Android | Opção 2, com a Opção 1 como cópia de segurança |

Vem do Google Fit? Veja
[o que fazer aos seus dados do Google Fit](/pt/learn/data/google-fit-vai-acabar-o-que-fazer).
