---
title: "Usar um relógio Huawei no Android sem instalar o Huawei Health"
description: "O Huawei Health não está no Google Play. Como a aplicação OpenValens para Android sincroniza relógios Huawei e Honor por Bluetooth, e que modelos funcionam."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: huawei-android
related:
  - huawei-health-data
  - gadgetbridge-iphone
  - fitness-tracker-no-subscription
sources:
  - title: "Huawei Support: How to download and update the Huawei Health app (em inglês)"
    url: https://consumer.huawei.com/en/support/content/en-us15981770
  - title: "GSMArena: You can no longer download Huawei Health from the Play Store, 2 de abril de 2023 (em inglês)"
    url: https://www.gsmarena.com/you_can_no_longer_download_huawei_health_from_the_play_store-news-58056.php
  - title: "Gadgetbridge: Huawei and Honor watches and bands (em inglês)"
    url: https://gadgetbridge.org/gadgets/wearables/huawei-honor/
faq:
  - q: "O Huawei Health está no Google Play?"
    a: "Não. O Huawei Health saiu da Play Store em 2023, como noticiou o GSMArena a 2 de abril de 2023. Em dezembro de 2026, a página de transferência da própria Huawei encaminha quem usa Android para o site da Huawei, um código QR e a AppGallery, e não menciona o Google Play."
  - q: "Que relógios Huawei sincronizam no Android com o OpenValens?"
    a: "Todos os modelos Huawei e Honor que o OpenValens lista sincronizam no Android, incluindo o Watch GT 2 a GT 7, o Watch Fit 2 a Fit 5, o Watch 3 a Watch 6, o Watch D2 e D3, o Watch Ultimate e as pulseiras Huawei e Honor. Alguns são Experimentais; a página da Huawei indica cada um."
  - q: "Também funciona no iPhone?"
    a: "Só nas pulseiras e nos relógios mais antigos, que usam Bluetooth LE, e alguns desses não conseguem concluir a primeira sincronização no iPhone. Os relógios mais recentes enviam os registos por Bluetooth Classic, que as aplicações para iPhone não podem usar com eles, por isso, no iPhone, a aplicação só verifica a ligação."
  - q: "O relógio continua a receber notificações e mostradores?"
    a: "Não através do OpenValens, que apenas sincroniza registos. No Android, o Gadgetbridge é uma aplicação de acompanhamento gratuita e de código aberto que se ocupa das notificações e de muito mais, e também funciona sem o Huawei Health."
---

