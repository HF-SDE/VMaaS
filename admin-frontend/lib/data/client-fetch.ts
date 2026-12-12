import type { Result } from "@vmaas/shared/lib/error-handling"
import {
  readResponse,
  type FetchError,
  type HttpOptions,
} from "./fetch-helpers"
import { config } from "../config"

export async function clientFetch<TResponse, TBody = unknown>(
  path: string,
  options: HttpOptions<TBody> = {}
): Promise<Result<FetchError, TResponse>> {
  const { method = "GET", query, body } = options

  const url = new URL(path, config.NEXT_PUBLIC_BACKEND_URL)

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value))
      }
    }
  }

  const response = await fetch(url, {
    method,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  return readResponse<TResponse>(response)
}
