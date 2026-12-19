---
title: Exportar os seus dados de saúde e exercício
description: "Como exportar os seus dados da Fitbit, Health Connect, Withings, Polar, COROS, Suunto, Xiaomi, Garmin, Apple Health e outras aplicações."
updated: 2026-12-19
sources:
  - https://support.google.com/googlehealth/answer/14236615?hl=en
  - https://support.google.com/android/answer/15323271?hl=en
  - https://support.withings.com/hc/en-us/articles/201491377
  - https://support.polar.com/en/how-to-download-all-your-data-from-polar-flow
  - https://support.coros.com/hc/en-us/articles/25002333092500-Requesting-a-Bulk-Export-of-COROS-Data
  - https://www.suunto.com/Support/faq-articles/suunto-app/what-type-of-files-can-i-export-from-the-suunto-app/
  - https://www.mi.com/ph/support/article/KA-11566/
---

Todas as aplicações desta lista lhe deixam levar uma cópia dos seus dados.
Onde fica a exportação, que ficheiro recebe e quanto tempo demora variam
muito. Cada guia dá os passos atuais, verificados nas páginas de ajuda da
própria empresa em dezembro de 2026 (cada guia indica a data), e diz com
franqueza o que o OpenValens consegue e não consegue trazer.

## Guias em português

| Aplicação                                   | Onde fica a exportação                    | O que recebe                  | Quanto tempo                         |
| ------------------------------------------- | ----------------------------------------- | ----------------------------- | ------------------------------------ |
| [Fitbit (Google)](/pt/export/fitbit)        | Google Takeout, com o Google Health       | Ficheiro ZIP                  | De minutos a alguns dias             |
| [Health Connect](/pt/export/health-connect) | Definições do Android → Health Connect    | ZIP no armazenamento na nuvem | Diária, semanal ou mensal            |
| [Withings](/pt/export/withings)             | Health Dashboard → Download my data (web) | Ficheiros CSV                 | Não indicado                         |
| [Polar](/pt/export/polar)                   | account.polar.com → Download your data    | Transferência por email       | Não indicado; 2 semanas para guardar |
| [COROS](/pt/export/coros)                   | Training Hub → Activity List (web)        | FIT ou TCX por email          | Não indicado                         |
| [Suunto](/pt/export/suunto)                 | Aplicação Suunto, um treino de cada vez   | FIT ou GPX                    | Imediato                             |
| [Xiaomi Mi Fitness](/pt/export/mi-fitness)  | Conta Xiaomi → Manage Your Data (web)     | Não indicado                  | Não indicado                         |

## Guias em inglês

Estes guias ainda só existem em inglês:

- [Garmin](/export/garmin): a exportação completa da conta Garmin, em ZIP
  com ficheiros FIT.
- [Apple Health](/export/apple-health): a exportação no iPhone, em ZIP com um
  ficheiro XML.
- [Oura](/export/oura), [WHOOP](/export/whoop) e
  [Samsung Health](/export/samsung-health).
- [Zepp (Amazfit)](/export/zepp) e [Huawei Health](/export/huawei-health).
- [MyFitnessPal](/export/myfitnesspal) e [Cronometer](/export/cronometer).

## O que o OpenValens consegue trazer hoje

O OpenValens ainda não importa ficheiros de exportação. Isso inclui o XML da
Apple, o ZIP do Health Connect, os ficheiros FIT, GPX e TCX e todos os CSV
dos fabricantes. Os seus dados têm, mesmo assim, três caminhos para entrar:

- **Pelo telemóvel.** A aplicação OpenValens para iPhone e Android lê o
  Apple Health e o [Health Connect](/pt/export/health-connect): passos,
  frequência cardíaca, calorias ativas, distância, peso, massa gorda, sono e
  treinos. Muitas aplicações de relógios e anéis escrevem nesses
  armazenamentos, por isso os seus dados chegam por aí. Ative em
  **Definições → Dados de saúde** na aplicação.
- **Diretamente do dispositivo.** Muitos relógios Garmin e Amazfit,
  pulseiras Huawei e Xiaomi, anéis, balanças e cintas de frequência cardíaca
  sincronizam com a aplicação OpenValens por Bluetooth, sem a nuvem do
  fabricante. Veja a [lista de dispositivos compatíveis](/pt/devices).
- **Pela nuvem do fabricante.** Um servidor pode ligar contas Oura, WHOOP,
  Polar, Withings e Google Health, quando quem o gere ativou essa ligação.
  Procure em **Definições → Integrações → Dispositivos** na aplicação web.

Guarde o ficheiro de exportação na mesma: é a sua própria cópia, e tem mais
do que qualquer sincronização.

## Tirar os seus dados do OpenValens

O OpenValens tem as suas próprias exportações, todas na página **Exportação
clínica**: uma página para imprimir ou folhas de cálculo para uma consulta,
um ficheiro JSON para outra aplicação de saúde e **Descarregar tudo**, um
único ZIP com todos os seus registos e anexos guardados.
