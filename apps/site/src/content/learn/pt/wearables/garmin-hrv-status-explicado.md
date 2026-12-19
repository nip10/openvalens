---
title: "Garmin HRV Status explicado: linha de base, equilibrado e desequilibrado"
description: "O que o HRV Status da Garmin mede durante a noite, como funciona a linha de base de três semanas, o que querem dizer os estados e o que não sai da Garmin."
updated: 2026-12-19
reviewed: OpenValens team
category: wearables
translationKey: garmin-hrv-status
related:
  - hrv-by-age
  - readiness-scores
  - garmin-connect-plus
  - wearable-metrics
sources:
  - title: "Garmin: HRV Status (em inglês)"
    url: https://www.garmin.com/en-US/garmin-technology/health-science/hrv-status/
  - title: "Garmin vívoactive 5 Owner's Manual: Heart Rate Variability Status (em inglês)"
    url: https://www8.garmin.com/manuals/webhelp/GUID-5D183A14-BB43-4A9B-B441-5F824214CE40/EN-US/GUID-9282196F-D969-404D-B678-F48A13D8D0CB.html
  - title: "Shaffer F, Ginsberg JP. An Overview of Heart Rate Variability Metrics and Norms. Front Public Health. 2017;5:258 (em inglês)"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/
  - title: "Buchheit M. Monitoring training status with HR measures: do all roads lead to Rome? Front Physiol. 2014;5:73 (em inglês)"
    url: https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2014.00073/full
  - title: "Dial MB et al. Validation of nocturnal resting heart rate and heart rate variability in consumer wearables. Physiol Rep. 2025;13(16) (em inglês)"
    url: https://doi.org/10.14814/phy2.70527
  - title: "Android Central: Here's everything Garmin will and won't share with Google Health Connect, 30 de junho de 2025 (em inglês)"
    url: https://www.androidcentral.com/wearables/garmin/heres-everything-garmin-will-and-wont-share-with-google-health-connect
faq:
  - q: "Qual é um bom HRV Status na Garmin?"
    a: "A Garmin chama-lhe Balanced (equilibrado) quando a sua média de 7 dias da VFC noturna fica dentro da sua própria linha de base. A linha de base é pessoal, por isso 35 ms equilibrados numa pessoa e 70 ms equilibrados noutra são ambos equilibrados."
  - q: "Porque é que o meu Garmin diz Unbalanced quando a minha VFC está alta?"
    a: "Unbalanced (desequilibrado) quer dizer que a sua média de 7 dias está fora da linha de base, acima ou abaixo. A página da Garmin nota que uma VFC invulgarmente alta pode acompanhar uma sobrecarga funcional do treino, e não só uma boa recuperação."
  - q: "Porque desapareceu o meu HRV Status, ou aparece sem estado?"
    a: "O relógio precisa de cerca de três semanas de uso durante a noite para definir a linha de base, e de noites recentes suficientes para fazer uma média de 7 dias. Noites em falta, ou um recomeço depois de mudar de dispositivo, podem deixá-lo sem estado."
  - q: "O HRV Status da Garmin passa para o Apple Health, o Health Connect ou o OpenValens?"
    a: "O estado e a linha de base ficam na aplicação da Garmin. O Android Central noticiou em 2025 que a Garmin não partilha o HRV status com o Health Connect. O OpenValens, sincronizado diretamente com um relógio Garmin, guarda a média de VFC de cada noite, não o estado."
---

O HRV Status da Garmin compara a média da sua variabilidade da frequência
cardíaca (VFC) noturna nos últimos 7 dias com uma linha de base construída a
partir das suas próprias semanas anteriores. Se a média de 7 dias estiver
dentro desse intervalo, o estado é **Balanced** (equilibrado); fora dele,
acima ou abaixo, **Unbalanced** (desequilibrado); muito abaixo, **Low**
(baixo); e se a própria linha de base estiver abaixo do que a Garmin
considera habitual para a sua idade, **Poor** (fraco). O número em
milissegundos só tem significado em relação à sua própria linha de base, não
à de outra pessoa.

## O que mede o relógio

