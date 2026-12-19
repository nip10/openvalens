---
title: "Aplicações de saúde e fitness para alojar no seu servidor: as opções em 2026"
description: "Aplicações de saúde e fitness para alojamento próprio comparadas em dezembro de 2026: licença, telemóvel, dispositivos, exportação e última versão."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: self-hosted-health-trackers
related:
  - open-source-health-apps
  - open-source-calorie-counters
  - apple-health-alternative-android
sources:
  - title: "SparkyFitness (GitHub, em inglês)"
    url: https://github.com/CodeWithCJ/SparkyFitness
  - title: "Open Wearables (GitHub, em inglês)"
    url: https://github.com/the-momentum/open-wearables
  - title: "wger Workout Manager (GitHub, em inglês)"
    url: https://github.com/wger-project/wger
  - title: "Endurain (GitHub, em inglês)"
    url: https://github.com/endurain-project/endurain
  - title: "FitTrackee (Codeberg, em inglês)"
    url: https://codeberg.org/FitTrackee/FitTrackee
  - title: "Ryot (GitHub, em inglês)"
    url: https://github.com/IgnisDa/ryot
  - title: "Workout Tracker (GitHub, em inglês)"
    url: https://github.com/jovandeginste/workout-tracker
  - title: "workout.cool (GitHub, em inglês)"
    url: https://github.com/Snouzy/workout-cool
  - title: "garmin-grafana (GitHub, em inglês)"
    url: https://github.com/arpanghosh8453/garmin-grafana
  - title: "OpenValens (GitHub, em inglês)"
    url: https://github.com/nip10/openvalens
faq:
  - q: "O SparkyFitness é de código aberto?"
    a: "Não tem uma licença de código aberto. A licença só permite uso não comercial, e o próprio README diz que o código está disponível mas não é código aberto. Ainda assim, pode corrê-lo no seu servidor para uso pessoal."
  - q: "Que aplicação de alojamento próprio sincroniza um relógio Garmin?"
    a: "Várias, de formas diferentes. O Endurain, o SparkyFitness e o garmin-grafana vão buscar os dados à sua conta Garmin Connect. O OpenValens sincroniza muitos relógios Garmin por Bluetooth a partir da aplicação do telemóvel, sem a conta Garmin. O FitTrackee e o Workout Tracker recebem os ficheiros de treino que carregar."
  - q: "Posso alojar o Apple Health no meu servidor?"
    a: "O Apple Health em si não: fica no iPhone. Uma aplicação de alojamento próprio com aplicação para iPhone pode ler o Apple Health e enviar os registos para o seu servidor. O OpenValens, o SparkyFitness e o wger fazem-no, para tipos de dados diferentes."
---

Uma aplicação de saúde ou fitness com alojamento próprio guarda os seus
registos num servidor que gere, em vez da nuvem de uma empresa. Os projetos
abaixo são mais diferentes do que o rótulo sugere: uns são diários de
treino, um é uma camada de dados para programadores, e poucos guardam um
registo de saúde completo. Esta página compara dez deles pela licença,
aplicações para telemóvel, sincronização de dispositivos, exportação e
última versão, verificados no GitHub e no Codeberg a 19 de dezembro de 2026.
O OpenValens é um deles, e somos nós que o fazemos: a sua linha vem do
próprio código, e as outras dos repositórios de cada projeto.

## A comparação

