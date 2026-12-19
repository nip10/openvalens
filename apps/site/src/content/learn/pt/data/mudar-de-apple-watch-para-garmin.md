---
title: "Mudar de Apple Watch para Garmin: como manter o histórico"
description: "O Garmin Connect não lê o Apple Health, por isso os anos de Apple Watch ficam de fora. Duas formas de manter um só histórico depois da mudança."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: apple-watch-to-garmin
related:
  - fitbit-to-garmin
  - apple-health-to-android
  - garmin-to-chatgpt
sources:
  - title: "Garmin Support: Sharing Your Garmin Connect Data With Apple Health (em inglês)"
    url: https://support.garmin.com/en-US/?faq=lK5FPB9iPF5PXFkIpFlFPA
  - title: "Garmin Support: How to Manually Upload Activities to Garmin Connect (em inglês)"
    url: https://support.garmin.com/en-US/?faq=Ht3ZP52Kju075uKvqTqu99
  - title: "Apple: Share your data in Health on iPhone (em inglês)"
    url: https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios
faq:
  - q: "O Garmin Connect consegue importar o histórico do Apple Watch?"
    a: "Não. A Garmin diz que o Garmin Connect envia dados para o Apple Health, mas não vai buscar dados a um Apple Watch nem ao Apple Health. O carregamento manual aceita ficheiros de atividades FIT, GPX e TCX."
  - q: "O Garmin fecha os anéis do Apple Watch?"
    a: "Não. A Garmin diz que os anéis de Atividade só avançam com dados de um Apple Watch; os dados enviados por um dispositivo Garmin não os movem."
  - q: "Preciso do Garmin Connect para guardar os dados do Garmin junto do histórico do Apple Watch?"
    a: "Não. Muitos relógios Garmin sincronizam com a aplicação OpenValens por Bluetooth, sem conta Garmin, e a mesma aplicação lê o histórico do Apple Watch a partir do Apple Health."
---

O Garmin Connect não consegue importar o histórico do Apple Watch: a Garmin
diz que envia dados para o Apple Health, mas não lê de um Apple Watch nem do
Apple Health. Por isso, depois da mudança, o seu histórico fica em dois sítios,
a não ser que escolha um só sítio para os dois. Num iPhone há duas escolhas
práticas: **deixar o Apple Health ser esse sítio**, com o Garmin Connect a
escrever nele, ou **ter um registo seu** que lê os anos de Apple Health e
sincroniza o Garmin diretamente. Em qualquer dos casos, **exporte primeiro os
dados do Apple Health** como cópia de segurança. Verificado a 19 de dezembro
de 2026.

## Primeiro: exporte os dados do Apple Health

Na app **Saúde**, toque em **Resumo**, na sua fotografia e depois em
**Exportar todos os dados de saúde**, e guarde o ZIP num sítio seguro
([Apple](https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios),
em inglês). Tem tudo o que o Apple Watch registou. O nosso
[visualizador de exportações de saúde](/tools/health-export-viewer) (em
inglês) abre-o no browser, se quiser rever um dia.

## Escolha 1: o Apple Health como o sítio único

O Garmin Connect pode escrever no Apple Health depois de cada sincronização
do relógio
([Garmin Support](https://support.garmin.com/en-US/?faq=lK5FPB9iPF5PXFkIpFlFPA),
em inglês):

1. No Garmin Connect, abra **More → Settings → Connect Apps → Apple Health**
   (os nomes em português podem variar) e escolha **Connect with Apple
   Health**.
2. Escolha o que pode escrever: energia ativa, gordura corporal, IMC, lanços
   de escadas, frequência cardíaca, energia em repouso, sono, passos,
   distância a andar e a correr, água, peso e treinos.

O que a Garmin diz para contar:

- Ao ativar a partilha, o Apple Health importa até **duas semanas** de dados
  Garmin anteriores.
- Os treinos chegam **sem o percurso GPS**, e as atividades cronometradas só
  enviam a frequência cardíaca máxima e mínima.
- O Garmin Connect tem de estar **aberto em primeiro plano** para enviar os
  dados.
- Os **anéis de Atividade não avançam** com dados Garmin.
- Se duas fontes registarem a mesma coisa, o Apple Health só mostra a de
  maior prioridade, por isso suba o Garmin Connect na lista para os passos e
  a frequência cardíaca.

## Escolha 2: um registo seu, com o Garmin sincronizado diretamente

O OpenValens é um registo de saúde pessoal de código aberto, no OpenValens
Cloud na UE ou no seu próprio servidor. Em dezembro de 2026:

1. Na aplicação OpenValens para iPhone, autorize **Definições → Dados de
   saúde**. A primeira sincronização lê todo o histórico do Apple Health de
   passos, frequência cardíaca, energia ativa, distância a andar e a correr,
   peso, gordura corporal, sono e treinos: os seus anos de Apple Watch.
2. Ligue o Garmin em **Definições → Dispositivos → Procurar dispositivo
   próximo**. 157 modelos Garmin sincronizam por Bluetooth no iPhone, sem
   conta Garmin; confirme o seu na [página da Garmin](/pt/devices/garmin). O
   relógio envia passos, frequência cardíaca, sono, variabilidade da
   frequência cardíaca, oxigénio no sangue, frequência respiratória,
   frequência cardíaca em repouso e treinos.
3. Se mantiver também o Garmin Connect a escrever no Apple Health, os passos
   contam uma só vez: nos dias em que o Apple Health envia passos, contam
   esses para o dia inteiro e os passos do relógio ficam de lado.

As análises, a alimentação e as medidas corporais ficam no mesmo registo, e
tudo se exporta em JSON ou CSV. A sincronização direta por Bluetooth é
experimental e funciona com a aplicação aberta; o Body Battery e o Training
Readiness ficam no Garmin Connect. Se o relógio recusar a ligação, feche o
Garmin Connect e sincronize de novo.

## O que escolher

| Quer                                                  | Escolha                                                                                                    |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Nada de novo para instalar, e vai continuar no iPhone | Escolha 1                                                                                                  |
| Os mapas, percursos GPS e pontuações da Garmin        | Mantenha o Garmin Connect, com qualquer das escolhas                                                       |
| Sem conta Garmin, ou o histórico junto das análises   | Escolha 2                                                                                                  |
| Mudar mais tarde para Android                         | Escolha 2: o mesmo registo abre no Android ([como](/pt/learn/data/passar-dados-apple-health-para-android)) |

Vem de uma Fitbit? Veja
[mudar de Fitbit para Garmin](/pt/learn/data/mudar-de-fitbit-para-garmin).
