import type { Locale } from "@/lib/marketing/types"

export interface AssistantCopy {
  open: string
  bubble: string
  close: string
  reminder: string
  noticeTitle: string
  /** Bump TERMS_VERSION when it changes */
  notice: string[]
  accept: string
  greeting: string
  ideas: string[]
  label: string
  placeholder: string
  send: string
  thinking: string
  limit: string
  failure: string
}

export const assistantCopies: Record<Locale, AssistantCopy> = {
  en: {
    open: "Ask Bit a question",
    bubble: "A question? I read all the docs.",
    close: "Close",
    reminder: "Bit is an AI and can be wrong. Check what matters in the docs.",
    noticeTitle: "Before we talk",
    notice: [
      "I am an AI, not a person. My answers can be wrong, incomplete or out of date.",
      "They are for information only: they are not professional advice, and they do not change our prices or our terms. When it matters, the docs and the pages of the site are right, not me.",
      "Your messages are sent to an AI provider to write the answer. Never share a token, a password or personal data.",
    ],
    accept: "I understand, let's talk",
    greeting: "Hi, I am Bit! What would you like to know about bot.ts?",
    ideas: [
      "What do I get for 1 €?",
      "How do I put my bot online?",
      "How do I add a slash command?",
    ],
    label: "Your question",
    placeholder: "Ask about bot.ts…",
    send: "Send",
    thinking: "Bit is thinking",
    limit:
      "That is all for today, I have answered a lot. The docs and our Discord server are open.",
    failure: "I cannot answer right now. Try again in a minute.",
  },
  fr: {
    open: "Poser une question à Bit",
    bubble: "Une question ? J'ai lu toute la doc.",
    close: "Fermer",
    reminder:
      "Bit est une IA et peut se tromper. Vérifiez l'important dans la doc.",
    noticeTitle: "Avant de discuter",
    notice: [
      "Je suis une IA, pas une personne. Mes réponses peuvent être fausses, incomplètes ou dépassées.",
      "Elles sont données à titre d'information : ce ne sont pas des conseils professionnels, et elles ne changent ni nos prix ni nos conditions. En cas de doute, la doc et les pages du site font foi, pas moi.",
      "Vos messages sont envoyés à un fournisseur d'IA pour rédiger la réponse. Ne partagez jamais de token, de mot de passe ni de données personnelles.",
    ],
    accept: "J'ai compris, discutons",
    greeting: "Salut, moi c'est Bit ! Que voulez-vous savoir sur bot.ts ?",
    ideas: [
      "Qu'est-ce que j'obtiens pour 1 € ?",
      "Comment mettre mon bot en ligne ?",
      "Comment ajouter une commande slash ?",
    ],
    label: "Votre question",
    placeholder: "Une question sur bot.ts…",
    send: "Envoyer",
    thinking: "Bit réfléchit",
    limit:
      "C'est tout pour aujourd'hui, j'ai beaucoup répondu. La doc et notre serveur Discord restent ouverts.",
    failure:
      "Je ne peux pas répondre pour le moment. Réessayez dans une minute.",
  },
  es: {
    open: "Hacer una pregunta a Bit",
    bubble: "¿Una pregunta? Me he leído toda la documentación.",
    close: "Cerrar",
    reminder:
      "Bit es una IA y puede equivocarse. Comprueba lo importante en la documentación.",
    noticeTitle: "Antes de hablar",
    notice: [
      "Soy una IA, no una persona. Mis respuestas pueden ser erróneas, incompletas o estar desactualizadas.",
      "Son solo informativas: no son asesoramiento profesional y no cambian nuestros precios ni nuestras condiciones. En caso de duda, valen la documentación y las páginas del sitio, no yo.",
      "Tus mensajes se envían a un proveedor de IA para redactar la respuesta. No compartas nunca un token, una contraseña ni datos personales.",
    ],
    accept: "Entendido, hablemos",
    greeting: "¡Hola, soy Bit! ¿Qué quieres saber sobre bot.ts?",
    ideas: [
      "¿Qué recibo por 1 €?",
      "¿Cómo pongo mi bot en línea?",
      "¿Cómo añado un comando slash?",
    ],
    label: "Tu pregunta",
    placeholder: "Pregunta sobre bot.ts…",
    send: "Enviar",
    thinking: "Bit está pensando",
    limit:
      "Eso es todo por hoy, he respondido mucho. La documentación y nuestro servidor de Discord siguen abiertos.",
    failure: "Ahora mismo no puedo responder. Inténtalo de nuevo en un minuto.",
  },
  de: {
    open: "Bit eine Frage stellen",
    bubble: "Eine Frage? Ich habe die ganze Doku gelesen.",
    close: "Schließen",
    reminder:
      "Bit ist eine KI und kann sich irren. Prüfe Wichtiges in der Doku.",
    noticeTitle: "Bevor wir reden",
    notice: [
      "Ich bin eine KI, kein Mensch. Meine Antworten können falsch, unvollständig oder veraltet sein.",
      "Sie dienen nur der Information: Sie sind keine fachliche Beratung und ändern weder unsere Preise noch unsere Bedingungen. Im Zweifel gelten die Doku und die Seiten dieser Website, nicht ich.",
      "Deine Nachrichten werden an einen KI-Anbieter gesendet, der die Antwort schreibt. Teile niemals Token, Passwörter oder persönliche Daten.",
    ],
    accept: "Verstanden, reden wir",
    greeting: "Hi, ich bin Bit! Was möchtest du über bot.ts wissen?",
    ideas: [
      "Was bekomme ich für 1 €?",
      "Wie bringe ich meinen Bot online?",
      "Wie füge ich einen Slash-Befehl hinzu?",
    ],
    label: "Deine Frage",
    placeholder: "Frage zu bot.ts…",
    send: "Senden",
    thinking: "Bit denkt nach",
    limit:
      "Das war's für heute, ich habe viel beantwortet. Die Doku und unser Discord-Server sind offen.",
    failure:
      "Ich kann gerade nicht antworten. Versuch es in einer Minute erneut.",
  },
  pt: {
    open: "Fazer uma pergunta ao Bit",
    bubble: "Uma pergunta? Eu li toda a documentação.",
    close: "Fechar",
    reminder:
      "O Bit é uma IA e pode errar. Confira o que importa na documentação.",
    noticeTitle: "Antes de conversar",
    notice: [
      "Eu sou uma IA, não uma pessoa. Minhas respostas podem estar erradas, incompletas ou desatualizadas.",
      "Elas são apenas informativas: não são aconselhamento profissional e não mudam nossos preços nem nossas condições. Em caso de dúvida, valem a documentação e as páginas do site, não eu.",
      "Suas mensagens são enviadas a um provedor de IA para escrever a resposta. Nunca compartilhe um token, uma senha ou dados pessoais.",
    ],
    accept: "Entendi, vamos conversar",
    greeting: "Oi, eu sou o Bit! O que você quer saber sobre o bot.ts?",
    ideas: [
      "O que eu recebo por 1 €?",
      "Como coloco meu bot no ar?",
      "Como adiciono um comando slash?",
    ],
    label: "Sua pergunta",
    placeholder: "Pergunte sobre o bot.ts…",
    send: "Enviar",
    thinking: "O Bit está pensando",
    limit:
      "Por hoje é só, já respondi bastante. A documentação e o nosso servidor do Discord continuam abertos.",
    failure: "Não consigo responder agora. Tente de novo em um minuto.",
  },
}
