import type {
  ApiErrorBody,
  BotElement,
  BotModule,
  BotPatch,
  Caches,
  DbRowDelete,
  DbRows,
  DbRowsQuery,
  DbRowUpdate,
  DbTable,
  ElementPatch,
  ElementType,
  Guild,
  LoginResponse,
  LogLine,
  MeResponse,
  MetricPoint,
  MetricsRange,
  ModuleOperationResponse,
  OkResponse,
  Overview,
  SaasApplyResponse,
  SaasJob,
  SaasModifyResponse,
  SaasStatus,
  UsageStat,
} from "./types"

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? ""

export const apiUrl = (path: string) => `${API_BASE}${path}`

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

let csrf: string | null = null

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  body?: unknown
  accept?: number[]
  redirectOn401?: boolean
}

function redirectToLogin() {
  if (!window.location.pathname.startsWith("/login"))
    window.location.assign("/login/")
}

async function request<T>(path: string, options: RequestOptions = {}) {
  const { method = "GET", body, accept, redirectOn401 = true } = options
  const headers: Record<string, string> = {}

  if (body !== undefined) headers["Content-Type"] = "application/json"

  if (method !== "GET" && path !== "/api/auth/login") {
    if (!csrf) await api.me()
    if (csrf) headers["X-Botts-CSRF"] = csrf
  }

  const response = await fetch(apiUrl(path), {
    method,
    headers,
    credentials: "include",
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  const data: unknown = await response.json().catch(() => null)

  if (!response.ok && !accept?.includes(response.status)) {
    if (response.status === 401 && redirectOn401) {
      csrf = null
      redirectToLogin()
    }

    throw new ApiError(
      response.status,
      (data as ApiErrorBody | null)?.error ??
        `Request failed (${response.status})`,
    )
  }

  return data as T
}

const segment = encodeURIComponent

export const api = {
  async login(token: string) {
    const result = await request<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: { token },
      redirectOn401: false,
    })
    csrf = result.csrf
    return result
  },
  async logout() {
    await request<OkResponse>("/api/auth/logout", { method: "POST" })
    csrf = null
  },
  async me() {
    const result = await request<MeResponse>("/api/auth/me", {
      redirectOn401: false,
    }).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 401)
        return { authenticated: false, csrf: null } satisfies MeResponse
      throw error
    })
    csrf = result.csrf
    return result
  },
  overview: () => request<Overview>("/api/overview"),
  metrics: (range: MetricsRange) =>
    request<MetricPoint[]>(`/api/metrics?range=${range}`),
  stats: () => request<UsageStat[]>("/api/stats"),
  logs: (since?: number) =>
    request<LogLine[]>(`/api/logs${since ? `?since=${since}` : ""}`),
  logStreamUrl: () => apiUrl("/api/logs/stream"),
  caches: () => request<Caches>("/api/caches"),
  elements: () => request<BotElement[]>("/api/elements"),
  patchElement: (type: ElementType, name: string, patch: ElementPatch) =>
    request<unknown>(`/api/elements/${type}/${segment(name)}`, {
      method: "PATCH",
      body: patch,
    }),
  runCron: (name: string) =>
    request<OkResponse>(`/api/elements/cron/${segment(name)}/run`, {
      method: "POST",
    }),
  reloadElements: () =>
    request<OkResponse>("/api/elements/reload", { method: "POST" }),
  guilds: () => request<Guild[]>("/api/guilds"),
  leaveGuild: (id: string) =>
    request<OkResponse>(`/api/guilds/${segment(id)}/leave`, {
      method: "POST",
    }),
  patchBot: (patch: BotPatch) =>
    request<unknown>("/api/bot", { method: "PATCH", body: patch }),
  modules: () => request<BotModule[]>("/api/modules"),
  installModule: (packageName: string) =>
    request<ModuleOperationResponse>("/api/modules/install", {
      method: "POST",
      body: { packageName },
    }),
  removeModule: (name: string) =>
    request<ModuleOperationResponse>(`/api/modules/${segment(name)}`, {
      method: "DELETE",
    }),
  tables: () => request<DbTable[]>("/api/db/tables"),
  rows: (table: string, query: DbRowsQuery) => {
    const params = new URLSearchParams({
      page: String(query.page),
      pageSize: String(query.pageSize),
    })
    if (query.orderBy) params.set("orderBy", query.orderBy)
    return request<DbRows>(`/api/db/tables/${segment(table)}?${params}`)
  },
  updateRow: (table: string, update: DbRowUpdate) =>
    request<OkResponse>(`/api/db/tables/${segment(table)}/rows`, {
      method: "PATCH",
      body: update,
    }),
  deleteRow: (table: string, deletion: DbRowDelete) =>
    request<OkResponse>(`/api/db/tables/${segment(table)}/rows`, {
      method: "DELETE",
      body: deletion,
    }),
  saasStatus: () => request<SaasStatus>("/api/saas/status"),
  async saasConnect() {
    const url = apiUrl("/api/saas/connect")
    // read the refusal here instead of navigating to a JSON error page
    const response = await fetch(url, {
      credentials: "include",
      redirect: "manual",
    })

    if (response.type !== "opaqueredirect") {
      const data: unknown = await response.json().catch(() => null)

      throw new ApiError(
        response.status,
        (data as ApiErrorBody | null)?.error ?? "Unable to connect",
      )
    }

    window.location.assign(url)
  },
  saasModify: (prompt: string) =>
    request<SaasModifyResponse>("/api/saas/modify", {
      method: "POST",
      body: { prompt },
      accept: [402],
    }),
  saasJob: (id: string) => request<SaasJob>(`/api/saas/jobs/${segment(id)}`),
  saasApply: (id: string) =>
    request<SaasApplyResponse>(`/api/saas/jobs/${segment(id)}/apply`, {
      method: "POST",
    }),
}
