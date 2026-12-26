import type { Copy } from "./types"

export const pt: Copy = {
  name: "Português",
  openGraphLocale: "pt_BR",
  nav: { docs: "Docs", pricing: "Preços", faq: "Perguntas", menu: "Menu" },
  create: "Criar um bot",
  prompt: {
    label: "Descreva seu bot",
    placeholder:
      "Quando alguém entrar, dê as boas-vindas e deixe a pessoa escolher um cargo…",
    submit: "Criar meu bot por 1 €",
    note: "Sem assinatura. Você vê o preço antes de pagar.",
    ideas: [
      {
        label: "Tickets",
        prompt:
          "Um bot de tickets: um botão abre um canal privado entre o membro e a equipe, e outro botão fecha.",
      },
      {
        label: "Níveis",
        prompt:
          "Os membros ganham experiência ao conversar, sobem de nível e veem um ranking com /top.",
      },
      {
        label: "Moedas e loja",
        prompt:
          "Os membros ganham moedas ao conversar. Adicione /saldo e uma loja onde eles compram cargos com botões.",
      },
    ],
  },
  demo: {
    channel: "ajuda",
    lines: [
      { author: "member", text: "Como eu falo com a equipe?" },
      {
        author: "bot",
        embed: {
          title: "Precisa de ajuda?",
          lines: ["Abra um ticket. Só você e a equipe vão ver."],
        },
        button: {
          label: "Abrir um ticket",
          reply: "Seu ticket está aberto em **#ticket-042**. Já vamos aí!",
        },
      },
    ],
  },
  slider: {
    title: "Faça as contas para o seu bot",
    text: "Um bot é criado uma vez e muda de vez em quando. Mova os controles conforme seus planos.",
    months: "Meses em que você mantém uma assinatura de IA",
    changes: "Mudanças pedidas depois da primeira versão",
    subscription: "Assinatura de IA a 20 € por mês",
    ours: "bot.ts, 1 € por bot e por mudança",
    note: "20 € por mês é a ordem de grandeza comum de um plano pessoal de IA. A hospedagem é à parte nos dois casos.",
  },
  comparison: {
    title: "Uma IA geral, ou uma ferramenta que só faz bots de Discord",
    subscription: "IA geral a 20 € por mês",
    rows: [
      {
        topic: "Você paga",
        subscription: "Todo mês, mesmo quando o bot não muda",
        ours: "1 € ao criar o bot, 1 € quando você muda algo",
      },
      {
        topic: "Você começa com",
        subscription: "Uma conversa vazia e as perguntas certas a descobrir",
        ours: "Uma frase e um framework feito para bots de Discord",
      },
      {
        topic: "Quando o código tem erros",
        subscription: "Você executa e cola os erros de volta",
        ours: "Ele é compilado e corrigido antes de chegar a você",
      },
      {
        topic: "Para colocar no ar",
        subscription: "Você pergunta e depois filtra as respostas",
        ours: "Um guia passo a passo preparado para o seu bot",
      },
      {
        topic: "No fim você tem",
        subscription: "Arquivos para juntar e organizar",
        ours: "Um projeto completo, em zip ou no seu GitHub",
      },
    ],
    developers:
      "Já paga uma IA e gosta de programar? Fique com ela e use nosso framework gratuito junto.",
    developersLink: "Ler a documentação (em inglês)",
  },
  film: {
    watch: "Ver o vídeo (em francês) · 44 s",
    title: "bot.ts em 44 segundos",
  },
  steps: {
    title: "De uma frase a um bot no ar",
    items: [
      {
        title: "Descreva",
        text: "Diga o que o bot deve fazer, com suas palavras e no seu idioma.",
      },
      {
        title: "Receba",
        text: "O projeto é escrito, compilado e entregue. Cada arquivo é seu.",
      },
      {
        title: "Coloque no ar",
        text: "Siga o guia, no seu computador ou na hospedagem que preferir. O token do bot fica com você.",
      },
    ],
  },
  madeWith: {
    title: "Já criados com bot.ts",
    text: "Comunidades e programadores construíram estes bots com o nosso framework, o mesmo de cada bot que criamos. O código é público: dê uma vista de olhos.",
    bots: {
      labTools:
        "Gere o servidor Les Laboratoires: moderação, pontos, tópicos e lembretes.",
      unicornTrap: "Gere as cores dos cargos de um servidor.",
      djsDocs: "Pesquisa a documentação do discord.js a partir do Discord.",
      eddy: "Um chatbot que responde às mensagens, só por diversão.",
      glink: "Liga canais privados entre vários servidores.",
      ruelStroud: "Acompanha um orçamento: contas, transações e subscrições.",
      uxi: "O bot da comunidade winthemers: artistas, configurações e canais de exposição.",
      strad: "Moderação, níveis e loja para o servidor Stradivarius.",
      channelLimiter: "Limita quanto cada membro pode publicar num canal.",
      lgBot: "Um jogo de papéis para grupos, em desenvolvimento.",
      aleks: "O bot da comunidade Talent Hub.",
      enebot: "Um pequeno bot utilitário.",
    },
  },
  pricing: {
    title: "Você paga pelo bot, não pelo mês",
    text: "E se você mesmo escreve o código, tudo é grátis.",
    plans: [
      {
        name: "Framework",
        price: "Grátis",
        unit: "código aberto",
        text: "O framework e a CLI, na sua máquina.",
        perks: [
          "Bots ilimitados",
          "Geradores da CLI",
          "Painel local",
          "Ajuda da comunidade no Discord",
        ],
        cta: "Ler a documentação",
      },
      {
        name: "Avulso",
        price: "1 €",
        unit: "por bot",
        text: "Crie bots a partir de uma descrição, sem assinatura.",
        perks: [
          "1 € por bot criado",
          "1 € por modificação",
          "Download em zip",
          "Envio para o GitHub",
        ],
        cta: "Criar um bot",
      },
      {
        name: "Pro",
        price: "5 €",
        unit: "por mês",
        text: "Para quem cria e muda com frequência.",
        perks: [
          "10 criações de bots incluídas por mês",
          "10 modificações por bot incluídas por mês",
          "Depois, 1 € por bot ou modificação",
          "Cancele quando quiser",
        ],
        cta: "Assinar o Pro",
      },
    ],
  },
  faqTitle: "Perguntas",
  closing: "O que o seu bot vai fazer?",
  more: "Continue lendo",
  footer: {
    tagline:
      "Bots de Discord sob medida a partir de uma frase, em um framework de código aberto criado por Ghom.",
    languages: "Idiomas",
  },
  pages: {
    home: {
      slug: "",
      label: "Início",
      title: "Criar um bot de Discord sob medida por 1 €, sem assinatura",
      description:
        "Descreva seu bot de Discord e receba o projeto completo por 1 €. Sem assinatura de IA de 20 € por mês, sem programar, e o código é seu.",
      heading: "Seu bot de Discord por 1 €. Não 20 € por mês.",
      lead: "Descreva em uma frase. Você recebe um bot completo, verificado, com um guia para colocá-lo no ar. E o código é seu.",
      points: [],
      faq: [
        {
          question: "Por que não pedir ao ChatGPT, Claude ou Gemini?",
          answer:
            "Você pode, e funciona bem se você se dá bem com código: organiza os arquivos, executa e devolve os erros. O bot.ts faz essa parte por você, em um framework feito para Discord, e você paga 1 € por bot em vez de uma mensalidade.",
        },
        {
          question: "Preciso saber programar?",
          answer:
            "Não. Você descreve o bot e um guia mostra cada passo: criar o bot no Discord, convidá-lo para o seu servidor e mantê-lo no ar.",
        },
        {
          question: "O que eu recebo exatamente?",
          answer:
            "O código-fonte de um projeto bot.ts completo, para baixar em zip ou enviar a um repositório do GitHub. É um projeto TypeScript normal: você, ou qualquer desenvolvedor, pode editar.",
        },
        {
          question: "A hospedagem está incluída?",
          answer:
            "Não. O bot roda no seu computador ou na hospedagem que você escolher, e o guia cobre os dois casos. Algumas hospedagens são pagas.",
        },
        {
          question: "Vocês precisam do token do meu bot?",
          answer:
            "Não. O token fica com você, no arquivo .env do seu projeto. Nunca pedimos esse dado.",
        },
        {
          question: "O site está em português?",
          answer:
            "Estas páginas, sim. A área de criação, o guia e a documentação estão em inglês por enquanto, mas você pode descrever seu bot em português.",
        },
      ],
    },
    ai: {
      slug: "criar-bot-discord-ia",
      label: "bot.ts ou uma assinatura de IA?",
      title: "Criar um bot de Discord com IA: ChatGPT ou bot.ts?",
      description:
        "ChatGPT, Claude ou Gemini sabem escrever um bot de Discord. Veja o que sobra para você, quanto custa e quando o bot.ts por 1 € vale mais a pena.",
      heading: "Você precisa de um bot. Por que pagar uma IA o ano todo?",
      lead: "Uma IA geral responde a tudo, todo mês, por uns 20 €. O bot.ts faz uma coisa só, o seu bot de Discord, por 1 €.",
      points: [
        {
          title: "Ela conhece o terreno",
          text: "A IA completa um framework feito para bots de Discord. Comandos, botões, tarefas agendadas e banco de dados já têm seu lugar.",
        },
        {
          title: "Ela confere o trabalho",
          text: "O projeto é compilado antes de você receber. Quando aparece um erro, ele volta para a IA, não para você.",
        },
        {
          title: "Companhia até o fim",
          text: "O código é só metade do caminho. O guia leva você do arquivo zip a um bot que responde no seu servidor.",
        },
      ],
      faq: [
        {
          question: "O ChatGPT é ruim para criar bots de Discord?",
          answer:
            "Não. As IAs gerais escrevem bom código. A diferença é o trabalho em volta: escolher uma estrutura, juntar os arquivos, executar, corrigir os erros e colocar o bot no ar.",
        },
        {
          question: "Quando uma assinatura de IA vale mais a pena?",
          answer:
            "Quando você programa, ou usa a IA para muitas outras coisas. Nesse caso, fique com ela e use nosso framework de graça: cada projeto traz instruções para assistentes de código.",
        },
        {
          question: "Posso mudar meu bot depois?",
          answer:
            "Sim. Descreva a mudança por 1 €, edite os arquivos você mesmo, ou entregue o projeto a um desenvolvedor ou a outra IA.",
        },
      ],
    },
    noCode: {
      slug: "criar-bot-discord-sem-programar",
      label: "Criar um bot sem programar",
      title: "Criar um bot de Discord sem programar",
      description:
        "Crie um bot de Discord sob medida sem escrever código: descreva, receba o projeto por 1 € e siga um guia passo a passo para colocá-lo no ar.",
      heading: "Você sabe o que o seu bot deve fazer. Isso basta.",
      lead: "Escreva como explicaria a um amigo. Nós cuidamos do código, e o guia cuida do resto.",
      points: [
        {
          title: "Suas palavras, não um editor de blocos",
          text: "Nenhum esquema para ligar, nenhum menu para aprender. Se você sabe descrever, pode pedir.",
        },
        {
          title: "Cada passo explicado",
          text: "Onde clicar no Discord, qual arquivo abrir, o que fazer quando algo trava. Um passo de cada vez.",
        },
        {
          title: "Espaço para crescer",
          text: "Uma ideia nova no mês que vem? Descreva a mudança. O bot mantém o que já sabe fazer.",
        },
      ],
      faq: [
        {
          question: "E se eu não entender um passo?",
          answer:
            "Pergunte ao Bit, o robozinho no canto da página, ou venha ao nosso servidor do Discord, onde pessoas respondem.",
        },
        {
          question: "Preciso instalar alguma coisa?",
          answer:
            "Para rodar o bot no seu computador, sim: um único programa gratuito, e o guia dá o link. Com uma hospedagem online, quase tudo acontece no navegador.",
        },
        {
          question: "O que escrever na descrição?",
          answer:
            "Quem usa o bot, o que os membros digitam ou clicam e o que deve acontecer. Duas ou três frases costumam bastar.",
        },
      ],
    },
    own: {
      slug: "bot-discord-personalizado",
      label: "Um bot que é seu",
      title: "Bot de Discord personalizado: seu, não alugado",
      description:
        "Pare de pagar todo mês por funções premium de um bot compartilhado. Tenha um bot de Discord com seu nome e suas regras por 1 €, com o código.",
      heading: "Pare de alugar seu bot. Tenha o seu.",
      lead: "Seu nome, sua imagem, suas regras. Por 1 €, você tem um bot que é seu, com todo o código.",
      points: [
        {
          title: "Feito para o seu servidor",
          text: "Só os comandos que você pediu, com suas palavras. Não cem funções para desligar.",
        },
        {
          title: "Nenhuma função trancada",
          text: "O que você pediu está no código. Não há plano premium para desbloquear.",
        },
        {
          title: "Não depende de nós",
          text: "O projeto roda sem o nosso site. Se sumirmos amanhã, seu bot continua no ar.",
        },
      ],
      faq: [
        {
          question: "Posso escolher o nome e a imagem do bot?",
          answer:
            "Sim. Você cria o bot no Discord com a sua própria conta, então escolhe o nome, a imagem e a descrição.",
        },
        {
          question: "Posso vender ou compartilhar meu bot?",
          answer:
            "Os arquivos escritos para você são seus. O framework por baixo é de código aberto, sob a licença ISC.",
        },
        {
          question: "Um bot pode atender vários servidores?",
          answer:
            "Sim. Convide-o para quantos servidores quiser, dentro das regras do Discord para bots grandes.",
        },
      ],
    },
  },
}
