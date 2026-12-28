import { createHash, createHmac, randomUUID } from "node:crypto"
import { APP_URL, SERVICES_PORT, SERVICES_URL, WEBHOOK_SECRET } from "./env"
import { decodeIdentity } from "./identity"

/** Fake Stripe, Brevo, GitHub and Discord, see redirect-services.mjs */

interface Checkout {
  id: string
  customer: string
  mode: string
  price: string
  metadata: Record<string, string>
  successUrl: string
  cancelUrl: string
  status: "open" | "complete" | "expired"
}

interface Repository {
  private: boolean
  size: number
  commits: { message: string; tree: string }[]
  files: Record<string, string>
}

const customers = new Map<string, string>()
const failingUsers = new Set<string>()
const checkouts = new Map<string, Checkout>()
const subscriptions = new Map<string, Record<string, unknown>>()
const refunds = new Map<string, number>()
const invoices = new Map<string, string>()
const emails: { to: { email: string }[]; textContent: string }[] = []
const repositories = new Map<string, Repository>()
const blobs = new Map<string, string>()
const trees = new Map<string, Record<string, string>>()
const commits = new Map<string, { message: string; tree: string }>()

const json = (data: unknown, status = 200) => Response.json(data, { status })

const html = (title: string, body: string) =>
  new Response(
    `<!doctype html><title>${title}</title><h1>${title}</h1>${body}`,
    { headers: { "Content-Type": "text/html" } },
  )

const button = (action: string, label: string) =>
  `<form method="post" action="${action}"><button>${label}</button></form>`

export function signedEvent(type: string, object: unknown, id = randomUUID()) {
  const created = Math.floor(Date.now() / 1000)
  const payload = JSON.stringify({
    id: `evt_${id}`,
    object: "event",
    type,
    created,
    data: { object },
  })
  const signature = createHmac("sha256", WEBHOOK_SECRET)
    .update(`${created}.${payload}`)
    .digest("hex")

  return { payload, header: `t=${created},v1=${signature}` }
}

async function sendEvent(type: string, object: unknown) {
  const { payload, header } = signedEvent(type, object)
  const response = await fetch(`${APP_URL}/app/api/stripe/webhook`, {
    method: "POST",
    headers: { "stripe-signature": header },
    body: payload,
  })

  if (!response.ok) throw new Error(`${type}: ${await response.text()}`)
}

const metadataOf = (form: URLSearchParams) =>
  Object.fromEntries(
    [...form].flatMap(([key, value]) => {
      const name = /^metadata\[(\w+)\]$/.exec(key)?.[1]
      return name ? [[name, value]] : []
    }),
  )

function newSubscription(checkout: Checkout) {
  const now = Math.floor(Date.now() / 1000)
  const subscription = {
    id: `sub_${randomUUID()}`,
    object: "subscription",
    customer: checkout.customer,
    status: "active",
    metadata: checkout.metadata,
    cancel_at_period_end: false,
    cancel_at: null,
    items: {
      data: [
        {
          current_period_start: now - 60,
          current_period_end: now + 30 * 86_400,
        },
      ],
    },
  }

  subscriptions.set(subscription.id, subscription)

  return subscription
}

async function pay(checkout: Checkout) {
  checkout.status = "complete"

  if (checkout.mode === "payment") {
    await sendEvent("checkout.session.completed", {
      id: checkout.id,
      mode: "payment",
      payment_status: "paid",
      amount_total: 100,
      currency: "eur",
      metadata: checkout.metadata,
    })
    return
  }

  const subscription = newSubscription(checkout)

  const invoice = `in_${randomUUID()}`
  invoices.set(invoice, subscription.id)

  await sendEvent("customer.subscription.created", subscription)
  await sendEvent("invoice.paid", {
    id: invoice,
    customer: checkout.customer,
    amount_paid: 500,
    currency: "eur",
    parent: { subscription_details: { subscription: subscription.id } },
  })
}

