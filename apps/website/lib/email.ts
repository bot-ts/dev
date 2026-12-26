import { publisher } from "@/lib/legal/company"

export interface Email {
  to: string
  subject: string
  text: string
  /** Also send it to the publisher */
  copy?: boolean
}

/** False when no email was sent: the callers must offer another way to get the text */
export async function sendEmail({ to, subject, text, copy }: Email) {
  const key = process.env.BREVO_API_KEY
  const from = process.env.EMAIL_FROM

  if (!key || !from) return false

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: { name: "bot.ts", email: from },
        to: [{ email: to }],
        ...(publisher.email && { replyTo: { email: publisher.email } }),
        ...(publisher.email && copy && { bcc: [{ email: publisher.email }] }),
        subject,
        textContent: text,
      }),
      signal: AbortSignal.timeout(10_000),
    })

    if (!response.ok) console.error(`Email refused: ${response.status}`)
    return response.ok
  } catch (error) {
    console.error(
      `Email not sent: ${error instanceof Error ? error.name : "unknown"}`,
    )
    return false
  }
}
