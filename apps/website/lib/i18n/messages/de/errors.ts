import type { errors as reference } from "@/lib/i18n/messages/fr/errors"

export const errors: Record<keyof typeof reference, string> = {
  "This request breaks the rules of the service":
    "Diese Anfrage verstößt gegen die Regeln des Dienstes",
  "This request is too large, split it into several":
    "Diese Anfrage ist zu groß, teile sie in mehrere auf",
  "A modification of this bot is already in progress":
    "Dieser Bot wird gerade schon geändert",
  "Bot not found": "Bot nicht gefunden",
  "Job not found": "Auftrag nicht gefunden",
  "Link your GitHub account": "Verknüpfe dein GitHub-Konto",
  "Your GitHub authorization expired, link GitHub again":
    "Deine GitHub-Freigabe ist abgelaufen, verknüpfe GitHub erneut",
  "Payments are not configured": "Zahlungen sind nicht eingerichtet",
  "Payments are unavailable, try again later":
    "Zahlungen sind gerade nicht möglich, versuch es später noch einmal",
  "Sign in required": "Du musst angemeldet sein",
  "The request is too large": "Die Anfrage ist zu groß",
  "This bot has no files yet": "Dieser Bot hat noch keine Dateien",
  "This job cannot be retried": "Dieser Auftrag kann nicht wiederholt werden",
  "Too many bots": "Zu viele Bots",
  "Too many requests, try again later":
    "Zu viele Anfragen, versuch es später noch einmal",
  "Your prompt seems to contain a Discord bot token. Never share it, reset it if needed.":
    "Deine Beschreibung enthält anscheinend den Token eines Discord-Bots. Teile ihn nie und setze ihn bei Bedarf zurück.",
  "Internal error": "Interner Fehler",
  "The model declined this request, rephrase it":
    "Die KI hat diese Anfrage abgelehnt, formuliere sie um",
  "This bot has been deleted": "Dieser Bot wurde gelöscht",
  "The generation failed, please try again":
    "Die Erstellung ist fehlgeschlagen, versuch es noch einmal",
  "The generation timed out": "Die Erstellung hat zu lange gedauert",
  "No file could be generated, try to rephrase your request":
    "Es konnte keine Datei erstellt werden, formuliere deine Anfrage um",
  "Nothing was changed, try to be more precise":
    "Es wurde nichts geändert, beschreib es etwas genauer",
  "The payment was not completed": "Die Zahlung wurde nicht abgeschlossen",
}
