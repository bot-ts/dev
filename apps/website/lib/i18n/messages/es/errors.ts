import type { errors as reference } from "@/lib/i18n/messages/fr/errors"

export const errors: Record<keyof typeof reference, string> = {
  "This request breaks the rules of the service":
    "Esta petición infringe las reglas del servicio",
  "This request is too large, split it into several":
    "Esta petición es demasiado grande, divídela en varias",
  "A modification of this bot is already in progress":
    "Ya hay una modificación de este bot en curso",
  "Bot not found": "Bot no encontrado",
  "Job not found": "Tarea no encontrada",
  "Link your GitHub account": "Vincula tu cuenta de GitHub",
  "Your GitHub authorization expired, link GitHub again":
    "La autorización de GitHub ha caducado, vuelve a vincular GitHub",
  "Payments are not configured": "Los pagos no están configurados",
  "Payments are unavailable, try again later":
    "Los pagos no están disponibles, inténtalo más tarde",
  "Sign in required": "Tienes que iniciar sesión",
  "The request is too large": "La petición es demasiado grande",
  "This bot has no files yet": "Este bot todavía no tiene archivos",
  "This job cannot be retried": "Esta tarea no se puede reintentar",
  "Too many bots": "Demasiados bots",
  "Too many requests, try again later":
    "Demasiadas peticiones, inténtalo más tarde",
  "Your prompt seems to contain a Discord bot token. Never share it, reset it if needed.":
    "Tu descripción parece contener el token de un bot de Discord. No lo compartas nunca y restablécelo si hace falta.",
  "Internal error": "Error interno",
  "The model declined this request, rephrase it":
    "La IA ha rechazado esta petición, reformúlala",
  "This bot has been deleted": "Este bot se ha eliminado",
  "The generation failed, please try again":
    "La generación ha fallado, inténtalo de nuevo",
  "The generation timed out": "La generación ha tardado demasiado",
  "No file could be generated, try to rephrase your request":
    "No se ha podido generar ningún archivo, prueba a reformular tu petición",
  "Nothing was changed, try to be more precise":
    "No se ha cambiado nada, da más detalles",
  "The payment was not completed": "El pago no se ha completado",
}
