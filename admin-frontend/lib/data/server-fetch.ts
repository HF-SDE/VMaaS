import type { Result } from "@vmaas/shared/lib/error-handling"
import {
  getAuthCookie,
  readResponse,
  type FetchError,
  type HttpOptions,
} from "./fetch-helpers"
import { cookies } from "next/dist/server/request/cookies"
import { config } from "../config"

export async function serverFetch<TResponse, TBody = unknown>(
  path: string,
  options: HttpOptions<TBody> = {}
): Promise<Result<FetchError, TResponse>> {
  const { method = "GET", query, body } = options

  const url = new URL(path, config.BACKEND_INTERNAL_URL)

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value))
      }
    }
  }

  const store = await cookies()

  const response = await fetch(url, {
    method,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      origin: config.FRONTEND_URL,
      cookie: getAuthCookie(store.getAll()),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  return readResponse<TResponse>(response)
}
