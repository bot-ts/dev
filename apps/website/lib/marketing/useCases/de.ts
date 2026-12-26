import type { UseCases } from "@/lib/marketing/useCases/types"

export const de: UseCases = {
  ticket: {
    slug: "discord-ticket-bot",
    label: "Ticket-Bot",
    title: "Eigener Discord Ticket Bot für 1\u00a0€",
    description:
      "Beschreib den Ticket-Bot, den dein Team braucht, und hol dir das komplette Projekt für 1\u00a0€. Private Kanäle, Schließen und Protokolle, ohne Premium-Abo.",
    heading: "Ein Ticket-Bot, der nach deinen Regeln läuft",
    lead: "Ein Button, ein privater Kanal, das richtige Team darin. Du bestimmst die Fragen, die Kategorien und was beim Schließen passiert.",
    prompt:
      "Ein Ticket-Bot. /ticket-panel postet eine Nachricht mit einem Button. Der Button öffnet einen privaten Kanal zwischen dem Mitglied und der Rolle Team. Ein Button Schließen speichert die Nachrichten in einer Datei, schickt sie nach #ticket-logs und löscht den Kanal.",
    channel: "support",
    lines: [
      {
        author: "member",
        text: "Ich habe für eine Rolle bezahlt und sie nicht bekommen",
      },
      {
        author: "bot",
        embed: {
          title: "Kontakt zum Team",
          lines: ["Zahlungen, Meldungen, Fragen: Öffne ein Ticket."],
        },
        button: {
          label: "Ticket öffnen",
          reply: "Dein Ticket ist offen in **#ticket-042**.",
        },
      },
    ],
    details: [
      {
        title: "Wer antwortet",
        text: "Nenn die Rolle, die die Tickets sieht. Mehrere Kategorien können an mehrere Rollen gehen.",
      },
      {
        title: "Was Mitglieder ausfüllen",
        text: "Ein Button reicht, oder ein kleines Formular mit den Fragen, die du immer stellst.",
      },
      {
        title: "Wie es endet",
        text: "Schließen und löschen, den Kanal archivieren, eine Kopie der Nachrichten behalten: Sag, was du willst.",
      },
    ],
    next: [
      "Tickets ohne Nachricht seit 48 Stunden schließen",
      "Nur ein offenes Ticket pro Mitglied erlauben",
      "Beim Schließen um eine Bewertung von 1 bis 5 bitten",
    ],
    faq: [
      {
        question: "Kann nur das Team die Tickets sehen?",
        answer:
          "Ja, wenn du private Kanäle verlangst: Dann gibt der Bot dem Mitglied und der genannten Rolle Zugriff. Er braucht auf deinem Server das Recht, Kanäle zu verwalten.",
      },
      {
        question: "Kann ich die Nachrichten des Bots später ändern?",
        answer:
          "Ja. Der Code gehört dir: Ändere die Texte selbst kostenlos, oder beschreib die Änderung und zahl 1\u00a0€.",
      },
    ],
  },
  leveling: {
    slug: "discord-level-bot",
    label: "Level-Bot",
    title: "Eigener Discord Level Bot für 1\u00a0€",
    description:
      "Hol dir einen Discord Level Bot mit deinen XP-Regeln, Rollen als Belohnung und Rangliste. 1\u00a0€ fürs komplette Projekt, ohne Premium-Abo.",
    heading: "Level nach deinen Regeln, nicht nach Premium-Plan",
    lead: "Bestimm, wie Mitglieder Erfahrung sammeln, was jedes Level bringt und was der Bot beim Levelaufstieg sagt.",
    prompt:
      "Mitglieder bekommen 5 bis 15 XP pro Nachricht, höchstens einmal pro Minute. Beim Levelaufstieg gratuliert der Bot in #allgemein. Level 5 gibt die Rolle Stammgast und Level 20 die Rolle Veteran. /rank zeigt mein Level und /top die 10 besten Mitglieder.",
    channel: "allgemein",
    lines: [
      { author: "member", command: "/rank" },
      {
        author: "bot",
        embed: {
          title: "Level 12",
          lines: ["1.840 von 2.100 XP", "Platz 4 auf dem Server"],
        },
        button: {
          label: "Top 10 ansehen",
          reply: "**Mika** führt mit Level 31. Schreib weiter!",
        },
      },
    ],
    details: [
      {
        title: "Wie man Erfahrung sammelt",
        text: "Nachrichten, Zeit in Sprachkanälen, Reaktionen. Eine Pause zwischen zwei Gewinnen stoppt Spam.",
      },
      {
        title: "Was ein Level bringt",
        text: "Schreib die Paare auf, die du willst: Level 5 für diese Rolle, Level 20 für jene.",
      },
      {
        title: "Wo es nicht zählt",
        text: "Zähl die Kanäle auf, die ignoriert werden, etwa die für Bot-Befehle.",
      },
    ],
    next: [
      "Am Wochenende doppelte XP geben",
      "Einen Befehl für Admins ergänzen, um XP zu geben oder abzuziehen",
      "Die Rangliste am ersten Tag jedes Monats zurücksetzen",
    ],
    faq: [
      {
        question: "Wo werden die Level gespeichert?",
        answer:
          "In der Datenbank deines Bots, die du behältst. Das Projekt kann SQLite, eine einfache Datei, oder PostgreSQL und MySQL nutzen.",
      },
      {
        question: "Kann ich die Level eines anderen Bots importieren?",
        answer:
          "Es gibt keinen automatischen Import. Wenn du die Level in einer Datei hast, beschreib ihr Format und verlang einen Befehl, der sie einliest.",
      },
    ],
  },
  economy: {
    slug: "discord-economy-bot",
    label: "Economy-Bot",
    title: "Eigener Discord Economy Bot für 1\u00a0€",
    description:
      "Erstell einen Discord Economy Bot mit eigener Währung, täglicher Belohnung und Rollen-Shop. Beschreib ihn, zahl 1\u00a0€ und behalte den Code.",
    heading: "Deine eigene Währung, dein eigener Shop",
    lead: "Gib den Münzen einen Namen, bestimm, wie man sie verdient und was man dafür kauft. Kein anderer Server hat dieselbe Wirtschaft.",
    prompt:
      "Eine Wirtschaft mit einer Währung namens Sterne. /daily gibt einmal am Tag 100 Sterne, /balance zeigt meine Sterne und /give schickt welche an ein Mitglied. /shop zeigt die Rollen zum Verkauf mit einem Button Kaufen. Admins fügen mit /shop-add einen Artikel hinzu.",
    channel: "casino",
    lines: [
      { author: "member", command: "/shop" },
      {
        author: "bot",
        embed: {
          title: "Shop",
          lines: ["VIP-Rolle: 500 Sterne", "Du hast 620 Sterne"],
        },
        button: {
          label: "VIP-Rolle kaufen",
          reply: "Erledigt! Du bist jetzt **VIP** und hast noch 120 Sterne.",
        },
      },
    ],
    details: [
      {
        title: "Wie Münzen reinkommen",
        text: "Tägliche Belohnung, Nachrichten, Spiele, Events: Nenn die Beträge, oder lass den Bot mit einfachen starten.",
      },
      {
        title: "Was man für Münzen kauft",
        text: "Am einfachsten sind Rollen. Du kannst auch eine Farbe, einen Titel oder den Zugang zu einem Kanal verkaufen.",
      },
      {
        title: "Wer das Sagen hat",
        text: "Sag, welche Rolle Artikel hinzufügen, Münzen vergeben oder abziehen darf.",
      },
    ],
    next: [
      "Einen Münzwurf ergänzen, bei dem Mitglieder ihre Sterne setzen",
      "Eine wöchentliche Steuer für die 10 reichsten Mitglieder einführen",
      "Eine Rangliste der Vermögen anzeigen",
    ],
    faq: [
      {
        question: "Können Mitglieder Münzen mit echtem Geld kaufen?",
        answer:
          "Der Bot verwaltet nur eine virtuelle Währung. Echte Zahlungen bringen rechtliche Pflichten und Discord-Regeln mit sich, das verlangt man also nicht in einem Satz.",
      },
      {
        question: "Kann dieselbe Wirtschaft auf mehreren Servern laufen?",
        answer:
          "Ja. Schreib in deine Beschreibung, ob jeder Server eigene Kontostände hat oder ob sie geteilt werden.",
      },
    ],
  },
  poll: {
    slug: "discord-umfrage-bot",
    label: "Umfrage-Bot",
    title: "Eigener Discord Umfrage Bot für 1\u00a0€",
    description:
      "Hol dir einen Discord Umfrage Bot mit anonymen Stimmen, Endzeit und gewichteten Rollen. Beschreib deine Umfrage, zahl 1\u00a0€ und behalte den Bot.",
    heading: "Umfragen, so wie du sie willst",
    lead: "Anonyme Stimmen, eine Endzeit, eine Stimme, die für manche Rollen doppelt zählt: Beschreib die Regeln deiner Community.",
    prompt:
      "/poll erstellt eine Umfrage mit einer Frage, 2 bis 5 Antworten und einer Dauer. Mitglieder stimmen mit Buttons ab, eine Stimme pro Person, und können sie ändern. Die Stimmen bleiben bis zum Ende geheim, dann postet der Bot die Ergebnisse in Prozent.",
    channel: "abstimmungen",
    lines: [
      { author: "member", command: "/poll" },
      {
        author: "bot",
        embed: {
          title: "Filmabend: Welcher Tag?",
          lines: [
            "Freitag oder Samstag",
            "Endet in 24 Stunden, die Stimmen sind geheim",
          ],
        },
        button: {
          label: "Für Freitag stimmen",
          reply: "Deine Stimme ist drin. Du kannst sie bis morgen ändern.",
        },
      },
    ],
    details: [
      {
        title: "Wer abstimmt",
        text: "Alle, oder nur bestimmte Rollen. Eine Rolle kann auch mehr als eine Stimme zählen.",
      },
      {
        title: "Was man sieht",
        text: "Ergebnisse live oder bis zum Ende verborgen. Namen sichtbar oder geheime Stimmen.",
      },
      {
        title: "Wann Schluss ist",
        text: "Nach einer Dauer, an einem Datum, oder wenn ein Admin einen Button drückt.",
      },
    ],
    next: [
      "Jeden Montag um 18 Uhr eine Umfrage posten",
      "Eine Stunde vor Ende alle erinnern, die noch nicht abgestimmt haben",
      "Mehrere Antworten in einer Umfrage erlauben",
    ],
    faq: [
      {
        question: "Discord hat schon Umfragen. Wozu ein Bot?",
        answer:
          "Für einfache Fragen reichen die Umfragen von Discord. Ein Bot hilft beim Rest: geheime Stimmen, gewichtete Rollen, geplante Umfragen oder eine Aktion, wenn die Umfrage endet.",
      },
      {
        question: "Sind die Stimmen wirklich geheim?",
        answer:
          "Mitglieder sehen sie nicht. Der Bot speichert, wer abgestimmt hat, um nur eine Stimme pro Person anzunehmen. Wer den Bot betreibt, kann also seine Datenbank lesen.",
      },
    ],
  },
  application: {
    slug: "discord-bewerbungs-bot",
    label: "Bewerbungs-Bot",
    title: "Eigener Discord Bewerbungs Bot für 1\u00a0€",
    description:
      "Such Teammitglieder oder Gildenleute auf Discord mit Formular, Prüfkanal und Buttons zum Annehmen oder Ablehnen. Dein Bewerbungs-Bot für 1\u00a0€.",
    heading: "Rekrutieren, ohne Discord zu verlassen",
    lead: "Ein Formular für die Bewerbung, ein Prüfkanal fürs Team, ein Button zum Annehmen. Für eine Gilde, ein Serverteam oder einen Roleplay-Server.",
    prompt:
      "/apply öffnet ein Formular mit 4 Fragen: Alter, Zeitzone, Erfahrung und Motivation. Die Antworten kommen in #bewerbungen an, mit den Buttons Annehmen und Ablehnen für die Rolle Offizier. Annehmen gibt die Rolle Mitglied und schickt der Person eine private Nachricht.",
    channel: "bewerbungen",
    lines: [
      { author: "member", command: "/apply" },
      {
        author: "bot",
        embed: {
          title: "Bewerbung von Nova",
          lines: [
            "UTC+1, seit 3 Jahren Heiler-Rolle",
            "Zeit am Dienstag und Donnerstag",
          ],
        },
        button: {
          label: "Annehmen",
          reply: "**Nova** ist jetzt Mitglied. Willkommen in der Gilde!",
        },
      },
    ],
    details: [
      {
        title: "Die Fragen",
        text: "Ein Discord-Formular fasst fünf Fragen. Schreib sie so, wie man sie beim Bewerben lesen wird.",
      },
      {
        title: "Wer entscheidet",
        text: "Nenn die Rolle, die annimmt oder ablehnt. Du kannst auch mehrere Stimmen verlangen.",
      },
      {
        title: "Wie es weitergeht",
        text: "Eine Rolle, eine private Nachricht, ein Thread fürs Gespräch: Sag, was auf jede Antwort folgt.",
      },
    ],
    next: [
      "Bei einer Ablehnung nach einem Grund fragen",
      "14 Tage warten, bevor sich dieselbe Person erneut bewerben kann",
      "Bei einer Annahme einen Gesprächs-Thread öffnen",
    ],
    faq: [
      {
        question: "Kann ich mehrere Formulare haben?",
        answer:
          "Ja. Beschreib jedes einzeln: zum Beispiel ein Formular fürs Team und eins für die Gilde, mit eigenen Fragen und Kanälen.",
      },
      {
        question: "Was passiert mit den Antworten aus den Bewerbungen?",
        answer:
          "Sie bleiben in deinen Discord-Kanälen und in der Datenbank deines Bots. Frag nur nach dem, was du brauchst, und lösch es, wenn du es nicht mehr brauchst.",
      },
    ],
  },
}
