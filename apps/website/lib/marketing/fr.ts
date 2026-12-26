import type { Copy } from "./types"

export const fr: Copy = {
  name: "Français",
  openGraphLocale: "fr_FR",
  nav: { docs: "Docs", pricing: "Tarifs", faq: "FAQ", menu: "Menu" },
  create: "Créer un bot",
  prompt: {
    label: "Décris ton bot",
    placeholder:
      "Quand quelqu’un arrive, souhaite-lui la bienvenue et propose-lui un rôle…",
    submit: "Créer mon bot pour 1 €",
    note: "Sans abonnement. Tu vois le prix avant de payer.",
    ideas: [
      {
        label: "Tickets",
        prompt:
          "Un bot de tickets : un bouton ouvre un salon privé entre le membre et le staff, un autre bouton le ferme.",
      },
      {
        label: "Niveaux",
        prompt:
          "Les membres gagnent de l’expérience quand ils parlent, montent de niveau et voient un classement avec /top.",
      },
      {
        label: "Pièces et boutique",
        prompt:
          "Les membres gagnent des pièces quand ils parlent. Ajoute /solde, et une boutique où ils achètent des rôles avec des boutons.",
      },
    ],
  },
  demo: {
    channel: "aide",
    lines: [
      { author: "member", text: "Comment je contacte le staff ?" },
      {
        author: "bot",
        embed: {
          title: "Besoin d’un coup de main ?",
          lines: ["Ouvre un ticket. Seuls le staff et toi le verrez."],
        },
        button: {
          label: "Ouvrir un ticket",
          reply: "Ton ticket est ouvert dans **#ticket-042**. On arrive !",
        },
      },
    ],
  },
  slider: {
    title: "Fais le calcul pour ton bot",
    text: "Un bot se crée une fois, puis change de temps en temps. Déplace les curseurs selon tes projets.",
    months: "Mois pendant lesquels tu gardes un abonnement IA",
    changes: "Modifications demandées après la première version",
    subscription: "Abonnement IA à 20 € par mois",
    ours: "bot.ts, 1 € par bot et par modification",
    note: "20 € par mois est l’ordre de grandeur habituel d’une offre IA personnelle. L’hébergement est à part dans les deux cas.",
  },
  comparison: {
    title: "Une IA généraliste, ou un outil qui ne fait que des bots Discord",
    subscription: "IA généraliste à 20 € par mois",
    rows: [
      {
        topic: "Tu paies",
        subscription: "Chaque mois, même quand ton bot ne change pas",
        ours: "1 € à la création du bot, 1 € quand tu le modifies",
      },
      {
        topic: "Tu pars de",
        subscription:
          "Une conversation vide, et les bonnes questions à trouver",
        ours: "Une phrase, et un framework pensé pour les bots Discord",
      },
      {
        topic: "Quand le code a des erreurs",
        subscription: "Tu le lances, puis tu recopies les erreurs",
        ours: "Il est compilé et réparé avant que tu le reçoives",
      },
      {
        topic: "Pour le mettre en ligne",
        subscription: "Tu demandes, puis tu fais le tri dans les réponses",
        ours: "Un guide pas à pas préparé pour ton bot",
      },
      {
        topic: "À la fin, tu as",
        subscription: "Des fichiers à assembler et à ranger toi-même",
        ours: "Un projet complet, en zip ou sur ton GitHub",
      },
    ],
    developers:
      "Tu paies déjà une IA et tu aimes coder ? Garde-la, et utilise notre framework gratuit avec.",
    developersLink: "Lire la doc (en anglais)",
  },
  film: { watch: "Voir le film · 44 s", title: "bot.ts en 44 secondes" },
  steps: {
    title: "D’une phrase à un bot en ligne",
    items: [
      {
        title: "Décris-le",
        text: "Dis ce que le bot doit faire, avec tes mots et dans ta langue.",
      },
      {
        title: "Reçois-le",
        text: "Le projet est écrit, compilé et livré. Chaque fichier est à toi.",
      },
      {
        title: "Lance-le",
        text: "Suis le guide, sur ton ordinateur ou chez l’hébergeur de ton choix. Le token du bot reste chez toi.",
      },
    ],
  },
  madeWith: {
    title: "Déjà créés avec bot.ts",
    text: "Des communautés et des développeurs ont construit ces bots sur notre framework, le même que pour chaque bot que nous créons. Leur code est public : jetez-y un œil.",
    bots: {
      labTools:
        "Fait tourner le serveur Les Laboratoires : modération, points, sujets et rappels.",
      unicornTrap: "Gère les couleurs des rôles d’un serveur.",
      djsDocs: "Cherche dans la documentation de discord.js depuis Discord.",
      eddy: "Un chatbot qui répond à vos messages, juste pour rire.",
      glink: "Relie des salons privés entre plusieurs serveurs.",
      ruelStroud: "Suit un budget : comptes, transactions et abonnements.",
      uxi: "Le bot de la communauté winthemers : artistes, configurations et salons d’exposition.",
      strad: "Modération, rangs et boutique pour le serveur Stradivarius.",
      channelLimiter: "Limite ce que chaque membre peut publier dans un salon.",
      lgBot: "Un jeu de rôles cachés entre amis, en développement.",
      aleks: "Le bot de la communauté Talent Hub.",
      enebot: "Un petit bot utilitaire.",
    },
  },
  pricing: {
    title: "Tu paies le bot, pas le mois",
    text: "Et si tu écris le code toi-même, tout est gratuit.",
    plans: [
      {
        name: "Framework",
        price: "Gratuit",
        unit: "open source",
        text: "Le framework et le CLI, sur ta machine.",
        perks: [
          "Bots illimités",
          "Générateurs du CLI",
          "Tableau de bord local",
          "Entraide sur Discord",
        ],
        cta: "Lire la doc",
      },
      {
        name: "À l’unité",
        price: "1 €",
        unit: "par bot",
        text: "Crée des bots à partir d’une description, sans abonnement.",
        perks: [
          "1 € par bot créé",
          "1 € par modification",
          "Téléchargement en zip",
          "Envoi sur GitHub",
        ],
        cta: "Créer un bot",
      },
      {
        name: "Pro",
        price: "5 €",
        unit: "par mois",
        text: "Pour créer et modifier souvent.",
        perks: [
          "10 créations de bots incluses par mois",
          "10 modifications par bot incluses par mois",
          "Puis 1 € par bot ou modification",
          "Résiliable à tout moment",
        ],
        cta: "Passer Pro",
      },
    ],
  },
  faqTitle: "Questions",
  closing: "Que fera ton bot ?",
  more: "À lire aussi",
  footer: {
    tagline:
      "Des bots Discord sur mesure à partir d’une phrase, sur un framework open source créé par Ghom.",
    languages: "Langues",
  },
  pages: {
    home: {
      slug: "",
      label: "Accueil",
      title: "Créer un bot Discord sur mesure pour 1 €, sans abonnement",
      description:
        "Décris ton bot Discord et reçois le projet complet pour 1 €. Pas d’abonnement IA à 20 € par mois, pas de code à écrire, et le code est à toi.",
      heading: "Ton bot Discord pour 1 €. Pas 20 € par mois.",
      lead: "Décris-le en une phrase. Tu reçois un bot complet, vérifié, avec un guide pour le mettre en ligne. Et le code est à toi.",
      points: [],
      faq: [
        {
          question: "Pourquoi ne pas demander à ChatGPT, Claude ou Gemini ?",
          answer:
            "Tu peux, et ça marche bien si tu es à l’aise avec le code : tu ranges les fichiers, tu les lances et tu renvoies les erreurs. bot.ts fait cette partie à ta place, sur un framework pensé pour Discord, et tu paies 1 € par bot au lieu d’un abonnement.",
        },
        {
          question: "Faut-il savoir coder ?",
          answer:
            "Non. Tu décris le bot, puis un guide te montre chaque étape pour le démarrer : le créer sur Discord, l’inviter sur ton serveur et le garder en ligne.",
        },
        {
          question: "Qu’est-ce que je reçois exactement ?",
          answer:
            "Le code source d’un projet bot.ts complet, à télécharger en zip ou à envoyer sur un dépôt GitHub. C’est un projet TypeScript normal : toi, ou n’importe quel développeur, pouvez le modifier.",
        },
        {
          question: "L’hébergement est-il compris ?",
          answer:
            "Non. Le bot tourne sur ton ordinateur ou chez l’hébergeur de ton choix, et le guide couvre les deux. Certains hébergeurs sont payants.",
        },
        {
          question: "Avez-vous besoin du token de mon bot ?",
          answer:
            "Non. Le token reste chez toi, dans le fichier .env de ton projet. On ne te le demande jamais.",
        },
        {
          question: "Le site est-il en français ?",
          answer:
            "Ces pages oui. L’espace de création, le guide et la documentation sont en anglais pour l’instant, mais tu peux décrire ton bot en français.",
        },
      ],
    },
    ai: {
      slug: "creer-bot-discord-ia",
      label: "bot.ts ou un abonnement IA ?",
      title: "Créer un bot Discord avec une IA : ChatGPT ou bot.ts ?",
      description:
        "ChatGPT, Claude ou Gemini savent écrire un bot Discord. Vois ce qu’il te reste à faire, ce que ça coûte, et quand bot.ts à 1 € est le meilleur choix.",
      heading: "Il te faut un bot. Pourquoi payer une IA toute l’année ?",
      lead: "Une IA généraliste répond à tout, chaque mois, pour environ 20 €. bot.ts fait une seule chose, ton bot Discord, pour 1 €.",
      points: [
        {
          title: "Elle connaît le terrain",
          text: "L’IA complète un framework pensé pour les bots Discord. Commandes, boutons, tâches planifiées et base de données ont déjà leur place.",
        },
        {
          title: "Elle vérifie son travail",
          text: "Le projet est compilé avant que tu le reçoives. Quand une erreur apparaît, elle retourne à l’IA, pas à toi.",
        },
        {
          title: "On t’accompagne jusqu’au bout",
          text: "Le code n’est que la moitié du chemin. Le guide t’emmène du fichier zip à un bot qui répond sur ton serveur.",
        },
      ],
      faq: [
        {
          question: "ChatGPT est-il mauvais pour créer un bot Discord ?",
          answer:
            "Non. Les IA généralistes écrivent du bon code. La différence, c’est le travail autour : choisir une structure, assembler les fichiers, les lancer, corriger les erreurs et mettre le bot en ligne.",
        },
        {
          question: "Quand vaut-il mieux prendre un abonnement IA ?",
          answer:
            "Quand tu codes, ou quand l’IA te sert à beaucoup d’autres choses. Dans ce cas, garde-la et utilise notre framework gratuitement : chaque projet contient des instructions pour les assistants de code.",
        },
        {
          question: "Puis-je modifier mon bot plus tard ?",
          answer:
            "Oui. Décris la modification pour 1 €, change les fichiers toi-même, ou confie le projet à un développeur ou à une autre IA.",
        },
      ],
    },
    noCode: {
      slug: "creer-bot-discord-sans-coder",
      label: "Créer un bot sans coder",
      title: "Créer un bot Discord sans coder",
      description:
        "Crée un bot Discord sur mesure sans écrire de code : décris-le, reçois le projet pour 1 €, puis suis un guide pas à pas pour le mettre en ligne.",
      heading: "Tu sais ce que ton bot doit faire. Ça suffit.",
      lead: "Écris-le comme tu l’expliquerais à un ami. On s’occupe du code, et le guide s’occupe du reste.",
      points: [
        {
          title: "Tes mots, pas un éditeur de blocs",
          text: "Aucun schéma à relier, aucun menu à apprendre. Si tu sais le décrire, tu peux le demander.",
        },
        {
          title: "Chaque étape expliquée",
          text: "Où cliquer sur Discord, quel fichier ouvrir, quoi faire quand ça bloque. Une étape à la fois.",
        },
        {
          title: "De la place pour grandir",
          text: "Une nouvelle idée le mois prochain ? Décris la modification. Le bot garde ce qu’il sait déjà faire.",
        },
      ],
      faq: [
        {
          question: "Et si je ne comprends pas une étape ?",
          answer:
            "Demande à Bit, le petit robot en bas de la page, ou viens sur notre serveur Discord, où des humains répondent.",
        },
        {
          question: "Dois-je installer quelque chose ?",
          answer:
            "Pour lancer le bot sur ton ordinateur, oui : un seul programme gratuit, et le guide donne le lien. Avec un hébergeur en ligne, presque tout se passe dans ton navigateur.",
        },
        {
          question: "Que dois-je écrire dans la description ?",
          answer:
            "Qui utilise le bot, ce que les membres tapent ou cliquent, et ce qui doit se passer. Deux ou trois phrases suffisent souvent.",
        },
      ],
    },
    own: {
      slug: "bot-discord-sur-mesure",
      label: "Un bot qui t’appartient",
      title: "Bot Discord sur mesure : à toi, au lieu de le louer",
      description:
        "Arrête de payer chaque mois les options premium d’un bot partagé. Obtiens un bot Discord à ton nom, avec tes règles, pour 1 €, code compris.",
      heading: "Arrête de louer ton bot. Prends le tien.",
      lead: "Ton nom, ton image, tes règles. Pour 1 €, tu as un bot qui t’appartient, avec tout son code.",
      points: [
        {
          title: "Fait pour ton serveur",
          text: "Seulement les commandes que tu as demandées, avec tes mots. Pas cent fonctions à désactiver.",
        },
        {
          title: "Aucune fonction verrouillée",
          text: "Ce que tu as demandé est dans le code. Il n’y a pas d’offre premium pour le débloquer.",
        },
        {
          title: "Il ne dépend pas de nous",
          text: "Le projet tourne sans notre site. Si on disparaît demain, ton bot reste en ligne.",
        },
      ],
      faq: [
        {
          question: "Puis-je choisir le nom et l’image du bot ?",
          answer:
            "Oui. Tu crées le bot sur Discord avec ton propre compte, donc tu choisis son nom, son image et sa description.",
        },
        {
          question: "Puis-je vendre ou partager mon bot ?",
          answer:
            "Les fichiers écrits pour toi sont à toi. Le framework en dessous est open source, sous licence ISC.",
        },
        {
          question: "Un bot peut-il servir plusieurs serveurs ?",
          answer:
            "Oui. Invite-le sur autant de serveurs que tu veux, dans les règles de Discord pour les gros bots.",
        },
      ],
    },
  },
}
