---
title: Modelo de registo de análises ao sangue
description: Folha de cálculo gratuita para guardar os resultados das análises, com os valores de referência tal como o laboratório os imprimiu. Excel, CSV ou papel.
updated: 2026-12-19
sources:
  - https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/
---

Uma folha de cálculo simples para guardar os resultados das suas análises
num só sítio, um resultado por linha. Existe em três formas, com as mesmas
colunas:

- [registo-de-analises.xlsx](/pt/templates/registo-de-analises.xlsx) para
  Excel, Numbers, LibreOffice ou Google Sheets;
- [registo-de-analises.csv](/pt/templates/registo-de-analises.csv), texto
  simples que qualquer folha de cálculo lê;
- uma folha para imprimir com 20 linhas, em A4, no
  [fim desta página](#printable).

É apenas uma folha de registo. Não tem valores "ótimos" nem fórmulas, e não
diz se um valor está bem ou mal. Os únicos valores de referência que tem são
os que o laboratório imprimiu no seu boletim.

## Colunas

| Coluna            | O que escrever                                                                                     | Exemplo             |
| ----------------- | -------------------------------------------------------------------------------------------------- | ------------------- |
| Data              | O dia da colheita. Se o boletim mostrar a data da colheita, use essa.                              | 15/01/2026          |
| Análise           | O nome da análise tal como vem no boletim.                                                         | Hemoglobina         |
| Valor             | O número do boletim.                                                                               | 14,2                |
| Unidade           | A unidade ao lado do valor. Copie-a exatamente: as unidades mudam de laboratório para laboratório. | g/dL                |
| Referência mínima | O limite inferior dos valores de referência, como vem no boletim. Deixe vazio se não houver.       | 13,0                |
| Referência máxima | O limite superior, como vem no boletim. Deixe vazio se não houver.                                 | 17,0                |
| Laboratório       | O laboratório ou a clínica que fez a análise.                                                      | Laboratório Exemplo |
| Notas             | O que mais quiser lembrar, como "em jejum" ou "repetição".                                         | em jejum            |

O ficheiro traz uma linha de exemplo: apague-a antes de acrescentar as suas.
No ficheiro Excel, a data é uma data e os valores são números, por isso pode
ordenar a folha e fazer um gráfico de uma análise de imediato.

## Dicas

- **Um resultado por linha.** Um boletim com dez análises passa a dez
  linhas, com a mesma data e o mesmo laboratório.
- **Copie os valores de referência de cada boletim.** Cada laboratório
  define os seus valores de referência, e não se podem comparar resultados de
  laboratórios diferentes com um único intervalo
  ([MedlinePlus: lab test results](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/),
  em inglês). Os valores também podem mudar de um boletim para outro. Tê-los
  em cada linha garante que vê sempre os que vieram com aquele resultado.
  Veja porquê em
  [valores de referência das análises](/pt/learn/labs/valores-de-referencia).
- **Quando só há um limite,** como "< 5,0", preencha só a referência máxima
  e deixe a mínima vazia.
- **Mantenha as unidades do laboratório.** A mesma análise pode vir em
  unidades diferentes, como mg/dL ou mmol/L (MedlinePlus). Se o laboratório
  mudar de unidades, comece linhas novas em vez de converter as antigas. Para
  ver o mesmo valor noutra unidade, use o
  [conversor de unidades de análises](/pt/tools/lab-units).
- **Filtre por análise** para ver uma delas ao longo do tempo: no Excel ou no
  Google Sheets, ative um filtro na linha dos títulos e escolha a análise.

O CSV usa ponto e vírgula entre colunas e vírgula nas casas decimais, como o
Excel em português espera. Para abrir qualquer um dos ficheiros no Google
Sheets, vá a **Ficheiro → Importar → Carregar**.

## Guardar no OpenValens

O OpenValens não importa este ficheiro. Ainda não há importação de CSV de
análises nem de boletins do laboratório. A folha é para os seus próprios
registos.

No OpenValens, os resultados ficam organizados por análise. Abra
**Análises** e use **+** → **Registar uma análise** para acrescentar um
resultado. Cada análise mostra os seus resultados ao longo do tempo e, quando
o laboratório imprimiu valores de referência com um resultado, a aplicação
mostra-os ao lado.

Para levar os resultados a uma consulta, use a **Exportação clínica** na
aplicação. Veja o
[resumo para a consulta médica](/templates/doctor-visit-summary) (em
inglês).
