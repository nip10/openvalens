---
title: "Colesterol não-HDL: como se calcula e porque funciona sem jejum"
description: "O colesterol não-HDL é o colesterol total menos o HDL. Porque as normas o usam com triglicéridos altos ou sem jejum, e os objetivos da ESC/EAS e do NICE."
updated: 2026-12-19
reviewed: OpenValens team
category: labs
translationKey: non-hdl-cholesterol
related:
  - apob-ldl
  - tg-hdl-ratio
  - lipoprotein-a
  - lab-markers
sources:
  - title: "DGS, Norma n.º 066/2011: Prescrição de Exames Laboratoriais para Avaliação de Dislipidemias no Adulto"
    url: https://ordemdosmedicos.pt/files/pdfs/otrs-prescricao-de-exames-laboratoriais-para-avaliacao-de-dislipidemias.pdf
  - title: "Mach F et al. 2019 ESC/EAS Guidelines for the management of dyslipidaemias. Eur Heart J. 2020;41(1):111–188 (em inglês)"
    url: https://academic.oup.com/eurheartj/article/41/1/111/5556353
  - title: "Nordestgaard BG et al. Fasting is not routinely required for determination of a lipid profile: a joint consensus statement from the EAS and EFLM. Eur Heart J. 2016;37(25):1944–1958 (em inglês)"
    url: https://academic.oup.com/eurheartj/article/37/25/1944/1748826
  - title: "NICE guideline NG238: Cardiovascular disease: risk assessment and reduction, including lipid modification, 2023 (em inglês)"
    url: https://www.nice.org.uk/guidance/ng238/chapter/Recommendations
  - title: "NICE NG238: Terms used in this guideline (em inglês)"
    url: https://www.nice.org.uk/guidance/ng238/chapter/Terms-used-in-this-guideline
  - title: "ACC: ACC/AHA Issue Updated Guideline For Managing Lipids, Cholesterol, 13 de março de 2026 (em inglês)"
    url: https://www.acc.org/About-ACC/Press-Releases/2026/03/13/18/01/ACCAHA-Issue-Updated-Guideline-For-Managing-Lipids-Cholesterol
faq:
  - q: "Como se calcula o colesterol não-HDL?"
    a: "Subtrai-se o colesterol HDL ao colesterol total, os dois na mesma unidade. Um colesterol total de 200 mg/dL e um HDL de 50 mg/dL dão um colesterol não-HDL de 150 mg/dL (5,2 − 1,3 = 3,9 mmol/L)."
  - q: "É preciso jejum para o colesterol não-HDL?"
    a: "O consenso da EAS e da EFLM de 2016 recomenda perfis lipídicos sem jejum por rotina, e o NICE diz que o jejum não é obrigatório. A norma da DGS de 2011 continua a pedir 12 horas de jejum, por isso siga as instruções do seu laboratório."
  - q: "Porque é que o colesterol não-HDL não aparece no meu boletim?"
    a: "Alguns laboratórios imprimem-no e outros não. Pode calculá-lo a partir do colesterol total e do HDL do mesmo boletim."
---

