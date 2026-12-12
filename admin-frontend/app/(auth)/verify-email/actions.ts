"use server"

import { authClient } from "@/lib/auth-client"

export async function resendVerificationEmail(
  email: string
): Promise<string | null> {
  try {
    const { error } = await authClient.sendVerificationEmail({
      email,
      callbackURL: "/",
    })
    if (error) {
      return error.message ?? "Something went wrong. Please try again."
    }
    return null
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : "Something went wrong. Please try again."
    return message
  }
}
