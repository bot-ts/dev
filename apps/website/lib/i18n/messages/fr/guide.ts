export const guide = {
  Copy: "Copier",
  "Install [{label}]({url}), with the default choices.":
    "Installe [{label}]({url}), en gardant les choix par défaut.",
  "Install and open [Docker Desktop]({url}): it runs the {serverName} database of your bot.":
    "Installe et ouvre [Docker Desktop]({url}) : c’est lui qui fait tourner la base de données {serverName} de ton bot.",
  "Paste your token when the window asks for it. It is written in the `.env` file of the folder and never sent to us. The rest is configured for you.":
    "Colle ton token quand la fenêtre te le demande. Il est écrit dans le fichier `.env` du dossier et ne nous est jamais envoyé. Tout le reste est configuré pour toi.",
  "Your code is on GitHub: **{repo}**. Push it again after each modification.":
    "Ton code est sur GitHub : **{repo}**. Pousse-le à nouveau après chaque modification.",
  "On [the page of your bot]({url}), use **Push to GitHub**. A private repository is fine.":
    "Sur [la page de ton bot]({url}), utilise **Envoyer sur GitHub**. Un dépôt privé convient très bien.",
  "The simplest one. Trial with $5 of credit for 30 days, then [from $5 a month]({url}).":
    "Le plus simple. Essai avec 5 $ de crédit pendant 30 jours, puis [à partir de 5 $ par mois]({url}).",
  "On [Railway]({url}), choose **GitHub repo**, then your repository and **Add variables**. The Dockerfile of the bot is detected.":
    "Sur [Railway]({url}), choisis **GitHub repo**, puis ton dépôt et **Add variables**. Le Dockerfile du bot est détecté tout seul.",
  "In **Variables**, open the **RAW Editor** and copy the whole content of the `.env` file from the folder of step 2, then change `BOT_MODE` to `production`.":
    "Dans **Variables**, ouvre le **RAW Editor** et copie tout le contenu du fichier `.env` du dossier de l’étape 2, puis remplace la valeur de `BOT_MODE` par `production`.",
  "Add a {serverName} database to the project, then these variables to the bot:":
    "Ajoute une base de données {serverName} au projet, puis ces variables au bot :",
  "Right-click the empty area around your bot, choose **Volume** (the storage of your data), attach it to the bot with the mount path `/app/data`. Without it, the data is lost at each update.":
    "Fais un clic droit dans la zone vide autour de ton bot, choisis **Volume** (l’espace de stockage de tes données) et attache-le au bot avec le chemin de montage `/app/data`. Sans lui, les données sont perdues à chaque mise à jour.",
  "Click **Deploy**, then open the logs: `ok i'm ready` means that your bot is online.":
    "Clique sur **Deploy**, puis ouvre les logs : `ok i'm ready` signifie que ton bot est en ligne.",
  "[From about $7 a month]({url}). The free instances do not support bots.":
    "[À partir d’environ 7 $ par mois]({url}). Les offres gratuites ne prennent pas en charge les bots.",
  "On [Render]({url}), click **New**, choose **Background Worker** and connect your repository. The language is **Docker**.":
    "Sur [Render]({url}), clique sur **New**, choisis **Background Worker** et connecte ton dépôt. Le langage est **Docker**.",
  "In the environment variables, choose **Import from .env** and copy the whole content of the `.env` file from the folder of step 2, then change `BOT_MODE` to `production`.":
    "Dans les variables d’environnement, choisis **Import from .env** et copie tout le contenu du fichier `.env` du dossier de l’étape 2, puis remplace la valeur de `BOT_MODE` par `production`.",
  "Create a {serverName} database and copy its host, port, user, password and name in `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_DATABASE`.":
    "Crée une base de données {serverName} et recopie son hôte, son port, son utilisateur, son mot de passe et son nom dans `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` et `DB_DATABASE`.",
  "In **Advanced**, add a disk with the mount path `/app/data`: 1 GB is enough. Without it, the data is lost at each update.":
    "Dans **Advanced**, ajoute un disque avec le chemin de montage `/app/data` : 1 Go suffit. Sans lui, les données sont perdues à chaque mise à jour.",
  "Click **Deploy**, then look for `ok i'm ready` in the logs.":
    "Clique sur **Deploy**, puis cherche `ok i'm ready` dans les logs.",
  "A small Linux server (VPS) from Hetzner, OVHcloud or another provider costs about 5 € a month and can run several bots. Choose Ubuntu, 2 GB of memory or more.":
    "Un petit serveur Linux (VPS) chez Hetzner, OVHcloud ou un autre fournisseur coûte environ 5\u00a0€ par mois et peut faire tourner plusieurs bots. Choisis Ubuntu, avec 2 Go de mémoire ou plus.",
  "On your computer, open a terminal in the folder of the zip (Windows: right-click an empty area of the folder, then **Open in Terminal**). Send the zip, replacing `SERVER_IP` with the IP address given by your provider. The password it asks for is the one of the server, and stays invisible while you type:":
    "Sur ton ordinateur, ouvre un terminal dans le dossier du zip (sous Windows : clic droit dans une zone vide du dossier, puis **Ouvrir dans le Terminal**). Envoie le zip en remplaçant `SERVER_IP` par l’adresse IP donnée par ton fournisseur. Le mot de passe demandé est celui du serveur, et il reste invisible pendant que tu le tapes :",
  "Connect to the server and install Docker:":
    "Connecte-toi au serveur et installe Docker :",
  "Extract the bot and answer the questions:":
    "Extrais le bot et réponds aux questions :",
  "Start it. It restarts by itself after a crash or a reboot.":
    "Démarre-le. Il redémarre tout seul après un plantage ou un redémarrage du serveur.",
  Other: "Autre",
  "Your bot is a standard Docker project, so it runs on Fly.io, Google Cloud, AWS, Azure, a NAS or a Raspberry Pi. Any host has to give it four things:":
    "Ton bot est un projet Docker standard : il peut donc tourner sur Fly.io, Google Cloud, AWS, Azure, un NAS ou un Raspberry Pi. N’importe quel hébergeur doit lui fournir quatre choses :",
  "A build from the `Dockerfile` at the root of the project.":
    "Une construction à partir du `Dockerfile` situé à la racine du projet.",
  'A program that always runs: a "worker" or "background" service, one instance, without port, domain or sleep mode.':
    "Un programme qui tourne en permanence : un service « worker » ou « background », une seule instance, sans port, sans domaine et sans mise en veille.",
  "The environment variables of the `.env` file, with `BOT_MODE=production`.":
    "Les variables d’environnement du fichier `.env`, avec `BOT_MODE=production`.",
  "A {serverName} database, set with the DB_ variables.":
    "Une base de données {serverName}, configurée avec les variables DB_.",
  "A persistent disk mounted on /app/data, for the data of the bot.":
    "Un disque persistant monté sur /app/data, pour les données du bot.",
  "Hosts made for websites, such as Vercel or Netlify, cannot keep a bot connected.":
    "Les hébergeurs conçus pour les sites web, comme Vercel ou Netlify, ne peuvent pas garder un bot connecté.",
  "Create the bot on Discord": "Crée le bot sur Discord",
  "Open the [Discord developer portal]({url}) and click **New Application**. Its name is the name of your bot.":
    "Ouvre le [portail développeur Discord]({url}) et clique sur **New Application**. Son nom sera celui de ton bot.",
  "Open the **Bot** page, click **Reset Token** then **Copy**. Keep it for the next step.":
    "Ouvre la page **Bot**, clique sur **Reset Token** puis sur **Copy**. Garde-le pour l’étape suivante.",
  "On the same page, turn on {intents} and save.":
    "Sur la même page, active {intents} et enregistre.",
  "The token is the password of your bot. Never publish it nor send it to anyone: we never ask for it on this site.":
    "Le token est le mot de passe de ton bot. Ne le publie jamais et ne l’envoie à personne : nous ne te le demandons jamais sur ce site.",
  "Start it on your computer": "Lance-le sur ton ordinateur",
  "Right-click the zip and choose **Extract All**.":
    "Fais un clic droit sur le zip et choisis **Extraire tout**.",
  "In the extracted folder, double-click **start.bat**. If Windows shows a warning, click **More info** then **Run anyway**.":
    "Dans le dossier extrait, double-clique sur **start.bat**. Si Windows affiche un avertissement, clique sur **Informations complémentaires** puis sur **Exécuter quand même**.",
  "macOS and Linux": "macOS et Linux",
  "Double-click the zip to extract it.":
    "Double-clique sur le zip pour l’extraire.",
  "Open the **Terminal** app, type `sh` and a space, drop the **start.sh** file in the window, then press Enter.":
    "Ouvre l’application **Terminal**, tape `sh` suivi d’un espace, dépose le fichier **start.sh** dans la fenêtre, puis appuie sur Entrée.",
  "When you read `ok i'm ready`, your bot is running. It stays online as long as this window is open.":
    "Quand tu lis `ok i'm ready`, ton bot fonctionne. Il reste en ligne tant que cette fenêtre est ouverte.",
  "Invite it to your server": "Invite-le sur ton serveur",
  "The window from step 2 shows an invitation link. You can also build it here with the **Application ID**, on the **General Information** page of the portal.":
    "La fenêtre de l’étape 2 affiche un lien d’invitation. Tu peux aussi le créer ici avec l’**Application ID**, sur la page **General Information** du portail.",
  "Invite the bot": "Inviter le bot",
  "Choose a server where you have the **Manage Server** permission.":
    "Choisis un serveur où tu as la permission **Gérer le serveur**.",
  "The bot asks for the Administrator permission: you can untick it and give it a narrower role.":
    "Le bot demande la permission Administrateur : tu peux la décocher et lui donner un rôle plus limité.",
  "Try it": "Essaie-le",
  "In a channel of your server, type:": "Dans un salon de ton serveur, tape :",
  "List the commands": "Afficher la liste des commandes",
  "Something is missing or wrong? Describe it on [the page of your bot]({url}).":
    "Il manque quelque chose ou un truc ne va pas ? Décris-le sur [la page de ton bot]({url}).",
  "Keep it online day and night": "Garde-le en ligne jour et nuit",
  "Your computer has to stay on for the bot to answer. A host runs it for you: pick one, their prices are theirs and may change.":
    "Ton ordinateur doit rester allumé pour que le bot réponde. Un hébergeur le fait tourner à ta place : choisis-en un. Leurs tarifs sont les leurs et peuvent changer.",
  "Your bot uses a MySQL database. A VPS is the simplest choice: the database starts with the bot, nothing to set up.":
    "Ton bot utilise une base de données MySQL. Un VPS est le choix le plus simple : la base démarre avec le bot, rien à configurer.",
  "Close the window from step 2 once the hosted bot is online, otherwise it answers twice.":
    "Ferme la fenêtre de l’étape 2 dès que le bot hébergé est en ligne, sinon il répondra deux fois.",
  "Update it later": "Mets-le à jour plus tard",
  "**On your computer or server:** download the new zip, extract it in a new folder, then copy the `.env` file and the `data` folder of the old one in it before starting.":
    "**Sur ton ordinateur ou ton serveur :** télécharge le nouveau zip, extrais-le dans un nouveau dossier, puis copies-y le fichier `.env` et le dossier `data` de l’ancien avant de le démarrer.",
  "**On a host connected to GitHub:** push to GitHub again, the host updates the bot by itself.":
    "**Sur un hébergeur connecté à GitHub :** envoie à nouveau le projet sur GitHub, l’hébergeur met le bot à jour tout seul.",
  "{count} of {total} steps done, saved in this browser":
    "Étapes terminées : {count} sur {total}, enregistrées dans ce navigateur",
  "Reopen: {title}": "Rouvrir : {title}",
  "Mark as done: {title}": "Marquer comme terminée : {title}",
  Reopen: "Rouvrir",
  "If something goes wrong": "En cas de problème",
  "The window says that the token is refused":
    "La fenêtre indique que le token est refusé",
  "The token changes each time you click Reset Token. Reset it once more, copy it at once and paste it in the window.":
    "Le token change à chaque clic sur Reset Token. Réinitialise-le encore une fois, copie-le aussitôt et colle-le dans la fenêtre.",
  'I read "Used disallowed intents"': "Je lis « Used disallowed intents »",
  "Turn on the intents of step 1 on the Bot page of the portal, save, then start the bot again.":
    "Active les intents de l’étape 1 sur la page Bot du portail, enregistre, puis redémarre le bot.",
  "The slash commands do not appear": "Les commandes slash n’apparaissent pas",
  "Wait a minute and restart Discord with Ctrl+R, or Cmd+R on macOS. If they are still missing, invite the bot again with the link of step 3.":
    "Attends une minute et redémarre Discord avec Ctrl+R, ou Cmd+R sur macOS. Si elles manquent toujours, invite à nouveau le bot avec le lien de l’étape 3.",
  "I do not see the .env file": "Je ne vois pas le fichier .env",
  "Files starting with a dot are hidden. On macOS press Cmd+Shift+. in the Finder, on Linux press Ctrl+H. On Windows, open it with Notepad.":
    "Les fichiers qui commencent par un point sont cachés. Sur macOS, appuie sur Cmd+Maj+. dans le Finder ; sur Linux, sur Ctrl+H. Sur Windows, ouvre-le avec le Bloc-notes.",
  "Another error, or I am stuck": "Une autre erreur, ou je suis bloqué",
  "Copy the last lines of the window, without the token, and ask on [our Discord server]({url}).":
    "Copie les dernières lignes de la fenêtre, sans le token, et pose ta question sur [notre serveur Discord]({url}).",
}
