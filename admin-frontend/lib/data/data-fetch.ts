import { clientFetch } from "./client-fetch"
import type { FetchError, HttpOptions } from "./fetch-helpers"
import type { Result } from "@vmaas/shared/lib/error-handling"

export async function fetchData<TResponse, TBody = unknown>(
  path: string,
  options: HttpOptions<TBody> = {}
): Promise<Result<FetchError, TResponse>> {
  if (typeof window === "undefined") {
    const { serverFetch } = await import("./server-fetch")
    return serverFetch<TResponse, TBody>(path, options)
  }

  return clientFetch<TResponse, TBody>(path, options)
}
