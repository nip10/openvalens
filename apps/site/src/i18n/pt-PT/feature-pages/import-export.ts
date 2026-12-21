/**
 * `/pt/features/import-and-export` (#621): a mesma página que
 * `../../en/feature-pages/import-export.ts`, verificada nas mesmas fontes, com
 * os termos da aplicação ("Exportação clínica", "Levar a uma consulta",
 * "Mudar para outra aplicação", "Guardar uma cópia completa", "Página para
 * imprimir", "Eliminar a conta e todos os dados").
 */
import type { FeatureText } from "../../../lib/features";

export const importExport: FeatureText = {
  name: "Importar e exportar",
  summary:
    "Traga dados do relógio, do Apple Health ou do Health Connect; leve tudo em JSON, CSV ou numa cópia completa.",
  title: "Importar do Apple Health e do Health Connect, exportar tudo",
  description:
    "Sincronize relógios por Bluetooth e leia o Apple Health ou o Health Connect no OpenValens. Exporte uma página para imprimir, CSV, JSON ou uma cópia completa.",
  h1: "Os seus dados entram pelos dispositivos e saem quando quiser",
  lede: "As aplicações do telemóvel trazem dados do relógio, do Apple Health ou do Health Connect; a página de exportação dá-lhe uma página para imprimir, CSV, JSON ou uma cópia completa.",
  can: [
    "Sincronizar relógios, anéis, balanças e cintas de frequência cardíaca suportados por Bluetooth com a aplicação para iPhone ou Android, sem a aplicação do fabricante.",
    "Ler peso, gordura corporal, passos, frequência cardíaca, calorias ativas, distância, sono, treinos e mindfulness do Apple Health ou do Health Connect.",
    "Levar a uma consulta: escolha as secções e um período, e exporte uma página para imprimir ou CSV.",
    "Mudar para outra aplicação com um ficheiro JSON dos seus registos.",
    "Guardar uma cópia completa: um ZIP com todos os seus registos, em JSON e CSV por tabela, com os anexos e somas de verificação.",
    "Eliminar a conta e todos os dados nas Definições.",
  ],
  how: [
    {
      title: "Entram pelo telemóvel",
      text: 'A sincronização por Bluetooth, o Apple Health e o Health Connect funcionam nas aplicações para iPhone e Android. O OpenValens lê do Apple Health e do Health Connect e nunca escreve neles. <a href="/pt/devices">Dispositivos suportados</a>.',
    },
    {
      title: "Contas online dos fabricantes, no seu servidor",
      text: "O operador de um servidor pode também configurar ligações às contas online de alguns fabricantes. São opcionais, precisam das credenciais de programador desse fabricante, e o Cloud ainda não as oferece.",
    },
    {
      title: "Saem quando quiser",
      text: "Uma cópia completa fica disponível para transferir durante 24 horas, só para si, com sessão iniciada, e pode pedir até 3 por dia. A exportação funciona mesmo depois de um plano Cloud terminar.",
    },
  ],
  privacy: [
    '<strong>O OpenValens ainda não importa ficheiros de exportação:</strong> nem o export.zip do Apple Health, nem ficheiros do Health Connect, FIT ou CSV. No Cloud, um boletim de análises pode ser digitalizado a partir de uma fotografia (<a href="/pt/features/labs">Análises</a>). Para ver o que tem um ficheiro de exportação, use o visualizador gratuito, que funciona no navegador.',
    "A exportação para uma consulta inclui as análises, com o intervalo do boletim quando foi guardado, medidas corporais, medicamentos, suplementos, treinos, objetivos e registos clínicos. O sono, a atividade, os sinais vitais, o ciclo e as refeições estão na cópia completa.",
    "Os dados do ciclo nunca entram numa exportação para consulta, só na sua cópia completa.",
    "A página para imprimir é uma página HTML que imprime a partir do navegador, não um ficheiro PDF.",
  ],
  faq: [
    {
      q: "Posso importar o ficheiro de exportação do Apple Health?",
      a: "Ainda não. A aplicação para iPhone lê o Apple Health diretamente depois de o autorizar, mas o OpenValens ainda não importa ficheiros de exportação.",
    },
    {
      q: "Como tiro todos os meus dados do OpenValens?",
      a: "Peça uma cópia completa na página de exportação: um ficheiro ZIP com todos os seus registos em JSON e CSV, e os anexos. Fica disponível para transferir durante 24 horas.",
    },
    {
      q: "Posso imprimir os meus registos para uma consulta?",
      a: "Sim. Escolha as secções e o período, e exporte uma página para imprimir ou CSV na página de exportação.",
    },
  ],
};
