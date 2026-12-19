---
title: "Body Battery, prontidão e recuperação: as pontuações explicadas"
description: "De que são feitos o Body Battery e o Training Readiness da Garmin, o Readiness da Oura, o Recovery da WHOOP e a prontidão da Google, e porque ficam na marca."
updated: 2026-12-19
reviewed: OpenValens team
category: wearables
translationKey: readiness-scores
related:
  - garmin-hrv-status
  - hrv-by-age
  - resting-heart-rate
  - garmin-connect-plus
  - wearable-metrics
sources:
  - title: "Garmin: Body Battery Energy Monitoring (em inglês)"
    url: https://www.garmin.com/en-US/garmin-technology/health-science/body-battery/
  - title: "Garmin Forerunner 965 Owner's Manual: Body Battery (em inglês)"
    url: https://www8.garmin.com/manuals/webhelp/GUID-0221611A-992D-495E-8DED-1DD448F7A066/EN-US/GUID-87E1392B-2C55-40B7-A1FF-3AB9252DA0A0.html
  - title: "Garmin: Training Readiness (em inglês)"
    url: https://www.garmin.com/en-US/garmin-technology/running-science/physiological-measurements/training-readiness/
  - title: "Garmin Forerunner 965 Owner's Manual: Training Readiness (em inglês)"
    url: https://www8.garmin.com/manuals/webhelp/GUID-0221611A-992D-495E-8DED-1DD448F7A066/EN-US/GUID-C21BE0C8-A08E-4DA1-B6C6-2E0E2DDDB372.html
  - title: "Garmin: Sleep Tracking (em inglês)"
    url: https://www.garmin.com/en-US/garmin-technology/health-science/sleep-tracking/
  - title: "Oura Member Care: Readiness Score (em inglês)"
    url: https://support.ouraring.com/hc/en-us/articles/360025589793-Readiness-Score
  - title: "WHOOP: How Does WHOOP Recovery Work?, 30 de março de 2022 (em inglês)"
    url: https://www.whoop.com/us/en/thelocker/how-does-whoop-recovery-work-101/
  - title: "Google Health Help: Understanding your readiness score in the Google Health app (em inglês)"
    url: https://support.google.com/fitbit/answer/14236710
  - title: "WHOOP Support: Apple Health Integration (em inglês)"
    url: https://support.whoop.com/s/article/Apple-Health-Integration
  - title: "Oura Member Care: Apple Health Integration (em inglês)"
    url: https://support.ouraring.com/hc/en-us/articles/360025438734-Apple-Health
  - title: "Android Central: Here's everything Garmin will and won't share with Google Health Connect, 30 de junho de 2025 (em inglês)"
    url: https://www.androidcentral.com/wearables/garmin/heres-everything-garmin-will-and-wont-share-with-google-health-connect
  - title: "Doherty C et al. Associations of Google Pixel Watch 3 Daily Readiness with Autonomic Physiology and Self-Reported Wellness: An Exploratory 14-Day Repeated-Measures Study. Sensors. 2026;26:7105 (em inglês)"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13807645/
faq:
  - q: "Em que se baseia o Body Battery da Garmin?"
    a: "A Garmin diz que junta frequência cardíaca, variabilidade da frequência cardíaca, stress, qualidade do sono e atividade num nível de energia de reserva de 5 a 100. O stress e a atividade gastam-no; o descanso e o sono carregam-no."
  - q: "O Body Battery é o mesmo que o Training Readiness?"
    a: "Não. O Body Battery é um indicador de energia que muda ao longo do dia. O Training Readiness é uma pontuação diária de 1 a 100 feita sobretudo a partir do sono da última noite e da recuperação que os treinos recentes ainda pedem, mais o HRV status, a carga de treino, o stress e o sono dos dias anteriores."
  - q: "Posso ver a prontidão da Oura ou a recuperação da WHOOP no Apple Health ou noutra aplicação?"
    a: "Não pelas exportações das próprias marcas, em dezembro de 2026: as integrações da Oura e da WHOOP com o Apple Health não enviam estas pontuações. São cálculos das marcas e ficam nas suas aplicações."
  - q: "Estas pontuações estão validadas?"
    a: "Não encontrámos nenhum estudo revisto por pares que valide qualquer uma destas pontuações como um todo. Os estudos validaram alguns dos dados de entrada, como a frequência cardíaca e a VFC noturnas, em alguns dispositivos."
