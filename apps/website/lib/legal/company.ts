export interface Mediator {
  name: string
  address: string
  url: string
}

export const publisher = {
  name: "Camille Abella",
  tradeName: "Ghom",
  siren: "979 392 164",
  siret: "979 392 164 00013",
  // Kept out of the public repository
  address: process.env.LEGAL_ADDRESS,
  email: process.env.LEGAL_EMAIL,
  phone: process.env.LEGAL_PHONE,
}

/** Listed once the site can send emails, see lib/email.ts */
export const emailProvider = process.env.BREVO_API_KEY
  ? {
      fr: "- **Brevo** (France) : envoi des confirmations de commande et des accusés de réception par e-mail.\n",
      en: "- **Brevo** (France): sends the order confirmations and the receipts by email.\n",
    }
  : { fr: "", en: "" }

/** Consumer mediator the company has a contract with, required to sell to consumers */
export const mediator: Mediator | null = null as Mediator | null

/** Update it with the text of the pages */
export const LEGAL_UPDATED = "2026-12-26"
