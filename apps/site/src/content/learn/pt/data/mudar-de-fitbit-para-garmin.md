---
title: "Mudar de Fitbit para Garmin sem perder o histórico"
description: "O Garmin Connect importa passos e peso da Fitbit, mas não o sono nem a frequência cardíaca. O que passa, como exportar e como manter um só histórico."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: fitbit-to-garmin
related:
  - google-health-app-alternatives
  - apple-watch-to-garmin
  - garmin-to-chatgpt
sources:
  - title: "Garmin Support: Import Data From Fitbit to Garmin Connect (em inglês)"
    url: https://support.garmin.com/en-US/?faq=HfJ4xPchdD3cmZ2qtDpOR8
  - title: "Garmin Support: How to Manually Upload Activities to Garmin Connect (em inglês)"
    url: https://support.garmin.com/en-US/?faq=Ht3ZP52Kju075uKvqTqu99
  - title: "Garmin Support: Sharing Your Garmin Connect Data With Apple Health (em inglês)"
    url: https://support.garmin.com/en-US/?faq=lK5FPB9iPF5PXFkIpFlFPA
  - title: "Garmin Support: Sharing Your Garmin Connect Data With Health Connect (em inglês)"
    url: https://support.garmin.com/en-US/?faq=JToBEy0jfe6pIygark2Ui5
  - title: "Google Health Help: How do I export my Google Health data? (em inglês)"
    url: https://support.google.com/googlehealth/answer/14236615?hl=en
  - title: "Google Health Help: How to move your Fitbit Account to a Google Account (em inglês)"
    url: https://support.google.com/googlehealth/answer/14237024?hl=en
  - title: "Google Health Help: What is Health Connect? (em inglês)"
    url: https://support.google.com/googlehealth/answer/14506680?hl=en
  - title: "Google Health Help: How do I use Apple Health with the Google Health app? (em inglês)"
    url: https://support.google.com/googlehealth/answer/17037331?hl=en
faq:
  - q: "Posso importar o histórico de sono e passos da Fitbit para o Garmin Connect?"
    a: "Os passos, sim; o sono, não. A importação da Fitbit no Garmin Connect aceita totais diários de passos, distância, calorias, minutos ativos e lanços de escadas, e o peso, o IMC e a gordura corporal, a partir de ficheiros CSV. Não inclui o sono nem a frequência cardíaca, e não processa dados minuto a minuto."
  - q: "Posso usar a Fitbit e o Garmin ao mesmo tempo?"
    a: "Sim, mas os dois contam passos. No OpenValens, num dia com passos do armazenamento de saúde do telemóvel, contam esses passos para o dia inteiro e os passos do relógio ficam de lado, por isso os mesmos passos não são somados duas vezes."
  - q: "O OpenValens precisa do Garmin Connect?"
    a: "Não. Muitos relógios Garmin sincronizam diretamente com a aplicação OpenValens por Bluetooth, sem conta Garmin. Também pode manter o Garmin Connect e deixá-lo partilhar dados através do Apple Health ou do Health Connect."
---

O Garmin Connect consegue importar parte do histórico da Fitbit, mas não
todo. Em dezembro de 2026, a importação da Fitbit no Garmin Connect aceita
**totais diários** de passos, distância, calorias, minutos ativos e lanços de
escadas, e ainda o **peso, o IMC e a gordura corporal**, a partir de ficheiros
CSV, e os treinos com GPS como ficheiros TCX. Não aceita o **sono nem a
frequência cardíaca**, e espera o formato CSV da própria Fitbit, por isso os
ficheiros do Google Takeout, em que agora vêm os seus dados Fitbit, podem ter
de ser ajustados primeiro. Para guardar tudo: **exporte primeiro da Google**,
**importe o que a Garmin aceita**, se o quiser lá, e **mantenha um só
histórico noutro sítio** para o resto. Esta página explica cada passo e diz
com clareza o que cada um deixa para trás.

## O que o Garmin Connect consegue importar da Fitbit

