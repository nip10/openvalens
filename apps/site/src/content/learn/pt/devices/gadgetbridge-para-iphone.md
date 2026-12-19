---
title: "Gadgetbridge para iPhone: existe?"
description: "Não: o Gadgetbridge só existe para Android. O que pode usar no iPhone, que famílias de relógios sincronizam no iPhone e quais só no Android."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: gadgetbridge-iphone
related:
  - mi-band-iphone
  - amazfit-iphone
  - colmi-ring-iphone
  - huawei-android
sources:
  - title: "Gadgetbridge: Frequently asked questions (em inglês)"
    url: https://gadgetbridge.org/faq/
  - title: "Gadgetbridge: código-fonte e README no Codeberg (em inglês)"
    url: https://codeberg.org/Freeyourgadget/Gadgetbridge
  - title: "Gadgetbridge: Health Connect integration (em inglês)"
    url: https://gadgetbridge.org/basics/integrations/health-connect/
  - title: "Gadgetbridge: Supported gadgets (em inglês)"
    url: https://gadgetbridge.org/gadgets/
faq:
  - q: "O Gadgetbridge está na App Store?"
    a: "Não. Em dezembro de 2026, o Gadgetbridge é apenas uma aplicação para Android. As perguntas frequentes do projeto dizem que é feito com muito código específico do Android e que uma versão para iOS obrigaria a reescrevê-lo por completo. É distribuído pelo F-Droid, pelo IzzyOnDroid e pelo Codeberg."
  - q: "O OpenValens é uma versão do Gadgetbridge?"
    a: "Não. O OpenValens é uma aplicação à parte, que guarda um registo pessoal de saúde. O suporte Bluetooth direto adapta o trabalho de protocolo do Gadgetbridge (AGPL), e dá-lhe o devido crédito, para sincronizar registos de relógios, pulseiras e anéis no iPhone e no Android."
  - q: "O OpenValens mostra notificações no relógio ou instala mostradores?"
    a: "Não. O OpenValens apenas sincroniza registos, como passos, frequência cardíaca e sono, para o seu registo. O Gadgetbridge é uma aplicação de acompanhamento completa, com notificações, controlo de música, alarmes e atualizações de firmware, no Android."
  - q: "Porque é que o meu relógio Huawei só tem verificação da ligação no iPhone?"
    a: "A maior parte dos relógios Huawei e Honor mais recentes envia o histórico por Bluetooth Classic, que as aplicações para iPhone não podem usar com eles. No Android, o OpenValens sincroniza-os."
---

