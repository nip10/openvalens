---
title: "Pulseiras de atividade sem subscrição: alternativas à WHOOP"
description: "As subscrições da WHOOP comparadas com pulseiras que se compram uma vez, em dezembro de 2026, e quais o OpenValens sincroniza para o seu registo."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: fitness-tracker-no-subscription
related:
  - smart-ring-no-subscription
  - amazfit-iphone
  - mi-band-iphone
  - garmin-connect-plus
sources:
  - title: "Engadget: The most expensive Whoop membership, and why you might pay for it, 29 de agosto de 2026 (em inglês)"
    url: https://engadget.com/2242774/most-expensive-whoop-membership-life-why-pay/
  - title: "Amazfit: Helio Strap (em inglês)"
    url: https://us.amazfit.com/products/helio-strap
  - title: "Garmin: Elevate your health and fitness goals with Garmin Connect+, 27 de março de 2025 (em inglês)"
    url: https://www.prnewswire.com/news-releases/elevate-your-health-and-fitness-goals-with-garmin-connect-302412074.html
  - title: "Gadgetbridge: Amazfit watches and bands (em inglês)"
    url: https://gadgetbridge.org/gadgets/wearables/amazfit/
faq:
  - q: "Há uma WHOOP sem subscrição?"
    a: "Não da própria WHOOP: como escreveu o Engadget em agosto de 2026, os seus dispositivos foram pensados para usar com uma subscrição. Há bandas sem ecrã que se compram uma vez, como a Amazfit Helio Strap, que a Amazfit vende sem subscrição mensal obrigatória."
  - q: "O OpenValens sincroniza a Amazfit Helio Strap?"
    a: "Sim. É Suportada e sincroniza passos, frequência cardíaca e sono no iPhone e no Android. Precisa da chave de emparelhamento uma vez, a partir da aplicação Zepp."
  - q: "O OpenValens mostra pontuações de recuperação ou esforço como as da WHOOP a partir de outra pulseira?"
    a: "Não. São cálculos próprios da WHOOP. O OpenValens sincroniza os registos que a pulseira guarda, como passos, frequência cardíaca e sono."
  - q: "O OpenValens consegue ler a minha WHOOP?"
    a: "Não por Bluetooth. Se a WHOOP escrever no Apple Health do seu iPhone, a aplicação OpenValens consegue ler esses registos aí."
---

A WHOOP não vende uma pulseira sem subscrição. Em agosto de 2026, as
subscrições custavam 199, 239 ou 359 dólares por ano nos EUA, e o Engadget
notava que os seus dispositivos "are meant to be paired with a subscription"
(foram pensados para usar com uma subscrição). Se quer uma banda sem ecrã que
se compra uma vez, a **Amazfit Helio Strap** é uma delas, e o OpenValens
sincroniza-a: Suportada, no iPhone e no Android, sem precisar da aplicação da
Amazfit depois de uma chave obtida uma vez. Muitas pulseiras e relógios que
se compram de uma vez também sincronizam. Seguem-se os factos, com data, e o
que se ganha e perde.

## As subscrições da WHOOP