O **colesterol não-HDL** é o colesterol total menos o colesterol HDL. É o
colesterol transportado por todas as partículas com apoB (LDL, VLDL e os seus
restos, IDL e Lp(a)), e não só pelas LDL. As normas ESC/EAS de 2019
descrevem-no como uma medida do colesterol total transportado por todas as
lipoproteínas aterogénicas com apoB, incluindo as partículas ricas em
triglicéridos
([Mach e colegas, 2019](https://academic.oup.com/eurheartj/article/41/1/111/5556353),
em inglês). Não exige uma análise a mais: qualquer perfil lipídico habitual
tem os dois números de onde vem.

## Como se calcula

**Colesterol não-HDL = colesterol total − colesterol HDL**, os dois na mesma
unidade.

| Colesterol total       | HDL                   | Não-HDL                |
| ---------------------- | --------------------- | ---------------------- |
| 200 mg/dL (5,2 mmol/L) | 50 mg/dL (1,3 mmol/L) | 150 mg/dL (3,9 mmol/L) |
| 180 mg/dL (4,7 mmol/L) | 60 mg/dL (1,6 mmol/L) | 120 mg/dL (3,1 mmol/L) |

O colesterol converte-se entre unidades com o mesmo fator em todas as
frações: mmol/L × 38,67 = mg/dL, o fator que a ESC usa. O [conversor do
colesterol](/pt/tools/lab-units/cholesterol) faz as contas. Na aplicação
OpenValens, o colesterol e os triglicéridos podem ser mostrados em mg/dL ou
mmol/L.

## Porque é útil com triglicéridos altos

O colesterol LDL deixa de fora o colesterol das partículas ricas em
triglicéridos. O não-HDL inclui-o, e é por isso que a ESC/EAS recomenda o
colesterol não-HDL para avaliar o risco sobretudo em pessoas com
triglicéridos altos, diabetes, obesidade ou colesterol LDL muito baixo
([Mach e colegas, 2019](https://academic.oup.com/eurheartj/article/41/1/111/5556353)).
O guia [apoB e colesterol LDL](/pt/learn/labs/apob-vs-colesterol-ldl) cobre
as mesmas situações do lado da contagem de partículas.

## Porque funciona sem jejum

As normas europeias e britânicas passaram a aceitar amostras sem jejum para o
perfil lipídico, de onde se calcula o colesterol não-HDL:

- **EAS e EFLM, 2016:** recomendam o uso por rotina de perfis lipídicos sem
  jejum; o jejum pode ser considerado quando os triglicéridos sem jejum
  passam de 5 mmol/L (440 mg/dL)
  ([Nordestgaard e colegas, 2016](https://academic.oup.com/eurheartj/article/37/25/1944/1748826)).
- **ESC/EAS, 2019:** para a avaliação geral do risco, as amostras sem jejum
  parecem ter pelo menos o mesmo valor que as amostras em jejum; os
  triglicéridos sem jejum ficam cerca de 0,3 mmol/L (27 mg/dL) acima.
- **NICE, 2023:** um perfil lipídico completo mede o colesterol total, o HDL e
  os triglicéridos, calcula o não-HDL e o LDL, e não exige amostra em jejum
  ([NICE NG238](https://www.nice.org.uk/guidance/ng238/chapter/Terms-used-in-this-guideline)).
- **Portugal, DGS 2011:** a avaliação laboratorial é feita "no sangue e em
  jejum de 12 horas"
  ([DGS, 2011](https://ordemdosmedicos.pt/files/pdfs/otrs-prescricao-de-exames-laboratoriais-para-avaliacao-de-dislipidemias.pdf)).

## Objetivos e posições publicados

Citados como publicados, com o ano. São objetivos definidos para médicos e
doentes por categoria de risco, não conselhos sobre o seu resultado.

| Fonte                                                                                                                                         | Posição                                                                                                                                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [ESC/EAS, 2019](https://academic.oup.com/eurheartj/article/41/1/111/5556353)                                                                  | Objetivos secundários abaixo de 2,2, 2,6 e 3,4 mmol/L (85, 100 e 130 mg/dL) para risco muito alto, alto e moderado: cada um 0,8 mmol/L (30 mg/dL) acima do objetivo de c-LDL correspondente      |
| [NICE, 2023](https://www.nice.org.uk/guidance/ng238/chapter/Recommendations)                                                                  | Pessoas sem doença cardiovascular: procurar uma redução de mais de 40% do colesterol não-HDL. Pessoas com doença cardiovascular: c-LDL de 2,0 mmol/L ou menos, ou não-HDL de 2,6 mmol/L ou menos |
| [EAS e EFLM, 2016](https://academic.oup.com/eurheartj/article/37/25/1944/1748826)                                                             | Assinalar nos boletins um não-HDL sem jejum de 3,9 mmol/L (150 mg/dL) ou mais                                                                                                                    |
| [ACC/AHA, 2026](https://www.acc.org/About-ACC/Press-Releases/2026/03/13/18/01/ACCAHA-Issue-Updated-Guideline-For-Managing-Lipids-Cholesterol) | Voltam os objetivos de c-LDL e de colesterol não-HDL                                                                                                                                             |
| [DGS, 2011](https://ordemdosmedicos.pt/files/pdfs/otrs-prescricao-de-exames-laboratoriais-para-avaliacao-de-dislipidemias.pdf)                | O não c-HDL não mostra benefício clínico adicional em relação ao perfil habitual                                                                                                                 |

## Porque contam os valores do seu laboratório

Os boletins de lípidos mostram muitas vezes limites de normas em vez de
valores de uma população, e os limites que aparecem dependem do laboratório.
Quando o boletim não imprime o colesterol não-HDL, os dois valores de onde
vem continuam a ter os seus limites. Os valores impressos pelo seu
laboratório, lidos pelo seu médico, são os que contam para o seu resultado;
ver [valores de referência](/pt/learn/labs/valores-de-referencia).

## Acompanhar o colesterol não-HDL ao longo do tempo

Calcule-o sempre da mesma forma, a partir do colesterol total e do HDL da
mesma colheita e na mesma unidade, e anote se a amostra foi em jejum. Na
aplicação OpenValens, regista cada resultado em Análises, marcador a
marcador, e vê os valores de cada marcador ao longo do tempo. O [guia dos
parâmetros das análises](/pt/learn/labs/parametros-analises-ao-sangue) reúne
os outros.
