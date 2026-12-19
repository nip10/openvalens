---
title: "Variabilidade da frequência cardíaca por idade, e porque diferem Garmin, Oura, WHOOP e Apple Watch"
description: "Como a VFC muda com a idade nos estudos publicados, e porque o número de cada marca difere: RMSSD ou SDNN, noite inteira ou leituras soltas, e a média usada."
updated: 2026-12-19
reviewed: OpenValens team
category: wearables
translationKey: hrv-by-age
related:
  - garmin-hrv-status
  - wearables-disagree
  - readiness-scores
  - wearable-metrics
sources:
  - title: "Shaffer F, Ginsberg JP. An Overview of Heart Rate Variability Metrics and Norms. Front Public Health. 2017;5:258 (em inglês)"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/
  - title: "Voss A et al. Short-Term Heart Rate Variability—Influence of Gender and Age in Healthy Subjects. PLoS One. 2015;10(3):e0118308 (em inglês)"
    url: https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118308
  - title: "Natarajan A et al. Heart rate variability with photoplethysmography in 8 million individuals: a cross-sectional study. Lancet Digit Health. 2020;2:e650–e657 (em inglês)"
    url: https://doi.org/10.1016/S2589-7500%2820%2930246-6
  - title: "Umetani K et al. Twenty-four hour time domain heart rate variability and heart rate: relations to age and gender over nine decades. J Am Coll Cardiol. 1998;31:593–601 (em inglês)"
    url: https://doi.org/10.1016/S0735-1097%2897%2900554-8
  - title: "Buchheit M. Monitoring training status with HR measures: do all roads lead to Rome? Front Physiol. 2014;5:73 (em inglês)"
    url: https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2014.00073/full
  - title: "Pietilä J et al. Acute Effect of Alcohol Intake on Cardiovascular Autonomic Regulation During the First Hours of Sleep in a Large Real-World Sample of Finnish Employees: Observational Study. JMIR Ment Health. 2018;5(1):e23 (em inglês)"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC5878366/
  - title: "Miller DJ, Sargent C, Roach GD. A Validation of Six Wearable Devices for Estimating Sleep, Heart Rate and Heart Rate Variability in Healthy Adults. Sensors. 2022;22(16):6317 (em inglês)"
    url: https://www.mdpi.com/1424-8220/22/16/6317
  - title: "Dial MB et al. Validation of nocturnal resting heart rate and heart rate variability in consumer wearables. Physiol Rep. 2025;13(16) (em inglês)"
    url: https://doi.org/10.14814/phy2.70527
  - title: "Garmin: HRV Status (em inglês)"
    url: https://www.garmin.com/en-US/garmin-technology/health-science/hrv-status/
  - title: "Oura Member Care: Heart Rate Variability (em inglês)"
    url: https://support.ouraring.com/hc/en-us/articles/360025441974
  - title: "WHOOP Developer Platform: Recovery (em inglês)"
    url: https://developer.whoop.com/docs/developing/user-data/recovery
  - title: "WHOOP Community: HRV extreme spikes, resposta do responsável de ciência de dados da WHOOP, 13 de agosto de 2025 (em inglês)"
    url: https://community.whoop.com/t/hrv-extreme-spikes/6472/31
  - title: "Apple Developer: heartRateVariabilitySDNN (em inglês)"
    url: https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifier/heartratevariabilitysdnn
  - title: "Apple Support: Monitor your heart rate with Apple Watch (em inglês)"
    url: https://support.apple.com/en-us/120277
  - title: "Google Health API: Vitals data types (em inglês)"
    url: https://developers.google.com/health/data-types/vitals
faq:
  - q: "Qual é uma boa VFC para a minha idade?"
    a: "Não há um número único. Num grande estudo com eletrocardiogramas de 5 minutos feitos de dia, o RMSSD médio desceu de cerca de 40 ms aos 25–34 anos para cerca de 19 ms aos 65–74, com grande dispersão em todas as idades. Um relógio mede de outra forma, durante a noite, por isso os seus números não encaixam nessas tabelas. O seu próprio intervalo habitual, no mesmo dispositivo, é a melhor comparação."
  - q: "Porque é que a VFC do meu Apple Watch é mais baixa do que a do Oura de um amigo?"
    a: "Podem não medir a mesma coisa. O Apple Health guarda a VFC como SDNN, a partir de leituras curtas feitas quando está quieto; o Oura faz a média de amostras de cinco minutos ao longo de toda a noite. Os dois números estão em escalas diferentes e não se comparam diretamente."
  - q: "Porque é que a maioria dos dispositivos mede a VFC durante o sono?"
    a: "A dormir está deitado e quieto, por isso o movimento, a postura, a comida e a conversa não afetam a leitura, e todas as noites são medidas em condições parecidas. As leituras soltas durante o dia variam mais com o que estava a fazer nesse momento."
  - q: "Devo preocupar-me se a minha VFC descer?"
    a: "Uma noite baixa é comum, por exemplo depois de álcool, de um treino duro ou de dormir mal. Uma mudança duradoura em relação ao seu intervalo habitual merece atenção; se vier com sintomas ou o preocupar, fale com um médico."