Não há Gadgetbridge para iPhone. Em dezembro de 2026, o Gadgetbridge é
apenas uma aplicação para Android: as suas
[perguntas frequentes](https://gadgetbridge.org/faq/) respondem à pergunta
sobre o iOS com "No, Gadgetbridge is built with a lot of Android specific code
and dependencies" ("Não, o Gadgetbridge é feito com muito código e
dependências específicos do Android") e acrescentam que uma versão para iOS
obrigaria a reescrevê-lo por completo. Se tem um iPhone e quer os registos do
seu relógio sem a aplicação do fabricante, o OpenValens é uma opção: a
aplicação para iPhone sincroniza muitos relógios, pulseiras e anéis
diretamente por Bluetooth, com trabalho de protocolo adaptado do Gadgetbridge.

## O que é o Gadgetbridge

O Gadgetbridge é uma aplicação para Android gratuita e de código aberto,
feita por voluntários, que substitui as aplicações dos fabricantes para
relógios, pulseiras, anéis e outros aparelhos Bluetooth. Não pede
conta e guarda tudo no telemóvel. O
[README no Codeberg](https://codeberg.org/Freeyourgadget/Gadgetbridge)
descreve-o como "an Android application" ("uma aplicação para Android"), com
licença AGPLv3, e indica o F-Droid, o IzzyOnDroid e o Codeberg como sítios
onde o obter. A sua [lista de dispositivos](https://gadgetbridge.org/gadgets/)
chega às centenas de modelos.

Se tem um telemóvel Android, o Gadgetbridge é uma excelente escolha, e
recomendamo-lo.

## A relação do OpenValens com o Gadgetbridge

O OpenValens não é o Gadgetbridge para iPhone. É um registo pessoal de
saúde: o seu sono, treinos, passos, análises, alimentação e outros registos
num só sítio que controla, no OpenValens Cloud ou no seu próprio servidor. As
aplicações para iPhone e Android comunicam diretamente por Bluetooth com os
dispositivos suportados, e a maior parte desse código de protocolo vem do
Gadgetbridge, com a mesma licença AGPL. Cada
[página de marca](/pt/devices) indica as páginas correspondentes do
Gadgetbridge.

Fazem trabalhos diferentes:

|                             | Gadgetbridge                                                                               | OpenValens                                                                          |
| --------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| Telemóveis                  | Android                                                                                    | iPhone e Android                                                                    |
| O que faz com o dispositivo | Acompanhamento completo: notificações, música, alarmes, definições, firmware e mostradores | Sincroniza registos (passos, frequência cardíaca, sono e outros) para o seu registo |
| Para onde vão os dados      | Ficam no telemóvel                                                                         | O seu servidor OpenValens (Cloud ou alojamento próprio)                             |
| Lista de dispositivos       | Centenas de aparelhos                                                                      | Menos: veja [a lista de dispositivos](/pt/devices)                                  |

## Que famílias sincronizam no iPhone

Tudo o que se segue vem dos mesmos dados da
[lista de dispositivos](/pt/devices), que mostra cada modelo e o seu estado.
"Suportado" significa que os registos sincronizam; "Experimental" significa
que o modelo pode ainda não funcionar, e a linha dele explica porquê.

Estas famílias sincronizam os registos no iPhone e também no Android, por
Bluetooth LE:

- **Relógios Garmin**: passos, frequência cardíaca, sono, VFC, frequência
  cardíaca em repouso, SpO₂, frequência respiratória e treinos. Veja
  [Garmin](/pt/devices/garmin).
- **Amazfit (Zepp OS)**: passos, frequência cardíaca e sono, com a chave de
  emparelhamento do dispositivo uma vez. Veja [Amazfit](/pt/devices/amazfit)
  e [Amazfit no iPhone](/pt/learn/devices/amazfit-iphone-sem-zepp).
- **Amazfit mais antigos, Zepp e Mi Band (2 a 6)**: passos, frequência
  cardíaca e sono, com a chave. Veja
  [Mi Band e Amazfit mais antigos](/pt/devices/mi-band).
- **Xiaomi Smart Band 8 e posteriores, relógios Redmi e Xiaomi**: por agora,
  só passos, com a chave. Veja [Xiaomi](/pt/devices/xiaomi) e
  [Mi Band no iPhone](/pt/learn/devices/mi-band-iphone-sem-mi-fitness).
- **Anéis inteligentes Colmi e Yawell**: passos, frequência cardíaca e sono,
  sem chave. Veja [anéis Colmi](/pt/devices/colmi-rings) e
  [o anel Colmi no iPhone](/pt/learn/devices/aplicacao-anel-colmi-iphone).
- **Pulseiras Huawei e Honor e relógios Bluetooth LE mais antigos**: passos,
  frequência cardíaca e sono, com um limite no iPhone (abaixo). Veja
  [Huawei](/pt/devices/huawei).
- **Híbridos Fossil e Skagen, alguns Casio G-Shock, Bangle.js e relógios
  GloryFit, Moyoung e FitPro**, além de cintas cardíacas, medidores de tensão
  arterial, termómetros e balanças Bluetooth. Cada página na
  [lista de dispositivos](/pt/devices) diz o que sincroniza.

## O que não sincroniza no iPhone

- **Dispositivos Bluetooth Classic.** A maior parte dos relógios Huawei e
  Honor mais recentes e os ciclocomputadores Garmin Edge enviam os registos
  por Bluetooth Classic, que as aplicações para iPhone não podem usar com
  eles. Do lado da Huawei, são o Watch GT 2 e o GT 2 Pro (não o GT 2e), o GT
  3 e posteriores, o GT Cyber, o GT Runner e o Runner 2, o Watch Fit 2 e
  posteriores, o Watch 3 e posteriores, o Watch D2 e o D3, o Watch Ultimate e
  o Ultimate 2, a Talk Band B6 e, da Honor, o MagicWatch 2, o Watch GS 3, o
  GS Pro e o Watch 4 e posteriores. No iPhone, a aplicação só verifica a
  ligação; no Android, sincronizam. Veja
  [relógios Huawei no Android](/pt/learn/devices/relogio-huawei-android-sem-huawei-health).
- **Algumas pulseiras e relógios Bluetooth LE da Huawei e da Honor.** Um
  dispositivo que emparelha com um método mais antigo precisa do seu
  endereço Bluetooth, que o iPhone mantém oculto, por isso a primeira
  sincronização não consegue terminar no iPhone. É o dispositivo que escolhe
  o método, por isso não se sabe de antemão que modelos são afetados. Os mais
  recentes emparelham de outra forma e sincronizam.
- **Pebble.** O Pebble Classic 2, o Pebble 2 Duo e o Pebble Time 2 (todos
  Experimentais) só sincronizam no iPhone se o relógio já estiver emparelhado
  com o telemóvel, por exemplo pela aplicação Pebble. Os Pebble mais antigos
  não se conseguem ligar.

## Se também tiver um telemóvel Android

No Android pode usar os dois. O Gadgetbridge pode escrever os dados do
dispositivo no Health Connect do telemóvel, e, como diz a sua
[página sobre o Health Connect](https://gadgetbridge.org/basics/integrations/health-connect/),
"no data is sent to external servers" ("nenhum dado é enviado para
servidores externos") por essa via. A aplicação OpenValens para Android lê o
Health Connect, por isso esses registos podem chegar ao seu servidor
OpenValens sem que o OpenValens fale com o relógio.

## Como começar no iPhone

1. Procure o seu modelo na [lista de dispositivos](/pt/devices).
2. Instale a aplicação OpenValens a partir da App Store e inicie sessão no
   [OpenValens Cloud](/pt#pricing) ou no seu próprio servidor.
3. Abra as Definições e depois Dispositivos. Em Dispositivos diretos,
   escolha o seu dispositivo e ligue-o.
4. Se a página do seu dispositivo disser que precisa de uma chave de
   emparelhamento, introduza-a uma vez e toque em "Sincronizar passos".
