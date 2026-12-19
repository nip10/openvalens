---
title: Como exportar os seus dados da Polar
description: "Exportar os dados do Polar Flow em 2026: «Download your data» em account.polar.com, treinos em FIT, TCX, GPX ou CSV e o que o OpenValens consegue ler."
updated: 2026-12-19
sources:
  - https://support.polar.com/en/how-to-download-all-your-data-from-polar-flow
  - https://support.polar.com/en/export-training-sessions-flow
  - https://www.polar.com/en/legal/privacy-notice
  - https://support.polar.com/en/support/connecting_polar_flow_with_apple_health
  - https://support.polar.com/en/flow-app-health-connect
---

**Em resumo:** a exportação completa faz-se em **account.polar.com →
Download your data**, não na aplicação Polar Flow. A Polar envia-lhe um email
quando o ficheiro está pronto, e tem duas semanas para o transferir. Não há
um prazo fixo: a Polar diz que depende da quantidade de dados. Para um só
treino, o Polar Flow na web exporta logo um ficheiro FIT, TCX, GPX ou CSV. Os
resumos diários de atividade e de sono calculados pela Polar não vêm na
exportação completa.

## Exportar tudo

1. Num navegador, abra [account.polar.com](https://account.polar.com) e
   inicie sessão com a sua conta Polar.
2. No menu à esquerda, clique em **Download your data**, ou desça até essa
   secção.
3. Clique em **Download** para fazer o pedido.
4. Espere pelo email a dizer que os dados estão prontos e transfira-os no
   prazo de duas semanas.

([Polar: How to download all your data from Polar Flow](https://support.polar.com/en/how-to-download-all-your-data-from-polar-flow))

## Exportar um treino

No site do Polar Flow ([flow.polar.com](https://flow.polar.com)):

1. Abra o **Diary** (diário).
2. Clique num treino para o abrir.
3. Abra o menu **Export**, no canto superior direito.
4. Escolha um ficheiro TCX, CSV, FIT ou GPX, ou todos num ZIP.

O ficheiro vai para a pasta de transferências do computador. Os treinos
multidesporto só se exportam em GPX, FIT ou TCX. Descomprima o ZIP antes de
importar os ficheiros noutro serviço
([Polar: Export training sessions in Polar Flow](https://support.polar.com/en/export-training-sessions-flow)).

A Polar não descreve forma de exportar vários treinos de uma vez, além da
exportação completa da conta.

## O que vem no ficheiro

- **Exportação completa:** a Polar diz que tem todos os dados do Polar Flow
  que introduziu e a maior parte dos dados dos seus dispositivos e aplicações
  Polar. **Não** inclui o que os algoritmos da Polar calculam a partir deles,
  por isso ficam de fora os dados diários de atividade e de sono. A página da
  Polar não indica o formato; há utilizadores que referem ficheiros JSON.
- **Exportação de um treino:** um ficheiro por treino, no formato que
  escolheu, ou um ZIP com os quatro.

## O seu direito a uma cópia (UE e Reino Unido)

A responsável pelos seus dados é a Polar Electro Oy, em Kempele, na
Finlândia. O aviso de privacidade (atualizado a 14 de janeiro de 2026)
dá-lhe o direito de aceder aos seus dados e de receber os dados que forneceu
num formato legível por máquina, e remete para account.polar.com para os
exportar. Para o resto, escreva para `privacy@polar.com`, que chega também ao
encarregado da proteção de dados da Polar
([Polar: Privacy notice](https://www.polar.com/en/legal/privacy-notice)).

## Trazer para o OpenValens

- **Ligação à conta Polar.** Se quem gere o seu servidor OpenValens ativou a
  ligação à Polar, abra **Definições → Integrações → Dispositivos** na
  aplicação web e escolha **Ligar**. Traz o estado do Nightly Recharge, a VFC
  noturna e o sono. Veja
  [Wearables](https://github.com/nip10/openvalens/blob/main/docs/wearables.md)
  (em inglês).
- **Pelo telemóvel.** O Polar Flow escreve no
  [Apple Health](/export/apple-health) (em inglês) os passos, a frequência
  cardíaca, a energia ativa, o sono, o peso e os treinos, a partir do dia em
  que o liga
  ([Polar: Apple Health](https://support.polar.com/en/support/connecting_polar_flow_with_apple_health)).
  No Android escreve no [Health Connect](/pt/export/health-connect), entre
  outros, os passos, a distância, as calorias ativas, os treinos, a
  frequência cardíaca, o sono e o peso
  ([Polar: Health Connect](https://support.polar.com/en/flow-app-health-connect)).
  A aplicação OpenValens lê-os daí.
- **Por Bluetooth, só as cintas.** As cintas de frequência cardíaca Polar H9
  e H10 ligam-se diretamente à aplicação OpenValens e enviam a frequência
  cardíaca enquanto a aplicação está ligada; não guardam histórico. Os
  relógios Polar não sincronizam com o OpenValens por Bluetooth.
- **O ficheiro de exportação.** O OpenValens ainda não importa a exportação
  nem os ficheiros de treino da Polar. Guarde-os como a sua própria cópia.

## Fontes

Verificado a 19 de dezembro de 2026.

- [Polar: How to download all your data from Polar Flow](https://support.polar.com/en/how-to-download-all-your-data-from-polar-flow)
- [Polar: Export training sessions in Polar Flow](https://support.polar.com/en/export-training-sessions-flow)
- [Polar: Privacy notice](https://www.polar.com/en/legal/privacy-notice)
- [Polar: Connecting Polar Flow with Apple Health](https://support.polar.com/en/support/connecting_polar_flow_with_apple_health)
- [Polar: Polar Flow app and Health Connect](https://support.polar.com/en/flow-app-health-connect)
