---
description: Run your bot in a container, on your machine or on a server.
---

# Docker

Every project created by the CLI contains a `Dockerfile`, a `.dockerignore` and a `docker-compose.yml`. They are generated for the runtime, the package manager and the database of the project, and written again when you change them with `bot config`.

## Using Docker Compose

Fill the `.env` file, then run this command in the project:

```bash
docker compose up -d --build
```

The bot restarts by itself after a crash or a reboot. Follow its logs with `docker compose logs -f`, and stop it with `docker compose down`.

```yaml
services:
  bot:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: ${BOT_NAME}
    restart: always
    env_file: .env
    volumes:
      - ./data:/app/data
```

* The variables come from the `.env` file, which is never copied into the image.
* The `./data` folder is outside of the container: your SQLite database survives the updates. Back this folder up.
* With PostgreSQL or MySQL, the file also contains the database service (MariaDB for MySQL). The bot joins it through `DB_HOST` and `DB_PORT`, and its data is in `./data/postgres` or `./data/mysql`. Set `DB_USER`, `DB_PASSWORD` and `DB_DATABASE` before the first start. For MySQL, `DB_USER` cannot be `root`.

Run the same command again after each change of the code.

## Using Docker only

```bash
docker build -t my-bot .
docker run -d --restart always --env-file .env -v "$PWD/data:/app/data" my-bot
```

{% hint style="warning" %}
`docker run --env-file` keeps the quotes of the values. Remove them from the `.env` file, or use Docker Compose.
{% endhint %}

## Using a host

Any host able to build a `Dockerfile` can run your bot, as long as it gives:

* a process which always runs ("worker" or "background" service), with one instance and no port;
* the variables of the `.env` file, with `BOT_MODE=production`;
* a persistent disk mounted on `/app/data`, or a PostgreSQL or MySQL server.
