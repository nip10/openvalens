---
title: "Usar um relógio Amazfit no iPhone sem a aplicação Zepp"
description: "Sincronize passos, frequência cardíaca e sono de um relógio Amazfit no iPhone sem a aplicação Zepp: que modelos funcionam, a chave e os passos."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: amazfit-iphone
related:
  - gadgetbridge-iphone
  - mi-band-iphone
  - fitness-tracker-no-subscription
sources:
  - title: "Gadgetbridge: Huami / Xiaomi server pairing (em inglês)"
    url: https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/
  - title: "Gadgetbridge: Amazfit watches and bands (em inglês)"
    url: https://gadgetbridge.org/gadgets/wearables/amazfit/
  - title: "Gadgetbridge: Frequently asked questions (em inglês)"
    url: https://gadgetbridge.org/faq/
faq:
  - q: "Preciso mesmo da aplicação Zepp?"
    a: "Uma vez. O relógio tem de ser emparelhado na aplicação Zepp para ficar com uma chave de emparelhamento, e é na sua conta Zepp que obtém essa chave. Depois disso, a aplicação OpenValens sincroniza o relógio sem a aplicação Zepp."
  - q: "Que relógios Amazfit funcionam no iPhone?"
    a: "Todos os modelos Amazfit que o OpenValens lista sincronizam no iPhone e no Android, do Bip, GTR e GTS ao Balance, Active, Cheetah, T-Rex e à Helio Strap. Alguns modelos mais recentes ainda são Experimentais; as páginas de dispositivos indicam cada um."
  - q: "O PAI ou o Readiness passam para o OpenValens?"
    a: "Não. Esses valores são calculados pela Zepp e ficam na aplicação Zepp. O OpenValens sincroniza os passos, a frequência cardíaca e o sono de onde eles partem."
  - q: "Mostra notificações no relógio?"
    a: "Não. O OpenValens apenas sincroniza registos. As notificações, os mostradores, as definições e as atualizações de firmware continuam na aplicação Zepp."
---

Sim. A aplicação OpenValens para iPhone comunica com os relógios Amazfit
diretamente por Bluetooth e guarda os **passos, a frequência cardíaca e o
sono** registados no relógio no seu próprio registo, sem a aplicação Zepp.
Precisa da chave de emparelhamento do relógio uma vez, e obtém-na a partir de
um relógio que foi emparelhado na aplicação Zepp. Todos os modelos Amazfit
que o OpenValens lista sincronizam no iPhone e no Android. Esta página diz
que modelos são, o que mantém e o que perde, e os passos a seguir.

## Que modelos

Duas páginas listam cada modelo e o seu estado, a partir dos mesmos dados
que a aplicação usa:

- **[Amazfit (Zepp OS)](/pt/devices/amazfit)**: Active, Balance, Bip 5 e
  posteriores, Cheetah, Falcon, GTR 3 e posteriores, GTS 3 e posteriores,
  T-Rex 2 e posteriores, Band 7, a Helio Strap e o Helio Ring. A maior parte
  é Suportada; na data acima, o Active Edge, o Balance Ultra, o Cheetah 2
  Pro, o Cheetah 2 Ultra, o T-Rex 3, o T-Rex Ultra 2 e o Helio Ring são
  Experimentais, porque o Gadgetbridge, em cujo trabalho de protocolo o
  OpenValens assenta, os marca como experimentais.
- **[Amazfit mais antigos, Zepp e Mi Band](/pt/devices/mi-band)**: as
  famílias Bip, Bip S, Bip U e Bip 3, Cor, GTR e GTR 2, GTS e GTS 2, Neo,
  Pop, T-Rex e T-Rex Pro, Verge Lite, Amazfit X, Zepp E e Band 5. Todos
  Suportados.

Todos sincronizam da mesma forma no iPhone e no Android: estes relógios usam
Bluetooth LE, que os dois telemóveis disponibilizam às aplicações.

## O que sincroniza, e o que fica na Zepp

| Fica no seu registo                                                                | Fica na aplicação Zepp                  |
| ---------------------------------------------------------------------------------- | --------------------------------------- |
| Passos, minuto a minuto                                                            | Os valores PAI e Readiness              |
| Frequência cardíaca                                                                | Mostradores e definições                |
| Sono (estimado a partir dos minutos de atividade nos modelos Zepp OS mais antigos) | Notificações e atualizações de firmware |

Os registos vão para o seu servidor OpenValens,
[o OpenValens Cloud](/pt#pricing) ou um servidor que gere, e não para a
Zepp.

## Obter a chave de emparelhamento uma vez

Os relógios Amazfit só partilham os dados com uma aplicação que conheça a
sua chave de 16 bytes, criada quando o relógio é emparelhado na aplicação
Zepp. O OpenValens não tem início de sessão na Zepp, por isso não consegue
ir buscar a chave por si. O
[guia do Gadgetbridge](https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/)
indica as formas de a obter: a mais simples corre um script no site de
mostradores da Zepp, a partir de um computador, e funciona com relógios
emparelhados na aplicação Zepp; há também ferramentas como o huafetcher e o
huami-token. Do mesmo guia:

- Desemparelhar o relógio na aplicação Zepp invalida a chave.
- Uma reposição de fábrica muda o endereço Bluetooth do relógio e obriga a
  uma chave nova.
- Para a aplicação Zepp deixar de se ligar, desinstale-a ou retire-lhe as
  permissões; não desemparelhe o relógio.

## Configurar no iPhone

1. Emparelhe o relógio na aplicação Zepp uma vez e obtenha a chave com o
   guia acima.
2. Desinstale a aplicação Zepp ou retire-lhe as permissões. Não desemparelhe
   o relógio.
3. Instale a aplicação OpenValens, inicie sessão e abra as Definições e
   depois Dispositivos.
4. Em Dispositivos diretos, escolha o seu relógio e ligue-o.
5. Introduza a chave: 32 caracteres hexadecimais, com ou sem `0x` no início.
6. Toque em "Sincronizar passos" para obter os registos guardados no
   relógio.

No Android, o Gadgetbridge é outra forma de usar um Amazfit sem a aplicação
Zepp; não tem versão para iPhone (veja
[Gadgetbridge para iPhone](/pt/learn/devices/gadgetbridge-para-iphone)). Para
uma pulseira da Xiaomi, veja
[Xiaomi Smart Band no iPhone](/pt/learn/devices/mi-band-iphone-sem-mi-fitness).
