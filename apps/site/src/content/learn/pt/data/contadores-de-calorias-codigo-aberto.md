---
title: "Contadores de calorias de código aberto: alternativas ao MyFitnessPal"
description: "Contadores de calorias de código aberto comparados em dezembro de 2026: plataformas, bases de dados de alimentos, códigos de barras, exportação e contas."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: open-source-calorie-counters
related:
  - open-source-health-apps
  - self-hosted-health-trackers
  - supplement-tracker-apps
sources:
  - title: "OpenNutriTracker (GitHub, em inglês)"
    url: https://github.com/simonoppowa/OpenNutriTracker
  - title: "App Store: OpenNutriTracker"
    url: https://apps.apple.com/pt/app/opennutritracker/id6451490901
  - title: "Waistline (GitHub, em inglês)"
    url: https://github.com/davidhealey/waistline
  - title: "F-Droid: Waistline"
    url: https://f-droid.org/pt_PT/packages/com.waist.line/
  - title: "Energize (Codeberg, em inglês)"
    url: https://codeberg.org/epinez/Energize
  - title: "F-Droid: Energize"
    url: https://f-droid.org/pt_PT/packages/com.flasskamp.energize/
  - title: "Food You (GitHub, em inglês)"
    url: https://github.com/maksimowiczm/FoodYou
  - title: "FitBook (GitHub, em inglês)"
    url: https://github.com/brandonp2412/FitBook
  - title: "wger Workout Manager (GitHub, em inglês)"
    url: https://github.com/wger-project/wger
  - title: "SparkyFitness (GitHub, em inglês)"
    url: https://github.com/CodeWithCJ/SparkyFitness
  - title: "MyFitnessPal Help: How to use the Barcode Scanner (em inglês)"
    url: https://support.myfitnesspal.com/hc/en-us/articles/360032624771-How-to-use-the-Barcode-Scanner
  - title: "MyFitnessPal Help: Export your nutrition, progress and exercise data (em inglês)"
    url: https://support.myfitnesspal.com/hc/en-us/articles/360032273352-Export-your-nutrition-progress-and-exercise-data
  - title: "OpenValens (GitHub, em inglês)"
    url: https://github.com/nip10/openvalens
faq:
  - q: "Há algum contador de calorias de código aberto para iPhone?"
    a: "Sim. O OpenNutriTracker está na App Store, é gratuito e não precisa de conta, e o OpenValens e o wger também têm aplicação para iPhone. A maioria dos outros desta lista é só para Android."
  - q: "Os contadores de calorias de código aberto leem códigos de barras?"
    a: "A maioria sim, normalmente procurando o código no Open Food Facts. A página de ajuda do MyFitnessPal diz que a leitura de códigos de barras exige uma subscrição Premium desde 1 de outubro de 2022."
  - q: "Posso passar o meu diário do MyFitnessPal para uma destas aplicações?"
    a: "Não diretamente para nenhuma das que verificámos. A exportação do MyFitnessPal, para membros Premium e Premium+, dá três ficheiros CSV que pode guardar. A nossa comparação com o MyFitnessPal explica o que contêm."
---

Um contador de calorias de código aberto permite registar a alimentação
sem subscrição para as funções básicas, e a maioria guarda o diário no
telemóvel ou no seu próprio servidor. Diferem no sítio onde correm, nas
bases de dados de alimentos que pesquisam e na forma de tirar de lá o
diário. Esta página compara oito, verificados nos repositórios e nas lojas
a 19 de dezembro de 2026. O OpenValens tem um diário de refeições e está na
lista; somos nós que o fazemos.

## A comparação

