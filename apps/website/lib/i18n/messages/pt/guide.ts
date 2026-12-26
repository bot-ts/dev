import type { guide as reference } from "@/lib/i18n/messages/fr/guide"

export const guide: Record<keyof typeof reference, string> = {
  Copy: "Copiar",
  "Install [{label}]({url}), with the default choices.":
    "Instale o [{label}]({url}) com as opções padrão.",
  "Install and open [Docker Desktop]({url}): it runs the {serverName} database of your bot.":
    "Instale e abra o [Docker Desktop]({url}): é ele que roda o banco de dados {serverName} do seu bot.",
  "Paste your token when the window asks for it. It is written in the `.env` file of the folder and never sent to us. The rest is configured for you.":
    "Cole seu token quando a janela pedir. Ele fica gravado no arquivo `.env` da pasta e nunca é enviado para nós. O resto já vem configurado.",
  "Your code is on GitHub: **{repo}**. Push it again after each modification.":
    "Seu código está no GitHub: **{repo}**. Envie de novo depois de cada alteração.",
  "On [the page of your bot]({url}), use **Push to GitHub**. A private repository is fine.":
    "Na [página do seu bot]({url}), use **Enviar para o GitHub**. Um repositório privado funciona muito bem.",
  "The simplest one. Trial with $5 of credit for 30 days, then [from $5 a month]({url}).":
    "O mais simples. Teste com 5 $ de crédito por 30 dias e depois [a partir de 5 $ por mês]({url}).",
  "On [Railway]({url}), choose **GitHub repo**, then your repository and **Add variables**. The Dockerfile of the bot is detected.":
    "No [Railway]({url}), escolha **GitHub repo**, depois o seu repositório e **Add variables**. O Dockerfile do bot é detectado sozinho.",
  "In **Variables**, open the **RAW Editor** and copy the whole content of the `.env` file from the folder of step 2, then change `BOT_MODE` to `production`.":
    "Em **Variables**, abra o **RAW Editor** e copie todo o conteúdo do arquivo `.env` da pasta do passo 2; depois mude `BOT_MODE` para `production`.",
  "Add a {serverName} database to the project, then these variables to the bot:":
    "Adicione um banco de dados {serverName} ao projeto e depois estas variáveis ao bot:",
  "Right-click the empty area around your bot, choose **Volume** (the storage of your data), attach it to the bot with the mount path `/app/data`. Without it, the data is lost at each update.":
    "Clique com o botão direito na área vazia ao redor do seu bot, escolha **Volume** (o armazenamento dos seus dados) e conecte-o ao bot com o caminho de montagem `/app/data`. Sem ele, os dados se perdem a cada atualização.",
  "Click **Deploy**, then open the logs: `ok i'm ready` means that your bot is online.":
    "Clique em **Deploy** e abra os logs: `ok i'm ready` significa que seu bot está online.",
  "[From about $7 a month]({url}). The free instances do not support bots.":
    "[A partir de cerca de 7 $ por mês]({url}). As instâncias gratuitas não aceitam bots.",
  "On [Render]({url}), click **New**, choose **Background Worker** and connect your repository. The language is **Docker**.":
    "No [Render]({url}), clique em **New**, escolha **Background Worker** e conecte o seu repositório. A linguagem é **Docker**.",
  "In the environment variables, choose **Import from .env** and copy the whole content of the `.env` file from the folder of step 2, then change `BOT_MODE` to `production`.":
    "Nas variáveis de ambiente, escolha **Import from .env** e copie todo o conteúdo do arquivo `.env` da pasta do passo 2; depois mude `BOT_MODE` para `production`.",
  "Create a {serverName} database and copy its host, port, user, password and name in `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_DATABASE`.":
    "Crie um banco de dados {serverName} e copie o host, a porta, o usuário, a senha e o nome para `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` e `DB_DATABASE`.",
  "In **Advanced**, add a disk with the mount path `/app/data`: 1 GB is enough. Without it, the data is lost at each update.":
    "Em **Advanced**, adicione um disco com o caminho de montagem `/app/data`: 1 GB é suficiente. Sem ele, os dados se perdem a cada atualização.",
  "Click **Deploy**, then look for `ok i'm ready` in the logs.":
    "Clique em **Deploy** e procure `ok i'm ready` nos logs.",
  "A small Linux server (VPS) from Hetzner, OVHcloud or another provider costs about 5 € a month and can run several bots. Choose Ubuntu, 2 GB of memory or more.":
    "Um pequeno servidor Linux (VPS) da Hetzner, da OVHcloud ou de outro provedor custa cerca de 5\u00a0€ por mês e consegue rodar vários bots. Escolha Ubuntu, com 2 GB de memória ou mais.",
  "On your computer, open a terminal in the folder of the zip (Windows: right-click an empty area of the folder, then **Open in Terminal**). Send the zip, replacing `SERVER_IP` with the IP address given by your provider. The password it asks for is the one of the server, and stays invisible while you type:":
    "No seu computador, abra um terminal na pasta do zip (Windows: clique com o botão direito em uma área vazia da pasta e depois em **Abrir no Terminal**). Envie o zip, trocando `SERVER_IP` pelo endereço IP informado pelo seu provedor. A senha pedida é a do servidor, e ela não aparece enquanto você digita:",
  "Connect to the server and install Docker:":
    "Conecte-se ao servidor e instale o Docker:",
  "Extract the bot and answer the questions:":
    "Extraia o bot e responda às perguntas:",
  "Start it. It restarts by itself after a crash or a reboot.":
    "Inicie o bot. Ele reinicia sozinho depois de uma falha ou de uma reinicialização do servidor.",
  Other: "Outro",
  "Your bot is a standard Docker project, so it runs on Fly.io, Google Cloud, AWS, Azure, a NAS or a Raspberry Pi. Any host has to give it four things:":
    "Seu bot é um projeto Docker padrão, então roda no Fly.io, no Google Cloud, na AWS, no Azure, em um NAS ou em um Raspberry Pi. Qualquer hospedagem precisa oferecer quatro coisas a ele:",
  "A build from the `Dockerfile` at the root of the project.":
    "Um build a partir do `Dockerfile` na raiz do projeto.",
  'A program that always runs: a "worker" or "background" service, one instance, without port, domain or sleep mode.':
    'Um programa que fique sempre rodando: um serviço "worker" ou "background", uma única instância, sem porta, domínio ou modo de repouso.',
  "The environment variables of the `.env` file, with `BOT_MODE=production`.":
    "As variáveis de ambiente do arquivo `.env`, com `BOT_MODE=production`.",
  "A {serverName} database, set with the DB_ variables.":
    "Um banco de dados {serverName}, configurado com as variáveis DB_.",
  "A persistent disk mounted on /app/data, for the data of the bot.":
    "Um disco persistente montado em /app/data, para os dados do bot.",
  "Hosts made for websites, such as Vercel or Netlify, cannot keep a bot connected.":
    "Hospedagens feitas para sites, como Vercel ou Netlify, não conseguem manter um bot conectado.",
  "Create the bot on Discord": "Crie o bot no Discord",
  "Open the [Discord developer portal]({url}) and click **New Application**. Its name is the name of your bot.":
    "Abra o [portal de desenvolvedores do Discord]({url}) e clique em **New Application**. O nome dele será o nome do seu bot.",
  "Open the **Bot** page, click **Reset Token** then **Copy**. Keep it for the next step.":
    "Abra a página **Bot**, clique em **Reset Token** e depois em **Copy**. Guarde-o para o próximo passo.",
  "On the same page, turn on {intents} and save.":
    "Na mesma página, ative {intents} e salve.",
  "The token is the password of your bot. Never publish it nor send it to anyone: we never ask for it on this site.":
    "O token é a senha do seu bot. Nunca o publique nem envie a ninguém: neste site, nós nunca pedimos o token.",
  "Start it on your computer": "Inicie o bot no seu computador",
  "Right-click the zip and choose **Extract All**.":
    "Clique com o botão direito no zip e escolha **Extrair Tudo**.",
  "In the extracted folder, double-click **start.bat**. If Windows shows a warning, click **More info** then **Run anyway**.":
    "Na pasta extraída, clique duas vezes em **start.bat**. Se o Windows mostrar um aviso, clique em **Mais informações** e depois em **Executar assim mesmo**.",
  "macOS and Linux": "macOS e Linux",
  "Double-click the zip to extract it.":
    "Clique duas vezes no zip para extraí-lo.",
  "Open the **Terminal** app, type `sh` and a space, drop the **start.sh** file in the window, then press Enter.":
    "Abra o app **Terminal**, digite `sh` e um espaço, arraste o arquivo **start.sh** para a janela e pressione Enter.",
  "When you read `ok i'm ready`, your bot is running. It stays online as long as this window is open.":
    "Quando aparecer `ok i'm ready`, seu bot está funcionando. Ele fica online enquanto essa janela estiver aberta.",
  "Invite it to your server": "Convide o bot para o seu servidor",
  "The window from step 2 shows an invitation link. You can also build it here with the **Application ID**, on the **General Information** page of the portal.":
    "A janela do passo 2 mostra um link de convite. Você também pode criá-lo aqui com o **Application ID**, que fica na página **General Information** do portal.",
  "Invite the bot": "Convidar o bot",
  "Choose a server where you have the **Manage Server** permission.":
    "Escolha um servidor em que você tenha a permissão **Gerenciar servidor**.",
  "The bot asks for the Administrator permission: you can untick it and give it a narrower role.":
    "O bot pede a permissão de Administrador: você pode desmarcá-la e dar a ele um cargo mais limitado.",
  "Try it": "Experimente",
  "In a channel of your server, type:": "Em um canal do seu servidor, digite:",
  "List the commands": "Listar os comandos",
  "Something is missing or wrong? Describe it on [the page of your bot]({url}).":
    "Falta alguma coisa ou algo não está certo? Descreva na [página do seu bot]({url}).",
  "Keep it online day and night": "Deixe o bot online dia e noite",
  "Your computer has to stay on for the bot to answer. A host runs it for you: pick one, their prices are theirs and may change.":
    "Seu computador precisa ficar ligado para o bot responder. Uma hospedagem faz isso por você: escolha uma. Os preços são definidos por elas e podem mudar.",
  "Your bot uses a MySQL database. A VPS is the simplest choice: the database starts with the bot, nothing to set up.":
    "Seu bot usa um banco de dados MySQL. Um VPS é a opção mais simples: o banco inicia junto com o bot, sem nada para configurar.",
  "Close the window from step 2 once the hosted bot is online, otherwise it answers twice.":
    "Feche a janela do passo 2 quando o bot hospedado estiver online; senão, ele vai responder duas vezes.",
  "Update it later": "Atualize depois",
  "**On your computer or server:** download the new zip, extract it in a new folder, then copy the `.env` file and the `data` folder of the old one in it before starting.":
    "**No seu computador ou servidor:** baixe o novo zip, extraia em uma pasta nova e copie para ela o arquivo `.env` e a pasta `data` da antiga antes de iniciar.",
  "**On a host connected to GitHub:** push to GitHub again, the host updates the bot by itself.":
    "**Em uma hospedagem conectada ao GitHub:** envie de novo para o GitHub, e a hospedagem atualiza o bot sozinha.",
  "{count} of {total} steps done, saved in this browser":
    "Passos concluídos: {count} de {total}, salvos neste navegador",
  "Reopen: {title}": "Reabrir: {title}",
  "Mark as done: {title}": "Marcar como concluído: {title}",
  Reopen: "Reabrir",
  "If something goes wrong": "Se algo der errado",
  "The window says that the token is refused":
    "A janela diz que o token foi recusado",
  "The token changes each time you click Reset Token. Reset it once more, copy it at once and paste it in the window.":
    "O token muda a cada clique em Reset Token. Redefina-o mais uma vez, copie na hora e cole na janela.",
  'I read "Used disallowed intents"': 'Aparece "Used disallowed intents"',
  "Turn on the intents of step 1 on the Bot page of the portal, save, then start the bot again.":
    "Ative os intents do passo 1 na página Bot do portal, salve e inicie o bot de novo.",
  "The slash commands do not appear": "Os comandos de barra não aparecem",
  "Wait a minute and restart Discord with Ctrl+R, or Cmd+R on macOS. If they are still missing, invite the bot again with the link of step 3.":
    "Espere um minuto e reinicie o Discord com Ctrl+R, ou Cmd+R no macOS. Se ainda não aparecerem, convide o bot de novo com o link do passo 3.",
  "I do not see the .env file": "Não encontro o arquivo .env",
  "Files starting with a dot are hidden. On macOS press Cmd+Shift+. in the Finder, on Linux press Ctrl+H. On Windows, open it with Notepad.":
    "Arquivos que começam com ponto ficam ocultos. No macOS, pressione Cmd+Shift+. no Finder; no Linux, Ctrl+H. No Windows, abra com o Bloco de Notas.",
  "Another error, or I am stuck": "Outro erro, ou não consigo avançar",
  "Copy the last lines of the window, without the token, and ask on [our Discord server]({url}).":
    "Copie as últimas linhas da janela, sem o token, e pergunte no [nosso servidor do Discord]({url}).",
}
