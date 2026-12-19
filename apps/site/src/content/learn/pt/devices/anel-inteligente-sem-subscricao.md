---
title: "Anéis inteligentes sem subscrição"
description: "Que anéis inteligentes exigem uma subscrição e quais não, em dezembro de 2026, e que anéis o OpenValens sincroniza sem aplicação nem conta do fabricante."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: smart-ring-no-subscription
related:
  - colmi-ring-iphone
  - fitness-tracker-no-subscription
  - gadgetbridge-iphone
sources:
  - title: "Oura Help: Oura Membership (em inglês)"
    url: https://support.ouraring.com/hc/en-us/articles/4409086524819-Oura-Membership
  - title: "Oura Member Care: Apple Health Integration (em inglês)"
    url: https://support.ouraring.com/hc/en-us/articles/360025438734
  - title: "Ultrahuman: Why Ultrahuman Ring AIR? (em inglês)"
    url: https://www.ultrahuman.com/ca/why-ultrahuman/
  - title: "RingConn: página inicial (em inglês)"
    url: https://ringconn.com/
  - title: "Gadgetbridge: Yawell rings (Colmi e Yawell) (em inglês)"
    url: https://gadgetbridge.org/gadgets/rings/yawell/
faq:
  - q: "O anel Oura funciona sem subscrição?"
    a: "Em parte. Em dezembro de 2026, a central de ajuda da Oura diz que, sem uma subscrição ativa, só vê as três pontuações diárias (Readiness, Activity e Sleep), a bateria e as definições básicas, e não pode usar a API da Oura. Continua a poder transferir os seus dados a partir do Membership Hub."
  - q: "Que anéis inteligentes não têm subscrição?"
    a: "Em dezembro de 2026, a Ultrahuman diz que o seu anel não tem subscrição obrigatória (alguns extras de parceiros são pagos), e o site da RingConn diz que não é precisa subscrição. Os anéis Colmi e Yawell, que o OpenValens sincroniza, não precisam de conta do fabricante quando usa o OpenValens."
  - q: "O OpenValens sincroniza o meu anel Oura, Ultrahuman ou RingConn?"
    a: "Não diretamente por Bluetooth. Se a aplicação do anel escrever no Apple Health ou no Health Connect, a aplicação OpenValens consegue ler esses registos aí."
  - q: "O OpenValens também é uma subscrição?"
    a: "O OpenValens Cloud é um plano pago depois de um período experimental gratuito. O software é gratuito para correr no seu próprio servidor, sem subscrição."
---

Vários anéis inteligentes não têm subscrição, e um dos mais conhecidos tem.
Em dezembro de 2026, a **Oura** cobra uma subscrição pela maior parte das
funcionalidades, enquanto a **Ultrahuman** e a **RingConn** dizem que os seus
anéis não precisam de nenhuma. Uma terceira opção é um anel **Colmi ou
Yawell**, mais barato, sincronizado diretamente para o seu próprio registo
pelo OpenValens, sem aplicação nem conta do fabricante. Cada escolha abdica
de coisas diferentes. Esta página reúne os factos, com as páginas dos
próprios fabricantes como fontes.

## Os anéis e o que cobram

Verificado na data acima; os preços e as condições mudam, por isso as
páginas dos fabricantes têm a última palavra.

| Anel                             | Subscrição                                                                                              | O que tem sem pagar                                                                                                                                                        |
| -------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Oura (Gen3 e posteriores)        | Oura Membership: 5,99 € por mês ou 69,99 € por ano na UE; 5,99 USD por mês ou 69,99 USD por ano nos EUA | Três pontuações diárias, bateria e definições básicas; sem API; a transferência dos dados continua a funcionar                                                             |
| Anel Ultrahuman                  | Nenhuma obrigatória                                                                                     | "Every core insight the ring tracks comes included" (todas as informações principais que o anel regista vêm incluídas); "a few" (alguns) PowerPlugs de parceiros são pagos |
| RingConn                         | Nenhuma obrigatória                                                                                     | O site diz "No subscription required" (não é precisa subscrição)                                                                                                           |
| Colmi e Yawell, com o OpenValens | Não precisa de aplicação nem de conta do fabricante                                                     | Passos, frequência cardíaca e sono no seu próprio registo                                                                                                                  |

Fontes: [Oura Help](https://support.ouraring.com/hc/en-us/articles/4409086524819-Oura-Membership),
[Ultrahuman](https://www.ultrahuman.com/ca/why-ultrahuman/),
[RingConn](https://ringconn.com/) (em inglês).

## Os anéis que o OpenValens sincroniza

O OpenValens não fabrica anéis. As aplicações para iPhone e Android
sincronizam estes anéis diretamente por Bluetooth, como mostra a
[lista de dispositivos](/pt/devices):

- **Colmi R02, R03, R06, R07, R09, R10 e R12, e Yawell R05, R10 e R11**:
  Suportados no iPhone e no Android. Sincronizam os passos, a frequência
  cardíaca e o sono guardados sempre que a aplicação se liga. Sem chave, sem
  a aplicação QRing, sem conta. Veja [anéis Colmi](/pt/devices/colmi-rings) e
  [o anel Colmi no iPhone](/pt/learn/devices/aplicacao-anel-colmi-iphone).
- **Amazfit Helio Ring**: Experimental, porque o Gadgetbridge, em cujo
  trabalho de protocolo o OpenValens assenta, o marca como experimental.
  Sincroniza passos, frequência cardíaca e sono no iPhone e no Android, e
  precisa da chave de emparelhamento uma vez, a partir da aplicação Zepp.
  Veja [Amazfit](/pt/devices/amazfit).

O OpenValens não sincroniza anéis Oura, Ultrahuman nem RingConn por
Bluetooth. Se as respetivas aplicações escreverem no Apple Health ou no
Health Connect, a aplicação OpenValens consegue ler esses registos aí.

## De que abdica cada opção

- **A Oura sem subscrição** continua a funcionar, mas só mostra as três
  pontuações diárias. No Gen3 e posteriores, a
  [integração com o Apple Health](https://support.ouraring.com/hc/en-us/articles/360025438734)
  (em inglês) também exige uma subscrição ativa.
- **A Ultrahuman e a RingConn** não têm subscrição, segundo os próprios
  fabricantes, mas os seus dados ficam nas aplicações e contas deles.
- **Um anel Colmi com o OpenValens** é hardware mais simples, sem
  pontuações como as da Oura. Por agora, o OpenValens sincroniza dele passos,
  frequência cardíaca e sono; o anel também regista SpO₂, stress e VFC, que
  o [Gadgetbridge](https://gadgetbridge.org/gadgets/rings/yawell/) lê no
  Android, mas que o OpenValens ainda não sincroniza.

## O custo do próprio OpenValens

"Sem subscrição" tem de ser verdade em toda a cadeia. Com um anel Colmi
sincronizado pelo OpenValens, não usa a aplicação nem a conta do fabricante.
O OpenValens Cloud, em que gerimos o servidor por si, é um
[plano pago](/pt#pricing) depois de um período experimental gratuito. O
software OpenValens é gratuito e de código aberto, por isso pode corrê-lo no
seu próprio servidor sem qualquer subscrição, pagando apenas o alojamento.

Para pulseiras, veja
[pulseiras de atividade sem subscrição](/pt/learn/devices/pulseira-de-atividade-sem-subscricao).
