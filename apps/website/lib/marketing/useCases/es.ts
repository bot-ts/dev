import type { UseCases } from "@/lib/marketing/useCases/types"

export const es: UseCases = {
  ticket: {
    slug: "bot-de-tickets-discord",
    label: "Bot de tickets",
    title: "Bot de tickets para Discord a medida por 1\u00a0€",
    description:
      "Describe el bot de tickets que necesita tu staff y recibe el proyecto completo por 1\u00a0€. Canales privados, botón de cerrar y copias, sin premium mensual.",
    heading: "Un bot de tickets que sigue tus reglas",
    lead: "Un botón, un canal privado y el staff adecuado dentro. Tú decides las preguntas, las categorías y qué pasa al cerrar.",
    prompt:
      "Un bot de tickets. /ticket-panel publica un mensaje con un botón. El botón abre un canal privado entre el miembro y el rol Staff. Un botón Cerrar guarda los mensajes en un archivo, lo envía a #registro-tickets y borra el canal.",
    channel: "soporte",
    lines: [
      { author: "member", text: "He pagado por un rol y no lo tengo" },
      {
        author: "bot",
        embed: {
          title: "Habla con el staff",
          lines: ["Pagos, denuncias, dudas: abre un ticket."],
        },
        button: {
          label: "Abrir un ticket",
          reply: "Tu ticket está abierto en **#ticket-042**.",
        },
      },
    ],
    details: [
      {
        title: "Quién responde",
        text: "Indica el rol que ve los tickets. Puedes tener varias categorías, cada una para un rol distinto.",
      },
      {
        title: "Qué rellenan los miembros",
        text: "Basta con un botón, o un pequeño formulario con las preguntas que siempre haces.",
      },
      {
        title: "Cómo termina",
        text: "Cerrar y borrar, archivar el canal, guardar una copia de los mensajes: di cuál quieres.",
      },
    ],
    next: [
      "Cerrar los tickets sin ningún mensaje en 48 horas",
      "Permitir solo un ticket abierto por miembro",
      "Pedir una nota del 1 al 5 al cerrar el ticket",
    ],
    faq: [
      {
        question: "¿Solo el staff puede ver los tickets?",
        answer:
          "Sí, si pides canales privados: el bot da acceso al miembro y al rol que indiques. Necesita el permiso de gestionar canales en tu servidor.",
      },
      {
        question: "¿Podré cambiar los mensajes del bot más adelante?",
        answer:
          "Sí. El código es tuyo: edita los textos gratis, o describe el cambio y paga 1\u00a0€.",
      },
    ],
  },
  leveling: {
    slug: "bot-de-niveles-discord",
    label: "Bot de niveles",
    title: "Bot de niveles para Discord a medida por 1\u00a0€",
    description:
      "Consigue un bot de niveles para Discord con tus reglas de XP, roles de premio y clasificación. 1\u00a0€ el proyecto completo, sin premium mensual.",
    heading: "Niveles con tus reglas, no las de un premium",
    lead: "Elige cómo ganan experiencia los miembros, qué da cada nivel y qué dice el bot cuando alguien sube de nivel.",
    prompt:
      "Los miembros ganan de 5 a 15 XP por mensaje, como mucho una vez por minuto. Cuando suben de nivel, el bot los felicita en #general. El nivel 5 da el rol Habitual y el nivel 20 el rol Veterano. /rank muestra mi nivel y /top los 10 mejores miembros.",
    channel: "general",
    lines: [
      { author: "member", command: "/rank" },
      {
        author: "bot",
        embed: {
          title: "Nivel 12",
          lines: ["1.840 de 2.100 XP", "4.º del servidor"],
        },
        button: {
          label: "Ver el top 10",
          reply: "**Mika** va en cabeza con el nivel 31. ¡Sigue hablando!",
        },
      },
    ],
    details: [
      {
        title: "Cómo ganar experiencia",
        text: "Mensajes, tiempo en canales de voz, reacciones. Añade una espera entre dos ganancias para frenar el spam.",
      },
      {
        title: "Qué da un nivel",
        text: "Escribe las parejas que quieras: nivel 5 para este rol, nivel 20 para aquel.",
      },
      {
        title: "Dónde no cuenta",
        text: "Haz una lista de los canales que se ignoran, como los de comandos del bot.",
      },
    ],
    next: [
      "Doblar la XP durante el fin de semana",
      "Añadir un comando para que los admins den o quiten XP",
      "Reiniciar la clasificación el primer día de cada mes",
    ],
    faq: [
      {
        question: "¿Dónde se guardan los niveles?",
        answer:
          "En la base de datos de tu bot, que te quedas tú. El proyecto puede usar SQLite, un simple archivo, o PostgreSQL y MySQL.",
      },
      {
        question: "¿Puedo importar los niveles de otro bot?",
        answer:
          "No hay importación automática. Si tienes los niveles en un archivo, describe su formato y pide un comando que lo lea.",
      },
    ],
  },
  economy: {
    slug: "bot-de-economia-discord",
    label: "Bot de economía",
    title: "Bot de economía para Discord a medida por 1\u00a0€",
    description:
      "Crea un bot de economía para Discord con tu propia moneda, recompensa diaria y tienda de roles. Descríbelo, paga 1\u00a0€ y quédate el código.",
    heading: "Tu propia moneda, tu propia tienda",
    lead: "Ponles nombre a las monedas, elige cómo se ganan y qué compran. Ningún otro servidor tiene la misma economía.",
    prompt:
      "Una economía con una moneda llamada Estrellas. /daily da 100 Estrellas una vez al día, /balance muestra mis Estrellas y /give envía algunas a un miembro. /shop enseña los roles a la venta con un botón Comprar. Los admins añaden un artículo con /shop-add.",
    channel: "casino",
    lines: [
      { author: "member", command: "/shop" },
      {
        author: "bot",
        embed: {
          title: "Tienda",
          lines: ["Rol VIP: 500 Estrellas", "Tienes 620 Estrellas"],
        },
        button: {
          label: "Comprar el rol VIP",
          reply: "¡Hecho! Ya tienes el rol **VIP** y te quedan 120 Estrellas.",
        },
      },
    ],
    details: [
      {
        title: "Cómo entran las monedas",
        text: "Una recompensa diaria, mensajes, juegos, eventos: da las cantidades, o deja que el bot empiece con unas sencillas.",
      },
      {
        title: "Qué compran las monedas",
        text: "Los roles son lo más fácil. También puedes vender un color, un título o el acceso a un canal.",
      },
      {
        title: "Quién manda",
        text: "Di qué rol puede añadir artículos, dar monedas o quitarlas.",
      },
    ],
    next: [
      "Añadir un cara o cruz donde los miembros apuesten sus Estrellas",
      "Añadir un impuesto semanal para los 10 miembros más ricos",
      "Mostrar una clasificación de las fortunas",
    ],
    faq: [
      {
        question: "¿Pueden los miembros comprar monedas con dinero real?",
        answer:
          "El bot solo gestiona una moneda virtual. Los pagos reales traen obligaciones legales y normas de Discord, así que no es algo que se pida en una frase.",
      },
      {
        question: "¿Puede funcionar la misma economía en varios servidores?",
        answer:
          "Sí. Indica en tu descripción si cada servidor tiene sus propios saldos o si se comparten.",
      },
    ],
  },
  poll: {
    slug: "bot-de-encuestas-discord",
    label: "Bot de encuestas",
    title: "Bot de encuestas para Discord a medida por 1\u00a0€",
    description:
      "Un bot de encuestas para Discord con voto anónimo, hora de cierre y roles que pesan más. Describe tu encuesta, paga 1\u00a0€ y quédate el bot.",
    heading: "Encuestas a tu manera",
    lead: "Votos anónimos, hora de cierre, un voto que cuenta doble para algunos roles: describe las reglas de tu comunidad.",
    prompt:
      "/poll crea una encuesta con una pregunta, de 2 a 5 opciones y una duración. Los miembros votan con botones, un voto cada uno, y pueden cambiarlo. Los votos son secretos hasta el final, y después el bot publica los resultados en porcentaje.",
    channel: "votaciones",
    lines: [
      { author: "member", command: "/poll" },
      {
        author: "bot",
        embed: {
          title: "Noche de cine: ¿qué día?",
          lines: [
            "Viernes o sábado",
            "Termina en 24 horas, los votos son secretos",
          ],
        },
        button: {
          label: "Votar por el viernes",
          reply: "Tu voto está dentro. Puedes cambiarlo hasta mañana.",
        },
      },
    ],
    details: [
      {
        title: "Quién vota",
        text: "Todo el mundo, o solo algunos roles. Un rol también puede valer más de un voto.",
      },
      {
        title: "Qué ve la gente",
        text: "Resultados en directo u ocultos hasta el final. Nombres visibles o votos secretos.",
      },
      {
        title: "Cuándo se cierra",
        text: "Tras una duración, en una fecha, o cuando un admin pulsa un botón.",
      },
    ],
    next: [
      "Publicar una encuesta cada lunes a las 18:00",
      "Recordar el voto a quienes faltan una hora antes del final",
      "Permitir varias opciones en una encuesta",
    ],
    faq: [
      {
        question: "Discord ya tiene encuestas. ¿Para qué un bot?",
        answer:
          "Para preguntas sencillas, las encuestas de Discord bastan. Un bot sirve para lo demás: votos secretos, roles que pesan más, encuestas programadas o una acción cuando termina la encuesta.",
      },
      {
        question: "¿Los votos son secretos de verdad?",
        answer:
          "Los miembros no los ven. El bot guarda quién ha votado para aceptar un solo voto por persona, así que quien gestiona el bot puede leer su base de datos.",
      },
    ],
  },
  application: {
    slug: "bot-de-solicitudes-discord",
    label: "Bot de solicitudes",
    title: "Bot de solicitudes para Discord por 1\u00a0€",
    description:
      "Recluta staff o miembros de tu gremio en Discord con un formulario, un canal de revisión y botones de aceptar o rechazar. Tu propio bot por 1\u00a0€.",
    heading: "Recluta sin salir de Discord",
    lead: "Un formulario para quien se presenta, un canal de revisión para el staff y un botón para aceptar. Para un gremio, un equipo de staff o un servidor de rol.",
    prompt:
      "/apply abre un formulario con 4 preguntas: edad, zona horaria, experiencia y motivación. Las respuestas llegan a #solicitudes con botones Aceptar y Rechazar para el rol Oficial. Aceptar da el rol Miembro y envía un mensaje privado a la persona.",
    channel: "solicitudes",
    lines: [
      { author: "member", command: "/apply" },
      {
        author: "bot",
        embed: {
          title: "Solicitud de Nova",
          lines: ["UTC+1, healer desde hace 3 años", "Libre martes y jueves"],
        },
        button: {
          label: "Aceptar",
          reply: "**Nova** ya es miembro. ¡Te damos la bienvenida al gremio!",
        },
      },
    ],
    details: [
      {
        title: "Las preguntas",
        text: "Un formulario de Discord admite cinco preguntas. Escríbelas tal como las leerá quien se presente.",
      },
      {
        title: "Quién decide",
        text: "Indica el rol que acepta o rechaza. También puedes pedir varios votos.",
      },
      {
        title: "Qué pasa después",
        text: "Un rol, un mensaje privado, un hilo para la entrevista: di qué sigue a cada respuesta.",
      },
    ],
    next: [
      "Pedir un motivo cuando se rechaza una solicitud",
      "Esperar 14 días antes de que la misma persona vuelva a postularse",
      "Abrir un hilo de entrevista cuando se acepta una solicitud",
    ],
    faq: [
      {
        question: "¿Puedo tener varios formularios?",
        answer:
          "Sí. Describe cada uno: por ejemplo un formulario para el staff y otro para el gremio, con sus preguntas y sus canales.",
      },
      {
        question: "¿Qué pasa con las respuestas de los formularios?",
        answer:
          "Se quedan en tus canales de Discord y en la base de datos de tu bot. Pide solo lo que necesites y bórralo cuando ya no te haga falta.",
      },
    ],
  },
}