Pode. A aplicação OpenValens para Android emparelha com relógios Huawei e
Honor diretamente por Bluetooth e guarda os **passos, a frequência cardíaca e
o sono** registados no relógio no seu próprio registo, sem o Huawei Health e
sem HUAWEI ID. Isto importa no Android porque o Huawei Health não está no
Google Play: em dezembro de 2026, a
[página de transferência da Huawei](https://consumer.huawei.com/en/support/content/en-us15981770)
encaminha quem usa Android para o site da Huawei, um código QR ou a
AppGallery, e a aplicação saiu da Play Store em 2023
([GSMArena, 2 de abril de 2023](https://www.gsmarena.com/you_can_no_longer_download_huawei_health_from_the_play_store-news-58056.php)).

## Que relógios sincronizam no Android

Todos os modelos Huawei e Honor da [página da Huawei](/pt/devices/huawei)
sincronizam no Android. A maior parte dos relógios mais recentes envia o
histórico por **Bluetooth Classic**, e o OpenValens tem a sua própria ligação
Bluetooth Classic no Android para eles; as pulseiras e os relógios mais
antigos usam Bluetooth LE. Na data acima:

| Relógio                                                                                                                                                                                                                                                                                         | Estado no Android |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| [Watch GT 2](/pt/devices/huawei/watch-gt-2), [GT 3](/pt/devices/huawei/watch-gt-3), GT 3 Pro, GT 3 SE, [GT 4](/pt/devices/huawei/watch-gt-4), [GT 5](/pt/devices/huawei/watch-gt-5), GT 5 Pro, [GT 6](/pt/devices/huawei/watch-gt-6), GT 6 Pro, [GT 7](/pt/devices/huawei/watch-gt-7), GT 7 Pro | Suportado         |
| Watch GT Cyber, GT Runner, GT Runner 2                                                                                                                                                                                                                                                          | Suportado         |
| [Watch Fit 2](/pt/devices/huawei/watch-fit-2), [Fit 3](/pt/devices/huawei/watch-fit-3), [Fit 4](/pt/devices/huawei/watch-fit-4), Fit 4 Pro, [Fit 5](/pt/devices/huawei/watch-fit-5)                                                                                                             | Suportado         |
| Watch 3, Watch 3 Pro, Watch D2, Watch D3, Watch Ultimate, Watch Ultimate 2, Talk Band B6                                                                                                                                                                                                        | Suportado         |
| Honor MagicWatch 2, Watch 4, Watch 4 Pro, Watch 5, Watch 5 Pro, Watch 6, Watch GS 3, Watch GS Pro                                                                                                                                                                                               | Suportado         |
| Watch GT 2 Pro, Watch Fit 5 Pro, Watch 4, Watch 4 Pro, Watch 5, Watch 6, Watch 6 Pro                                                                                                                                                                                                            | Experimental      |
| Huawei Band 2, 3 Pro, 3e, 4, 4 Pro, 4e e 6 a 10, Honor Band 3 a 6, Honor Magic Watch, Watch GT, Watch Fit (Bluetooth LE)                                                                                                                                                                        | Suportado         |

Os modelos Experimentais podem ainda não funcionar: o Gadgetbridge, em cujo
trabalho de protocolo o OpenValens assenta, marca-os como experimentais.
Alguns modelos Bluetooth LE são Experimentais pela mesma razão: a Huawei Band
2 Pro, 11 e 11 Pro, a Honor Band 7, 9 e 10 e o Watch GT 2e. A linha de cada
modelo na [página da Huawei](/pt/devices/huawei) é a resposta atualizada.

## O que sincroniza, e o que perde

- **Sincroniza:** passos, frequência cardíaca e sono, a partir do histórico
  guardado no relógio, sempre que a aplicação se liga.
- **Fica com o Huawei Health:** mostradores, definições, atualizações de
  firmware e as funcionalidades próprias da Huawei. O OpenValens não envia
  notificações para o relógio.

Se quer uma aplicação de acompanhamento completa no Android sem o Huawei
Health, o [Gadgetbridge](https://gadgetbridge.org/gadgets/wearables/huawei-honor/)
faz notificações, definições e muito mais, e indica que o primeiro
emparelhamento funciona sem a aplicação do fabricante. O suporte Huawei do
OpenValens assenta no trabalho dele.

## Configurar no Android

1. Instale a aplicação OpenValens a partir do Google Play e inicie sessão no
   [OpenValens Cloud](/pt#pricing) ou no seu próprio servidor.
2. Se o relógio estiver emparelhado com o Huawei Health (ou o Honor Health)
   em algum telemóvel, desemparelhe-o aí primeiro. Caso contrário, o relógio
   recusa o novo emparelhamento.
3. No OpenValens, abra as Definições e depois Dispositivos. Em Dispositivos
   diretos, escolha o seu relógio e ligue-o.
4. Um relógio Bluetooth Classic mostra o pedido de emparelhamento do
   Android: aceite-o.
5. Os relógios mais recentes pedem-lhe que confirme o emparelhamento no
   relógio na primeira vez. Tem 30 segundos.
6. Os registos guardados no relógio sincronizam assim que estiver ligado.

Se a aplicação disser que o relógio indicou um estado que ainda não
reconhece, o relógio pode precisar da primeira configuração no Huawei Health; é
o único caso em que precisa da aplicação do fabricante. Mantenha o relógio
perto do telemóvel durante a primeira sincronização.

## No iPhone

No iPhone, os relógios Bluetooth Classic acima só têm verificação da
ligação, porque as aplicações para iPhone não podem usar Bluetooth Classic
com eles. As pulseiras Huawei e os relógios Bluetooth LE mais antigos podem
sincronizar no iPhone, mas alguns não conseguem concluir lá a primeira
sincronização, porque emparelham com um método que precisa do endereço
Bluetooth do relógio, que o iPhone oculta. Se os seus registos já estão no
Huawei Health, veja
[os dados do Huawei Health no Apple Health ou no Health Connect](/pt/learn/devices/dados-huawei-health-apple-health-health-connect).
