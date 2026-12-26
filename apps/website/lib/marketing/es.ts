import type { Copy } from "./types"

export const es: Copy = {
  name: "Español",
  openGraphLocale: "es_ES",
  nav: { docs: "Docs", pricing: "Precios", faq: "Preguntas", menu: "Menú" },
  create: "Crear un bot",
  prompt: {
    label: "Describe tu bot",
    placeholder:
      "Cuando alguien entre, dale la bienvenida y deja que elija un rol…",
    submit: "Crear mi bot por 1 €",
    note: "Sin suscripción. Ves el precio antes de pagar.",
    ideas: [
      {
        label: "Tickets",
        prompt:
          "Un bot de tickets: un botón abre un canal privado entre el miembro y el staff, y otro botón lo cierra.",
      },
      {
        label: "Niveles",
        prompt:
          "Los miembros ganan experiencia al hablar, suben de nivel y ven una clasificación con /top.",
      },
      {
        label: "Monedas y tienda",
        prompt:
          "Los miembros ganan monedas al hablar. Añade /saldo y una tienda donde compran roles con botones.",
      },
    ],
  },
  demo: {
    channel: "ayuda",
    lines: [
      { author: "member", text: "¿Cómo hablo con el staff?" },
      {
        author: "bot",
        embed: {
          title: "¿Necesitas ayuda?",
          lines: ["Abre un ticket. Solo lo veréis tú y el staff."],
        },
        button: {
          label: "Abrir un ticket",
          reply: "Tu ticket está abierto en **#ticket-042**. ¡Ya vamos!",
        },
      },
    ],
  },
  slider: {
    title: "Haz las cuentas para tu bot",
    text: "Un bot se crea una vez y cambia de vez en cuando. Mueve los controles según tus planes.",
    months: "Meses que mantienes una suscripción de IA",
    changes: "Cambios que pides después de la primera versión",
    subscription: "Suscripción de IA a 20 € al mes",
    ours: "bot.ts, 1 € por bot y por cambio",
    note: "20 € al mes es el orden de magnitud habitual de un plan personal de IA. El alojamiento va aparte en ambos casos.",
  },
  comparison: {
    title: "Una IA general, o una herramienta que solo hace bots de Discord",
    subscription: "IA general a 20 € al mes",
    rows: [
      {
        topic: "Pagas",
        subscription: "Cada mes, aunque tu bot no cambie",
        ours: "1 € al crear el bot, 1 € cuando lo cambias",
      },
      {
        topic: "Empiezas con",
        subscription: "Una conversación vacía y las preguntas por encontrar",
        ours: "Una frase y un framework pensado para bots de Discord",
      },
      {
        topic: "Cuando el código tiene errores",
        subscription: "Lo ejecutas y copias los errores de vuelta",
        ours: "Se compila y se repara antes de que lo recibas",
      },
      {
        topic: "Para ponerlo en línea",
        subscription: "Preguntas y luego filtras las respuestas",
        ours: "Una guía paso a paso preparada para tu bot",
      },
      {
        topic: "Al final tienes",
        subscription: "Archivos que debes reunir y ordenar",
        ours: "Un proyecto completo, en zip o en tu GitHub",
      },
    ],
    developers:
      "¿Ya pagas una IA y te gusta programar? Quédatela y usa nuestro framework gratuito con ella.",
    developersLink: "Leer la documentación (en inglés)",
  },
  film: {
    watch: "Ver el vídeo (en francés) · 44 s",
    title: "bot.ts en 44 segundos",
  },
  steps: {
    title: "De una frase a un bot en línea",
    items: [
      {
        title: "Descríbelo",
        text: "Di qué debe hacer el bot, con tus palabras y en tu idioma.",
      },
      {
        title: "Recíbelo",
        text: "El proyecto se escribe, se compila y se te entrega. Cada archivo es tuyo.",
      },
      {
        title: "Ponlo en marcha",
        text: "Sigue la guía, en tu ordenador o en el servicio de alojamiento que elijas. El token del bot se queda contigo.",
      },
    ],
  },
  madeWith: {
    title: "Ya creados con bot.ts",
    text: "Comunidades y desarrolladores han construido estos bots con nuestro framework, el mismo que usa cada bot que creamos. Su código es público: échale un vistazo.",
    bots: {
      labTools:
        "Gestiona el servidor Les Laboratoires: moderación, puntos, temas y recordatorios.",
      unicornTrap: "Gestiona los colores de los roles de un servidor.",
      djsDocs: "Busca en la documentación de discord.js desde Discord.",
      eddy: "Un chatbot que responde a tus mensajes, solo por diversión.",
      glink: "Conecta canales privados entre varios servidores.",
      ruelStroud:
        "Lleva un presupuesto: cuentas, transacciones y suscripciones.",
      uxi: "El bot de la comunidad winthemers: artistas, configuraciones y canales de exposición.",
      strad: "Moderación, rangos y tienda para el servidor Stradivarius.",
      channelLimiter: "Limita cuánto puede publicar cada miembro en un canal.",
      lgBot: "Un juego de roles para grupos, en desarrollo.",
      aleks: "El bot de la comunidad Talent Hub.",
      enebot: "Un pequeño bot de utilidades.",
    },
  },
  pricing: {
    title: "Pagas el bot, no el mes",
    text: "Y si escribes el código tú, todo es gratis.",
    plans: [
      {
        name: "Framework",
        price: "Gratis",
        unit: "código abierto",
        text: "El framework y la CLI, en tu máquina.",
        perks: [
          "Bots ilimitados",
          "Generadores de la CLI",
          "Panel local",
          "Ayuda de la comunidad en Discord",
        ],
        cta: "Leer la documentación",
      },
      {
        name: "Por unidad",
        price: "1 €",
        unit: "por bot",
        text: "Crea bots a partir de una descripción, sin suscripción.",
        perks: [
          "1 € por bot creado",
          "1 € por modificación",
          "Descarga en zip",
          "Envío a GitHub",
        ],
        cta: "Crear un bot",
      },
      {
        name: "Pro",
        price: "5 €",
        unit: "al mes",
        text: "Para quien crea y cambia a menudo.",
        perks: [
          "10 creaciones de bots incluidas al mes",
          "10 modificaciones por bot incluidas al mes",
          "Después, 1 € por bot o modificación",
          "Cancela cuando quieras",
        ],
        cta: "Pasar a Pro",
      },
    ],
  },
  faqTitle: "Preguntas",
  closing: "¿Qué hará tu bot?",
  more: "Sigue leyendo",
  footer: {
    tagline:
      "Bots de Discord a medida a partir de una frase, sobre un framework de código abierto creado por Ghom.",
    languages: "Idiomas",
  },
  pages: {
    home: {
      slug: "",
      label: "Inicio",
      title: "Crear un bot de Discord a medida por 1 €, sin suscripción",
      description:
        "Describe tu bot de Discord y recibe el proyecto completo por 1 €. Sin suscripción de IA de 20 € al mes, sin programar, y el código es tuyo.",
      heading: "Tu bot de Discord por 1 €. No 20 € al mes.",
      lead: "Descríbelo en una frase. Recibes un bot completo, revisado, con una guía para ponerlo en línea. Y el código es tuyo.",
      points: [],
      faq: [
        {
          question: "¿Por qué no pedírselo a ChatGPT, Claude o Gemini?",
          answer:
            "Puedes, y funciona bien si te manejas con el código: ordenas los archivos, los ejecutas y devuelves los errores. bot.ts hace esa parte por ti, sobre un framework pensado para Discord, y pagas 1 € por bot en lugar de una cuota mensual.",
        },
        {
          question: "¿Hace falta saber programar?",
          answer:
            "No. Describes el bot y una guía te muestra cada paso para arrancarlo: crearlo en Discord, invitarlo a tu servidor y mantenerlo en línea.",
        },
        {
          question: "¿Qué recibo exactamente?",
          answer:
            "El código fuente de un proyecto bot.ts completo, para descargar en zip o enviar a un repositorio de GitHub. Es un proyecto TypeScript normal: tú, o cualquier desarrollador, podéis editarlo.",
        },
        {
          question: "¿Incluye el alojamiento?",
          answer:
            "No. El bot funciona en tu ordenador o en el servicio que elijas, y la guía cubre ambos casos. Algunos servicios son de pago.",
        },
        {
          question: "¿Necesitáis el token de mi bot?",
          answer:
            "No. El token se queda contigo, en el archivo .env de tu proyecto. Nunca te lo pedimos.",
        },
        {
          question: "¿La web está en español?",
          answer:
            "Estas páginas, sí. El espacio de creación, la guía y la documentación están en inglés por ahora, pero puedes describir tu bot en español.",
        },
      ],
    },
    ai: {
      slug: "crear-bot-discord-ia",
      label: "¿bot.ts o una suscripción de IA?",
      title: "Crear un bot de Discord con IA: ¿ChatGPT o bot.ts?",
      description:
        "ChatGPT, Claude o Gemini saben escribir un bot de Discord. Mira lo que te queda por hacer, lo que cuesta y cuándo conviene bot.ts por 1 €.",
      heading: "Necesitas un bot. ¿Por qué pagar una IA todo el año?",
      lead: "Una IA general responde a todo, cada mes, por unos 20 €. bot.ts hace una sola cosa, tu bot de Discord, por 1 €.",
      points: [
        {
          title: "Conoce el terreno",
          text: "La IA completa un framework pensado para bots de Discord. Comandos, botones, tareas programadas y base de datos ya tienen su sitio.",
        },
        {
          title: "Revisa su trabajo",
          text: "El proyecto se compila antes de que lo recibas. Cuando aparece un error, vuelve a la IA, no a ti.",
        },
        {
          title: "Te acompaña hasta el final",
          text: "El código es solo la mitad del camino. La guía te lleva del archivo zip a un bot que responde en tu servidor.",
        },
      ],
      faq: [
        {
          question: "¿ChatGPT es malo para crear bots de Discord?",
          answer:
            "No. Las IA generales escriben buen código. La diferencia es el trabajo alrededor: elegir una estructura, reunir los archivos, ejecutarlos, corregir los errores y poner el bot en línea.",
        },
        {
          question: "¿Cuándo conviene más una suscripción de IA?",
          answer:
            "Cuando programas, o cuando usas la IA para muchas otras cosas. En ese caso, quédatela y usa nuestro framework gratis: cada proyecto trae instrucciones para asistentes de código.",
        },
        {
          question: "¿Puedo cambiar mi bot más adelante?",
          answer:
            "Sí. Describe el cambio por 1 €, edita los archivos tú mismo, o entrega el proyecto a un desarrollador o a otra IA.",
        },
      ],
    },
    noCode: {
      slug: "crear-bot-discord-sin-programar",
      label: "Crear un bot sin programar",
      title: "Crear un bot de Discord sin programar",
      description:
        "Crea un bot de Discord a medida sin escribir código: descríbelo, recibe el proyecto por 1 € y sigue una guía paso a paso para ponerlo en línea.",
      heading: "Sabes lo que debe hacer tu bot. Con eso basta.",
      lead: "Escríbelo como se lo explicarías a un amigo. Nosotros nos ocupamos del código, y la guía, del resto.",
      points: [
        {
          title: "Tus palabras, no un editor de bloques",
          text: "Ningún esquema que conectar, ningún menú que aprender. Si sabes describirlo, puedes pedirlo.",
        },
        {
          title: "Cada paso explicado",
          text: "Dónde hacer clic en Discord, qué archivo abrir, qué hacer si algo se atasca. Un paso cada vez.",
        },
        {
          title: "Espacio para crecer",
          text: "¿Una idea nueva el mes que viene? Describe el cambio. El bot conserva lo que ya sabe hacer.",
        },
      ],
      faq: [
        {
          question: "¿Y si no entiendo un paso?",
          answer:
            "Pregunta a Bit, el pequeño robot al final de la página, o ven a nuestro servidor de Discord, donde responden personas.",
        },
        {
          question: "¿Tengo que instalar algo?",
          answer:
            "Para ejecutar el bot en tu ordenador, sí: un solo programa gratuito, y la guía da el enlace. Con un servicio en línea, casi todo ocurre en tu navegador.",
        },
        {
          question: "¿Qué escribo en la descripción?",
          answer:
            "Quién usa el bot, qué escriben o pulsan los miembros y qué debe pasar. Dos o tres frases suelen bastar.",
        },
      ],
    },
    own: {
      slug: "bot-discord-personalizado",
      label: "Un bot que es tuyo",
      title: "Bot de Discord personalizado: tuyo, no alquilado",
      description:
        "Deja de pagar cada mes las funciones premium de un bot compartido. Consigue un bot de Discord con tu nombre y tus reglas por 1 €, código incluido.",
      heading: "Deja de alquilar tu bot. Ten el tuyo.",
      lead: "Tu nombre, tu imagen, tus reglas. Por 1 € tienes un bot que te pertenece, con todo su código.",
      points: [
        {
          title: "Hecho para tu servidor",
          text: "Solo los comandos que pediste, con tus palabras. No cien funciones que desactivar.",
        },
        {
          title: "Ninguna función bajo llave",
          text: "Lo que pediste está en el código. No hay un plan premium para desbloquearlo.",
        },
        {
          title: "No depende de nosotros",
          text: "El proyecto funciona sin nuestra web. Si desaparecemos mañana, tu bot sigue en línea.",
        },
      ],
      faq: [
        {
          question: "¿Puedo elegir el nombre y la imagen del bot?",
          answer:
            "Sí. Creas el bot en Discord con tu propia cuenta, así que eliges su nombre, su imagen y su descripción.",
        },
        {
          question: "¿Puedo vender o compartir mi bot?",
          answer:
            "Los archivos escritos para ti son tuyos. El framework que hay debajo es de código abierto, con licencia ISC.",
        },
        {
          question: "¿Un bot puede servir a varios servidores?",
          answer:
            "Sí. Invítalo a tantos servidores como quieras, dentro de las reglas de Discord para bots grandes.",
        },
      ],
    },
  },
}