Segundo o
[Engadget, a 29 de agosto de 2026](https://engadget.com/2242774/most-expensive-whoop-membership-life-why-pay/)
(em inglês), preços nos EUA:

| Subscrição | Preço por ano (EUA) |
| ---------- | ------------------- |
| WHOOP One  | 199 USD             |
| WHOOP Peak | 239 USD             |
| WHOOP Life | 359 USD             |

As páginas da própria WHOOP não abriram para verificarmos os preços
europeus, por isso confirme os seus no site da WHOOP.

## Pulseiras que se compram uma vez e que o OpenValens sincroniza

Todas sincronizam para o seu próprio registo por Bluetooth, sem conta do
fabricante para sincronizar. Estados na data acima, a partir da
[lista de dispositivos](/pt/devices):

| Dispositivo                    | Estado                                  | iPhone                    | Android    | O que sincroniza                                             | Configuração                                   |
| ------------------------------ | --------------------------------------- | ------------------------- | ---------- | ------------------------------------------------------------ | ---------------------------------------------- |
| Amazfit Helio Strap (sem ecrã) | Suportado                               | Sincroniza                | Sincroniza | Passos, frequência cardíaca, sono                            | Chave uma vez                                  |
| Amazfit Band 7                 | Suportado                               | Sincroniza                | Sincroniza | Passos, frequência cardíaca, sono                            | Chave uma vez                                  |
| Xiaomi Smart Band 8, 9, 10     | Suportado                               | Sincroniza                | Sincroniza | Por agora, só passos                                         | Chave uma vez                                  |
| Pulseiras Huawei e Honor       | Na maioria Suportadas                   | Sincroniza, com um limite | Sincroniza | Passos, frequência cardíaca, sono                            | Pulseiras mais recentes: confirmar na pulseira |
| Relógios Garmin                | Muitos Suportados, alguns Experimentais | Sincroniza                | Sincroniza | Passos, frequência cardíaca, sono, VFC, SpO₂, treinos e mais | Nenhuma                                        |
| Anéis Colmi e Yawell           | Suportado                               | Sincroniza                | Sincroniza | Passos, frequência cardíaca, sono                            | Nenhuma                                        |

O limite da Huawei: algumas pulseiras emparelham com um método que precisa
do seu endereço Bluetooth, que o iPhone oculta, por isso a primeira
sincronização não consegue terminar no iPhone. As páginas de cada marca
listam todos os modelos: [Amazfit](/pt/devices/amazfit),
[Xiaomi](/pt/devices/xiaomi), [Huawei](/pt/devices/huawei),
[Garmin](/pt/devices/garmin) e [anéis Colmi](/pt/devices/colmi-rings).

## A Amazfit Helio Strap

A Helio Strap é uma banda sem ecrã, o mesmo tipo de dispositivo que uma
WHOOP. A [página do produto](https://us.amazfit.com/products/helio-strap)
(em inglês) diz que funciona com a aplicação Zepp gratuita, sem subscrição
mensal obrigatória.

Com o OpenValens:

- É **Suportada**. É o único modelo cujo caminho Bluetooth o código do
  OpenValens valida ao nível do código-fonte, e por isso é Suportada, embora
  o Gadgetbridge ainda a marque como experimental. Ainda não foi
  experimentada em hardware.
- Sincroniza **passos, frequência cardíaca e sono** no iPhone e no Android.
- Precisa da **chave de emparelhamento uma vez**, a partir de uma banda
  emparelhada na aplicação Zepp. Veja os passos em
  [Amazfit no iPhone sem a aplicação Zepp](/pt/learn/devices/amazfit-iphone-sem-zepp).

## De que abdica

- **Pontuações.** A recuperação e o esforço da WHOOP, as pontuações próprias
  da Amazfit e o Body Battery da Garmin são cálculos de cada fabricante. O
  OpenValens sincroniza os registos guardados, não essas pontuações.
- **Orientação e funcionalidades** da aplicação do fabricante.
- **Mais métricas nalguns dispositivos.** O OpenValens sincroniza passos,
  frequência cardíaca e sono da maior parte das pulseiras; os relógios Garmin
  são os que dão mais.

## O custo do próprio OpenValens

O OpenValens Cloud, em que gerimos o servidor por si, é um
[plano pago](/pt#pricing) depois de um período experimental gratuito. O
software é gratuito e de código aberto, por isso pode corrê-lo no seu
próprio servidor sem subscrição, pagando apenas o alojamento. Para anéis,
veja [anéis inteligentes sem subscrição](/pt/learn/devices/anel-inteligente-sem-subscricao);
para o plano pago da Garmin, veja
[alternativas ao Garmin Connect+](/pt/learn/devices/alternativa-garmin-connect-plus).
