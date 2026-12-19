---
title: "Aplicação para o anel inteligente Colmi no iPhone, e o Apple Health"
description: "Que anéis Colmi e Yawell sincronizam no iPhone sem a aplicação QRing, o que sincroniza e o que isso significa para o Apple Health."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: colmi-ring-iphone
related:
  - smart-ring-no-subscription
  - gadgetbridge-iphone
  - fitness-tracker-no-subscription
sources:
  - title: "Gadgetbridge: Yawell rings (Colmi e Yawell) (em inglês)"
    url: https://gadgetbridge.org/gadgets/rings/yawell/
  - title: "Apple Support: Share your data in Health on iPhone (em inglês)"
    url: https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios
  - title: "Gadgetbridge: Frequently asked questions (em inglês)"
    url: https://gadgetbridge.org/faq/
faq:
  - q: "O OpenValens envia os dados do meu anel Colmi para o Apple Health?"
    a: "Não. O OpenValens apenas lê do Apple Health e nunca escreve nele. Os passos, a frequência cardíaca e o sono do anel vão para o seu registo OpenValens, ao lado do que este lê do Apple Health."
  - q: "Preciso de uma conta Colmi ou QRing?"
    a: "Não. Os anéis Colmi e Yawell não precisam de chave nem de conta: a aplicação OpenValens liga-se diretamente ao anel."
  - q: "O Colmi R09 ou o R10 funcionam no iPhone?"
    a: "Sim. O R02, o R03, o R06, o R07, o R09, o R10 e o R12 são todos Suportados e sincronizam passos, frequência cardíaca e sono no iPhone e no Android."
  - q: "Porque é que o SpO₂ ou a VFC do meu anel não aparecem?"
    a: "Por agora, o OpenValens sincroniza passos, frequência cardíaca e sono destes anéis. O Gadgetbridge, no Android, lê mais dados deles, como o SpO₂, o stress e a VFC."
---

A aplicação OpenValens para iPhone sincroniza os anéis inteligentes Colmi e
Yawell diretamente por Bluetooth, sem a aplicação QRing e sem conta. Guarda
os **passos, a frequência cardíaca e o sono** registados no anel no seu
próprio registo. **Não** os escreve no Apple Health: o OpenValens apenas lê
do Apple Health, por isso os dados do anel ficam no OpenValens, ao lado do
que o iPhone já regista. Seguem-se os modelos, o que sincroniza e como
configurar.

## Que anéis sincronizam

Todos estes são Suportados e sincronizam no iPhone e no Android, segundo a
[página dos anéis Colmi e Yawell](/pt/devices/colmi-rings), na data acima:

| Anel                      | Estado    | iPhone     | Android    |
| ------------------------- | --------- | ---------- | ---------- |
| Colmi R02, R03, R06, R07  | Suportado | Sincroniza | Sincroniza |
| Colmi R09, R10, R12       | Suportado | Sincroniza | Sincroniza |
| Yawell R05, R10, R11      | Suportado | Sincroniza | Sincroniza |
| Yawell AI Health WatchPad | Suportado | Sincroniza | Sincroniza |

A Yawell fabrica estes anéis e a aplicação QRing; a Colmi vende a maior
parte deles com a sua própria marca. A
[página de anéis do Gadgetbridge](https://gadgetbridge.org/gadgets/rings/yawell/),
em cujo trabalho de protocolo o OpenValens assenta, avisa que alguns Colmi
R02, R03 e R06 usam outro hardware e outra aplicação, e esses não são
suportados. Os suportados são os anéis que funcionam com a aplicação QRing.

A Colmi também vende relógios. Usam outros protocolos e estão noutras
páginas: [Moyoung](/pt/devices/moyoung) e [GloryFit](/pt/devices/gloryfit).

## O que sincroniza, e o que não

- **Sincroniza:** passos, frequência cardíaca e sono, a partir do histórico
  guardado no anel, sempre que a aplicação se liga.
- **Ainda não:** SpO₂, stress, VFC e temperatura. Os anéis registam alguns
  destes dados, e o Gadgetbridge no Android lê-os, mas por agora o OpenValens
  não os sincroniza destes anéis.
- **De todo:** as definições do anel e as atualizações de firmware. Use a
  aplicação QRing para isso.

## A questão do Apple Health

Muita gente procura uma forma de levar os dados de um anel Colmi para o
Apple Health. O OpenValens não faz essa ponte. A aplicação para iPhone pede
ao Apple Health apenas acesso de leitura, e nunca escreve nele.

O que faz em vez disso: junta os registos do anel e os do Apple Health (do
iPhone, de um Apple Watch ou de outras aplicações que escrevem no Saúde) no
seu registo OpenValens, que pode abrir na web, no iPhone e no Android, e
exportar.

Se quer os dados do anel no próprio Apple Health, veja se a aplicação do
fabricante do anel escreve no Saúde. O
[guia da Apple sobre partilha de dados](https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios)
mostra onde: na app Saúde, toque na sua fotografia de perfil, depois, em
Privacidade, toque em Apps, escolha a aplicação e veja se pode escrever
dados no Saúde.

## Configurar no iPhone

1. Instale a aplicação OpenValens e inicie sessão no
   [OpenValens Cloud](/pt#pricing) ou no seu próprio servidor.
2. No OpenValens, abra as Definições e depois Dispositivos. Em Dispositivos
   diretos, escolha o seu anel e ligue-o.
3. Os registos guardados no anel sincronizam quando a aplicação se liga. Não
   precisa de chave.

Não há Gadgetbridge para iPhone (veja
[Gadgetbridge para iPhone](/pt/learn/devices/gadgetbridge-para-iphone)), por
isso, num iPhone, a aplicação do anel ou o OpenValens são as formas de o ler.
A comparar anéis? Veja
[anéis inteligentes sem subscrição](/pt/learn/devices/anel-inteligente-sem-subscricao).