| Projeto                                                             | Licença                          | O que guarda                                                                                       | Telemóvel                                                | Dispositivos e aplicações                                                                                    | Exportação                           | Última versão       |
| ------------------------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------ | ------------------- |
| [OpenValens](https://github.com/nip10/openvalens)                   | AGPL-3.0                         | Análises, registos clínicos, sono, treinos, refeições, corpo, sinais vitais, ciclo, suplementos    | iPhone e Android (App Store, Google Play), e web         | Apple Health, Health Connect e mais de 300 dispositivos vestíveis por Bluetooth                              | JSON, CSV, resumo para imprimir      | v1.2.1, 15/11/2026  |
| [SparkyFitness](https://github.com/CodeWithCJ/SparkyFitness)        | Não comercial, código disponível | Alimentação, exercício, água, sono, jejum, humor, corpo, ciclo, medicamentos                       | iPhone (App Store); Android em APK, Play em beta fechada | Apple Health, Health Connect, Garmin, Fitbit, Polar, Oura, Withings e outros, através das respetivas contas  | CSV (segundo o próprio projeto)      | v1.13.2, 30/11/2026 |
| [Open Wearables](https://github.com/the-momentum/open-wearables)    | MIT                              | Camada de dados para programadores: atividade, sono, treinos, frequência cardíaca, peso            | Nenhuma nas lojas; SDK para telemóvel                    | Garmin, Oura, WHOOP, Polar, Suunto, Strava, Withings e outros; Apple Health e Health Connect através dos SDK | API REST, servidor MCP               | 0.11.0, 2/11/2026   |
| [wger](https://github.com/wger-project/wger)                        | AGPL-3.0                         | Planos e registos de treino, planos e diário alimentar, peso, medidas                              | iPhone, Android (Play e F-Droid)                         | Medidas corporais do Apple Health ou do Health Connect                                                       | CSV do peso, PDF, API REST           | 2.7, 3/9/2026       |
| [Endurain](https://github.com/endurain-project/endurain)            | AGPL-3.0                         | Atividades com GPS, equipamento, peso, passos, sono, água, objetivos                               | Android (APK no GitHub)                                  | Strava, Garmin Connect, Gadgetbridge; carregamento de GPX, TCX e FIT                                         | ZIP que se importa noutra instalação | v0.22.3, 17/12/2026 |
| [FitTrackee](https://codeberg.org/FitTrackee/FitTrackee)            | AGPL-3.0                         | Treinos ao ar livre e equipamento                                                                  | Nenhuma própria                                          | Sem sincronização própria; carregamento de GPX, FIT, KML e TCX                                               | ZIP com JSON e os seus ficheiros     | v1.4.0, 6/12/2026   |
| [Ryot](https://github.com/IgnisDa/ryot)                             | GPL-3.0                          | Multimédia, treinos e medidas corporais                                                            | Aplicação web instalável (PWA)                           | Importa do Hevy, do Strong e do openScale                                                                    | JSON                                 | v10.6.0, 24/11/2026 |
| [Workout Tracker](https://github.com/jovandeginste/workout-tracker) | MIT                              | Treinos com GPS e manuais, peso, passos, equipamento                                               | Nenhuma encontrada                                       | Carregamento de GPX, TCX e FIT; envio por API de aplicações como o FitoTrack                                 | API                                  | v3.0.1, 15/12/2026  |
| [workout.cool](https://github.com/Snouzy/workout-cool)              | MIT                              | Planos de treino, biblioteca de exercícios e progresso                                             | Nenhuma referida                                         | Nenhuma encontrada                                                                                           | Não verificado                       | v1.3.3, 10/12/2026  |
| [garmin-grafana](https://github.com/arpanghosh8453/garmin-grafana)  | BSD-3-Clause                     | Frequência cardíaca, passos, sono, stress, Body Battery e atividades da Garmin, em painéis Grafana | Nenhuma                                                  | Garmin Connect, com recolha agendada                                                                         | CSV                                  | v0.6.0, 1/12/2026   |

As datas das versões vêm do GitHub e do Codeberg, a 19 de dezembro de 2026.
A aplicação OpenValens para telemóvel está na versão 1.3.0 na
[App Store](https://apps.apple.com/app/openvalens/id6829515766) (11 de
dezembro de 2026). O Fasten OnPrem, um registo de saúde pessoal com
alojamento próprio que aparece muitas vezes nestas listas, está arquivado
desde julho de 2026; veja a nossa
[comparação com o Fasten Health](/compare/fasten-health) (em inglês).

## Qual serve para quê

- **Um diário de treinos e percursos GPS.** O Endurain, o FitTrackee e o
  Workout Tracker giram à volta das atividades e dos seus percursos. O
  Endurain vai mais longe, com sincronização com o Strava e o Garmin Connect
  e registos como o peso e o sono. Se o que quer são mapas e equipamento, um
  destes serve melhor do que um registo de saúde.
- **Treino de ginásio.** O wger tem planos, registos e uma instância pública
  em wger.de, com aplicações para os dois sistemas. O workout.cool centra-se
  em planos e numa biblioteca de exercícios.
- **Alimentação e um pouco de tudo.** O SparkyFitness é o que cobre mais
  terreno, com muitas bases de dados de alimentos e ligações a contas de
  fabricantes. A licença só permite uso não comercial, por isso confirme se
  serve para o seu caso.
- **Painéis com os dados de um fabricante.** O garmin-grafana leva a sua
  conta Garmin para o InfluxDB e o Grafana. Serve bem se já usa o Grafana e
  quer gráficos, não um diário.
- **Construir a sua própria aplicação.** O Open Wearables é uma camada de
  dados com API e servidor MCP, não uma aplicação para os registos de uma
  pessoa.
- **Multimédia e treinos no mesmo sítio.** O Ryot guarda um registo de
  multimédia e os seus treinos na mesma aplicação.

## Onde entra o OpenValens

O OpenValens é um registo de saúde pessoal: análises marcador a marcador,
registos clínicos, sono, treinos, diário de refeições, medidas corporais,
sinais vitais, ciclo, suplementos e registos personalizados, num só registo.
O que faz em dezembro de 2026, segundo o código:

- **Instalação.** Uma instalação suportada: Docker Compose com um script de
  configuração, imagens publicadas para `amd64` e `arm64`, cópias de
  segurança encriptadas e HTTPS. Veja o
  [alojamento próprio](/pt/self-hosting).
- **Aplicações das lojas.** As mesmas aplicações para iPhone e Android
  iniciam sessão no seu servidor ou no OpenValens Cloud. Leem o Apple Health
  e o Health Connect, e sincronizam muitos dispositivos
  [Garmin](/pt/devices/garmin), Amazfit, Huawei, Xiaomi e outros diretamente
  por Bluetooth, sem a nuvem do fabricante. A
  [lista de dispositivos](/pt/devices) mostra o estado de cada modelo.
- **Contas de fabricantes, se quiser.** O Oura, o WHOOP, o Polar, a Withings
  e o Google Health podem ligar-se através de uma aplicação de programador
  que regista junto de cada fabricante. O caminho pelo telemóvel não precisa
  de nenhuma delas.
- **Exportação.** Tudo em JSON ou CSV, ou num resumo para imprimir.
- **O que não é.** Não tem mapas GPS nem análise de percursos, nem feed
  social. Se é isso que mais conta, o Endurain ou o FitTrackee servem melhor.

O alojamento próprio é gratuito. Se preferir não gerir um servidor, o
OpenValens Cloud corre o mesmo código na UE por €7,99/mês ou €69/ano, depois
de um período experimental de 30 dias. Para o lado do telemóvel, veja
[aplicações de saúde de código aberto](/pt/learn/data/aplicacoes-de-saude-codigo-aberto).
