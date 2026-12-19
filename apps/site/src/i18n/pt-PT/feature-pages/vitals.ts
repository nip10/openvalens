/**
 * `/pt/features/vitals` (#621): a mesma página que `../../en/feature-pages/vitals.ts`,
 * verificada nas mesmas fontes, com os termos da aplicação ("Sinais vitais",
 * "Frequência cardíaca em repouso", "VFC noturna", "Oxigénio no sangue",
 * "Frequência respiratória", "Tensão arterial").
 */
import type { FeatureText } from "../../../lib/features";

export const vitals: FeatureText = {
  name: "Sinais vitais",
  summary:
    "Frequência cardíaca, em repouso, VFC, oxigénio no sangue, frequência respiratória e tensão arterial.",
  title: "Sinais vitais: frequência cardíaca, VFC, oxigénio e tensão arterial",
  description:
    "Guarde a frequência cardíaca, em repouso, a VFC noturna, o oxigénio no sangue, a frequência respiratória e a tensão arterial no OpenValens.",
  h1: "A sua frequência cardíaca, VFC, oxigénio no sangue e tensão arterial",
  lede: "Os sinais vitais que o seu relógio, anel ou medidor de tensão regista, por dia, com gráficos de 30 dias.",
  can: [
    "Ver a frequência cardíaca média, mínima e máxima do dia, e a frequência cardíaca em repouso.",
    "Seguir a variabilidade da frequência cardíaca noturna (VFC, RMSSD em milissegundos), quando o dispositivo a regista.",
    "Ver o oxigénio no sangue, com a média e o valor mais baixo da noite, e a frequência respiratória.",
    "Guardar leituras de tensão arterial, sistólica e diastólica, num gráfico e numa lista.",
    "Escrever à mão uma leitura de tensão arterial com a pulsação, uma frequência cardíaca ou uma frequência cardíaca em repouso.",
    "Ver de onde veio a frequência cardíaca de hoje, com o número de amostras e o intervalo.",
  ],
  how: [
    {
      title: "Diretamente dos seus dispositivos",
      text: 'A frequência cardíaca em repouso, a VFC, o oxigénio no sangue e a frequência respiratória vêm de dispositivos que sincronizam por Bluetooth com a aplicação OpenValens; a frequência em repouso também se pode escrever à mão. A frequência cardíaca vem ainda do Apple Health e do Health Connect. <a href="/pt/devices">Dispositivos suportados</a>.',
    },
    {
      title: "Os duplicados ficam marcados",
      text: "Quando a mesma leitura de tensão arterial chega duas vezes, por exemplo escrita à mão e sincronizada, a aplicação marca-a como possível duplicado em vez de a contar duas vezes.",
    },
  ],
  privacy: [
    "Os sinais vitais pertencem ao espaço de trabalho, por isso os membros de um espaço partilhado veem-nos.",
    "Uma aplicação de IA ligada só lê os sinais vitais diários com acesso de leitura, e só adiciona leituras se o permitir.",
    "A VFC, o oxigénio no sangue e a frequência respiratória só aparecem se o dispositivo os registar; não são lidos do Apple Health nem do Health Connect.",
    "A página Sinais vitais não tem glicose, ECG nem temperatura corporal.",
  ],
  faq: [
    {
      q: "Que sinais vitais pode o OpenValens guardar?",
      a: "Frequência cardíaca, frequência cardíaca em repouso, VFC noturna, oxigénio no sangue, frequência respiratória e tensão arterial.",
    },
    {
      q: "Posso registar a tensão arterial à mão?",
      a: "Sim. Escreva a sistólica e a diastólica com a pulsação, e a leitura junta-se às que os seus dispositivos sincronizam.",
    },
    {
      q: "Porque não vejo a VFC?",
      a: "A VFC só aparece quando um dispositivo que sincroniza a regista. O OpenValens não lê a VFC do Apple Health nem do Health Connect.",
    },
  ],
};
