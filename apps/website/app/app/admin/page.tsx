import { ChevronLeft, ChevronRight } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { DailyChart } from "@/components/admin/DailyChart"
import {
  Check,
  DataTable,
  Ranking,
  Section,
  Tile,
} from "@/components/admin/parts"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { monthOf, parseMonth, shiftMonth, TIME_ZONE } from "@/lib/admin/month"
import { readReport } from "@/lib/admin/report"
import { type Revenue, readRevenue } from "@/lib/admin/revenue"
import { DEFAULT_MODEL } from "@/lib/ai/gateway"
import { money, paymentLabel } from "@/lib/billing/receipt"
import { getStripe } from "@/lib/billing/stripe"
import { translator } from "@/lib/i18n"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/session"

export const metadata: Metadata = { title: "Admin" }

const t = translator("fr")
const count = (value: number) => value.toLocaleString("fr")
const euros = (cents: number) => money(cents, "eur", "fr")
const when = (value: Date) =>
  new Intl.DateTimeFormat("fr", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: TIME_ZONE,
  }).format(value)
const size = (bytes: number) =>
  bytes < 1024 ** 2
    ? `${count(Math.round(bytes / 1024))} Ko`
    : `${(bytes / 1024 ** 2).toLocaleString("fr", { maximumFractionDigits: 1 })} Mo`
const duration = (ms: number) =>
  ms < 60_000
    ? `${Math.round(ms / 1000)} s`
    : `${Math.floor(ms / 60_000)} min ${Math.round((ms % 60_000) / 1000)} s`
