import type { Copy } from "./types"

export const de: Copy = {
  name: "Deutsch",
  openGraphLocale: "de_DE",
  nav: { docs: "Doku", pricing: "Preise", faq: "Fragen", menu: "Menü" },
  create: "Bot erstellen",
  prompt: {
    label: "Beschreibe deinen Bot",
    placeholder:
      "Wenn jemand beitritt, begrüße ihn und lass ihn eine Rolle wählen…",
    submit: "Meinen Bot für 1 € erstellen",
    note: "Kein Abo. Du siehst den Preis, bevor du bezahlst.",
    ideas: [
      {
        label: "Tickets",
        prompt:
          "Ein Ticket-Bot: Ein Button öffnet einen privaten Kanal zwischen Mitglied und Team, ein anderer Button schließt ihn.",
      },
      {
        label: "Level",
        prompt:
          "Mitglieder sammeln Erfahrung, wenn sie schreiben, steigen im Level auf und sehen mit /top eine Rangliste.",
      },
      {
        label: "Münzen und Shop",
        prompt:
          "Mitglieder verdienen Münzen, wenn sie schreiben. Dazu /kontostand und ein Shop, in dem sie Rollen per Button kaufen.",
      },
    ],
  },
  demo: {
    channel: "hilfe",
    lines: [
      { author: "member", text: "Wie erreiche ich das Team?" },
      {
        author: "bot",
        embed: {
          title: "Brauchst du Hilfe?",
          lines: ["Öffne ein Ticket. Nur du und das Team sehen es."],
        },
        button: {
          label: "Ticket öffnen",
          reply: "Dein Ticket ist offen: **#ticket-042**. Wir sind gleich da!",
        },
      },
    ],
  },
  slider: {
    title: "Rechne es für deinen Bot durch",
    text: "Ein Bot wird einmal gebaut und ab und zu geändert. Stell die Regler so ein, wie du planst.",
    months: "Monate, in denen du ein KI-Abo behältst",
    changes: "Änderungen nach der ersten Version",
    subscription: "KI-Abo für 20 € im Monat",
    ours: "bot.ts, 1 € pro Bot und pro Änderung",
    note: "20 € im Monat ist die übliche Größenordnung für ein privates KI-Abo. Hosting kommt in beiden Fällen extra dazu.",
  },
  comparison: {
    title: "Eine allgemeine KI oder ein Werkzeug nur für Discord-Bots",
    subscription: "Allgemeine KI für 20 € im Monat",
    rows: [
      {
        topic: "Du zahlst",
        subscription: "Jeden Monat, auch wenn sich dein Bot nicht ändert",
        ours: "1 € beim Erstellen, 1 € wenn du ihn änderst",
      },
      {
        topic: "Du beginnst mit",
        subscription:
          "Einem leeren Chat und der Suche nach den richtigen Fragen",
        ours: "Einem Satz und einem Framework für Discord-Bots",
      },
      {
        topic: "Wenn der Code Fehler hat",
        subscription: "Du startest ihn und kopierst die Fehler zurück",
        ours: "Er wird kompiliert und repariert, bevor du ihn bekommst",
      },
      {
        topic: "Um online zu gehen",
        subscription: "Du fragst nach und sortierst die Antworten",
        ours: "Eine Schritt-für-Schritt-Anleitung für deinen Bot",
      },
      {
        topic: "Am Ende hast du",
        subscription: "Dateien, die du selbst zusammensetzt und ordnest",
        ours: "Ein fertiges Projekt, als Zip oder auf deinem GitHub",
      },
    ],
    developers:
      "Du zahlst schon für eine KI und programmierst gern? Behalte sie und nutze unser kostenloses Framework dazu.",
    developersLink: "Zur Doku (auf Englisch)",
  },
  film: {
    watch: "Film ansehen (auf Französisch) · 44 s",
    title: "bot.ts in 44 Sekunden",
  },
  steps: {
    title: "Vom Satz zum Bot, der online ist",
    items: [
      {
        title: "Beschreiben",
        text: "Sag, was der Bot tun soll, mit deinen Worten und in deiner Sprache.",
      },
      {
        title: "Erhalten",
        text: "Das Projekt wird geschrieben, kompiliert und dir übergeben. Jede Datei gehört dir.",
      },
      {
        title: "Starten",
        text: "Folge der Anleitung, auf deinem Computer oder bei einem Hoster deiner Wahl. Der Bot-Token bleibt bei dir.",
      },
    ],
  },
  madeWith: {
    title: "Schon mit bot.ts gebaut",
    text: "Communitys und Entwickler haben diese Bots mit unserem Framework gebaut, demselben wie bei jedem Bot, den wir erstellen. Ihr Code ist öffentlich: Schau ihn dir an.",
    bots: {
      labTools:
        "Betreut den Server Les Laboratoires: Moderation, Punkte, Themen und Erinnerungen.",
      unicornTrap: "Verwaltet die Farben der Rollen eines Servers.",
      djsDocs: "Durchsucht die discord.js-Dokumentation direkt in Discord.",
      eddy: "Ein Chatbot, der auf deine Nachrichten antwortet, einfach zum Spaß.",
      glink: "Verbindet private Kanäle zwischen mehreren Servern.",
      ruelStroud: "Behält ein Budget im Blick: Konten, Buchungen und Abos.",
      uxi: "Der Bot der winthemers-Community: Künstler, Setups und Showcase-Kanäle.",
      strad: "Moderation, Ränge und ein Shop für den Stradivarius-Server.",
      channelLimiter:
        "Begrenzt, wie viel jedes Mitglied in einem Kanal posten kann.",
      lgBot: "Ein Rollenspiel für Gruppen, in Entwicklung.",
      aleks: "Der Bot der Talent-Hub-Community.",
      enebot: "Ein kleiner Bot mit nützlichen Befehlen.",
    },
  },
  pricing: {
    title: "Du zahlst für den Bot, nicht für den Monat",
    text: "Und wenn du den Code selbst schreibst, ist alles kostenlos.",
    plans: [
      {
        name: "Framework",
        price: "Gratis",
        unit: "Open Source",
        text: "Das Framework und die CLI, auf deinem Rechner.",
        perks: [
          "Unbegrenzt viele Bots",
          "Generatoren der CLI",
          "Lokales Dashboard",
          "Hilfe der Community auf Discord",
        ],
        cta: "Zur Doku",
      },
      {
        name: "Einzeln",
        price: "1 €",
        unit: "pro Bot",
        text: "Erstelle Bots aus einer Beschreibung, ohne Abo.",
        perks: [
          "1 € pro erstelltem Bot",
          "1 € pro Änderung",
          "Download als Zip",
          "Übertragung zu GitHub",
        ],
        cta: "Bot erstellen",
      },
      {
        name: "Pro",
        price: "5 €",
        unit: "pro Monat",
        text: "Für alle, die oft bauen und ändern.",
        perks: [
          "10 neue Bots pro Monat inklusive",
          "10 Änderungen pro Bot und Monat inklusive",
          "Danach 1 € pro Bot oder Änderung",
          "Jederzeit kündbar",
        ],
        cta: "Pro wählen",
      },
    ],
  },
  faqTitle: "Fragen",
  closing: "Was soll dein Bot tun?",
  more: "Mehr dazu",
  footer: {
    tagline:
      "Eigene Discord-Bots aus einem Satz, auf einem Open-Source-Framework von Ghom.",
    languages: "Sprachen",
  },
  pages: {
    home: {
      slug: "",
      label: "Startseite",
      title: "Eigenen Discord-Bot erstellen für 1 €, ohne Abo",
      description:
        "Beschreibe deinen Discord-Bot und erhalte das fertige Projekt für 1 €. Kein KI-Abo für 20 € im Monat, kein Programmieren, und der Code gehört dir.",
      heading: "Dein Discord-Bot für 1 €. Nicht 20 € im Monat.",
      lead: "Beschreibe ihn in einem Satz. Du bekommst einen kompletten, geprüften Bot mit einer Anleitung, um ihn online zu bringen. Und der Code gehört dir.",
      points: [],
      faq: [
        {
          question: "Warum nicht einfach ChatGPT, Claude oder Gemini fragen?",
          answer:
            "Das geht, und es klappt gut, wenn du dich mit Code auskennst: Du ordnest die Dateien, startest sie und schickst die Fehler zurück. bot.ts übernimmt diesen Teil, auf einem Framework für Discord, und du zahlst 1 € pro Bot statt eines Monatsabos.",
        },
        {
          question: "Muss ich programmieren können?",
          answer:
            "Nein. Du beschreibst den Bot, dann zeigt dir eine Anleitung jeden Schritt: ihn bei Discord anlegen, auf deinen Server einladen und online halten.",
        },
        {
          question: "Was bekomme ich genau?",
          answer:
            "Den Quellcode eines kompletten bot.ts-Projekts, als Zip oder in einem GitHub-Repository. Es ist ein normales TypeScript-Projekt: Du oder jede Person, die entwickelt, kann es bearbeiten.",
        },
        {
          question: "Ist das Hosting dabei?",
          answer:
            "Nein. Der Bot läuft auf deinem Computer oder bei einem Hoster deiner Wahl, und die Anleitung erklärt beides. Manche Hoster kosten Geld.",
        },
        {
          question: "Braucht ihr den Token meines Bots?",
          answer:
            "Nein. Der Token bleibt bei dir, in der .env-Datei deines Projekts. Wir fragen nie danach.",
        },
        {
          question: "Ist die Website auf Deutsch?",
          answer:
            "Diese Seiten ja. Der Bereich zum Erstellen, die Anleitung und die Doku sind vorerst auf Englisch, aber du kannst deinen Bot auf Deutsch beschreiben.",
        },
      ],
    },
    ai: {
      slug: "discord-bot-mit-ki-erstellen",
      label: "bot.ts oder ein KI-Abo?",
      title: "Discord-Bot mit KI erstellen: ChatGPT oder bot.ts?",
      description:
        "ChatGPT, Claude oder Gemini können einen Discord-Bot schreiben. Sieh, was für dich zu tun bleibt, was es kostet und wann bot.ts für 1 € besser passt.",
      heading:
        "Du brauchst einen Bot. Warum das ganze Jahr für eine KI zahlen?",
      lead: "Eine allgemeine KI beantwortet alles, jeden Monat, für etwa 20 €. bot.ts macht nur eines, deinen Discord-Bot, für 1 €.",
      points: [
        {
          title: "Sie kennt das Gelände",
          text: "Die KI füllt ein Framework für Discord-Bots aus. Befehle, Buttons, geplante Aufgaben und Datenbank haben schon ihren Platz.",
        },
        {
          title: "Sie prüft ihre Arbeit",
          text: "Das Projekt wird kompiliert, bevor du es bekommst. Taucht ein Fehler auf, geht er zurück an die KI, nicht an dich.",
        },
        {
          title: "Begleitung bis zum Schluss",
          text: "Der Code ist nur die halbe Strecke. Die Anleitung bringt dich von der Zip-Datei zu einem Bot, der auf deinem Server antwortet.",
        },
      ],
      faq: [
        {
          question: "Ist ChatGPT schlecht für Discord-Bots?",
          answer:
            "Nein. Allgemeine KIs schreiben guten Code. Der Unterschied ist die Arbeit drumherum: eine Struktur wählen, Dateien zusammensetzen, sie starten, Fehler beheben und den Bot online bringen.",
        },
        {
          question: "Wann ist ein KI-Abo die bessere Wahl?",
          answer:
            "Wenn du programmierst oder die KI für vieles andere nutzt. Behalte sie dann und nutze unser Framework kostenlos: Jedes Projekt enthält Anweisungen für Programmier-Assistenten.",
        },
        {
          question: "Kann ich meinen Bot später ändern?",
          answer:
            "Ja. Beschreibe die Änderung für 1 €, bearbeite die Dateien selbst oder gib das Projekt an andere Entwickler oder eine KI weiter.",
        },
      ],
    },
    noCode: {
      slug: "discord-bot-ohne-programmieren",
      label: "Bot ohne Programmieren",
      title: "Discord-Bot erstellen ohne Programmieren",
      description:
        "Erstelle einen eigenen Discord-Bot, ohne Code zu schreiben: beschreiben, Projekt für 1 € erhalten und mit einer Anleitung Schritt für Schritt online bringen.",
      heading: "Du weißt, was dein Bot tun soll. Das reicht.",
      lead: "Schreib es so, wie du es einem Freund erklären würdest. Wir kümmern uns um den Code, die Anleitung um den Rest.",
      points: [
        {
          title: "Deine Worte statt Bausteine",
          text: "Kein Diagramm zu verbinden, kein Menü zu lernen. Was du beschreiben kannst, kannst du bestellen.",
        },
        {
          title: "Jeder Schritt erklärt",
          text: "Wo du bei Discord klickst, welche Datei du öffnest, was hilft, wenn es hakt. Ein Schritt nach dem anderen.",
        },
        {
          title: "Platz zum Wachsen",
          text: "Nächsten Monat eine neue Idee? Beschreibe die Änderung. Der Bot behält, was er schon kann.",
        },
      ],
      faq: [
        {
          question: "Und wenn ich einen Schritt nicht verstehe?",
          answer:
            "Frag Bit, den kleinen Roboter unten auf der Seite, oder komm auf unseren Discord-Server, wo Menschen antworten.",
        },
        {
          question: "Muss ich etwas installieren?",
          answer:
            "Für den Betrieb auf deinem Computer ja: ein kostenloses Programm, den Link findest du in der Anleitung. Mit einem Online-Hoster arbeitest du fast nur im Browser.",
        },
        {
          question: "Was schreibe ich in die Beschreibung?",
          answer:
            "Wer den Bot nutzt, was die Mitglieder tippen oder anklicken und was dann passieren soll. Zwei oder drei Sätze reichen oft.",
        },
      ],
    },
    own: {
      slug: "eigener-discord-bot",
      label: "Ein Bot, der dir gehört",
      title: "Eigener Discord-Bot: besitzen statt mieten",
      description:
        "Zahl nicht jeden Monat für Premium-Funktionen eines geteilten Bots. Hol dir einen eigenen Discord-Bot mit deinem Namen und deinen Regeln für 1 €, samt Code.",
      heading: "Miete deinen Bot nicht länger. Besitze ihn.",
      lead: "Dein Name, dein Bild, deine Regeln. Für 1 € bekommst du einen Bot, der dir gehört, mit seinem ganzen Code.",
      points: [
        {
          title: "Für deinen Server gemacht",
          text: "Nur die Befehle, die du wolltest, mit deinen Worten. Keine hundert Funktionen zum Abschalten.",
        },
        {
          title: "Nichts hinter einem Schloss",
          text: "Was du bestellt hast, steht im Code. Es gibt kein Premium-Abo, um es freizuschalten.",
        },
        {
          title: "Unabhängig von uns",
          text: "Das Projekt läuft ohne unsere Website. Wenn es uns morgen nicht mehr gibt, bleibt dein Bot online.",
        },
      ],
      faq: [
        {
          question: "Kann ich Namen und Bild des Bots wählen?",
          answer:
            "Ja. Du legst den Bot bei Discord mit deinem eigenen Konto an und wählst Namen, Bild und Beschreibung selbst.",
        },
        {
          question: "Darf ich meinen Bot verkaufen oder teilen?",
          answer:
            "Die für dich geschriebenen Dateien gehören dir. Das Framework darunter ist Open Source, unter der ISC-Lizenz.",
        },
        {
          question: "Kann ein Bot auf mehreren Servern laufen?",
          answer:
            "Ja. Lade ihn auf so viele Server ein, wie du willst, im Rahmen der Discord-Regeln für große Bots.",
        },
      ],
    },
  },
}