async function stripe(method: string, path: string, body: string) {
  const form = new URLSearchParams(body)
  const refused = () =>
    json(
      {
        error: { type: "invalid_request_error", message: "Refused by a test" },
      },
      400,
    )

  const [pathname, search] = path.split("?")
  const [, , resource, id] = pathname.split("/")

  if (method === "POST" && resource === "refunds") {
    const intent = form.get("payment_intent") ?? ""
    const order = intent.replace("pi_", "")
    const customer =
      checkouts.get(order)?.customer ??
      subscriptions.get(invoices.get(order) ?? "")?.customer
    if (failingUsers.has(customers.get(String(customer)) ?? "")) {
      return refused()
    }

    refunds.set(order, (refunds.get(order) ?? 0) + 1)
    return json({ id: `re_${randomUUID()}`, object: "refund" })
  }

  if (method === "GET" && resource === "checkout") {
    const session = pathname.split("/")[4]
    if (search?.includes("expand")) {
      const amount_refunded = session.startsWith("cs_refunded") ? 100 : 0
      const latest_charge = { amount_refunded, disputed: false }
      return json({ id: session, payment_intent: { latest_charge } })
    }
    return json({ id: session, payment_intent: `pi_${session}` })
  }

  if (method === "GET" && resource === "balance_transactions") {
    const id = `txn_${randomUUID()}`
    const created = Math.floor(Date.now() / 1000)
    const charge = { reporting_category: "charge", currency: "eur" }
    return json({
      object: "list",
      has_more: false,
      data: [{ id, created, amount: 500, fee: 33, net: 467, ...charge }],
    })
  }

  if (method === "GET" && resource === "subscriptions" && !id) {
    return json({ object: "list", has_more: false, data: [] })
  }

  if (method === "GET" && resource === "invoices") {
    const subscription = invoices.get(id)
    return json({ id, parent: { subscription_details: { subscription } } })
  }

  if (method === "GET" && resource === "invoice_payments") {
    const invoice = new URLSearchParams(search).get("invoice")
    return json({
      object: "list",
      data: [
        {
          payment: { type: "payment_intent", payment_intent: `pi_${invoice}` },
        },
      ],
    })
  }

  if (method === "DELETE" && resource === "subscriptions") {
    const subscription = subscriptions.get(id)
    if (!subscription) return refused()
    subscription.status = "canceled"
    await sendEvent("customer.subscription.deleted", subscription)
    return json(subscription)
  }

  if (method === "GET" && resource === "customers") {
    if (customers.has(id)) return json({ id, object: "customer" })
    const code = "resource_missing"
    return json({ error: { type: "invalid_request_error", code } }, 404)
  }

  if (method === "POST" && path === "/v1/customers") {
    const userId = form.get("metadata[userId]") ?? ""
    if (failingUsers.has(userId)) return refused()

    const id = `cus_${randomUUID()}`
    customers.set(id, userId)
    return json({ id, object: "customer" })
  }

  const customer = form.get("customer") ?? ""
  if (failingUsers.has(customers.get(customer) ?? "")) return refused()

  if (method === "POST" && path === "/v1/checkout/sessions") {
    const id = `cs_${randomUUID()}`
    checkouts.set(id, {
      id,
      customer,
      mode: form.get("mode") ?? "",
      price: form.get("line_items[0][price]") ?? "",
      metadata: metadataOf(form),
      successUrl: form.get("success_url") ?? "",
      cancelUrl: form.get("cancel_url") ?? "",
      status: "open",
    })
    return json({
      id,
      object: "checkout.session",
      url: `${SERVICES_URL}/checkout/${id}`,
    })
  }

  if (method === "DELETE" && path.startsWith("/v1/customers/")) {
    const id = path.replace("/v1/customers/", "")
    const userId = customers.get(id) ?? id.replace("cus_failing_", "")
    if (failingUsers.has(userId)) return refused()

    return customers.delete(id)
      ? json({ id, object: "customer", deleted: true })
      : json(
          {
            error: {
              type: "invalid_request_error",
              code: "resource_missing",
              message: path,
            },
          },
          404,
        )
  }

  const expired = /^\/v1\/checkout\/sessions\/([^/]+)\/expire$/.exec(path)?.[1]
  const checkout = checkouts.get(expired ?? "")

  if (checkout) {
    checkout.status = "expired"
    return json({ id: checkout.id, object: "checkout.session" })
  }

  if (method === "POST" && path === "/v1/billing_portal/sessions") {
    const query = new URLSearchParams({
      customer,
      return_url: form.get("return_url") ?? "",
    })
    return json({
      id: `bps_${randomUUID()}`,
      object: "billing_portal.session",
      url: `${SERVICES_URL}/portal?${query}`,
    })
  }

  const subscription = subscriptions.get(path.replace("/v1/subscriptions/", ""))

  return subscription
    ? json(subscription)
    : json({ error: { type: "invalid_request_error", message: path } }, 404)
}

