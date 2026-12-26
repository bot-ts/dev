import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { $ } from "bun"

/**
 * Runs Playwright with a throwaway Postgres: a Docker container, or the empty
 * local database of E2E_DATABASE_URL.
 */
const container = `bot-ts-e2e-${process.pid}`

async function startDatabase() {
  await $`docker run -d --rm --name ${container} --tmpfs /var/lib/postgresql -e POSTGRES_PASSWORD=e2e -p 127.0.0.1::5432 postgres:18-alpine`.quiet()

  for (let attempt = 0; attempt < 60; attempt++) {
    // over TCP: the temporary server of the initialization only has a socket
    const { exitCode } =
      await $`docker exec ${container} pg_isready -h 127.0.0.1 -U postgres`
        .quiet()
        .nothrow()

    if (exitCode === 0) {
      const address = await $`docker port ${container} 5432/tcp`.text()
      return `postgresql://postgres:e2e@${address.trim()}/postgres`
    }

    await Bun.sleep(500)
  }

  throw new Error("The database did not start")
}

// Playwright receives Ctrl+C too, the container is removed once it has exited
process.on("SIGINT", () => {})

let code = 1
const directory = await mkdtemp(join(tmpdir(), "bot-ts-e2e-"))

try {
  const url = process.env.E2E_DATABASE_URL ?? (await startDatabase())
  const { databaseUrl } = await import("./support/env")
  const { writeProject } = await import("./support/project")
  const project = join(directory, "project.json")
  process.env.DATABASE_URL = url
  const env = {
    ...process.env,
    DIRECT_URL: databaseUrl(),
    E2E_PROJECT: project,
  }

  await Promise.all([
    $`bunx prisma migrate deploy`.env(env).quiet(),
    writeProject(project),
  ])
  code = await Bun.spawn(["playwright", "test", ...process.argv.slice(2)], {
    env,
    stdio: ["inherit", "inherit", "inherit"],
  }).exited
} finally {
  await rm(directory, { recursive: true, force: true })
  if (!process.env.E2E_DATABASE_URL) {
    await $`docker rm -f ${container}`.quiet().nothrow()
  }
}

process.exit(code)
