---
title: "Usar uma Xiaomi Smart Band ou Mi Band no iPhone sem o Mi Fitness"
description: "Que modelos da Xiaomi Smart Band e da Mi Band sincronizam no iPhone sem o Mi Fitness, o que sincroniza de cada um e como obter a chave uma vez."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: mi-band-iphone
related:
  - gadgetbridge-iphone
  - amazfit-iphone
  - fitness-tracker-no-subscription
sources:
  - title: "Gadgetbridge: Huami / Xiaomi server pairing (em inglês)"
    url: https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/
  - title: "Gadgetbridge: Xiaomi watches and bands (em inglês)"
    url: https://gadgetbridge.org/gadgets/wearables/xiaomi/
  - title: "Gadgetbridge: Frequently asked questions (em inglês)"
    url: https://gadgetbridge.org/faq/
faq:
  - q: "A Xiaomi Smart Band 10 funciona com um iPhone sem o Mi Fitness?"
    a: "Para o histórico de passos, sim: a aplicação OpenValens para iPhone sincroniza os passos da Smart Band 8, 9 e 10 por Bluetooth. Precisa do Mi Fitness uma vez, para emparelhar a pulseira e obter a chave de emparelhamento. A frequência cardíaca e o sono destas pulseiras ainda não sincronizam."
  - q: "Recebo notificações na pulseira sem o Mi Fitness?"
    a: "Não através do OpenValens. Este apenas sincroniza registos para o seu registo; não envia notificações, não define alarmes nem muda mostradores."
  - q: "O que acontece se desemparelhar a pulseira no Mi Fitness?"
    a: "A chave muda. O guia do Gadgetbridge diz que a chave fica inválida sempre que desemparelha, e que uma reposição de fábrica também obriga a uma chave nova. Obtenha a nova chave e introduza-a outra vez."
  - q: "Preciso de uma conta Xiaomi?"
    a: "Só uma vez, para emparelhar a pulseira no Mi Fitness e ela ficar com uma chave. Depois disso, o OpenValens não usa a sua conta Xiaomi."
---

Sim, com um limite. A aplicação OpenValens para iPhone sincroniza a Xiaomi
Smart Band 8, 9 e 10 diretamente por Bluetooth, sem o Mi Fitness, mas por
agora só sincroniza **passos** destas pulseiras. As pulseiras mais antigas
sincronizam mais: a Mi Band 2 a 6 e a Xiaomi Smart Band 7 sincronizam passos,
frequência cardíaca e sono. Todas precisam da chave de emparelhamento, que
obtém uma vez a partir de uma pulseira emparelhada na aplicação do
fabricante. Esta página indica o estado de cada modelo e os passos a seguir.

## Que pulseiras sincronizam, e o quê

Estes dados são os mesmos das páginas [Xiaomi](/pt/devices/xiaomi),
[Mi Band e Amazfit mais antigos](/pt/devices/mi-band) e
[Amazfit](/pt/devices/amazfit), na data acima. Todos os modelos abaixo
sincronizam no iPhone e no Android. "Experimental" significa que pode ainda
não funcionar: o Gadgetbridge, em cujo trabalho de protocolo o OpenValens
assenta, marca-o como experimental.

| Pulseira                                            | Estado       | O que sincroniza                  |
| --------------------------------------------------- | ------------ | --------------------------------- |
| Mi Band 2, Mi Band 2 HRX, Mi Band 3                 | Suportado    | Passos, frequência cardíaca, sono |
| Mi Smart Band 4, 5 e 6                              | Suportado    | Passos, frequência cardíaca, sono |
| Xiaomi Smart Band 7                                 | Suportado    | Passos, frequência cardíaca, sono |
| Xiaomi Smart Band 7 Pro                             | Experimental | Passos                            |
| Xiaomi Smart Band 8, 9 e 10                         | Suportado    | Passos                            |
| Smart Band 8 Active, 8 Pro, 9 Active, 9 Pro, 10 Pro | Experimental | Passos                            |
| Xiaomi Smart Band 11 e 11 Active                    | Experimental | Passos                            |
| Mi Smart Band 4C, Redmi Smart Band 2, 3 e Pro       | Experimental | Passos                            |

Porque é que as pulseiras mais recentes só dão passos: usam o protocolo mais
recente da Xiaomi, e, por agora, o OpenValens só lê os passos dos ficheiros
de atividade diária. A Smart Band 7 ainda usa o Zepp OS, por isso sincroniza
como um relógio Amazfit.

Os relógios Redmi e Xiaomi usam o mesmo protocolo recente: o Redmi Watch 5,
5 Lite, 6 e Move e o Xiaomi Watch S4 são Suportados, para passos. A
[página Xiaomi](/pt/devices/xiaomi) lista os restantes.

## O que perde sem o Mi Fitness

O OpenValens sincroniza registos. Não envia notificações para a pulseira,
não define alarmes, não muda mostradores nem atualiza o firmware. Use o Mi
Fitness para isso, ou o Gadgetbridge num telemóvel Android. O Gadgetbridge
não tem versão para iPhone; veja
[Gadgetbridge para iPhone](/pt/learn/devices/gadgetbridge-para-iphone).

## Obter a chave de emparelhamento uma vez

A pulseira só comunica com uma aplicação que conheça a sua chave de 16
bytes, e essa chave é criada quando a pulseira é emparelhada na aplicação do
fabricante (o Mi Fitness, para a Smart Band 8 e posteriores; o Zepp Life ou o
Mi Fit, para as mais antigas). O OpenValens não tem início de sessão na
Xiaomi, por isso não consegue ir buscar a chave por si.

O [guia do Gadgetbridge](https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/)
indica as formas de a obter, como um extrator de chaves da nuvem da Xiaomi ou
os ficheiros de registo do Mi Fitness. Três pontos desse guia são
importantes:

- Desemparelhar a pulseira na aplicação do fabricante invalida a chave.
- Uma reposição de fábrica muda o endereço Bluetooth da pulseira, por isso
  precisa de uma chave nova.
- Para a aplicação do fabricante deixar de se ligar, não desemparelhe a
  pulseira: desinstale a aplicação ou retire-lhe as permissões.

## Configurar no iPhone

1. Emparelhe a pulseira no Mi Fitness uma vez e obtenha a chave com o guia
   acima.
2. Desinstale o Mi Fitness ou retire-lhe as permissões, como aconselha o
   guia do Gadgetbridge, para que não dispute a pulseira. Não a desemparelhe.
3. Instale a aplicação OpenValens, inicie sessão e abra as Definições e
   depois Dispositivos.
4. Em Dispositivos diretos, escolha a sua pulseira e ligue-a.
5. Introduza a chave: 32 caracteres hexadecimais, com ou sem `0x` no início.
6. Toque em "Sincronizar passos" para obter os registos guardados na
   pulseira.

Os registos vão para o seu servidor OpenValens:
[o OpenValens Cloud](/pt#pricing) ou um servidor que gere. Ficam ao lado do
que o seu iPhone já guarda no Apple Health, que a aplicação também consegue
ler.
