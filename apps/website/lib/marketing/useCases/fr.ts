import type { UseCases } from "@/lib/marketing/useCases/types"

export const fr: UseCases = {
  ticket: {
    slug: "bot-ticket-discord",
    label: "Bot de tickets",
    title: "Bot ticket Discord sur mesure pour 1\u00a0€",
    description:
      "Décris le bot de tickets qu’il faut à ton staff et reçois le projet complet pour 1\u00a0€. Salons privés, bouton fermer et archives, sans premium mensuel.",
    heading: "Un bot de tickets qui suit tes règles",
    lead: "Un bouton, un salon privé, les bonnes personnes du staff dedans. Tu choisis les questions, les catégories et ce qui se passe à la fermeture.",
    prompt:
      "Un bot de tickets. /ticket-panel publie un message avec un bouton. Le bouton ouvre un salon privé entre le membre et le rôle Staff. Un bouton Fermer enregistre les messages dans un fichier, l’envoie dans #logs-tickets et supprime le salon.",
    channel: "aide",
    lines: [
      {
        author: "member",
        text: "J’ai payé pour un rôle et je ne l’ai pas reçu",
      },
      {
        author: "bot",
        embed: {
          title: "Contacter le staff",
          lines: ["Paiements, signalements, questions : ouvre un ticket."],
        },
        button: {
          label: "Ouvrir un ticket",
          reply: "Ton ticket est ouvert dans **#ticket-042**.",
        },
      },
    ],
    details: [
      {
        title: "Qui répond",
        text: "Indique le rôle qui voit les tickets. Tu peux avoir plusieurs catégories, chacune pour un rôle différent.",
      },
      {
        title: "Ce que les membres remplissent",
        text: "Un bouton suffit, ou un petit formulaire avec les questions que tu poses toujours.",
      },
      {
        title: "Comment ça se termine",
        text: "Fermer et supprimer, archiver le salon, garder une copie des messages : dis ce que tu veux.",
      },
    ],
    next: [
      "Fermer les tickets sans aucun message depuis 48 heures",
      "Autoriser un seul ticket ouvert par membre",
      "Demander une note de 1 à 5 à la fermeture du ticket",
    ],
    faq: [
      {
        question: "Est-ce que seul le staff voit les tickets ?",
        answer:
          "Oui, si tu demandes des salons privés : le bot donne alors l’accès au membre et au rôle que tu indiques. Il lui faut la permission de gérer les salons sur ton serveur.",
      },
      {
        question: "Je pourrai changer les messages du bot plus tard ?",
        answer:
          "Oui. Le code est à toi : modifie les textes gratuitement, ou décris le changement et paie 1\u00a0€.",
      },
    ],
  },
  leveling: {
    slug: "bot-niveau-discord",
    label: "Bot de niveaux",
    title: "Bot de niveaux Discord sur mesure pour 1\u00a0€",
    description:
      "Un bot de niveaux Discord avec tes règles d’XP, tes rôles à gagner et ton classement. 1\u00a0€ le projet complet, sans premium mensuel à payer.",
    heading: "Des niveaux avec tes règles, pas celles d’un premium",
    lead: "Choisis comment les membres gagnent de l’expérience, ce que chaque niveau apporte et ce que le bot dit quand quelqu’un monte de niveau.",
    prompt:
      "Les membres gagnent 5 à 15 XP par message, au maximum une fois par minute. Quand ils montent de niveau, le bot les félicite dans #général. Le niveau 5 donne le rôle Habitué et le niveau 20 le rôle Vétéran. /rank montre mon niveau et /top les 10 meilleurs membres.",
    channel: "général",
    lines: [
      { author: "member", command: "/rank" },
      {
        author: "bot",
        embed: {
          title: "Niveau 12",
          lines: ["1 840 XP sur 2 100", "4e du serveur"],
        },
        button: {
          label: "Voir le top 10",
          reply: "**Mika** est en tête avec le niveau 31. Continue à parler !",
        },
      },
    ],
    details: [
      {
        title: "Comment gagner de l’expérience",
        text: "Messages, temps en salon vocal, réactions. Ajoute un délai entre deux gains pour éviter le spam.",
      },
      {
        title: "Ce qu’un niveau apporte",
        text: "Écris les paires que tu veux : niveau 5 pour ce rôle, niveau 20 pour celui-là.",
      },
      {
        title: "Là où ça ne compte pas",
        text: "Liste les salons à ignorer, par exemple ceux réservés aux commandes du bot.",
      },
    ],
    next: [
      "Doubler l’XP pendant le week-end",
      "Ajouter une commande pour que les admins donnent ou retirent de l’XP",
      "Remettre le classement à zéro le premier jour de chaque mois",
    ],
    faq: [
      {
        question: "Où sont enregistrés les niveaux ?",
        answer:
          "Dans la base de données de ton bot, que tu gardes. Le projet peut utiliser SQLite, un simple fichier, ou PostgreSQL et MySQL.",
      },
      {
        question: "Je peux importer les niveaux d’un autre bot ?",
        answer:
          "Il n’y a pas d’import automatique. Si tu as les niveaux dans un fichier, décris son format et demande une commande qui le lit.",
      },
    ],
  },
  economy: {
    slug: "bot-economie-discord",
    label: "Bot d’économie",
    title: "Bot économie Discord sur mesure pour 1\u00a0€",
    description:
      "Crée un bot d’économie Discord avec ta propre monnaie, une récompense quotidienne et une boutique de rôles. Décris-le, paie 1\u00a0€ et garde le code.",
    heading: "Ta monnaie, ta boutique",
    lead: "Donne un nom aux pièces, choisis comment les gagner et ce qu’elles achètent. Aucun autre serveur n’a la même économie.",
    prompt:
      "Une économie avec une monnaie appelée Étoiles. /daily donne 100 Étoiles une fois par jour, /balance montre mes Étoiles et /give en envoie à un membre. /shop montre les rôles en vente avec un bouton Acheter. Les admins ajoutent un article avec /shop-add.",
    channel: "casino",
    lines: [
      { author: "member", command: "/shop" },
      {
        author: "bot",
        embed: {
          title: "Boutique",
          lines: ["Rôle VIP : 500 Étoiles", "Tu as 620 Étoiles"],
        },
        button: {
          label: "Acheter le rôle VIP",
          reply:
            "C’est fait ! Tu as maintenant le rôle **VIP** et il te reste 120 Étoiles.",
        },
      },
    ],
    details: [
      {
        title: "Comment les pièces arrivent",
        text: "Récompense quotidienne, messages, jeux, événements : donne les montants, ou laisse le bot commencer avec des valeurs simples.",
      },
      {
        title: "Ce que les pièces achètent",
        text: "Le plus facile, ce sont les rôles. Tu peux aussi vendre une couleur, un titre ou l’accès à un salon.",
      },
      {
        title: "Qui gère",
        text: "Indique quel rôle peut ajouter des articles, donner des pièces ou en retirer.",
      },
    ],
    next: [
      "Ajouter un pile ou face où les membres parient leurs Étoiles",
      "Ajouter une taxe chaque semaine pour les 10 membres les plus riches",
      "Afficher un classement des fortunes",
    ],
    faq: [
      {
        question:
          "Les membres peuvent acheter des pièces avec de l’argent réel ?",
        answer:
          "Le bot gère seulement une monnaie virtuelle. Les vrais paiements impliquent des obligations légales et des règles Discord, ça ne se demande donc pas en une phrase.",
      },
      {
        question: "La même économie peut marcher sur plusieurs serveurs ?",
        answer:
          "Oui. Précise dans ta description si chaque serveur a ses propres soldes ou s’ils sont partagés.",
      },
    ],
  },
  poll: {
    slug: "bot-sondage-discord",
    label: "Bot de sondage",
    title: "Bot sondage Discord sur mesure pour 1\u00a0€",
    description:
      "Un bot de sondage Discord avec votes anonymes, heure de clôture et rôles qui comptent plus. Décris ton sondage, paie 1\u00a0€ et garde le bot.",
    heading: "Des sondages à ta façon",
    lead: "Votes anonymes, heure de clôture, voix qui compte double pour certains rôles : décris les règles de ta communauté.",
    prompt:
      "/poll crée un sondage avec une question, 2 à 5 choix et une durée. Les membres votent avec des boutons, une voix chacun, et peuvent la changer. Les votes restent secrets jusqu’à la fin, puis le bot publie les résultats en pourcentage.",
    channel: "votes",
    lines: [
      { author: "member", command: "/poll" },
      {
        author: "bot",
        embed: {
          title: "Soirée film : quel jour ?",
          lines: [
            "Vendredi ou samedi",
            "Fin dans 24 heures, les votes sont secrets",
          ],
        },
        button: {
          label: "Voter pour vendredi",
          reply:
            "Ton vote est pris en compte. Tu peux le changer jusqu’à demain.",
        },
      },
    ],
    details: [
      {
        title: "Qui vote",
        text: "Tout le monde, ou seulement certains rôles. Un rôle peut aussi compter pour plus d’une voix.",
      },
      {
        title: "Ce que les gens voient",
        text: "Résultats en direct, ou cachés jusqu’à la fin. Noms affichés, ou votes secrets.",
      },
      {
        title: "Quand ça s’arrête",
        text: "Après une durée, à une date, ou quand un admin appuie sur un bouton.",
      },
    ],
    next: [
      "Publier un sondage chaque lundi à 18 h",
      "Envoyer un rappel à ceux qui n’ont pas voté, une heure avant la fin",
      "Permettre plusieurs choix dans un même sondage",
    ],
    faq: [
      {
        question: "Discord a déjà des sondages. Pourquoi un bot ?",
        answer:
          "Pour des questions simples, les sondages de Discord suffisent. Un bot sert pour le reste : votes secrets, rôles qui comptent plus, sondages programmés ou une action à la fin du sondage.",
      },
      {
        question: "Les votes sont vraiment secrets ?",
        answer:
          "Les membres ne les voient pas. Le bot enregistre qui a voté pour accepter une seule voix par personne, donc la personne qui fait tourner le bot peut lire sa base de données.",
      },
    ],
  },
  application: {
    slug: "bot-candidature-discord",
    label: "Bot de candidature",
    title: "Bot de candidature Discord sur mesure pour 1\u00a0€",
    description:
      "Recrute ton staff ou ta guilde sur Discord avec un formulaire, un salon de relecture et des boutons accepter ou refuser. Ton bot pour 1\u00a0€.",
    heading: "Recrute sans quitter Discord",
    lead: "Un formulaire pour la candidature, un salon de relecture pour le staff, un bouton pour accepter. Pour une guilde, une équipe de staff ou un serveur roleplay.",
    prompt:
      "/apply ouvre un formulaire avec 4 questions : âge, fuseau horaire, expérience et motivation. Les réponses arrivent dans #candidatures avec des boutons Accepter et Refuser pour le rôle Officier. Accepter donne le rôle Membre et envoie un message privé à la personne.",
    channel: "candidatures",
    lines: [
      { author: "member", command: "/apply" },
      {
        author: "bot",
        embed: {
          title: "Candidature de Nova",
          lines: ["UTC+1, healer depuis 3 ans", "Libre le mardi et le jeudi"],
        },
        button: {
          label: "Accepter",
          reply: "**Nova** est maintenant membre. Bienvenue dans la guilde !",
        },
      },
    ],
    details: [
      {
        title: "Les questions",
        text: "Un formulaire Discord contient cinq questions. Écris-les comme les personnes qui postulent les liront.",
      },
      {
        title: "Qui décide",
        text: "Indique le rôle qui accepte ou refuse. Tu peux aussi demander plusieurs votes.",
      },
      {
        title: "La suite",
        text: "Un rôle, un message privé, un fil pour l’entretien : dis ce qui suit chaque réponse.",
      },
    ],
    next: [
      "Demander une raison quand une candidature est refusée",
      "Attendre 14 jours avant qu’une même personne puisse postuler à nouveau",
      "Ouvrir un fil d’entretien quand une candidature est acceptée",
    ],
    faq: [
      {
        question: "Je peux avoir plusieurs formulaires ?",
        answer:
          "Oui. Décris chacun d’eux : par exemple un formulaire pour le staff et un autre pour la guilde, avec leurs questions et leurs salons.",
      },
      {
        question: "Que deviennent les réponses aux formulaires ?",
        answer:
          "Elles restent dans tes salons Discord et dans la base de données de ton bot. Demande seulement ce qu’il te faut, et supprime-le quand tu n’en as plus besoin.",
      },
    ],
  },
}