---

O Body Battery e o Training Readiness da Garmin, o Readiness Score da Oura, o
Recovery da WHOOP e a pontuação de prontidão da Google são, cada um, uma
fórmula própria da marca, feita a partir de algumas medidas noturnas e
diárias: sobretudo a variabilidade da frequência cardíaca (VFC), a
frequência cardíaca em repouso, o sono e a atividade ou o stress recentes. As
marcas publicam os dados de entrada mas não as fórmulas, e não encontrámos
nenhum estudo revisto por pares que valide qualquer uma das pontuações como
um todo. Como são cálculos proprietários, ficam na aplicação da marca; o que
pode passar para outras aplicações são as medidas em que assentam.

## De que é feita cada pontuação

Confirmado nas páginas de cada marca na data acima. Todas as fontes estão em
inglês.

| Pontuação                    | Escala e faixas                                                                          | Feita a partir de, segundo a marca                                                                                                                                                           |
| ---------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Garmin Body Battery          | 5 a 100 de "energia de reserva": 76–100 alta, 51–75 média, 26–50 baixa, 5–25 muito baixa | VFC, nível de stress, qualidade do sono e atividade ([manual][bb-manual]); frequência cardíaca, VFC e dados de movimento ([Garmin][bb])                                                      |
| Garmin Training Readiness    | 1 a 100: Prime 95–100, High 75–94, Moderate 50–74, Low 25–49, Poor 1–24                  | Pontuação de sono, tempo de recuperação, HRV status, carga aguda, histórico de sono (3 noites) e de stress (3 dias) ([manual][tr-manual]; [Garmin][tr])                                      |
| Pontuação de sono da Garmin  | 0 a 100                                                                                  | Duração do sono face às recomendações por idade, fases do sono, stress, agitação e tempo acordado ([Garmin][sleep])                                                                          |
| Oura Readiness               | 0 a 100: 85–100 ótimo, 70–84 bom, 60–69 razoável, 0–59 merece atenção                    | Recuperação (equilíbrio da VFC, frequência em repouso, tempo em estado de recuperação), sono e equilíbrio do corpo (temperatura, frequência respiratória, respiração noturna) ([Oura][oura]) |
| WHOOP Recovery               | 1 a 99%: verde 67–99, amarelo 34–66, vermelho 1–33                                       | VFC, frequência em repouso, desempenho do sono e frequência respiratória, mais o oxigénio no sangue e a temperatura da pele ([WHOOP, 2022][whoop])                                           |
| Prontidão da Google (Fitbit) | Alta 65 ou mais, moderada 30–64, baixa 29 ou menos                                       | VFC, sono recente e frequência em repouso; a Google retirou a componente de atividade ([Google][google])                                                                                     |

[bb]: https://www.garmin.com/en-US/garmin-technology/health-science/body-battery/
[bb-manual]: https://www8.garmin.com/manuals/webhelp/GUID-0221611A-992D-495E-8DED-1DD448F7A066/EN-US/GUID-87E1392B-2C55-40B7-A1FF-3AB9252DA0A0.html
[tr]: https://www.garmin.com/en-US/garmin-technology/running-science/physiological-measurements/training-readiness/
[tr-manual]: https://www8.garmin.com/manuals/webhelp/GUID-0221611A-992D-495E-8DED-1DD448F7A066/EN-US/GUID-C21BE0C8-A08E-4DA1-B6C6-2E0E2DDDB372.html
[sleep]: https://www.garmin.com/en-US/garmin-technology/health-science/sleep-tracking/
[oura]: https://support.ouraring.com/hc/en-us/articles/360025589793-Readiness-Score
[whoop]: https://www.whoop.com/us/en/thelocker/how-does-whoop-recovery-work-101/
[google]: https://support.google.com/fitbit/answer/14236710

As marcas mudam as fórmulas. A página da Oura, por exemplo, diz que a
atividade do dia anterior, o equilíbrio da atividade e o equilíbrio do sono
já não contam para o Readiness. Uma pontuação do ano passado pode não ser
feita da mesma forma que a de hoje.

## Body Battery e Training Readiness

Ambos são da Garmin e respondem a perguntas diferentes:

