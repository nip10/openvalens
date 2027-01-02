---
title: "Alternativas ao Mi Fitness para pulseiras e relógios Xiaomi"
description: "Compare o Gadgetbridge, o Notify, o Zepp Life e o OpenValens para pulseiras Xiaomi no Android e no iPhone."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: mi-fitness-alternatives
related:
  - mi-band-iphone
  - gadgetbridge-iphone
  - fitbit-alternatives-no-google
  - fitness-tracker-no-subscription
sources:
  - title: "Google Play: Mi Fitness (Xiaomi Wear)"
    url: https://play.google.com/store/apps/details?id=com.xiaomi.wearable
  - title: "App Store: Mi Fitness (Xiaomi Wear Lite)"
    url: https://apps.apple.com/us/app/mi-fitness-xiaomi-wear-lite/id1493500777
  - title: "Gadgetbridge: Xiaomi watches and bands (em inglês)"
    url: https://gadgetbridge.org/gadgets/wearables/xiaomi/
  - title: "Gadgetbridge: Huami / Xiaomi server pairing (em inglês)"
    url: https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/
  - title: "Versões do Gadgetbridge (Codeberg, em inglês)"
    url: https://codeberg.org/Freeyourgadget/Gadgetbridge/releases
  - title: "Google Play: Notify for Xiaomi/Mi Band 8-11"
    url: https://play.google.com/store/apps/details?id=com.mc.xiaomi1
  - title: "Google Play: Zepp Life"
    url: https://play.google.com/store/apps/details?id=com.xiaomi.hm.health
  - title: "Xiaomi: Privacy Policy, 31 de julho de 2026 (em inglês)"
    url: https://privacy.mi.com/all/en_US/
faq:
  - q: "Há uma alternativa de código aberto ao Mi Fitness?"
    a: "No Android, o Gadgetbridge. É de código aberto, não precisa de conta no dia a dia e suporta as Mi Band 1 a 7, as Xiaomi Smart Band 8, 9 e 10 e vários relógios Redmi, com uma chave da aplicação do fabricante para a maioria. No iPhone e no Android, o OpenValens, também de código aberto, sincroniza os registos de muitas dessas pulseiras."
  - q: "O que posso usar em vez do Mi Fitness no iPhone?"
    a: "Para uma Mi Band 7 ou anterior, o Zepp Life continua na App Store. Para uma Smart Band 8 ou posterior não encontrámos nenhum substituto completo na App Store. A aplicação OpenValens para iPhone sincroniza os passos das Smart Band 8, 9 e 10, mas não envia notificações nem define alarmes."
  - q: "Ainda preciso do Mi Fitness uma vez?"
    a: "Para a Smart Band 8 e posteriores, na prática sim. O guia do Gadgetbridge diz que estas pulseiras precisam de uma chave criada quando a pulseira é emparelhada no Mi Fitness, e que ainda não há forma de a gerar localmente."
---

No Android, o Gadgetbridge substitui o Mi Fitness em muitas pulseiras Xiaomi.
No iPhone e no Android, o OpenValens pode sincronizar **apenas passos** de
modelos Smart Band 8, 9 e 10 compatíveis. Precisa da chave do Mi Fitness uma
vez. Mantenha o Mi Fitness para alarmes e atualizações de firmware.

## A comparação

