import {
  err,
  ok,
  type HttpError,
  type Result,
} from "@vmaas/shared/lib/error-handling"

export type Query = Record<string, string | number | boolean | undefined>

export type HttpOptions<TBody = unknown> = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  query?: Query
  body?: TBody
}

/**
 * `HttpError` plus the backend's own wording for the failure, when it sent one.
 *
 * The backend answers a refusal as `{ error: "..." }`, and for rules only it
 * knows about (the last owner, a role still in use) that string is the only
 * thing that says what went wrong. Anything else in the body (a validation
 * tree, a proxy's HTML page) leaves `message` unset.
 */
export type FetchError = HttpError & { message?: string }

/**
 * Turns a backend response into a `Result`, for `serverFetch` and
 * `clientFetch` alike.
 *
 * A success can have no body at all: a delete answers 204 No Content. That
 * comes back as `undefined` rather than failing on a JSON parse after the
 * write already happened.
 */
export async function readResponse<TResponse>(
  response: Response
): Promise<Result<FetchError, TResponse>> {
  const text = await response.text()

  if (!response.ok) {
    return err({
      reason: response.statusText,
      status: response.status,
      message: errorMessage(text),
    })
  }

  return ok((text ? JSON.parse(text) : undefined) as TResponse)
}

function errorMessage(text: string): string | undefined {
  try {
    const { error } = JSON.parse(text) as { error?: unknown }
    return typeof error === "string" ? error : undefined
  } catch {
    // Not a JSON object, e.g. a gateway's error page.
    return undefined
  }
}

const AUTH_COOKIE = /^(?:__Secure-|__Host-)?better-auth\./
type CookieLike = { name: string; value: string }

export function getAuthCookie(cookies: CookieLike[]): string {
  return cookies
    .filter(({ name }) => AUTH_COOKIE.test(name))
    .map(({ name, value }) => `${name}=${value}`)
    .join("; ")
}