Segundo as páginas de ajuda da Garmin, verificadas a 19 de dezembro de 2026
([importação da Fitbit](https://support.garmin.com/en-US/?faq=HfJ4xPchdD3cmZ2qtDpOR8),
[carregamento manual](https://support.garmin.com/en-US/?faq=Ht3ZP52Kju075uKvqTqu99),
em inglês):

| Dados da Fitbit                                                         | No Garmin Connect                                                                         |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Passos, distância, calorias, minutos ativos e lanços de escadas diários | Sim, a partir de um CSV com totais diários. Os minutos ativos passam a Intensity Minutes. |
| Peso, IMC, gordura corporal                                             | Sim, a partir de um CSV                                                                   |
| Treinos com GPS                                                         | Sim, como ficheiros TCX (o Garmin Connect também aceita FIT e GPX)                        |
| Sono                                                                    | Não consta da lista                                                                       |
| Frequência cardíaca, incluindo em repouso                               | Não consta da lista                                                                       |
| Dados minuto a minuto                                                   | Não: a Garmin diz que "não podem ser processados"                                         |

As indicações da Garmin para a importação de CSV:

- A primeira linha de cada ficheiro tem de ser **Activities** (para dados de
  atividade) ou **Body** (para o peso e a gordura corporal), sozinha, sem
  vírgulas nem aspas.
- Cada linha tem de ser o total de um dia, com o mesmo formato de data em
  todo o ficheiro.
- As datas que já têm dados Garmin têm prioridade, e os duplicados podem
  fazer falhar a importação. Importe menos de 10 ficheiros de cada vez; o
  processamento pode demorar até 24 horas.

Os passos da Garmin partem da exportação CSV da própria Fitbit. Essa
exportação estava no site da Fitbit, para contas com login Fitbit, e esses
logins deixaram de funcionar a 19 de maio de 2026
([Google Health Help](https://support.google.com/googlehealth/answer/14237024?hl=en),
em inglês). Para a maioria das pessoas, o Google Takeout é agora a única
exportação completa, e a Garmin não descreve como importá-lo, por isso
confirme que cada ficheiro tem uma linha por dia e acrescente a linha de
cabeçalho antes de tentar.

## 1. Exporte primeiro da Google

1. No [Google Takeout](https://takeout.google.com), deixe **Google Health**
   selecionado e crie uma exportação em ZIP. Um ficheiro grande pode demorar
   até alguns dias
   ([Google Health Help](https://support.google.com/googlehealth/answer/14236615?hl=en),
   em inglês).
2. Para cada treino com GPS que quiser no Garmin Connect, abra-o no separador
   **Fitness** da aplicação Google Health, toque em **More** e depois em
   **Export**, e guarde o ficheiro TCX.

O [guia de exportação da Fitbit](/export/fitbit) (em inglês) tem os passos
completos. Guarde o ZIP do Takeout mesmo depois de mudar: é a única cópia
completa dos seus anos de Fitbit.

## 2. Importe para o Garmin Connect (opcional)

No site do Garmin Connect: selecione o ícone da nuvem com a seta para cima,
**Import Data**, **Browse**, escolha os ficheiros e depois **Import Data**.
Nos ficheiros CSV, escolha as unidades que usava na Fitbit; importar de novo
com outras unidades substitui a importação anterior
([Garmin Support](https://support.garmin.com/en-US/?faq=HfJ4xPchdD3cmZ2qtDpOR8),
em inglês). Os dados importados podem aparecer com um dia de diferença se o
fuso horário do ficheiro for diferente do da sua conta Garmin Connect.

## 3. Mantenha um só histórico dos dois relógios

Um registo de saúde pessoal pode guardar o fim dos seus anos de Fitbit e o
início dos anos de Garmin no mesmo sítio. Com o OpenValens, em dezembro de
2026:

1. **Antes de deixar de usar a Fitbit,** deixe a aplicação Google Health
   escrever no armazenamento de saúde do telemóvel: o Health Connect no
   Android
   ([Google Health Help](https://support.google.com/googlehealth/answer/14506680?hl=en))
   ou o Apple Health no iPhone
   ([Google Health Help](https://support.google.com/googlehealth/answer/17037331?hl=en)).
   Depois instale a aplicação OpenValens e autorize-a a ler esse
   armazenamento em **Definições → Dados de saúde**. Lê os passos, a
   frequência cardíaca, o sono, o peso e os treinos: os últimos 30 dias do
   Health Connect na primeira sincronização, ou todo o histórico desses tipos
   no Apple Health.
2. **Quando o Garmin chegar,** ligue-o na aplicação OpenValens em
   **Definições → Dispositivos → Procurar dispositivo próximo**. 157 modelos
   Garmin sincronizam por Bluetooth no iPhone e 181 no Android, sem conta
   Garmin; a [página da Garmin](/pt/devices/garmin) lista cada um. O relógio
   envia passos, frequência cardíaca, sono, variabilidade da frequência
   cardíaca, oxigénio no sangue, frequência respiratória, frequência cardíaca
   em repouso e treinos.
3. **Ou mantenha também o Garmin Connect.** O Garmin Connect pode partilhar
   passos, frequência cardíaca, sono, peso e treinos com o Apple Health e com
   o Health Connect, e o OpenValens lê-os daí. A Garmin diz que as duas
   transferências são num só sentido
   ([Apple Health](https://support.garmin.com/en-US/?faq=lK5FPB9iPF5PXFkIpFlFPA),
   [Health Connect](https://support.garmin.com/en-US/?faq=JToBEy0jfe6pIygark2Ui5),
   em inglês).

O registo fica com as suas análises, a alimentação e as medidas corporais ao
lado dos dados dos dois relógios, e pode exportar tudo em JSON ou CSV.

## Limites, com franqueza

- **O histórico Fitbit mais antigo fica no ficheiro do Takeout.** O OpenValens
  ainda não importa o ficheiro do Takeout nem ficheiros TCX, e o Health
  Connect só lhe dá os últimos 30 dias na primeira sincronização.
- **Sem Fitbit por Bluetooth.** O OpenValens não sincroniza diretamente
  nenhum modelo Fitbit nem Pixel Watch.
- **A sincronização direta por Bluetooth é experimental.** Funciona com a
  aplicação aberta. Se o relógio recusar a ligação, feche as outras
  aplicações ligadas a ele, como o Garmin Connect, e sincronize de novo.
- **As pontuações da Garmin ficam no Garmin Connect.** O Body Battery e o
  Training Readiness não passam para o OpenValens.
- **Os passos contam uma vez.** Nos dias em que o armazenamento de saúde do
  telemóvel também envia passos, o OpenValens conta esses para o dia inteiro e
  deixa de lado os passos do relógio.
