import type http from "node:http"

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = "HttpError"
  }
}

export class Reply {
  constructor(
    readonly status: number,
    readonly body?: unknown,
    readonly headers: Record<string, string> = {},
  ) {}
}

export interface Context {
  req: http.IncomingMessage
  res: http.ServerResponse
  params: Record<string, string>
  query: URLSearchParams
  session: { id: string; csrf: string } | null
  body<T extends object = Record<string, unknown>>(maxSize?: number): Promise<T>
}

export interface Route {
  method: "GET" | "POST" | "PATCH" | "DELETE"
  path: string
  /** accessible without session */
  public?: boolean
  /**
   * Returns the JSON body of the response, a Reply, or nothing if the handler
   * writes the response by itself
   */
  handler: (context: Context) => unknown
}

export function toJSON(value: unknown): string {
  return JSON.stringify(value, (_key, item) => {
    if (typeof item === "bigint") return item.toString()
    if (item?.type === "Buffer" && Array.isArray(item.data))
      return `<binary ${item.data.length} bytes>`
    return item
  })
}

export function readBody(
  req: http.IncomingMessage,
  maxSize: number,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0

    req.on("data", (chunk: Buffer) => {
      size += chunk.length
      if (size <= maxSize) chunks.push(chunk)
    })
    req.on("end", () => {
      if (size > maxSize) reject(new HttpError(413, "Request body too large"))
      else resolve(Buffer.concat(chunks).toString("utf-8"))
    })
    req.on("error", reject)
  })
}
