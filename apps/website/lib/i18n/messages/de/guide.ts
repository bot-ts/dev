import type { guide as reference } from "@/lib/i18n/messages/fr/guide"

export const guide: Record<keyof typeof reference, string> = {
  Copy: "Kopieren",
  "Install [{label}]({url}), with the default choices.":
    "Installiere [{label}]({url}) mit den Standardeinstellungen.",
  "Install and open [Docker Desktop]({url}): it runs the {serverName} database of your bot.":
    "Installiere und öffne [Docker Desktop]({url}): Darin läuft die {serverName}-Datenbank deines Bots.",
  "Paste your token when the window asks for it. It is written in the `.env` file of the folder and never sent to us. The rest is configured for you.":
    "Füge dein Token ein, wenn das Fenster danach fragt. Es wird in die Datei `.env` im Ordner geschrieben und nie an uns gesendet. Alles andere ist schon für dich eingerichtet.",
  "Your code is on GitHub: **{repo}**. Push it again after each modification.":
    "Dein Code liegt auf GitHub: **{repo}**. Lade ihn nach jeder Änderung erneut hoch.",
  "On [the page of your bot]({url}), use **Push to GitHub**. A private repository is fine.":
    "Nutze auf [der Seite deines Bots]({url}) **Zu GitHub hochladen**. Ein privates Repository reicht völlig.",
  "The simplest one. Trial with $5 of credit for 30 days, then [from $5 a month]({url}).":
    "Der einfachste Weg. Testphase mit 5 $ Guthaben für 30 Tage, danach [ab 5 $ pro Monat]({url}).",
  "On [Railway]({url}), choose **GitHub repo**, then your repository and **Add variables**. The Dockerfile of the bot is detected.":
    "Wähle auf [Railway]({url}) **GitHub repo**, dann dein Repository und **Add variables**. Das Dockerfile des Bots wird automatisch erkannt.",
  "In **Variables**, open the **RAW Editor** and copy the whole content of the `.env` file from the folder of step 2, then change `BOT_MODE` to `production`.":
    "Öffne unter **Variables** den **RAW Editor** und kopiere den gesamten Inhalt der Datei `.env` aus dem Ordner von Schritt 2 hinein. Ändere dann `BOT_MODE` auf `production`.",
  "Add a {serverName} database to the project, then these variables to the bot:":
    "Füge dem Projekt eine {serverName}-Datenbank hinzu und danach dem Bot diese Variablen:",
  "Right-click the empty area around your bot, choose **Volume** (the storage of your data), attach it to the bot with the mount path `/app/data`. Without it, the data is lost at each update.":
    "Mach einen Rechtsklick in die freie Fläche um deinen Bot, wähle **Volume** (der Speicher für deine Daten) und verbinde es mit dem Bot über den Mount-Pfad `/app/data`. Ohne das gehen die Daten bei jedem Update verloren.",
  "Click **Deploy**, then open the logs: `ok i'm ready` means that your bot is online.":
    "Klick auf **Deploy** und öffne dann die Logs: `ok i'm ready` bedeutet, dass dein Bot online ist.",
  "[From about $7 a month]({url}). The free instances do not support bots.":
    "[Ab etwa 7 $ pro Monat]({url}). Die kostenlosen Instanzen unterstützen keine Bots.",
  "On [Render]({url}), click **New**, choose **Background Worker** and connect your repository. The language is **Docker**.":
    "Klick auf [Render]({url}) auf **New**, wähle **Background Worker** und verbinde dein Repository. Als Sprache wählst du **Docker**.",
  "In the environment variables, choose **Import from .env** and copy the whole content of the `.env` file from the folder of step 2, then change `BOT_MODE` to `production`.":
    "Wähle bei den Umgebungsvariablen **Import from .env** und kopiere den gesamten Inhalt der Datei `.env` aus dem Ordner von Schritt 2 hinein. Ändere dann `BOT_MODE` auf `production`.",
  "Create a {serverName} database and copy its host, port, user, password and name in `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_DATABASE`.":
    "Erstelle eine {serverName}-Datenbank und übertrage Host, Port, Benutzer, Passwort und Namen in `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` und `DB_DATABASE`.",
  "In **Advanced**, add a disk with the mount path `/app/data`: 1 GB is enough. Without it, the data is lost at each update.":
    "Füge unter **Advanced** eine Disk mit dem Mount-Pfad `/app/data` hinzu: 1 GB reicht. Ohne sie gehen die Daten bei jedem Update verloren.",
  "Click **Deploy**, then look for `ok i'm ready` in the logs.":
    "Klick auf **Deploy** und such dann in den Logs nach `ok i'm ready`.",
  "A small Linux server (VPS) from Hetzner, OVHcloud or another provider costs about 5 € a month and can run several bots. Choose Ubuntu, 2 GB of memory or more.":
    "Ein kleiner Linux-Server (VPS) bei Hetzner, OVHcloud oder einem anderen Anbieter kostet etwa 5\u00a0€ pro Monat und kann mehrere Bots ausführen. Wähle Ubuntu mit mindestens 2 GB Arbeitsspeicher.",
  "On your computer, open a terminal in the folder of the zip (Windows: right-click an empty area of the folder, then **Open in Terminal**). Send the zip, replacing `SERVER_IP` with the IP address given by your provider. The password it asks for is the one of the server, and stays invisible while you type:":
    "Öffne auf deinem Computer ein Terminal im Ordner mit der Zip-Datei (Windows: Rechtsklick in eine freie Fläche des Ordners, dann **In Terminal öffnen**). Sende die Zip-Datei und ersetze dabei `SERVER_IP` durch die IP-Adresse, die du von deinem Anbieter bekommen hast. Das abgefragte Passwort ist das des Servers. Beim Tippen bleibt es unsichtbar:",
  "Connect to the server and install Docker:":
    "Verbinde dich mit dem Server und installiere Docker:",
  "Extract the bot and answer the questions:":
    "Entpacke den Bot und beantworte die Fragen:",
  "Start it. It restarts by itself after a crash or a reboot.":
    "Starte ihn. Nach einem Absturz oder einem Neustart des Servers startet er von selbst wieder.",
  Other: "Andere",
  "Your bot is a standard Docker project, so it runs on Fly.io, Google Cloud, AWS, Azure, a NAS or a Raspberry Pi. Any host has to give it four things:":
    "Dein Bot ist ein ganz normales Docker-Projekt und läuft daher auf Fly.io, Google Cloud, AWS, Azure, einem NAS oder einem Raspberry Pi. Jeder Hoster muss ihm vier Dinge bieten:",
  "A build from the `Dockerfile` at the root of the project.":
    "Einen Build aus dem `Dockerfile` im Hauptverzeichnis des Projekts.",
  'A program that always runs: a "worker" or "background" service, one instance, without port, domain or sleep mode.':
    'Ein Programm, das dauerhaft läuft: ein "worker"- oder "background"-Dienst, eine einzige Instanz, ohne Port, Domain oder Ruhemodus.',
  "The environment variables of the `.env` file, with `BOT_MODE=production`.":
    "Die Umgebungsvariablen aus der Datei `.env`, mit `BOT_MODE=production`.",
  "A {serverName} database, set with the DB_ variables.":
    "Eine {serverName}-Datenbank, eingerichtet mit den DB_-Variablen.",
  "A persistent disk mounted on /app/data, for the data of the bot.":
    "Einen dauerhaften Speicher, eingehängt unter /app/data, für die Daten des Bots.",
  "Hosts made for websites, such as Vercel or Netlify, cannot keep a bot connected.":
    "Hoster für Websites wie Vercel oder Netlify können keinen Bot dauerhaft verbunden halten.",
  "Create the bot on Discord": "Erstelle den Bot auf Discord",
  "Open the [Discord developer portal]({url}) and click **New Application**. Its name is the name of your bot.":
    "Öffne das [Discord-Entwicklerportal]({url}) und klick auf **New Application**. Der Name dort ist der Name deines Bots.",
  "Open the **Bot** page, click **Reset Token** then **Copy**. Keep it for the next step.":
    "Öffne die Seite **Bot**, klick auf **Reset Token** und dann auf **Copy**. Bewahre es für den nächsten Schritt auf.",
  "On the same page, turn on {intents} and save.":
    "Aktiviere auf derselben Seite {intents} und speichere.",
  "The token is the password of your bot. Never publish it nor send it to anyone: we never ask for it on this site.":
    "Das Token ist das Passwort deines Bots. Veröffentliche es nie und schick es niemandem: Auf dieser Website fragen wir nie danach.",
  "Start it on your computer": "Starte ihn auf deinem Computer",
  "Right-click the zip and choose **Extract All**.":
    "Mach einen Rechtsklick auf die Zip-Datei und wähle **Alle extrahieren**.",
  "In the extracted folder, double-click **start.bat**. If Windows shows a warning, click **More info** then **Run anyway**.":
    "Doppelklicke im entpackten Ordner auf **start.bat**. Falls Windows eine Warnung anzeigt, klick auf **Weitere Informationen** und dann auf **Trotzdem ausführen**.",
  "macOS and Linux": "macOS und Linux",
  "Double-click the zip to extract it.":
    "Doppelklicke auf die Zip-Datei, um sie zu entpacken.",
  "Open the **Terminal** app, type `sh` and a space, drop the **start.sh** file in the window, then press Enter.":
    "Öffne die App **Terminal**, tippe `sh` und ein Leerzeichen, zieh die Datei **start.sh** in das Fenster und drücke Enter.",
  "When you read `ok i'm ready`, your bot is running. It stays online as long as this window is open.":
    "Wenn du `ok i'm ready` liest, läuft dein Bot. Er bleibt online, solange dieses Fenster geöffnet ist.",
  "Invite it to your server": "Lade ihn auf deinen Server ein",
  "The window from step 2 shows an invitation link. You can also build it here with the **Application ID**, on the **General Information** page of the portal.":
    "Das Fenster aus Schritt 2 zeigt einen Einladungslink. Du kannst ihn auch hier mit der **Application ID** erstellen. Du findest sie im Portal auf der Seite **General Information**.",
  "Invite the bot": "Bot einladen",
  "Choose a server where you have the **Manage Server** permission.":
    "Wähle einen Server, auf dem du die Berechtigung **Server verwalten** hast.",
  "The bot asks for the Administrator permission: you can untick it and give it a narrower role.":
    "Der Bot verlangt die Berechtigung Administrator: Du kannst den Haken entfernen und ihm eine eingeschränktere Rolle geben.",
  "Try it": "Probier ihn aus",
  "In a channel of your server, type:": "Tippe in einem Kanal deines Servers:",
  "List the commands": "Die Befehle auflisten",
  "Something is missing or wrong? Describe it on [the page of your bot]({url}).":
    "Fehlt etwas oder stimmt etwas nicht? Beschreib es auf [der Seite deines Bots]({url}).",
  "Keep it online day and night": "Halte ihn Tag und Nacht online",
  "Your computer has to stay on for the bot to answer. A host runs it for you: pick one, their prices are theirs and may change.":
    "Damit der Bot antwortet, muss dein Computer eingeschaltet bleiben. Ein Hoster übernimmt das für dich: Such dir einen aus. Die Preise legen die Anbieter fest und können sich ändern.",
  "Your bot uses a MySQL database. A VPS is the simplest choice: the database starts with the bot, nothing to set up.":
    "Dein Bot nutzt eine MySQL-Datenbank. Ein VPS ist die einfachste Wahl: Die Datenbank startet zusammen mit dem Bot, du musst nichts einrichten.",
  "Close the window from step 2 once the hosted bot is online, otherwise it answers twice.":
    "Schließ das Fenster aus Schritt 2, sobald der gehostete Bot online ist, sonst antwortet er doppelt.",
  "Update it later": "Aktualisiere ihn später",
  "**On your computer or server:** download the new zip, extract it in a new folder, then copy the `.env` file and the `data` folder of the old one in it before starting.":
    "**Auf deinem Computer oder Server:** Lade die neue Zip-Datei herunter, entpacke sie in einen neuen Ordner und kopiere vor dem Start die Datei `.env` und den Ordner `data` aus dem alten hinein.",
  "**On a host connected to GitHub:** push to GitHub again, the host updates the bot by itself.":
    "**Bei einem mit GitHub verbundenen Hoster:** Lade die Änderungen wieder auf GitHub hoch, der Hoster aktualisiert den Bot von selbst.",
  "{count} of {total} steps done, saved in this browser":
    "{count} von {total} Schritten erledigt, in diesem Browser gespeichert",
  "Reopen: {title}": "Wieder öffnen: {title}",
  "Mark as done: {title}": "Als erledigt markieren: {title}",
  Reopen: "Wieder öffnen",
  "If something goes wrong": "Wenn etwas schiefgeht",
  "The window says that the token is refused":
    "Das Fenster meldet, dass das Token abgelehnt wurde",
  "The token changes each time you click Reset Token. Reset it once more, copy it at once and paste it in the window.":
    "Das Token ändert sich bei jedem Klick auf Reset Token. Setz es noch einmal zurück, kopiere es sofort und füge es in das Fenster ein.",
  'I read "Used disallowed intents"': 'Ich lese "Used disallowed intents"',
  "Turn on the intents of step 1 on the Bot page of the portal, save, then start the bot again.":
    "Aktiviere die Intents aus Schritt 1 im Portal auf der Seite Bot, speichere und starte den Bot neu.",
  "The slash commands do not appear": "Die Slash-Befehle erscheinen nicht",
  "Wait a minute and restart Discord with Ctrl+R, or Cmd+R on macOS. If they are still missing, invite the bot again with the link of step 3.":
    "Warte eine Minute und starte Discord mit Ctrl+R neu, unter macOS mit Cmd+R. Wenn sie immer noch fehlen, lade den Bot mit dem Link aus Schritt 3 erneut ein.",
  "I do not see the .env file": "Ich sehe die Datei .env nicht",
  "Files starting with a dot are hidden. On macOS press Cmd+Shift+. in the Finder, on Linux press Ctrl+H. On Windows, open it with Notepad.":
    "Dateien, die mit einem Punkt beginnen, sind versteckt. Drücke unter macOS Cmd+Shift+. im Finder, unter Linux Ctrl+H. Unter Windows öffnest du sie mit dem Editor.",
  "Another error, or I am stuck":
    "Ein anderer Fehler, oder ich komme nicht weiter",
  "Copy the last lines of the window, without the token, and ask on [our Discord server]({url}).":
    "Kopiere die letzten Zeilen aus dem Fenster, ohne das Token, und frag auf [unserem Discord-Server]({url}).",
}
