---
title: Como exportar os seus dados da Withings
description: "Exportar os dados da Withings (Health Mate) em 2026: «Download my data» na web, a exportação pela aplicação, ECG em PDF e o que o OpenValens consegue ler."
updated: 2026-12-19
sources:
  - https://support.withings.com/hc/en-us/articles/201491377
  - https://support.withings.com/hc/en-us/articles/360001391287-Privacy-How-can-I-export-my-data
  - https://support.withings.com/hc/en-us/articles/17091647688465
  - https://support.withings.com/hc/en-us/articles/27322856325905-Partner-Apps-Sharing-data-with-Health-Connect
  - https://media.withings.com/web/legal/legal-pdf/privacy-policy/wo-fr-withings-privacy-policy-20260424.pdf
---

**Em resumo:** a exportação completa faz-se na web, no Health Dashboard da
Withings: o seu avatar → **Settings** → escolha o utilizador → **Download my
data**. Recebe o histórico em ficheiros CSV, que abrem em qualquer folha de
cálculo: peso e composição corporal, tensão arterial, atividade, sono,
temperatura e mais. A aplicação Withings (chamava-se Health Mate até 2023)
também lhe envia a mesma exportação por email. A Withings não diz quanto tempo
demora. O site da Withings está em inglês, por isso os nomes dos menus ficam
como lá aparecem.

## Exportar tudo na web

1. Num navegador, abra o Health Dashboard da Withings em
   `healthmate.withings.com` e inicie sessão.
2. Clique no seu avatar, no canto superior direito, e escolha **Settings**.
3. Escolha o utilizador cujos dados quer. Uma conta Withings pode ter várias
   pessoas.
4. Clique em **Download my data**. Abre-se uma página onde transfere o
   ficheiro CSV.

([Withings: Online Dashboard, Exporting my data](https://support.withings.com/hc/en-us/articles/201491377))

A Withings tem também uma ligação direta que exporta todos os dados de uma
vez
([Withings: How can I export my data?](https://support.withings.com/hc/en-us/articles/360001391287-Privacy-How-can-I-export-my-data)).

## Exportar a partir da aplicação

Na aplicação, o apoio da Withings indica **Perfil → Definições (ícone da
roda dentada) → Export All Health Data**; depois escolhe o perfil e inicia
a exportação. Recebe um email com uma ligação para um ZIP com ficheiros CSV. O
artigo da própria Withings sobre este caminho só se lê com sessão iniciada,
por isso estes nomes vêm de uma resposta do apoio da Withings de dezembro de
2025 e podem variar ligeiramente na sua versão da aplicação.

## Um ECG em PDF

Para mostrar a um médico um ECG do ScanWatch, a Withings indica: **Home** →
o registo do ECG → **Share a Complete Health Report** → **Share this
measurement as a PDF** → **Standard** ou **Compact** → **Export**, e depois o
ícone de partilha
([Withings: Sharing ECG recordings with your doctor](https://support.withings.com/hc/en-us/articles/17091647688465)).

## O que vem no ficheiro

Segundo as páginas de exportação da Withings, em dezembro de 2026:

| Dados                | Colunas                                                                     |
| -------------------- | --------------------------------------------------------------------------- |
| Atividade            | Data, passos, distância, desnível, calorias ativas                          |
| Tensão arterial      | Frequência cardíaca, valores sistólico e diastólico, comentários            |
| Peso                 | Peso, massa gorda, óssea e muscular, hidratação, comentários                |
| Sono                 | Duração, sono leve, profundo e REM, tempo acordado, hora de acordar         |
| Temperatura corporal | Data, valor, comentários                                                    |
| SpO₂                 | Medições e comentários, só do Pulse Ox e do ScanWatch                       |
| Também               | Calorias, altura e dados do ambiente dos sensores Home e de qualidade do ar |

O que recebe depende dos produtos Withings que usa. A distância e o peso
seguem as unidades da sua conta, e as temperaturas vêm sempre em graus
Celsius. As páginas da Withings não dizem se os ECG vêm na exportação; o PDF
acima dá-lhe um de cada vez.

## O seu direito a uma cópia (UE e Reino Unido)

A responsável pelos seus dados é a Withings SAS, em França. A política de
privacidade (24 de abril de 2026) diz que o direito de portabilidade se
exerce pela exportação descrita na secção «Import et export de données» do
Centro de Ajuda, e que pode escrever ao encarregado da proteção de dados para
`privacy@withings.com` ou para Withings – DPO, 2 rue Maurice Hartmann, 92130
Issy-les-Moulineaux, França. Podem pedir-lhe um comprovativo de identidade.
As queixas vão para a autoridade francesa de proteção de dados, a CNIL
([política de privacidade da Withings, PDF, em francês](https://media.withings.com/web/legal/legal-pdf/privacy-policy/wo-fr-withings-privacy-policy-20260424.pdf)).

## Trazer para o OpenValens

- **Ligação à conta Withings.** Se quem gere o seu servidor OpenValens
  ativou a ligação à Withings, abra **Definições → Integrações →
  Dispositivos** na aplicação web e escolha **Ligar**. Traz o peso, a massa
  gorda e os resumos do sono. Veja
  [Wearables](https://github.com/nip10/openvalens/blob/main/docs/wearables.md)
  (em inglês).
- **Pelo telemóvel.** A aplicação Withings pode partilhar dados com o
  [Apple Health](/export/apple-health) (em inglês) e com o
  [Health Connect](/pt/export/health-connect): **Perfil → Definições → Export
  health data to Apple Health** (ou **to Health Connect**). A aplicação
  OpenValens lê daí os passos, a frequência cardíaca, o sono, o peso, a massa
  gorda e os treinos. A Withings diz que no iPhone a sincronização não é
  automática, por isso abra a aplicação Withings de vez em quando. Diz
  também que as contas criadas depois de 13 de outubro de 2026 têm de
  subscrever o Withings+ para enviar dados para outras aplicações
  ([Withings: Sharing data with Health Connect](https://support.withings.com/hc/en-us/articles/27322856325905-Partner-Apps-Sharing-data-with-Health-Connect)).
- **Não por Bluetooth.** O OpenValens não sincroniza diretamente balanças,
  relógios ou medidores de tensão da Withings. Veja na
  [lista de dispositivos compatíveis](/pt/devices) as balanças e os medidores
  que sincronizam.
- **O ficheiro de exportação.** O OpenValens ainda não importa os ficheiros
  CSV da Withings. Guarde-os como a sua própria cópia.

## Fontes

Verificado a 19 de dezembro de 2026.

- [Withings: Online Dashboard, Exporting my data](https://support.withings.com/hc/en-us/articles/201491377)
- [Withings: How can I export my data?](https://support.withings.com/hc/en-us/articles/360001391287-Privacy-How-can-I-export-my-data)
- [Withings: Sharing ECG recordings with your doctor](https://support.withings.com/hc/en-us/articles/17091647688465)
- [Withings: Sharing data with Health Connect](https://support.withings.com/hc/en-us/articles/27322856325905-Partner-Apps-Sharing-data-with-Health-Connect)
- [Política de privacidade da Withings (24 de abril de 2026, PDF, em francês)](https://media.withings.com/web/legal/legal-pdf/privacy-policy/wo-fr-withings-privacy-policy-20260424.pdf)
