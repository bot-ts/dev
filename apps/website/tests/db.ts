import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { PGlite } from "@electric-sql/pglite"
import { PrismaPGlite } from "pglite-prisma-adapter"
import { PrismaClient } from "@/lib/generated/prisma/client"

const migrations = path.join(import.meta.dirname, "../prisma/migrations")

/** In memory Postgres with the real migrations applied */
export async function createTestDatabase() {
  const pglite = new PGlite()

  for (const name of readdirSync(migrations).sort()) {
    if (name.endsWith(".toml")) continue

    await pglite.exec(
      readFileSync(path.join(migrations, name, "migration.sql"), "utf8"),
    )
  }

  const db = new PrismaClient({ adapter: new PrismaPGlite(pglite) })

  return {
    db,
    async close() {
      await db.$disconnect()
      await pglite.close()
    },
  }
}

export const createUser = (db: PrismaClient, name = "Ada") =>
  db.user.create({ data: { name } })

export function subscribe(
  db: PrismaClient,
  userId: string,
  start = new Date(Date.now() - 86_400_000),
  end = new Date(Date.now() + 29 * 86_400_000),
  status = "active",
) {
  return db.subscription.create({
    data: {
      userId,
      status,
      stripeSubscriptionId: `sub_${crypto.randomUUID()}`,
      currentPeriodStart: start,
      currentPeriodEnd: end,
      lastEventAt: start,
    },
  })
}