Segundo a [Garmin](https://www.garmin.com/en-US/garmin-technology/health-science/hrv-status/)
(em inglês), os dispositivos compatíveis calculam a VFC continuamente enquanto
dorme. De manhã vê a média da noite, um gráfico da noite feito com janelas
de 5 minutos e o valor de 5 minutos mais alto. O sensor do pulso lê a
pulsação com luz, por isso, como diz a Garmin, o relógio mede tecnicamente a
variabilidade do pulso, que reflete a variabilidade da frequência cardíaca
neste uso.

A página da Garmin explica a VFC com o RMSSD, a raiz quadrada da média das
diferenças sucessivas entre batimentos, "uma medida estatística padrão da
VFC". Não diz expressamente que fórmula usa o relógio. O RMSSD reflete
sobretudo o lado vagal do sistema nervoso, o de "repouso e digestão"
([Shaffer e Ginsberg, 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/), em inglês).

## A linha de base

Tem de usar o relógio durante a noite **cerca de três semanas** antes de o
HRV Status ficar plenamente ativo. A Garmin diz que a análise pode depois
usar "alguns meses de dados" para afinar a linha de base. A linha de base é
um intervalo, por exemplo de 33 a 45 ms, e não um valor único
([Garmin](https://www.garmin.com/en-US/garmin-technology/health-science/hrv-status/);
[manual do vívoactive 5](https://www8.garmin.com/manuals/webhelp/GUID-5D183A14-BB43-4A9B-B441-5F824214CE40/EN-US/GUID-9282196F-D969-404D-B678-F48A13D8D0CB.html), em inglês).

A Garmin compara uma **média de 7 dias** com esse intervalo, e não só a
última noite. Isto segue o que diz a ciência do desporto: as leituras isoladas
têm muito ruído, e as médias de vários dias relacionam-se melhor com a forma
como a pessoa se está a adaptar
([Buchheit, 2014](https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2014.00073/full), em inglês).

## Os estados

| Estado     | Definição da Garmin                                                                                        |
| ---------- | ---------------------------------------------------------------------------------------------------------- |
| Balanced   | A sua média de 7 dias está dentro da linha de base                                                         |
| Unbalanced | A sua média de 7 dias está acima ou abaixo da linha de base                                                |
| Low        | A sua média de 7 dias está muito abaixo da linha de base                                                   |
| Poor       | A própria linha de base está abaixo de padrões por idade usados pela Garmin; o intervalo deixa de aparecer |
| Sem estado | Não há dados suficientes para uma média de 7 dias                                                          |

Fonte: [Garmin](https://www.garmin.com/en-US/garmin-technology/health-science/hrv-status/)
e o [manual do vívoactive 5](https://www8.garmin.com/manuals/webhelp/GUID-5D183A14-BB43-4A9B-B441-5F824214CE40/EN-US/GUID-9282196F-D969-404D-B678-F48A13D8D0CB.html)
(em inglês), confirmados na data acima. Os nomes dos estados aparecem em
inglês ou traduzidos, conforme a língua do seu relógio.

Dois pontos que muitas vezes passam despercebidos:

- **Unbalanced pode querer dizer mais alto.** A Garmin associa uma VFC
  invulgarmente alta a "sobrecarga funcional", um sinal de carga de treino
  pesada, por isso mais alto nem sempre é lido como melhor.
- **Poor diz respeito à sua linha de base, não a uma noite.** A Garmin não
  publica os padrões por idade que usa. A VFC desce com a idade em geral;
  veja [VFC por idade](/pt/learn/wearables/vfc-por-idade-garmin-oura-whoop-apple-watch).

## Qual é a precisão?

Não encontrámos uma validação publicada do próprio HRV Status. Quanto à VFC
noturna em que assenta, um estudo de 2025 com 536 noites encontrou uma
concordância com o eletrocardiograma de 0,87 no Garmin Fenix 6, contra 0,94 a
0,99 na WHOOP 4.0 e nos anéis Oura do mesmo estudo
([Dial et al., 2025](https://doi.org/10.14814/phy2.70527), em inglês). Foi
um estudo pequeno, com 13 adultos e um só modelo Garmin.

## O que fazer com ele

- Veja-o como um resumo da sua própria tendência. Uma semana em Unbalanced
  ou Low depois de uma doença, de uma viagem, de álcool ou de um bloco de
  treino duro é comum.
- Mantenha as condições parecidas: o mesmo relógio, bem ajustado, todas as
  noites.
- Se uma mudança duradoura vier com sintomas, ou o preocupar, fale com um
  médico. O HRV Status não é uma medição médica.

## O que sai da Garmin, e o que não sai

O estado, a linha de base e o gráfico de 7 dias são cálculos da Garmin e
ficam na aplicação da Garmin. Como
[noticiou o Android Central](https://www.androidcentral.com/wearables/garmin/heres-everything-garmin-will-and-wont-share-with-google-health-connect)
a 30 de junho de 2025 (em inglês), a Garmin não partilha o HRV status com o
Health Connect.

O OpenValens sincroniza muitos [relógios Garmin](/pt/devices/garmin)
diretamente por Bluetooth, sem conta Garmin. De cada noite guarda a média de
VFC que o relógio regista e mostra-a como VFC noturna na página Sinais
vitais, com a frequência cardíaca em repouso, a SpO₂ e a frequência
respiratória. Não recria o estado do HRV Status. Para as outras pontuações
da Garmin, veja
[Body Battery, prontidão e recuperação](/pt/learn/wearables/body-battery-prontidao-recuperacao).