| Aplicação                                                           | Licença                          | Plataformas                              | Dados dos alimentos                                                  | Código de barras | Exportação                       | Conta                       | Última versão       |
| ------------------------------------------------------------------- | -------------------------------- | ---------------------------------------- | -------------------------------------------------------------------- | ---------------- | -------------------------------- | --------------------------- | ------------------- |
| [OpenNutriTracker](https://github.com/simonoppowa/OpenNutriTracker) | GPL-3.0                          | iPhone (App Store), Android (Play)       | Open Food Facts, USDA FoodData Central, BLS alemã                    | Sim              | JSON, CSV                        | Nenhuma                     | v2.7.0, 9/11/2026   |
| [Waistline](https://github.com/davidhealey/waistline)               | GPL-3.0                          | Android (F-Droid, Play)                  | Open Food Facts; USDA como opção; os seus alimentos                  | Sim              | Cópia JSON, CSV do diário        | Nenhuma                     | 3.11.1, 15/8/2026   |
| [Energize](https://codeberg.org/epinez/Energize)                    | AGPL-3.0                         | Android (F-Droid, IzzyOnDroid)           | Open Food Facts, USDA, base de dados suíça                           | Sim              | Cópia encriptada                 | Nenhuma encontrada          | v0.15.0, 17/10/2026 |
| [Food You](https://github.com/maksimowiczm/FoodYou)                 | GPL-3.0                          | Android (F-Droid)                        | Open Food Facts, USDA, base de dados suíça                           | Não verificado   | Não verificado                   | Nenhuma                     | 3.4.9, 27/6/2026    |
| [FitBook](https://github.com/brandonp2412/FitBook)                  | MIT                              | Android (F-Droid, Play)                  | Cerca de 7000 alimentos incluídos, e o Open Food Facts               | Sim              | Não verificado                   | Não indicada                | 2.1.4, 14/12/2026   |
| [wger](https://github.com/wger-project/wger)                        | AGPL-3.0                         | Web, iPhone, Android                     | Open Food Facts                                                      | Sim              | PDF do plano alimentar, API REST | No servidor dele            | 2.7, 3/9/2026       |
| [SparkyFitness](https://github.com/CodeWithCJ/SparkyFitness)        | Não comercial, código disponível | Web no seu servidor, iPhone, APK Android | 13 fornecedores, incluindo o Open Food Facts e o USDA                | Sim              | CSV (segundo o projeto)          | No servidor dele            | v1.13.2, 30/11/2026 |
| [OpenValens](https://github.com/nip10/openvalens)                   | AGPL-3.0                         | Web, iPhone, Android                     | USDA FoodData Central, Open Food Facts, os seus alimentos e receitas | Sim              | JSON, CSV                        | No seu servidor ou no Cloud | v1.2.1, 15/11/2026  |

"Nenhuma" quer dizer que o projeto diz não ser precisa conta. As datas das
versões vêm do GitHub, do Codeberg e do F-Droid, a 19 de dezembro de 2026; a
aplicação OpenValens para telemóvel está na versão 1.3.0 na App Store.

## Em que diferem

- **No iPhone**, o OpenNutriTracker é a única aplicação desta lista que
  funciona sozinha e sem conta. O wger e o OpenValens têm aplicação para
  iPhone, mas ambos iniciam sessão num servidor.
- **No Android**, o Waistline, o Energize, o Food You e o FitBook guardam
  tudo no telemóvel. O Waistline tem a exportação mais simples: uma cópia
  completa em JSON e um CSV do diário.
- **Os dados dos alimentos** vêm sobretudo do Open Food Facts, uma base de
  dados colaborativa de produtos embalados, e do USDA FoodData Central. Se
  quer dados analisados em laboratório, com muitos micronutrientes, uma
  aplicação fechada como o Cronometer pode servir melhor; veja a nossa
  [comparação com o Cronometer](/compare/cronometer) (em inglês).
- **A leitura de códigos de barras** funciona na maioria. No MyFitnessPal
  exige o Premium, segundo
  [a página de ajuda](https://support.myfitnesspal.com/hc/en-us/articles/360032624771-How-to-use-the-Barcode-Scanner)
  (em inglês).

## Onde entra o OpenValens

O diário de refeições do OpenValens faz parte de um registo de saúde
completo, por isso serve se quer a alimentação ao lado do peso, dos treinos,
do sono e das análises, e não uma aplicação de calorias isolada. Em
dezembro de 2026:

- Pesquisa os catálogos do USDA FoodData Central e do Open Food Facts que o
  seu servidor importa, e os seus próprios alimentos e receitas.
- Lê códigos de barras com a câmara do telemóvel, e na web quando o
  navegador o permite, com o código escrito à mão como alternativa.
- Mostra os totais do dia e os micronutrientes, com metas opcionais, e um
  modo que esconde os números se preferir não os ver.
- A aplicação do telemóvel regista sem rede e sincroniza depois.
- Precisa de uma conta, no OpenValens Cloud ou no seu servidor, e exporta o
  diário em JSON ou CSV.

Se só quer um contador de calorias privado num telemóvel, o
OpenNutriTracker ou o Waistline são mais simples. Para as aplicações
fechadas de onde as pessoas vêm, veja a
[comparação com o MyFitnessPal](/compare/myfitnesspal) (em inglês).