const monthLabel = (id: string) =>
  new Intl.DateTimeFormat("fr", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${id}-01`))

const statuses: Record<string, string> = {
  awaiting_payment: "À payer",
  queued: "En attente",
  running: "En cours",
  done: "Terminée",
  failed: "Échouée",
}
const sources: Record<string, string> = {
  direct: "Accès direct ou inconnu",
  other: "Autres",
}

async function loadRevenue(month: ReturnType<typeof parseMonth>) {
  try {
    return await readRevenue(getStripe(), month)
  } catch (error) {
    console.error(`Admin: ${error instanceof Error ? error.name : "Stripe"}`)
    return null
  }
}

function RevenueSection({ revenue }: { revenue: Revenue | null }) {
  if (!revenue) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          Stripe ne répond pas ou n’est pas configuré : le revenu est inconnu.
        </AlertDescription>
      </Alert>
    )
  }

  const { month, total } = revenue
  const costs = (part: typeof month) =>
    `Encaissé ${euros(part.gross)}, frais ${euros(part.fees)}, remboursé ou contesté ${euros(part.returned)}`

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile
          label="Net du mois"
          value={euros(month.net)}
          note={costs(month)}
        />
        <Tile
          label="Net depuis le début"
          value={euros(total.net)}
          note={costs(total)}
        />
        <Tile
          label="Paiements du mois"
          value={count(month.payments)}
          note={`${count(total.payments)} depuis le début`}
        />
        <Tile
          label="Abonnés Pro aujourd’hui"
          value={count(revenue.subscribers)}
          note={`${euros(revenue.recurring)} par mois, ${count(revenue.ending)} en cours d’arrêt`}
        />
      </div>
      {revenue.truncated && (
        <p className="text-sm text-muted-foreground">
          Seules les 10 000 dernières opérations sont comptées.
        </p>
      )}
      <DailyChart
        title="Encaissements par jour"
        days={revenue.days}
        format="euros"
      />
    </>
  )
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string | string[] }>
}) {
  await requireAdmin()

  const month = parseMonth((await searchParams).month)
  const [report, revenue] = await Promise.all([
    readReport(prisma, month),
    loadRevenue(month),
  ])
  const { health, activity, audience, tables, recent } = report
  const signups = activity.signups.reduce((sum, { value }) => sum + value, 0)
  const views = audience.views.reduce((sum, { value }) => sum + value, 0)
  const isCurrent = month.id === monthOf(new Date())
  const live = /^[rs]k_live_/.test(process.env.STRIPE_SECRET_KEY ?? "")
  const emails = Boolean(process.env.BREVO_API_KEY && process.env.EMAIL_FROM)

  return (
    <div lang="fr" className="space-y-10">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Tableau de bord
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Lecture seule. Jours et mois à l’heure de Paris.
          </p>
        </div>
        <nav aria-label="Mois" className="flex items-center gap-2">
          <Button asChild variant="outline" size="icon">
            <Link
              href={`/app/admin?month=${shiftMonth(month.id, -1)}`}
              aria-label="Mois précédent"
            >
              <ChevronLeft className="size-4" />
            </Link>
          </Button>
          <span className="min-w-36 text-center font-medium capitalize">
            {monthLabel(month.id)}
          </span>
          {isCurrent ? (
            <Button
              variant="outline"
              size="icon"
              disabled
              aria-label="Mois suivant"
            >
              <ChevronRight className="size-4" />
            </Button>
          ) : (
            <Button asChild variant="outline" size="icon">
              <Link
                href={`/app/admin?month=${shiftMonth(month.id, 1)}`}
                aria-label="Mois suivant"
              >
                <ChevronRight className="size-4" />
              </Link>
            </Button>
          )}
        </nav>
      </div>

      <Section title="État du service, maintenant">
        <ul className="grid overflow-hidden rounded-2xl border bg-card py-2 lg:grid-cols-2">
          <Check
            label="Stripe"
            value={
              revenue
                ? live
                  ? "Répond, mode réel"
                  : "Répond, mode test"
                : "Indisponible"
            }
            ok={Boolean(revenue && live)}
          />
          <Check
            label="Dernier événement reçu de Stripe"
            value={
              health.lastStripeEvent ? when(health.lastStripeEvent) : "Aucun"
            }
          />
          <Check
            label="E-mails"
            value={emails ? "Configurés" : "Non configurés"}
            ok={emails}
          />
          <Check
            label="Commandes sans confirmation envoyée"
            value={count(health.unconfirmed)}
            ok={health.unconfirmed === 0}
          />
          <Check
            label="Générations des dernières 24 h"
            value={`${count(health.done)} réussies, ${count(health.failed)} échouées`}
            ok={health.failed === 0 || health.failed < health.done}
          />
          <Check
            label="Générations bloquées"
            value={count(health.stuck + health.waiting)}
            ok={health.stuck + health.waiting === 0}
          />
          <Check
            label="Remboursements à faire"
            value={count(health.refundsDue)}
            ok={health.refundsDue === 0}
          />
          <Check
            label="Questions posées à Bit aujourd’hui"
            value={count(health.questions)}
          />
          <Check
            label="Modèle d’IA"
            value={process.env.AI_MODEL || DEFAULT_MODEL}
          />
          <Check
            label="Version en ligne"
            value={
              process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "Hors Vercel"
            }
          />
        </ul>
      </Section>

      <Section title="Revenu">
        <RevenueSection revenue={revenue} />
      </Section>

      <Section title="Activité du mois">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Tile
            label="Bots créés"
            value={count(activity.created)}
            note={`${count(activity.modified)} modifications`}
          />
          <Tile label="Générations échouées" value={count(activity.failed)} />
          <Tile
            label="Durée médiane"
            value={
              activity.duration === null ? "–" : duration(activity.duration)
            }
            note="D’une génération réussie"
          />
          <Tile
            label="Tokens d’IA"
            value={activity.tokens.toLocaleString("fr", {
              notation: "compact",
              maximumFractionDigits: 1,
            })}
            note="Lus et écrits, sans l’assistant Bit"
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <DailyChart title="Inscriptions par jour" days={activity.signups} />
          <DailyChart
            title="Générations par jour"
            days={activity.generations}
          />
        </div>
      </Section>

      <Section title="Audience du mois">
        <div className="grid gap-4 sm:grid-cols-3">
          <Tile
            label="Visites"
            value={count(audience.visits)}
            note="Arrivées sur le site, pas des personnes uniques"
          />
          <Tile label="Pages vues" value={count(views)} />
          <Tile
            label="Inscriptions pour 100 visites"
            value={
              audience.visits
                ? ((signups / audience.visits) * 100).toLocaleString("fr", {
                    maximumFractionDigits: 1,
                  })
                : "–"
            }
            note={`${count(signups)} inscriptions`}
          />
        </div>
        <DailyChart title="Pages vues par jour" days={audience.views} />
        <div className="grid gap-4 lg:grid-cols-2">
          <Ranking title="Pages les plus vues" rows={audience.pages} />
          <Ranking
            title="Provenance des visites"
            rows={audience.sources.map(({ name, value }) => ({
              name: sources[name] ?? name,
              value,
            }))}
          />
        </div>
      </Section>

      <Section title="Données en base">
        <Tabs defaultValue="tables">
          <div className="overflow-x-auto">
            <TabsList>
              <TabsTrigger value="tables">Tables</TabsTrigger>
              <TabsTrigger value="users">Utilisateurs</TabsTrigger>
              <TabsTrigger value="bots">Bots</TabsTrigger>
              <TabsTrigger value="jobs">Générations</TabsTrigger>
              <TabsTrigger value="payments">Paiements</TabsTrigger>
            </TabsList>
          </div>
          <div className="mt-4 overflow-hidden rounded-2xl border bg-card">
            <TabsContent value="tables" className="mt-0">
              <DataTable
                columns={["Table", "Lignes", "Taille"]}
                rows={tables.map(({ name, rows, bytes }) => ({
                  id: name,
                  cells: [name, count(rows), size(bytes)],
                }))}
              />
            </TabsContent>
            <TabsContent value="users" className="mt-0">
              <DataTable
                columns={[
                  "Nom",
                  "Inscription",
                  "Connexion",
                  "Bots",
                  "Demandes",
                  "Paiements",
                ]}
                rows={recent.users.map((user) => ({
                  id: user.id,
                  cells: [
                    user.name ?? "–",
                    when(user.createdAt),
                    user.accounts.map(({ provider }) => provider).join(", "),
                    count(user._count.bots),
                    count(user._count.jobs),
                    count(user._count.payments),
                  ],
                }))}
              />
            </TabsContent>
            <TabsContent value="bots" className="mt-0">
              <DataTable
                columns={[
                  "Nom",
                  "Utilisateur",
                  "Création",
                  "Moteur",
                  "Base",
                  "Fichiers",
                  "Versions",
                ]}
                rows={recent.bots.map((bot) => ({
                  id: bot.id,
                  cells: [
                    bot.name,
                    bot.user.name ?? "–",
                    when(bot.createdAt),
                    bot.runtime,
                    bot.database ?? "–",
                    count(bot._count.files),
                    count(bot._count.revisions),
                  ],
                }))}
              />
            </TabsContent>
            <TabsContent value="jobs" className="mt-0">
              <DataTable
                columns={[
                  "Date",
                  "Utilisateur",
                  "Type",
                  "État",
                  "Facturation",
                  "Durée",
                  "Tokens",
                  "Erreur",
                ]}
                rows={recent.jobs.map((job) => ({
                  id: job.id,
                  cells: [
                    when(job.createdAt),
                    job.user.name ?? "–",
                    job.type === "create" ? "Création" : "Modification",
                    statuses[job.status],
                    job.billing === "payment" ? "À l’unité" : "Pro",
                    job.startedAt && job.finishedAt
                      ? duration(
                          job.finishedAt.getTime() - job.startedAt.getTime(),
                        )
                      : "–",
                    count(job.inputTokens + job.outputTokens),
                    job.error ?? "–",
                  ],
                }))}
              />
            </TabsContent>
            <TabsContent value="payments" className="mt-0">
              <DataTable
                columns={[
                  "Date",
                  "Utilisateur",
                  "Achat",
                  "Montant",
                  "Remboursé",
                ]}
                rows={recent.payments.map((payment) => ({
                  id: payment.id,
                  cells: [
                    when(payment.createdAt),
                    payment.user?.name ?? "Compte supprimé",
                    paymentLabel(payment, t),
                    money(payment.amount, payment.currency, "fr"),
                    payment.refundedAt
                      ? money(
                          payment.refundedAmount ?? payment.amount,
                          payment.currency,
                          "fr",
                        )
                      : "–",
                  ],
                }))}
              />
            </TabsContent>
          </div>
        </Tabs>
        <p className="text-sm text-muted-foreground">
          Les 20 lignes les plus récentes, tous mois confondus. Les e-mails, les
          descriptions, les fichiers et les jetons ne sont pas affichés. Les
          paiements faits en mode test avant l’ouverture peuvent apparaître ici,
          mais pas dans le revenu.
        </p>
      </Section>
    </div>
  )
}
