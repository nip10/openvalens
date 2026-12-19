---
title: Como exportar os seus dados da Fitbit
description: "Exportar os dados da Fitbit depois da passagem para o Google Health (2026): Google Takeout, os prazos de 2026, treinos em TCX e o que o OpenValens lê."
updated: 2026-12-19
sources:
  - https://support.google.com/googlehealth/answer/14236615?hl=en
  - https://support.google.com/googlehealth/answer/14237024?hl=en
  - https://support.google.com/googlehealth/answer/17068213?hl=en
  - https://support.google.com/accounts/answer/3024190?hl=en
---

**Em resumo:** os dados da Fitbit estão agora na aplicação **Google
Health**, e exportam-se com o **Google Takeout**, com o **Google Health**
selecionado. O Takeout envia-lhe por email uma ligação para um ficheiro ZIP.
A Google diz que a maioria das pessoas o recebe no próprio dia, e que uma
exportação grande pode demorar alguns dias. Desde 19 de maio de 2026, uma conta
Fitbit já não abre a aplicação, e a 15 de julho de 2026 a Google começou a
eliminar os dados das contas Fitbit que nunca passaram para uma Conta Google.
Se ainda tem uma conta Fitbit por passar, faça-o já.

## O que mudou em 2026

Em dezembro de 2026, segundo as páginas de ajuda da Google:

| Data                | O que aconteceu                                                                                                                                                                                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 19 de maio de 2026  | A aplicação Fitbit passou a ser a aplicação Google Health ([Ajuda do Google Health: alterações na aplicação Google Health](https://support.google.com/googlehealth/answer/17068213?hl=en)). A partir desta data, uma conta Fitbit deixou de poder iniciar sessão: tem de passar para uma Conta Google. |
| 15 de julho de 2026 | A Google começou a eliminar os dados das contas Fitbit que não passaram. Os dados das funcionalidades que a aplicação Google Health retirou, como os emblemas e o Perfil de sono, foram eliminados.                                                                                                    |

A página da Google sobre a passagem de contas diz que a eliminação vai
demorar algum tempo e que algumas pessoas ainda podem conseguir passar a
conta durante esse período
([Ajuda do Google Health: passar a conta Fitbit para uma Conta Google](https://support.google.com/googlehealth/answer/14237024?hl=en)).
Para tentar, inicie sessão na aplicação Google Health com a sua conta Fitbit
e procure a opção de passar a conta. A Google não diz até quando isto é
possível, e a passagem não se pode desfazer.

## Exportar tudo com o Google Takeout

A página de exportação da Google diz para seguir os passos para transferir os
seus dados Google e confirmar que o **Google Health** está selecionado
([Ajuda do Google Health: como exportar os dados do Google Health](https://support.google.com/googlehealth/answer/14236615?hl=en)).

1. Inicie sessão com a Conta Google para onde passaram os dados da Fitbit e
   abra o [Google Takeout](https://takeout.google.com).
2. Os produtos que usa vêm selecionados. Desmarque os que não quer, mantenha
   o **Google Health** e escolha **Passo seguinte**.
3. Escolha como recebe a exportação: uma ligação por email, ou o Google Drive,
   Dropbox, Microsoft OneDrive ou Box.
4. Escolha ZIP ou TGZ. O ZIP abre em quase qualquer computador.
5. Escolha **Criar exportação** e espere pelo email.

A Google diz que criar a exportação pode demorar de alguns minutos a alguns
dias, e que a maioria das pessoas recebe a ligação no mesmo dia. A exportação
expira ao fim de cerca de 7 dias, e cada uma pode ser transferida 5 vezes
([Google: Como transferir os seus dados Google](https://support.google.com/accounts/answer/3024190?hl=en)).
Uma conta familiar tem uma pasta separada para cada conta de criança.

## A antiga exportação no site da Fitbit

A página de exportação da Google ainda descreve uma exportação no site da
Fitbit, para contas que nunca passaram e ainda entram com a conta Fitbit:
**Settings → Data Export → Export Your Account Archive → Request Data**,
confirmada por email, com a exportação a demorar até alguns dias. A mesma
página oferece **Export a selection of your Fitbit data** para um período à
escolha.

Desde 19 de maio de 2026 uma conta Fitbit já não dá acesso à Fitbit, e a
Google não diz se esta exportação ainda funciona para contas em processo de
eliminação. Se abrir para si, peça a exportação de imediato.

## Um treino com GPS

Na aplicação **Google Health**:

1. Abra o separador **Fitness** e toque na atividade.
2. Toque em **Mais** e depois em **Exportar**.
3. Partilhe ou guarde o ficheiro. Os exercícios com GPS exportam-se em TCX
   (Training Center XML).

## O que vem no ficheiro

- A página da Google diz que a exportação abrange os seus dados do Google
  Health, como atividade, exercício, sono e frequência cardíaca.
- A Google não descreve as pastas nem os formatos dos ficheiros da exportação.
- Os dados das funcionalidades retiradas (emblemas, Perfil de sono,
  temperatura da pele minuto a minuto e outras) foram eliminados a 15 de
  julho de 2026, por isso não vêm numa exportação nova.
- Os treinos com GPS, um a um, são ficheiros TCX.

## O seu direito a uma cópia (UE e Reino Unido)

O Google Takeout é a ferramenta da própria Google para obter uma cópia dos
dados da sua Conta Google, incluindo o Google Health. Os passos estão acima.

## Trazer para o OpenValens

- **Ligação à conta Google Health.** Se quem gere o seu servidor OpenValens
  ativou a ligação ao Google Health, abra **Definições → Integrações →
  Dispositivos** na aplicação web e escolha **Ligar**. Traz os passos
  diários, o peso, a frequência cardíaca em repouso, a VFC diária e o sono. A
  primeira sincronização lê os últimos 30 dias. A API da Google para isto
  ainda está em pré-visualização pública. Veja
  [Wearables](https://github.com/nip10/openvalens/blob/main/docs/wearables.md)
  (em inglês).
- **Pelo telemóvel.** Se a aplicação Google Health partilhar dados com o
  [Health Connect](/pt/export/health-connect) ou com o
  [Apple Health](/export/apple-health) (em inglês), a aplicação OpenValens
  lê daí os passos, a frequência cardíaca, o sono, o peso e os treinos. No
  Android, a primeira sincronização lê os últimos 30 dias.
- **Nenhuma Fitbit por Bluetooth.** O OpenValens não sincroniza diretamente
  nenhum modelo Fitbit nem Pixel Watch.
- **O ficheiro de exportação.** O OpenValens ainda não importa a exportação do
  Takeout, a da Fitbit nem ficheiros TCX. Guarde o ZIP do Takeout:
  pode ser a única cópia completa dos seus anos de Fitbit.

## Fontes

Verificado a 19 de dezembro de 2026.

- [Ajuda do Google Health: como exportar os dados do Google Health](https://support.google.com/googlehealth/answer/14236615?hl=en)
- [Ajuda do Google Health: passar a conta Fitbit para uma Conta Google](https://support.google.com/googlehealth/answer/14237024?hl=en)
- [Ajuda do Google Health: alterações na aplicação Google Health](https://support.google.com/googlehealth/answer/17068213?hl=en)
- [Google: Como transferir os seus dados Google](https://support.google.com/accounts/answer/3024190?hl=en)