| Aplicação                                                                                      | Telemóveis      | Código aberto  | Modelos Xiaomi                                                            | Além de sincronizar registos                                                                          | Preço                                                                                                                         | Última versão            |
| ---------------------------------------------------------------------------------------------- | --------------- | -------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| [Mi Fitness](https://play.google.com/store/apps/details?id=com.xiaomi.wearable)                | Android, iPhone | Não            | Relógios e pulseiras Xiaomi e Redmi                                       | A aplicação completa do fabricante; escreve no Health Connect                                         | Gratuita                                                                                                                      | 3.60.0i, 5/11 (Play)     |
| [Zepp Life](https://play.google.com/store/apps/details?id=com.xiaomi.hm.health)                | Android, iPhone | Não            | Mi Band 7 e anteriores, balanças Mi                                       | A aplicação do fabricante para essas pulseiras                                                        | Gratuita                                                                                                                      | 6.17.1, 8/12 (Play)      |
| [Gadgetbridge](https://gadgetbridge.org/gadgets/wearables/xiaomi/)                             | Android         | Sim (AGPL-3.0) | Mi Band 1 a 7, Smart Band 8, 9, 10 e outras, relógios Redmi               | Feito para substituir a aplicação do fabricante; funções variam por modelo; escreve no Health Connect | Gratuita                                                                                                                      | 2026.11.1, 7/11          |
| [Notify for Xiaomi/Mi Band 8-11](https://play.google.com/store/apps/details?id=com.mc.xiaomi1) | Android         | Não            | Smart Band 8 a 11, Mi Band 7 Pro, Redmi Watch 2 a 6, Xiaomi Watch S1 a S3 | Funções próprias; Health Connect, Strava, exportação GPX e TCX                                        | Gratuita, com compras na aplicação (0,49 a 5,49 dólares cada)                                                                 | 24.3.0, 15/12            |
| [OpenValens](/pt/devices/xiaomi)                                                               | Android, iPhone | Sim (AGPL-3.0) | Mi Band 2 a 7, Smart Band 8, 9, 10, Redmi Watch 5, 6 e outros             | Nenhuma: só sincroniza registos                                                                       | Cloud {{cloud-price}} após 30 dias grátis. No [servidor próprio](/pt/self-hosting) o software é gratuito e paga o alojamento. | 1.3.0, 11/12 (App Store) |

As datas são de 2026, do Google Play, do Codeberg e da App Store. A
OneZeroBit, que faz o Notify, tem também uma aplicação separada, "Notify for
Mi Band 1-7 (Old)", e diz não ter ligação à Xiaomi.

## A chave de que precisa uma vez

As pulseiras da Xiaomi só comunicam com uma aplicação que conheça a sua
chave de emparelhamento. O
[guia do Gadgetbridge](https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/)
(em inglês) indica que aplicação a cria:

| Pulseira                                            | Chave                                        |
| --------------------------------------------------- | -------------------------------------------- |
| Mi Band 1, 1A, 1S, 2 e 3                            | Nenhuma: o Gadgetbridge emparelha-as sozinho |
| Mi Band 4, 5, 6 e 7                                 | Do Mi Fit, do Zepp ou do Zepp Life           |
| Smart Band 8 e posteriores, relógios Redmi e Xiaomi | Do Mi Fitness                                |

O guia diz que ainda não há forma de gerar estas chaves localmente, e que
desemparelhar a pulseira na aplicação do fabricante, ou repô-la, torna a
chave inválida. O nosso guia sobre
[a Mi Band no iPhone sem o Mi Fitness](/pt/learn/devices/mi-band-iphone-sem-mi-fitness)
dá os passos.

## No Android

O Gadgetbridge é a opção de código aberto. A sua página da Xiaomi classifica
as Mi Band 1 a 7 e a Smart Band 8 como "highly supported", e as Smart Band 9
e 10 como "mostly supported"; as variantes mais recentes e Pro estão
marcadas como experimentais ou de suporte desconhecido
([Gadgetbridge](https://gadgetbridge.org/gadgets/wearables/xiaomi/), em
inglês). Foi feito para ser usado em vez da aplicação do fabricante, e a
página da Xiaomi indica as funções que cada modelo tem. O Notify é uma
aplicação de código fechado, com compras na aplicação, que cobre as
pulseiras mais recentes, guarda os dados no telemóvel e escreve no Health
Connect, segundo a sua ficha no Play. Se precisa de funções que só a
aplicação da Xiaomi tem, o próprio Mi Fitness escreve no Health Connect, e
outras aplicações podem ler de lá os seus dados.

## No iPhone

O Zepp Life continua a servir para a Mi Band 7 e anteriores. Para as
pulseiras mais recentes não encontrámos nenhuma aplicação na App Store que
substitua o Mi Fitness; o Gadgetbridge não tem versão para iPhone (veja
[Gadgetbridge para iPhone](/pt/learn/devices/gadgetbridge-para-iphone)).

## Onde entra o OpenValens

O OpenValens sincroniza registos, não definições. Segundo o código dos
dispositivos, em dezembro de 2026:

- As Mi Band 2 a 6 e a Xiaomi Smart Band 7 sincronizam **passos, frequência
  cardíaca e sono**, no iPhone e no Android.
- As Xiaomi Smart Band 8, 9 e 10 sincronizam **só os passos**, por agora. Os
  Redmi Watch 5, 5 Lite, 6 e Move e o Xiaomi Watch S4 também sincronizam os
  passos. Os outros modelos são Experimentais; as páginas da
  [Xiaomi](/pt/devices/xiaomi) e da [Mi Band](/pt/devices/mi-band) listam
  cada um.
- Todos precisam da chave de emparelhamento uma vez, como acima.
- Não envia notificações, não define alarmes, não muda mostradores nem
  atualiza o firmware. Para isso, mantenha o Mi Fitness ou use o
  Gadgetbridge no Android.
- Os registos vão para o seu registo OpenValens, no OpenValens Cloud na UE
  ou no seu próprio servidor, ao lado do que o telemóvel guarda no Apple
  Health ou no Health Connect.

Se preferir mudar de pulseira, veja as
[pulseiras de atividade sem subscrição](/pt/learn/devices/pulseira-de-atividade-sem-subscricao).
