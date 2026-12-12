"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { z } from "zod"

import { cn } from "cn"
import { authClient } from "@/lib/auth-client"
import {
  REDIRECT_PARAM,
  safeRedirectTarget,
  signInPath,
} from "@/lib/auth-redirect"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const loginSchema = z.object({
  email: z.email({ message: "Invalid email address" }),
  // Only that one was entered: whether it is right is the server's to say.
  password: z.string().min(1, { message: "Password is required" }),
})

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const router = useRouter()
  // Set when the user arrived from an invitation link, so signing in returns
  // them to the invitation instead of dropping them on the dashboard.
  const redirectTo = safeRedirectTarget(useSearchParams().get(REDIRECT_PARAM))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const formData = new FormData(e.currentTarget)
    const parsed = loginSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    })

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input")
      return
    }

    setLoading(true)
    const { error } = await authClient.signIn.email(parsed.data)
    setLoading(false)

    if (error) {
      setError(error.message ?? "Could not sign in")
      return
    }

    router.push(redirectTo)
    router.refresh()
  }

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={handleSubmit}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Lets see how your machines are doing today.
          </p>
        </div>

        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="m@example.com"
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input id="password" name="password" type="password" required />
        </Field>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <Field>
          <Button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </Button>
          <FieldDescription className="px-6 text-center">
            Don&apos;t have an account?{" "}
            <a href={signInPath(redirectTo, "/sign-up")}>Sign up</a>
          </FieldDescription>

          <FieldDescription className="items flex flex-col text-center">
            <a
              href="/forgot-password"
              className="text-sm underline-offset-4 hover:underline"
            >
              Forgot your password?
            </a>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
