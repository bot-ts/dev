import type { guide as reference } from "@/lib/i18n/messages/fr/guide"

export const guide: Record<keyof typeof reference, string> = {
  Copy: "Copiar",
  "Install [{label}]({url}), with the default choices.":
    "Instala [{label}]({url}) con las opciones por defecto.",
  "Install and open [Docker Desktop]({url}): it runs the {serverName} database of your bot.":
    "Instala y abre [Docker Desktop]({url}): es lo que hace funcionar la base de datos {serverName} de tu bot.",
  "Paste your token when the window asks for it. It is written in the `.env` file of the folder and never sent to us. The rest is configured for you.":
    "Pega tu token cuando la ventana te lo pida. Queda escrito en el archivo `.env` de la carpeta y nunca se nos envía. Lo demás ya está configurado.",
  "Your code is on GitHub: **{repo}**. Push it again after each modification.":
    "Tu código está en GitHub: **{repo}**. Vuelve a subirlo después de cada cambio.",
  "On [the page of your bot]({url}), use **Push to GitHub**. A private repository is fine.":
    "En [la página de tu bot]({url}), usa **Subir a GitHub**. Un repositorio privado sirve perfectamente.",
  "The simplest one. Trial with $5 of credit for 30 days, then [from $5 a month]({url}).":
    "El más sencillo. Prueba con 5 $ de crédito durante 30 días, y después [desde 5 $ al mes]({url}).",
  "On [Railway]({url}), choose **GitHub repo**, then your repository and **Add variables**. The Dockerfile of the bot is detected.":
    "En [Railway]({url}), elige **GitHub repo**, después tu repositorio y **Add variables**. El Dockerfile del bot se detecta solo.",
  "In **Variables**, open the **RAW Editor** and copy the whole content of the `.env` file from the folder of step 2, then change `BOT_MODE` to `production`.":
    "En **Variables**, abre el **RAW Editor** y copia todo el contenido del archivo `.env` de la carpeta del paso 2; después cambia `BOT_MODE` a `production`.",
  "Add a {serverName} database to the project, then these variables to the bot:":
    "Añade una base de datos {serverName} al proyecto y después estas variables al bot:",
  "Right-click the empty area around your bot, choose **Volume** (the storage of your data), attach it to the bot with the mount path `/app/data`. Without it, the data is lost at each update.":
    "Haz clic derecho en la zona vacía alrededor de tu bot, elige **Volume** (el almacenamiento de tus datos) y conéctalo al bot con la ruta de montaje `/app/data`. Sin él, los datos se pierden en cada actualización.",
  "Click **Deploy**, then open the logs: `ok i'm ready` means that your bot is online.":
    "Haz clic en **Deploy** y abre los logs: `ok i'm ready` significa que tu bot está en línea.",
  "[From about $7 a month]({url}). The free instances do not support bots.":
    "[Desde unos 7 $ al mes]({url}). Las instancias gratuitas no admiten bots.",
  "On [Render]({url}), click **New**, choose **Background Worker** and connect your repository. The language is **Docker**.":
    "En [Render]({url}), haz clic en **New**, elige **Background Worker** y conecta tu repositorio. El lenguaje es **Docker**.",
  "In the environment variables, choose **Import from .env** and copy the whole content of the `.env` file from the folder of step 2, then change `BOT_MODE` to `production`.":
    "En las variables de entorno, elige **Import from .env** y copia todo el contenido del archivo `.env` de la carpeta del paso 2; después cambia `BOT_MODE` a `production`.",
  "Create a {serverName} database and copy its host, port, user, password and name in `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_DATABASE`.":
    "Crea una base de datos {serverName} y copia su host, puerto, usuario, contraseña y nombre en `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` y `DB_DATABASE`.",
  "In **Advanced**, add a disk with the mount path `/app/data`: 1 GB is enough. Without it, the data is lost at each update.":
    "En **Advanced**, añade un disco con la ruta de montaje `/app/data`: con 1 GB basta. Sin él, los datos se pierden en cada actualización.",
  "Click **Deploy**, then look for `ok i'm ready` in the logs.":
    "Haz clic en **Deploy** y busca `ok i'm ready` en los logs.",
  "A small Linux server (VPS) from Hetzner, OVHcloud or another provider costs about 5 € a month and can run several bots. Choose Ubuntu, 2 GB of memory or more.":
    "Un pequeño servidor Linux (VPS) de Hetzner, OVHcloud u otro proveedor cuesta unos 5\u00a0€ al mes y puede ejecutar varios bots. Elige Ubuntu, con 2 GB de memoria o más.",
  "On your computer, open a terminal in the folder of the zip (Windows: right-click an empty area of the folder, then **Open in Terminal**). Send the zip, replacing `SERVER_IP` with the IP address given by your provider. The password it asks for is the one of the server, and stays invisible while you type:":
    "En tu ordenador, abre un terminal en la carpeta del zip (Windows: clic derecho en una zona vacía de la carpeta y luego **Abrir en Terminal**). Envía el zip, sustituyendo `SERVER_IP` por la dirección IP que te dio tu proveedor. La contraseña que te pide es la del servidor, y no se ve mientras la escribes:",
  "Connect to the server and install Docker:":
    "Conéctate al servidor e instala Docker:",
  "Extract the bot and answer the questions:":
    "Extrae el bot y responde a las preguntas:",
  "Start it. It restarts by itself after a crash or a reboot.":
    "Arráncalo. Se reinicia solo después de un fallo o de un reinicio del servidor.",
  Other: "Otro",
  "Your bot is a standard Docker project, so it runs on Fly.io, Google Cloud, AWS, Azure, a NAS or a Raspberry Pi. Any host has to give it four things:":
    "Tu bot es un proyecto Docker estándar, así que funciona en Fly.io, Google Cloud, AWS, Azure, un NAS o una Raspberry Pi. Cualquier alojamiento tiene que ofrecerle cuatro cosas:",
  "A build from the `Dockerfile` at the root of the project.":
    "Una compilación a partir del `Dockerfile` de la raíz del proyecto.",
  'A program that always runs: a "worker" or "background" service, one instance, without port, domain or sleep mode.':
    'Un programa que funcione siempre: un servicio "worker" o "background", una sola instancia, sin puerto, sin dominio y sin modo de reposo.',
  "The environment variables of the `.env` file, with `BOT_MODE=production`.":
    "Las variables de entorno del archivo `.env`, con `BOT_MODE=production`.",
  "A {serverName} database, set with the DB_ variables.":
    "Una base de datos {serverName}, configurada con las variables DB_.",
  "A persistent disk mounted on /app/data, for the data of the bot.":
    "Un disco persistente montado en /app/data, para los datos del bot.",
  "Hosts made for websites, such as Vercel or Netlify, cannot keep a bot connected.":
    "Los alojamientos pensados para sitios web, como Vercel o Netlify, no pueden mantener un bot conectado.",
  "Create the bot on Discord": "Crea el bot en Discord",
  "Open the [Discord developer portal]({url}) and click **New Application**. Its name is the name of your bot.":
    "Abre el [portal de desarrolladores de Discord]({url}) y haz clic en **New Application**. Su nombre será el de tu bot.",
  "Open the **Bot** page, click **Reset Token** then **Copy**. Keep it for the next step.":
    "Abre la página **Bot**, haz clic en **Reset Token** y luego en **Copy**. Guárdalo para el siguiente paso.",
  "On the same page, turn on {intents} and save.":
    "En la misma página, activa {intents} y guarda.",
  "The token is the password of your bot. Never publish it nor send it to anyone: we never ask for it on this site.":
    "El token es la contraseña de tu bot. No lo publiques nunca ni se lo envíes a nadie: en este sitio no te lo pedimos jamás.",
  "Start it on your computer": "Arráncalo en tu ordenador",
  "Right-click the zip and choose **Extract All**.":
    "Haz clic derecho en el zip y elige **Extraer todo**.",
  "In the extracted folder, double-click **start.bat**. If Windows shows a warning, click **More info** then **Run anyway**.":
    "En la carpeta extraída, haz doble clic en **start.bat**. Si Windows muestra un aviso, haz clic en **Más información** y luego en **Ejecutar de todas formas**.",
  "macOS and Linux": "macOS y Linux",
  "Double-click the zip to extract it.":
    "Haz doble clic en el zip para extraerlo.",
  "Open the **Terminal** app, type `sh` and a space, drop the **start.sh** file in the window, then press Enter.":
    "Abre la app **Terminal**, escribe `sh` y un espacio, arrastra el archivo **start.sh** a la ventana y pulsa Intro.",
  "When you read `ok i'm ready`, your bot is running. It stays online as long as this window is open.":
    "Cuando leas `ok i'm ready`, tu bot estará funcionando. Seguirá en línea mientras esta ventana esté abierta.",
  "Invite it to your server": "Invítalo a tu servidor",
  "The window from step 2 shows an invitation link. You can also build it here with the **Application ID**, on the **General Information** page of the portal.":
    "La ventana del paso 2 muestra un enlace de invitación. También puedes crearlo aquí con el **Application ID**, que está en la página **General Information** del portal.",
  "Invite the bot": "Invitar al bot",
  "Choose a server where you have the **Manage Server** permission.":
    "Elige un servidor donde tengas el permiso **Gestionar servidor**.",
  "The bot asks for the Administrator permission: you can untick it and give it a narrower role.":
    "El bot pide el permiso Administrador: puedes desmarcarlo y darle un rol más limitado.",
  "Try it": "Pruébalo",
  "In a channel of your server, type:": "En un canal de tu servidor, escribe:",
  "List the commands": "Ver la lista de comandos",
  "Something is missing or wrong? Describe it on [the page of your bot]({url}).":
    "¿Falta algo o hay algo que no va bien? Descríbelo en [la página de tu bot]({url}).",
  "Keep it online day and night": "Mantenlo en línea día y noche",
  "Your computer has to stay on for the bot to answer. A host runs it for you: pick one, their prices are theirs and may change.":
    "Tu ordenador tiene que estar encendido para que el bot responda. Un alojamiento lo hace funcionar por ti: elige uno. Sus precios son cosa suya y pueden cambiar.",
  "Your bot uses a MySQL database. A VPS is the simplest choice: the database starts with the bot, nothing to set up.":
    "Tu bot usa una base de datos MySQL. Un VPS es la opción más sencilla: la base de datos arranca con el bot, sin nada que configurar.",
  "Close the window from step 2 once the hosted bot is online, otherwise it answers twice.":
    "Cierra la ventana del paso 2 cuando el bot alojado esté en línea; si no, responderá dos veces.",
  "Update it later": "Actualízalo más adelante",
  "**On your computer or server:** download the new zip, extract it in a new folder, then copy the `.env` file and the `data` folder of the old one in it before starting.":
    "**En tu ordenador o servidor:** descarga el nuevo zip, extráelo en una carpeta nueva y copia en ella el archivo `.env` y la carpeta `data` de la antigua antes de arrancar.",
  "**On a host connected to GitHub:** push to GitHub again, the host updates the bot by itself.":
    "**En un alojamiento conectado a GitHub:** vuelve a subir los cambios a GitHub y el alojamiento actualiza el bot solo.",
  "{count} of {total} steps done, saved in this browser":
    "Pasos completados: {count} de {total}, guardados en este navegador",
  "Reopen: {title}": "Reabrir: {title}",
  "Mark as done: {title}": "Marcar como hecho: {title}",
  Reopen: "Reabrir",
  "If something goes wrong": "Si algo falla",
  "The window says that the token is refused":
    "La ventana dice que el token se ha rechazado",
  "The token changes each time you click Reset Token. Reset it once more, copy it at once and paste it in the window.":
    "El token cambia cada vez que haces clic en Reset Token. Restablécelo una vez más, cópialo enseguida y pégalo en la ventana.",
  'I read "Used disallowed intents"': 'Me aparece "Used disallowed intents"',
  "Turn on the intents of step 1 on the Bot page of the portal, save, then start the bot again.":
    "Activa los intents del paso 1 en la página Bot del portal, guarda y vuelve a arrancar el bot.",
  "The slash commands do not appear": "Los comandos de barra no aparecen",
  "Wait a minute and restart Discord with Ctrl+R, or Cmd+R on macOS. If they are still missing, invite the bot again with the link of step 3.":
    "Espera un minuto y reinicia Discord con Ctrl+R, o Cmd+R en macOS. Si siguen sin salir, invita otra vez al bot con el enlace del paso 3.",
  "I do not see the .env file": "No veo el archivo .env",
  "Files starting with a dot are hidden. On macOS press Cmd+Shift+. in the Finder, on Linux press Ctrl+H. On Windows, open it with Notepad.":
    "Los archivos que empiezan por un punto están ocultos. En macOS pulsa Cmd+Mayús+. en el Finder; en Linux, Ctrl+H. En Windows, ábrelo con el Bloc de notas.",
  "Another error, or I am stuck": "Otro error, o me he atascado",
  "Copy the last lines of the window, without the token, and ask on [our Discord server]({url}).":
    "Copia las últimas líneas de la ventana, sin el token, y pregunta en [nuestro servidor de Discord]({url}).",
}
