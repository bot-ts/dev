import type { UseCases } from "@/lib/marketing/useCases/types"

export const pt: UseCases = {
  ticket: {
    slug: "bot-de-ticket-discord",
    label: "Bot de tickets",
    title: "Bot de ticket para Discord sob medida por 1\u00a0€",
    description:
      "Descreva o bot de tickets que sua staff precisa e receba o projeto completo por 1\u00a0€. Canais privados, botão de fechar e cópias, sem premium mensal.",
    heading: "Um bot de tickets que segue suas regras",
    lead: "Um botão, um canal privado e a staff certa lá dentro. Você decide as perguntas, as categorias e o que acontece ao fechar.",
    prompt:
      "Um bot de tickets. /ticket-panel publica uma mensagem com um botão. O botão abre um canal privado entre o membro e o cargo Staff. Um botão Fechar salva as mensagens em um arquivo, envia para #registro-tickets e apaga o canal.",
    channel: "suporte",
    lines: [
      { author: "member", text: "Paguei por um cargo e ele não apareceu" },
      {
        author: "bot",
        embed: {
          title: "Fale com a staff",
          lines: ["Pagamentos, denúncias, dúvidas: abra um ticket."],
        },
        button: {
          label: "Abrir um ticket",
          reply: "Seu ticket está aberto em **#ticket-042**.",
        },
      },
    ],
    details: [
      {
        title: "Quem responde",
        text: "Diga qual cargo vê os tickets. Várias categorias podem ir para vários cargos.",
      },
      {
        title: "O que os membros preenchem",
        text: "Um botão basta, ou um pequeno formulário com as perguntas que você sempre faz.",
      },
      {
        title: "Como termina",
        text: "Fechar e apagar, arquivar o canal, guardar uma cópia das mensagens: diga qual você quer.",
      },
    ],
    next: [
      "Fechar os tickets sem nenhuma mensagem há 48 horas",
      "Permitir só um ticket aberto por membro",
      "Pedir uma nota de 1 a 5 quando o ticket fechar",
    ],
    faq: [
      {
        question: "Só a staff consegue ver os tickets?",
        answer:
          "Sim, quando você pede canais privados: o bot dá acesso ao membro e ao cargo que você indicar. Ele precisa da permissão de gerenciar canais no seu servidor.",
      },
      {
        question: "Posso mudar as mensagens do bot depois?",
        answer:
          "Sim. O código é seu: edite os textos de graça, ou descreva a mudança e pague 1\u00a0€.",
      },
    ],
  },
  leveling: {
    slug: "bot-de-nivel-discord",
    label: "Bot de níveis",
    title: "Bot de nível para Discord sob medida por 1\u00a0€",
    description:
      "Tenha um bot de níveis para Discord com suas regras de XP, cargos de recompensa e ranking. 1\u00a0€ pelo projeto completo, sem premium mensal.",
    heading: "Níveis com suas regras, não as de um premium",
    lead: "Escolha como os membros ganham experiência, o que cada nível dá e o que o bot diz quando alguém sobe de nível.",
    prompt:
      "Os membros ganham de 5 a 15 XP por mensagem, no máximo uma vez por minuto. Quando sobem de nível, o bot dá os parabéns em #geral. O nível 5 dá o cargo Frequente e o nível 20 o cargo Veterano. /rank mostra meu nível e /top os 10 melhores membros.",
    channel: "geral",
    lines: [
      { author: "member", command: "/rank" },
      {
        author: "bot",
        embed: {
          title: "Nível 12",
          lines: ["1.840 de 2.100 XP", "4º do servidor"],
        },
        button: {
          label: "Ver o top 10",
          reply:
            "**Mika** está na frente com o nível 31. Continue conversando!",
        },
      },
    ],
    details: [
      {
        title: "Como ganhar experiência",
        text: "Mensagens, tempo em canais de voz, reações. Coloque um intervalo entre dois ganhos para barrar spam.",
      },
      {
        title: "O que um nível dá",
        text: "Escreva os pares que quiser: nível 5 para este cargo, nível 20 para aquele.",
      },
      {
        title: "Onde não conta",
        text: "Liste os canais ignorados, como os de comandos do bot.",
      },
    ],
    next: [
      "Dobrar o XP no fim de semana",
      "Adicionar um comando para os admins darem ou tirarem XP",
      "Zerar o ranking no primeiro dia de cada mês",
    ],
    faq: [
      {
        question: "Onde os níveis ficam guardados?",
        answer:
          "No banco de dados do seu bot, que fica com você. O projeto pode usar SQLite, um simples arquivo, ou PostgreSQL e MySQL.",
      },
      {
        question: "Posso importar os níveis de outro bot?",
        answer:
          "Não há importação automática. Se você tem os níveis em um arquivo, descreva o formato e peça um comando que leia esse arquivo.",
      },
    ],
  },
  economy: {
    slug: "bot-de-economia-discord",
    label: "Bot de economia",
    title: "Bot de economia para Discord sob medida por 1\u00a0€",
    description:
      "Crie um bot de economia para Discord com sua própria moeda, recompensa diária e loja de cargos. Descreva, pague 1\u00a0€ e fique com o código.",
    heading: "Sua própria moeda, sua própria loja",
    lead: "Dê um nome às moedas, escolha como ganhar e o que elas compram. Nenhum outro servidor tem a mesma economia.",
    prompt:
      "Uma economia com uma moeda chamada Estrelas. /daily dá 100 Estrelas uma vez por dia, /balance mostra minhas Estrelas e /give envia algumas a um membro. /shop mostra os cargos à venda com um botão Comprar. Os admins adicionam um item com /shop-add.",
    channel: "cassino",
    lines: [
      { author: "member", command: "/shop" },
      {
        author: "bot",
        embed: {
          title: "Loja",
          lines: ["Cargo VIP: 500 Estrelas", "Você tem 620 Estrelas"],
        },
        button: {
          label: "Comprar o cargo VIP",
          reply: "Pronto! Agora você é **VIP** e ainda tem 120 Estrelas.",
        },
      },
    ],
    details: [
      {
        title: "Como as moedas entram",
        text: "Recompensa diária, mensagens, jogos, eventos: informe os valores, ou deixe o bot começar com valores simples.",
      },
      {
        title: "O que as moedas compram",
        text: "Cargos são o mais fácil. Você também pode vender uma cor, um título ou o acesso a um canal.",
      },
      {
        title: "Quem comanda",
        text: "Diga qual cargo pode adicionar itens, dar moedas ou tirar.",
      },
    ],
    next: [
      "Adicionar um cara ou coroa em que os membros apostam Estrelas",
      "Cobrar um imposto semanal dos 10 membros mais ricos",
      "Mostrar um ranking das fortunas",
    ],
    faq: [
      {
        question: "Os membros podem comprar moedas com dinheiro de verdade?",
        answer:
          "O bot lida apenas com moeda virtual. Pagamentos reais trazem obrigações legais e regras do Discord, então não é algo para pedir em uma frase.",
      },
      {
        question: "A mesma economia pode funcionar em vários servidores?",
        answer:
          "Sim. Diga na sua descrição se cada servidor tem seus próprios saldos ou se eles são compartilhados.",
      },
    ],
  },
  poll: {
    slug: "bot-de-enquete-discord",
    label: "Bot de enquetes",
    title: "Bot de enquete para Discord sob medida por 1\u00a0€",
    description:
      "Tenha um bot de enquete para Discord com voto anônimo, hora de encerrar e cargos com mais peso. Descreva a enquete, pague 1\u00a0€ e fique com o bot.",
    heading: "Enquetes do seu jeito",
    lead: "Voto anônimo, hora de encerrar, voto que vale dobrado para alguns cargos: descreva as regras da sua comunidade.",
    prompt:
      "/poll cria uma enquete com uma pergunta, de 2 a 5 opções e uma duração. Os membros votam com botões, um voto cada, e podem mudar. Os votos ficam secretos até o fim, depois o bot publica os resultados em porcentagem.",
    channel: "votações",
    lines: [
      { author: "member", command: "/poll" },
      {
        author: "bot",
        embed: {
          title: "Noite de filme: que dia?",
          lines: [
            "Sexta ou sábado",
            "Termina em 24 horas, os votos são secretos",
          ],
        },
        button: {
          label: "Votar na sexta",
          reply: "Seu voto entrou. Você pode mudar até amanhã.",
        },
      },
    ],
    details: [
      {
        title: "Quem vota",
        text: "Todo mundo, ou só alguns cargos. Um cargo também pode valer mais de um voto.",
      },
      {
        title: "O que as pessoas veem",
        text: "Resultados ao vivo ou escondidos até o fim. Nomes visíveis ou votos secretos.",
      },
      {
        title: "Quando encerra",
        text: "Depois de uma duração, em uma data, ou quando um admin aperta um botão.",
      },
    ],
    next: [
      "Publicar uma enquete toda segunda às 18h",
      "Lembrar quem não votou uma hora antes do fim",
      "Permitir várias opções em uma enquete",
    ],
    faq: [
      {
        question: "O Discord já tem enquetes. Para que um bot?",
        answer:
          "Para perguntas simples, as enquetes do Discord bastam. Um bot serve para o resto: votos secretos, cargos com mais peso, enquetes agendadas ou uma ação quando a enquete termina.",
      },
      {
        question: "Os votos são secretos mesmo?",
        answer:
          "Os membros não veem. O bot guarda quem votou para aceitar um voto por pessoa, então quem administra o bot pode ler o banco de dados.",
      },
    ],
  },
  application: {
    slug: "bot-de-recrutamento-discord",
    label: "Bot de recrutamento",
    title: "Bot de recrutamento para Discord por 1\u00a0€",
    description:
      "Recrute staff ou membros da guilda no Discord com formulário, canal de análise e botões de aceitar ou recusar. Seu próprio bot por 1\u00a0€.",
    heading: "Recrute sem sair do Discord",
    lead: "Um formulário para quem se candidata, um canal de análise para a staff e um botão para aceitar. Para guilda, equipe de staff ou servidor de roleplay.",
    prompt:
      "/apply abre um formulário com 4 perguntas: idade, fuso horário, experiência e motivação. As respostas chegam em #candidaturas com botões Aceitar e Recusar para o cargo Oficial. Aceitar dá o cargo Membro e envia uma mensagem privada para a pessoa.",
    channel: "candidaturas",
    lines: [
      { author: "member", command: "/apply" },
      {
        author: "bot",
        embed: {
          title: "Candidatura de Nova",
          lines: ["UTC+1, healer há 3 anos", "Tempo livre terça e quinta"],
        },
        button: {
          label: "Aceitar",
          reply: "**Nova** agora é membro. Boas-vindas à guilda!",
        },
      },
    ],
    details: [
      {
        title: "As perguntas",
        text: "Um formulário do Discord comporta cinco perguntas. Escreva como quem se candidata vai ler.",
      },
      {
        title: "Quem decide",
        text: "Diga qual cargo aceita ou recusa. Você também pode pedir vários votos.",
      },
      {
        title: "O que vem depois",
        text: "Um cargo, uma mensagem privada, um tópico para a entrevista: diga o que acontece após cada resposta.",
      },
    ],
    next: [
      "Pedir um motivo quando uma candidatura for recusada",
      "Esperar 14 dias antes que a mesma pessoa se candidate de novo",
      "Abrir um tópico de entrevista quando uma candidatura for aceita",
    ],
    faq: [
      {
        question: "Posso ter vários formulários?",
        answer:
          "Sim. Descreva cada um: por exemplo, um formulário para a staff e outro para a guilda, com suas perguntas e seus canais.",
      },
      {
        question: "E as respostas dos formulários?",
        answer:
          "Elas ficam nos seus canais do Discord e no banco de dados do seu bot. Peça só o que precisar e apague quando não precisar mais.",
      },
    ],
  },
}
