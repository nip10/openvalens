---
title: Como exportar os seus dados do Health Connect
description: "Exportar os dados do Health Connect no Android (2026): a exportação agendada para um ZIP, a base de dados lá dentro, como ter CSV e o que o OpenValens lê."
updated: 2026-12-19
sources:
  - https://support.google.com/android/answer/15323271?hl=en
  - https://support.google.com/android/answer/13770320?hl=en
  - https://android.googlesource.com/platform/packages/modules/HealthFitness/+/refs/heads/main/service/java/com/android/server/healthconnect/exportimport/ExportManager.java
---

**Em resumo:** a exportação está nas Definições do telemóvel: **Health
Connect → Gerir dados → Cópia de segurança e restauro → Exportação
agendada** (em inglês, **Manage data → Backup and restore → Scheduled
export**). O Health Connect guarda um ficheiro ZIP, por predefinição
`Health Connect.zip`, numa aplicação de armazenamento na nuvem à sua escolha,
todos os dias, semanas ou meses. Precisa do Android 14 ou posterior. Dentro
do ZIP está um ficheiro de base de dados, não uma folha de cálculo: o Health
Connect não exporta para CSV. Para ter CSV, abra o ZIP no nosso
[visualizador de exportações](/tools/health-export-viewer) gratuito (em
inglês).

## Passos

1. Abra a aplicação **Definições** do telemóvel e pesquise **Health
   Connect**. No Android 14 e posteriores também está em **Segurança e
   privacidade → Controlos de privacidade → Health Connect**
   ([Google: Learn about Health Connect](https://support.google.com/android/answer/13770320?hl=en)).
2. Toque em **Gerir dados**, depois em **Cópia de segurança e restauro** e
   depois em **Exportação agendada**.
3. Ative a **Exportação agendada**.
4. Escolha a frequência: diária, semanal ou mensal. Toque em **Seguinte**.
5. Escolha uma aplicação de armazenamento na nuvem do telemóvel. Se não tiver
   nenhuma, instale uma a partir do Google Play.
6. Escolha uma pasta. Pode mudar o nome do ficheiro.
7. Toque em **Guardar**.

A página da Google dá os nomes dos menus em inglês; no seu telemóvel podem
aparecer com uma tradução ligeiramente diferente. Depois de cada exportação, o Health
Connect mostra o nome do ficheiro, a aplicação para onde foi e a data.
Desativar a exportação agendada não apaga os ficheiros já guardados. A
Google só descreve a exportação agendada, não uma exportação pontual: para
ter um ficheiro hoje, escolha **diária** e espere pela primeira exportação
([Google: Back up and restore your Health Connect data](https://support.google.com/android/answer/15323271?hl=en)).

## O que vem no ficheiro

- **Um ZIP com uma base de dados.** A página de ajuda da Google não descreve
  o conteúdo do ficheiro. O código-fonte do Android descreve: a exportação
  comprime para o ZIP uma base de dados SQLite chamada
  `health_connect_export.db`
  ([código-fonte do Android: ExportManager.java](https://android.googlesource.com/platform/packages/modules/HealthFitness/+/refs/heads/main/service/java/com/android/server/healthconnect/exportimport/ExportManager.java)).
  É uma cópia dos dados que estão no telemóvel, de todas as aplicações que
  escrevem no Health Connect.
- **Não incluído:** os registos de acessos e de alterações, que o código
  apaga antes de exportar, e os registos clínicos. A Google diz que a
  exportação e importação de registos clínicos ainda não é suportada.
- **Sem CSV.** Nenhuma página da Google sobre o Health Connect oferece uma
  exportação para CSV ou folha de cálculo, em dezembro de 2026.

## Converter para CSV

O [visualizador de exportações](/tools/health-export-viewer) gratuito (em
inglês) abre o `Health Connect.zip` no navegador, sem o enviar para lado
nenhum. Mostra os passos, o sono, a frequência cardíaca em repouso, o peso e
os treinos por dia, e transfere esses totais diários num ficheiro CSV. Como
a Google não documenta a base de dados, o visualizador lê-a pelos nomes das
tabelas que o Android usa, e avisa se deixou de fora alguma parte que não
conseguiu ler.

Um navegador de SQLite também abre o `health_connect_export.db` depois de
descomprimir o ZIP, se quiser ver as tabelas em bruto.

## Importar outra vez

O ZIP serve para passar os dados para um telemóvel novo ou para os repor:

1. Abra as **Definições** e pesquise **Health Connect**.
2. Toque em **Gerir dados → Cópia de segurança e restauro → Importar
   dados**.
3. Escolha a aplicação onde guardou a exportação. Toque em **Seguinte**.
4. Escolha o ficheiro e toque em **Importar**.

## Trazer para o OpenValens

- **Pela aplicação OpenValens.** A aplicação OpenValens para Android lê o
  Health Connect diretamente, por isso não precisa da exportação. Abra
  **Definições → Dados de saúde** na aplicação e dê acesso. Lê os passos, a
  frequência cardíaca, as calorias ativas, a distância, o peso, a massa
  gorda, o sono e as sessões de exercício. A primeira sincronização lê os
  últimos 30 dias e depois acompanha os dados novos.
- **O ficheiro de exportação.** O OpenValens ainda não importa o ZIP do
  Health Connect. Guarde-o como a sua própria cópia: tem também o histórico
  mais antigo.

## Fontes

Verificado a 19 de dezembro de 2026.

- [Google: Back up and restore your Health Connect data](https://support.google.com/android/answer/15323271?hl=en)
- [Google: Learn about Health Connect](https://support.google.com/android/answer/13770320?hl=en)
- [Código-fonte do Android: ExportManager.java](https://android.googlesource.com/platform/packages/modules/HealthFitness/+/refs/heads/main/service/java/com/android/server/healthconnect/exportimport/ExportManager.java)
