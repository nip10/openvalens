---
title: "Aplicações de saúde de código aberto para Android e iPhone"
description: "Aplicações de saúde de código aberto comparadas em dezembro de 2026: quais correm no iPhone, quais só no Android, licenças, contas, exportação e versões."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: open-source-health-apps
related:
  - self-hosted-health-trackers
  - open-source-calorie-counters
  - gadgetbridge-iphone
  - supplement-tracker-apps
sources:
  - title: "Gadgetbridge (Codeberg, em inglês)"
    url: https://codeberg.org/Freeyourgadget/Gadgetbridge
  - title: "F-Droid: Gadgetbridge"
    url: https://f-droid.org/pt_PT/packages/nodomain.freeyourgadget.gadgetbridge/
  - title: "drip, the open-source cycle tracking app (em inglês)"
    url: https://dripapp.org/
  - title: "drip (GitLab, em inglês)"
    url: https://gitlab.com/bloodyhealth/drip
  - title: "Mensinator (GitHub, em inglês)"
    url: https://github.com/EmmaTellblom/Mensinator
  - title: "OpenNutriTracker (GitHub, em inglês)"
    url: https://github.com/simonoppowa/OpenNutriTracker
  - title: "App Store: OpenNutriTracker"
    url: https://apps.apple.com/pt/app/opennutritracker/id6451490901
  - title: "openScale (GitHub, em inglês)"
    url: https://github.com/oliexdev/openScale
  - title: "OpenTracks (Codeberg, em inglês)"
    url: https://codeberg.org/OpenTracksApp/OpenTracks
  - title: "FitoTrack (Codeberg, em inglês)"
    url: https://codeberg.org/jannis/FitoTrack
  - title: "MedTimer (GitHub, em inglês)"
    url: https://github.com/Futsch1/medTimer
  - title: "InfiniLink (GitHub, em inglês)"
    url: https://github.com/InfiniTimeOrg/InfiniLink
  - title: "Medito (GitHub, em inglês)"
    url: https://github.com/meditohq/medito-app
  - title: "LoopDocs (em inglês)"
    url: https://loopkit.github.io/loopdocs/
  - title: "OpenValens (GitHub, em inglês)"
    url: https://github.com/nip10/openvalens
faq:
  - q: "Existe um Apple Health de código aberto?"
    a: "Não como substituto da aplicação Saúde, que faz parte do iOS. No iPhone, há aplicações de código aberto que cobrem partes dela: o drip para o ciclo, o OpenNutriTracker para a alimentação, o Medito para meditação, e o OpenValens para um registo completo que lê o Apple Health e guarda uma cópia num servidor à sua escolha."
  - q: "Porque é que a maioria das aplicações de saúde de código aberto é só para Android?"
    a: "O Android permite instalar aplicações a partir do F-Droid ou de ficheiros APK. Uma aplicação na App Store precisa de uma conta de programador da Apple e da revisão da Apple. Vários projetos desta lista só se distribuem pelo F-Droid ou pelo GitHub por essa razão."
  - q: "Estas aplicações precisam de conta?"
    a: "A maioria não. O Gadgetbridge, o Mensinator, o OpenNutriTracker, o openScale e o MedTimer dizem funcionar sem conta e guardam os dados no telemóvel. O OpenValens precisa de uma conta no servidor que usar, porque o objetivo é um registo partilhado entre o telemóvel e a web."
---

"Aplicação de saúde de código aberto" quer dizer, sobretudo, aplicações
pequenas com uma só função, e poucas que fazem tudo. No Android há muitas,
a maioria no F-Droid. No iPhone há meia dúzia, porque a App Store exige uma
conta de programador da Apple e uma revisão. Esta página lista as que
conseguimos verificar, com onde corre cada uma, se precisa de conta, como
tirar de lá os seus dados e a última versão a 19 de dezembro de 2026. O
OpenValens está na lista, e somos nós que o fazemos.

## A comparação