/** Hosted pages of Stripe */
async function stripePages(method: string, url: URL) {
  const [, page, id, action] = url.pathname.split("/")

  if (page === "portal") {
    const customer = url.searchParams.get("customer") ?? ""
    const returnUrl = url.searchParams.get("return_url") ?? ""

    if (method === "POST") {
      for (const subscription of subscriptions.values()) {
        if (subscription.customer !== customer) continue
        subscription.cancel_at_period_end = true
        await sendEvent("customer.subscription.updated", subscription)
      }
      return Response.redirect(returnUrl, 303)
    }

    return html(
      "Customer portal",
      `${button(`/portal${url.search}`, "Cancel subscription")}<a href="${returnUrl}">Return</a>`,
    )
  }

  const checkout = checkouts.get(id)

  if (page !== "checkout" || !checkout) return undefined
  if (checkout.status !== "open") return html("Checkout expired", "")

  if (action === "pay") {
    await pay(checkout)
    return Response.redirect(checkout.successUrl, 303)
  }

  return html(
    "Checkout",
    `<p>${checkout.price}</p>${button(`/checkout/${id}/pay`, "Pay")}<a href="${checkout.cancelUrl}">Cancel</a>`,
  )
}

const sha = (content: string) =>
  createHash("sha1").update(content).digest("hex")

function commit(
  repository: Repository,
  message: string,
  files: Record<string, string>,
) {
  const tree = sha(JSON.stringify(files))
  const id = sha(message + tree + repository.commits.length)
  trees.set(tree, files)
  commits.set(id, { message, tree })
  repository.commits.push({ message, tree })
  repository.files = files
  return id
}

const heads = new Map<Repository, string>()

function createRepository(
  name: string,
  isPrivate: boolean,
  files: Record<string, string>,
) {
  const repository: Repository = {
    private: isPrivate,
    size: 1,
    commits: [],
    files: {},
  }
  repositories.set(name, repository)
  heads.set(repository, commit(repository, "Initial commit", files))
  return repository
}

function github(method: string, path: string, body: string, token: string) {
  const identity = decodeIdentity(token)

  if (!identity || identity.expired) {
    return json({ message: "Bad credentials" }, 401)
  }

  if (path === "/user") {
    return json({
      id: identity.id,
      login: identity.name,
      name: identity.name,
      email: identity.email,
      avatar_url: null,
    })
  }

  const data = body ? JSON.parse(body) : {}

  if (method === "POST" && path === "/user/repos") {
    createRepository(`${identity.name}/${data.name}`, data.private, {
      "README.md": `# ${data.name}`,
    })
    return json({ default_branch: "main", size: 0 }, 201)
  }

  const [, owner, name, route = ""] =
    /^\/repos\/([^/]+)\/([^/]+)(?:\/(.+))?$/.exec(path) ?? []
  const repository = repositories.get(`${owner}/${name}`)

  if (!repository) return json({ message: "Not Found" }, 404)
  if (!route) return json({ default_branch: "main", size: repository.size })

  if (route === "git/ref/heads/main") {
    return json({ object: { sha: heads.get(repository) } })
  }

  const [, kind, id] = /^git\/(\w+)(?:\/(.+))?$/.exec(route) ?? []

  if (method === "PATCH" && kind === "refs") {
    const target = commits.get(data.sha)
    if (!target) return json({ message: "Unknown commit" }, 422)
    heads.set(repository, data.sha)
    repository.commits.push(target)
    repository.files = trees.get(target.tree) ?? {}
    return json({})
  }

  if (method === "GET" && kind === "commits") {
    return json({ tree: { sha: commits.get(id)?.tree } })
  }

  if (method === "GET" && kind === "trees") {
    return json({
      tree: Object.keys(trees.get(id) ?? {}).map((file) => ({ path: file })),
    })
  }

  if (kind === "blobs") {
    blobs.set(sha(data.content), data.content)
    return json({ sha: sha(data.content) }, 201)
  }

  if (kind === "trees") {
    const files = { ...trees.get(data.base_tree) }
    for (const entry of data.tree) {
      if (entry.sha === null) delete files[entry.path]
      else files[entry.path] = blobs.get(entry.sha) ?? ""
    }
    const id = sha(JSON.stringify(files))
    trees.set(id, files)
    return json({ sha: id }, 201)
  }

  if (kind === "commits") {
    const id = sha(JSON.stringify(data))
    commits.set(id, { message: data.message, tree: data.tree })
    return json({ sha: id }, 201)
  }

  return json({ message: `Not faked: ${method} ${path}` }, 404)
}