---

A variabilidade da frequência cardíaca (VFC, em inglês HRV) desce em geral
com a idade: nos estudos publicados, os valores médios de pessoas na casa dos
sessenta são cerca de metade dos de pessoas na casa dos vinte. Mas o número
de VFC de um Garmin, de um anel Oura, de uma banda WHOOP ou de um Apple Watch
não se pode colocar nessas tabelas, nem comparar entre si, porque cada marca
mede algo ligeiramente diferente: outra fórmula (RMSSD ou SDNN), noutro
momento (a noite toda ou algumas leituras soltas) e com outra forma de fazer
a média. Compare o seu número com o seu próprio intervalo habitual, no mesmo
dispositivo.

## O que é a VFC

A VFC é a variação do tempo entre batimentos cardíacos, em milissegundos. Há
duas fórmulas comuns
([Shaffer e Ginsberg, 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/), em inglês):

- **RMSSD**, a raiz quadrada da média das diferenças sucessivas entre
  batimentos, ao quadrado. Reflete sobretudo o lado vagal do sistema nervoso
  (o de "repouso e digestão") e é a medida habitual em registos curtos.
- **SDNN**, o desvio-padrão dos intervalos entre batimentos normais. Para ele
  contribuem os dois ramos do sistema nervoso, o seu valor depende da duração
  do registo, e os seus valores de referência médicos vêm de registos de 24
  horas.