- O **Body Battery** é um indicador que muda ao longo do dia. A Garmin diz
  que o stress e a atividade o gastam, que o descanso e o sono o carregam, e
  que a doença, o álcool e o stress acumulado o podem impedir de carregar
  totalmente durante a noite
  ([Garmin](https://www.garmin.com/en-US/garmin-technology/health-science/body-battery/)).
- O **Training Readiness** é definido todas as manhãs. A Garmin diz que os
  seus fatores principais são o sono da última noite e a recuperação que os
  treinos recentes ainda pedem, e depois a carga de treino, o HRV status, o
  stress recente e o sono anterior
  ([Garmin](https://www.garmin.com/en-US/garmin-technology/running-science/physiological-measurements/training-readiness/)).

Um Body Battery baixo depois de um dia longo e cheio, e um Training Readiness
alto na manhã seguinte, depois de uma boa noite, não são uma contradição.

## Até que ponto confiar nelas

- **Não encontrámos validação das pontuações como um todo.** Um estudo de
  2026 sobre a pontuação de prontidão do Pixel Watch 3 disse que os seus
  resultados não validam a pontuação composta
  ([Doherty et al., 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13807645/), em inglês).
- **Alguns dados de entrada estão validados em alguns dispositivos.** A VFC
  e a frequência em repouso noturnas concordaram de perto com o
  eletrocardiograma em vários dispositivos recentes num estudo de 2025; veja
  [VFC por idade, e porque diferem as marcas](/pt/learn/wearables/vfc-por-idade-garmin-oura-whoop-apple-watch).
  As fases do sono são muito menos precisas; veja
  [precisão das fases do sono por dispositivo](/pt/learn/wearables/precisao-das-fases-do-sono-por-dispositivo).
- **As pontuações de marcas diferentes não se comparam.** Um 70 de uma marca
  e um 70 de outra são feitos de forma diferente.

Use uma pontuação como resumo das suas próprias noites recentes. Se se sente
mal, uma pontuação alta não quer dizer que está bem; e se uma pontuação baixa
vier repetidamente com sintomas, fale com um médico.

## Porque não passam de uma aplicação para outra

Cada pontuação é calculada na aplicação da marca, com os seus dados e a sua
fórmula. As exportações das marcas para os repositórios de saúde do
telemóvel deixam-nas de fora, na data acima:

- A **Oura** envia para o Apple Health a frequência cardíaca, a frequência
  respiratória, o sono com fases, os passos, os treinos e mais, mas não o
  Readiness nem a VFC
  ([Oura](https://support.ouraring.com/hc/en-us/articles/360025438734-Apple-Health), em inglês).
- A **WHOOP** envia para o Apple Health os treinos, a frequência cardíaca, o
  sono, a frequência em repouso, a frequência respiratória, o oxigénio no
  sangue e os passos, mas não o Recovery, e diz que não exporta a VFC
  ([WHOOP](https://support.whoop.com/s/article/Apple-Health-Integration), em inglês).
- A **Garmin** partilha com o Health Connect os passos, a frequência
  cardíaca, o sono, o peso e os treinos, mas não o Body Battery, a carga de
  treino nem o HRV status, como
  [noticiou o Android Central](https://www.androidcentral.com/wearables/garmin/heres-everything-garmin-will-and-wont-share-with-google-health-connect)
  a 30 de junho de 2025 (em inglês).

Por isso, outra aplicação pode mostrar o sono e a frequência cardíaca destes
dispositivos, mas não as suas pontuações, e não as pode recriar sem a
fórmula.

## No OpenValens

O OpenValens não mostra as pontuações da Garmin, da Oura nem da WHOOP.
Guarda os registos em que assentam, tal como um dispositivo os sincroniza.
Um [relógio Garmin](/pt/devices/garmin) sincronizado por Bluetooth traz
passos, frequência cardíaca, sono com fases, VFC noturna, frequência
cardíaca em repouso, SpO₂, frequência respiratória e treinos, sem conta
Garmin; do Apple Health e do Health Connect, a aplicação lê passos,
frequência cardíaca, sono, treinos, peso e mais.

A página Pontuações tem um **índice de prontidão experimental** do próprio
OpenValens. Compara o seu sono, frequência em repouso, VFC e carga de
atividade recentes, e, se quiser, a forma como avaliou o seu humor, com a sua
própria mediana dos 28 dias anteriores, e mostra como foi calculada cada
parte. Não foi validado e não se compara com a pontuação de nenhuma marca.
Para a linha de base da VFC da Garmin, veja
[Garmin HRV Status explicado](/pt/learn/wearables/garmin-hrv-status-explicado).