/** The authorization code and the access token both are the encoded identity */
function oauthToken(body: string) {
  const code = new URLSearchParams(body).get("code")

  return json({
    access_token: code,
    token_type: "bearer",
    // GitHub separates them with commas
    scope: decodeIdentity(code ?? "")?.scope?.replaceAll(" ", ","),
  })
}

function discord(path: string, body: string, token: string) {
  if (path === "/api/oauth2/token") return oauthToken(body)

  const identity = decodeIdentity(token)
  if (!identity) return json({ message: "401: Unauthorized" }, 401)

  return json({
    id: identity.id,
    username: identity.name,
    global_name: identity.name,
    email: identity.email,
    avatar: null,
    discriminator: "0",
    verified: true,
  })
}

/** State read and changed by the tests */
function control(method: string, path: string, body: string) {
  const data = body ? JSON.parse(body) : {}

  if (path === "/stripe/failing") {
    if (data.recovered) failingUsers.delete(data.userId)
    else failingUsers.add(data.userId)
    return json({})
  }

  if (path.startsWith("/stripe/refunds/")) {
    const count = refunds.get(path.replace("/stripe/refunds/", "")) ?? 0
    return json({ count })
  }

  if (path.startsWith("/emails/")) {
    const to = path.replace("/emails/", "")
    return json(emails.filter((email) => email.to[0].email === to))
  }

  if (path.startsWith("/stripe/checkouts/")) {
    const checkout = checkouts.get(path.replace("/stripe/checkouts/", ""))
    return checkout ? json(checkout) : json({}, 404)
  }

  const name = path.replace("/github/", "")

  if (method === "POST") {
    createRepository(name, true, data.files)
    return json({})
  }

  const repository = repositories.get(name)
  return repository ? json(repository) : json({}, 404)
}

export async function handleRequest(request: Request) {
  const url = new URL(request.url)
  const body = await request.text()
  const [, host] = url.pathname.split("/")
  const path = url.pathname.slice(host.length + 1)
  const token = (request.headers.get("authorization") ?? "").replace(
    /^(Bearer|token) /i,
    "",
  )

  switch (host) {
    case "health":
      return new Response("ok")
    case "control":
      return control(request.method, path, body)
    case "api.brevo.com":
      emails.push(JSON.parse(body))
      return json({ messageId: randomUUID() }, 201)
    case "api.stripe.com":
      return stripe(request.method, path + url.search, body)
    case "api.github.com":
      return github(request.method, path, body, token)
    case "github.com":
      return oauthToken(body)
    case "discord.com":
      return discord(path, body, token)
    default:
      return (
        (await stripePages(request.method, url)) ??
        new Response("Not found", { status: 404 })
      )
  }
}

if (import.meta.main) {
  Bun.serve({
    hostname: "127.0.0.1",
    port: SERVICES_PORT,
    fetch: handleRequest,
  })
}