A mesma revisão cita as normas da área para dizer que não se devem comparar
valores de SDNN de registos com durações diferentes, e que as normas de 24
horas, de curta e de ultracurta duração "não são intercambiáveis". Um
dispositivo vestível usa também um sensor ótico (PPG), não um
eletrocardiograma, por isso, em rigor, lê a variabilidade do **pulso**, como
a própria Garmin nota na sua
[página sobre o HRV Status](https://www.garmin.com/en-US/garmin-technology/health-science/hrv-status/) (em inglês).

## Como mede cada marca

Confirmado na documentação de cada marca na data acima. Todas as fontes
estão em inglês.

| Marca           | Fórmula                                                                                           | Quando mede                                                                                                                    | O número que vê                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Garmin          | A página descreve o RMSSD como "uma medida estatística padrão da VFC"; não diz qual usa o relógio | Continuamente durante o sono, em janelas de 5 minutos ([Garmin][garmin])                                                       | A média da noite; o HRV Status compara a sua média de 7 dias com uma linha de base pessoal     |
| Oura            | Não é indicada na página de ajuda                                                                 | "Só durante o sono", em amostras de cinco minutos ([Oura][oura])                                                               | A média de todas as amostras de cinco minutos da noite; mostra também a amostra mais alta      |
| WHOOP           | RMSSD (`hrv_rmssd_milli` na sua API, [WHOOP][whoop-api])                                          | Janelas de 5 minutos sobrepostas ao longo do sono, sem os períodos acordado ([WHOOP, 2025][whoop-forum])                       | Uma média ponderada, com mais peso no provável sono de ondas lentas e na parte final da noite  |
| Apple Watch     | SDNN ([Apple Developer][apple-dev])                                                               | Leituras curtas "quando está quieto", por isso o número de leituras varia com a sua atividade ([Apple Support][apple-support]) | Leituras individuais no Apple Health; os Series 12 e Ultra 4 mostram também uma "Recovery HRV" |
| Fitbit e Google | RMSSD ([Google][google])                                                                          | Janelas de 5 minutos durante o sono principal, que tem de durar pelo menos 3 horas                                             | A mediana das janelas da noite, não a média                                                    |

[garmin]: https://www.garmin.com/en-US/garmin-technology/health-science/hrv-status/
[oura]: https://support.ouraring.com/hc/en-us/articles/360025441974
[whoop-api]: https://developer.whoop.com/docs/developing/user-data/recovery
[whoop-forum]: https://community.whoop.com/t/hrv-extreme-spikes/6472/31
[apple-dev]: https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifier/heartratevariabilitysdnn
[apple-support]: https://support.apple.com/en-us/120277
[google]: https://developers.google.com/health/data-types/vitals

O método da WHOOP vem de uma resposta de 2025 do seu responsável de ciência
de dados, no fórum da própria WHOOP, que disse estar desatualizada uma
descrição antiga (VFC calculada só no último período de sono de ondas
lentas). Não conseguimos abrir as páginas de ajuda da WHOOP para o confirmar
aí.

## Porque diferem os números

1. **Fórmula.** SDNN e RMSSD são estatísticas diferentes. Um valor de Apple
   Watch e um de Oura não são duas leituras da mesma coisa.
2. **Momento.** As médias da noite inteira são feitas deitado e quieto. As
   leituras soltas durante o dia dependem da postura, do movimento, da
   comida, da cafeína e do stress desse momento.
3. **Média.** A média, a mediana e uma média ponderada da mesma noite dão
   resultados diferentes, e a janela de 5 minutos mais alta da noite é
   ainda mais alta.
4. **Sensor e filtragem.** Cada marca filtra os batimentos com ruído à sua
   maneira. Num estudo de laboratório de 2022, o que mais pesou foi a janela
   de medição: o Garmin testado fazia uma leitura de 3 minutos antes de
   apagar a luz, ainda acordado, e concordou mal com o eletrocardiograma
   (ICC 0,24), enquanto a WHOOP, que enviava os dados batimento a batimento
   da noite inteira, concordou quase na perfeição (ICC 0,99)
   ([Miller et al., 2022](https://www.mdpi.com/1424-8220/22/16/6317), em inglês).
5. **Modelo e ano.** Um estudo de 2025 com 536 noites encontrou uma
   concordância com o eletrocardiograma, na VFC noturna, de 0,99 no Oura Gen
   4, 0,97 no Oura Gen 3, 0,94 na WHOOP 4.0, 0,87 no Garmin Fenix 6 e 0,82
   no Polar Grit X Pro ([Dial et al., 2025](https://doi.org/10.14814/phy2.70527), em inglês).
   O estudo foi pequeno, com 13 adultos, e os dispositivos foram entretanto
   atualizados.

## VFC e idade nos estudos publicados

Estes valores vêm de registos de investigação, sobretudo eletrocardiogramas
curtos feitos deitado, por isso não são objetivos e não correspondem ao valor
noturno de um relógio.

| Idade | Mulheres, RMSSD (média ± DP) | Homens, RMSSD (média ± DP) |
| ----- | ---------------------------- | -------------------------- |
| 25–34 | 42,9 ± 22,8 ms               | 39,7 ± 19,9 ms             |
| 35–44 | 35,4 ± 18,5 ms               | 32,0 ± 16,5 ms             |
| 45–54 | 26,3 ± 13,6 ms               | 23,0 ± 10,9 ms             |
| 55–64 | 21,4 ± 11,9 ms               | 19,9 ± 11,1 ms             |
| 65–74 | 19,1 ± 11,8 ms               | 19,1 ± 10,7 ms             |

Fonte: 1906 adultos saudáveis da coorte alemã KORA S4, eletrocardiograma de 5
minutos em decúbito
([Voss et al., 2015](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118308), em inglês).
As diferenças entre mulheres e homens não foram significativas em nenhuma
idade, e os desvios-padrão grandes mostram como as pessoas saudáveis variam.

Outros estudos apontam no mesmo sentido:

- Em 260 pessoas dos 10 aos 99 anos com registos de 24 horas, o RMSSD desceu
  para 47% do valor da segunda década de vida até à sexta década, e depois
  estabilizou ([Umetani et al., 1998](https://doi.org/10.1016/S0735-1097%2897%2900554-8), em inglês).
- Em 8,2 milhões de utilizadores de Fitbit, as medidas de VFC desceram com a
  idade, e o RMSSD, ao contrário de outras medidas, não mostrou uma diferença
  clara entre sexos ([Natarajan et al., 2020](https://doi.org/10.1016/S2589-7500%2820%2930246-6), em inglês).
- Uma revisão de 2010 juntou estudos de curta duração com um RMSSD médio de
  42 ms (DP 15), e médias de estudo entre 19 e 75 ms, segundo o resumo de
  [Shaffer e Ginsberg (2017)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/) (em inglês).

## Ler a sua própria VFC

- **Use um só dispositivo e a sua própria média.** A VFC muda muito de dia
  para dia: uma revisão de 2014 indica uma variação diária de 10% a 20% no
  logaritmo do RMSSD, e concluiu que médias de pelo menos 3 a 4 dias se
  relacionam melhor com o estado dos atletas do que leituras isoladas
  ([Buchheit, 2014](https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2014.00073/full), em inglês).
- **Procure mudanças duradouras, não uma noite.** O álcool, o treino duro,
  dormir mal e a doença podem fazer descer a VFC de uma noite. Em 4098 pessoas, o
  RMSSD nas primeiras horas de sono foi 2,0 ms mais baixo depois de uma dose
  pequena de álcool, 5,7 ms depois de uma moderada e 12,9 ms depois de uma
  elevada ([Pietilä et al., 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5878366/), em inglês);
  veja mais em
  [frequência cardíaca em repouso](/pt/learn/wearables/frequencia-cardiaca-em-repouso-tendencias).
- **Não troque de dispositivo a meio de uma tendência.** Um relógio novo pode
  mudar o seu número sem que nada mude em si.
- Se uma mudança vier com sintomas, ou o preocupar, fale com um médico.

O sistema de linha de base da Garmin está explicado em
[Garmin HRV Status explicado](/pt/learn/wearables/garmin-hrv-status-explicado).

## No OpenValens

A página Sinais vitais mostra a VFC noturna e a sua tendência quando os seus
registos a incluem. Hoje isso é a VFC de cada noite que um relógio
[Garmin](/pt/devices/garmin) guarda, sincronizado por Bluetooth, e, num
servidor cujo operador configurou uma ligação direta à Oura, WHOOP, Polar ou
Google, a VFC noturna dessa conta. A aplicação ainda não lê a VFC do Apple
Health nem do Health Connect. Guarda cada valor tal como o dispositivo o
registou e não converte SDNN em RMSSD, o que não é possível.