| Aplicação                                                           | O que faz                                                                         | Licença    | iPhone                                                 | Android              | Conta                            | Exportação                         | Última versão               |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------ | -------------------- | -------------------------------- | ---------------------------------- | --------------------------- |
| [Gadgetbridge](https://codeberg.org/Freeyourgadget/Gadgetbridge)    | Usa relógios e pulseiras Bluetooth sem a aplicação do fabricante                  | AGPL-3.0   | Não                                                    | F-Droid              | Nenhuma                          | Cópia ZIP, base de dados, GPX, FIT | 2026.11.1, 7/11             |
| [drip](https://dripapp.org/)                                        | Registo do ciclo menstrual; os dados ficam no dispositivo                         | GPL-3.0    | App Store                                              | F-Droid, Google Play | Não indicado                     | Importar e exportar nas definições | 1.2610.24 (App Store), 6/11 |
| [Mensinator](https://github.com/EmmaTellblom/Mensinator)            | Registo da menstruação com sintomas personalizados                                | MIT        | Não                                                    | F-Droid, Google Play | Nenhuma                          | Exportar e importar cópias         | v2.1, 28/7                  |
| [OpenNutriTracker](https://github.com/simonoppowa/OpenNutriTracker) | Contador de calorias e diário alimentar                                           | GPL-3.0    | App Store                                              | Google Play          | Nenhuma                          | JSON, CSV                          | v2.7.0, 9/11                |
| [openScale](https://github.com/oliexdev/openScale)                  | Peso e medidas corporais, com balanças Bluetooth                                  | GPL-3.0    | Não                                                    | F-Droid, Google Play | Nenhuma                          | CSV                                | v3.1.5, 12/12               |
| [OpenTracks](https://codeberg.org/OpenTracksApp/OpenTracks)         | Registo de desporto com GPS                                                       | Apache-2.0 | Não                                                    | F-Droid, Google Play | Não indicado                     | GPX, KML, KMZ                      | v4.29.1, 13/12              |
| [FitoTrack](https://codeberg.org/jannis/FitoTrack)                  | Registo de treinos, sem anúncios                                                  | GPL-3.0    | Não                                                    | F-Droid, Google Play | Não indicado                     | Exportar treinos, importar GPX     | v16.3, 22/8                 |
| [MedTimer](https://github.com/Futsch1/medTimer)                     | Lembretes de medicação e registo de tomas, sem internet                           | MIT        | Não                                                    | F-Droid, Google Play | Nenhuma                          | CSV, cópia JSON                    | v1.26.11, 19/12             |
| [Medito](https://github.com/meditohq/medito-app)                    | Meditação gratuita, sem registo                                                   | AGPL-3.0   | App Store                                              | Google Play          | Nenhuma                          | Não verificado                     | 2612.5.0 (App Store), 6/12  |
| [InfiniLink](https://github.com/InfiniTimeOrg/InfiniLink)           | Aplicação de iPhone para o relógio PineTime                                       | GPL-3.0    | App Store (1.0.2, de 2022); mais recente no TestFlight | Não                  | Não indicado                     | GPX dos treinos; Apple Health      | Sem versão datada           |
| [OpenValens](https://github.com/nip10/openvalens)                   | Um registo de saúde completo: análises, sono, treinos, alimentação, sinais vitais | AGPL-3.0   | App Store                                              | Google Play          | Sim, no seu servidor ou no Cloud | JSON, CSV, resumo para imprimir    | 1.3.0 (App Store), 11/12    |

Todas as datas são de 2026, do repositório de cada projeto, do F-Droid ou da
App Store, verificadas a 19 de dezembro de 2026. "Não indicado" quer dizer
que as páginas do projeto que lemos não o dizem.

## No iPhone

Quatro aplicações de código aberto desta lista estão na App Store: o drip, o
OpenNutriTracker, o Medito e o OpenValens. O InfiniLink também, mas a versão
da App Store é de 2022 e as mais recentes saem pelo TestFlight. O
Gadgetbridge não tem versão para iPhone; o nosso guia sobre o
[Gadgetbridge para iPhone](/pt/learn/devices/gadgetbridge-para-iphone)
explica o que usar em vez dele.

## No Android

O Android tem mais, porque o F-Droid distribui aplicações de código aberto
sem passar pela Play Store. O Gadgetbridge comunica com muitos relógios e
pulseiras por Bluetooth, sem conta, e pode escrever no Health Connect. Para
uma só tarefa, uma aplicação pequena serve muitas vezes melhor do que uma
grande: o Mensinator ou o drip para o ciclo, o openScale para uma balança, o
OpenTracks ou o FitoTrack para treinos com GPS, o MedTimer para lembretes
de medicação.

## Projetos para a diabetes

Alguns projetos de código aberto funcionam com sensores de glicose e bombas
de insulina: o Nightscout, o xDrip+, o AAPS e o Loop. São feitos e mantidos
pelas suas comunidades, vários têm de ser compilados a partir do código pela
própria pessoa que os usa, e a documentação do Loop diz que não está aprovado
para terapêutica. Ficam fora do âmbito desta página: leia a documentação de
cada projeto e fale com a sua equipa de saúde.

## Onde entra o OpenValens

As aplicações acima fazem cada uma uma coisa e, quase sempre, num só
telemóvel. O OpenValens faz o contrário: um só registo no iPhone, no Android
e na web, num servidor à sua escolha (o OpenValens Cloud na UE, ou o seu).
Na prática, em dezembro de 2026:

- Lê o Apple Health e o Health Connect, e sincroniza mais de 300
  dispositivos vestíveis por Bluetooth, muitos deles com protocolos trazidos
  do Gadgetbridge. Veja a [lista de dispositivos](/pt/devices).
- Guarda análises, registos clínicos, sono, treinos, diário de refeições,
  medidas corporais, sinais vitais, ciclo e suplementos no mesmo sítio.
- Precisa de uma conta, no Cloud ou no seu servidor, e exporta tudo em JSON
  ou CSV.
- Não é pequeno: se só quer uma aplicação do ciclo ou de calorias que nunca
  sai do telemóvel, o drip, o Mensinator ou o OpenNutriTracker servem melhor.

Para o alojar no seu servidor, veja as
[aplicações de saúde e fitness para alojamento próprio](/pt/learn/data/aplicacoes-saude-fitness-alojamento-proprio)
e o [alojamento próprio](/pt/self-hosting).
