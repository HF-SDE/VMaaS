import Link from "next/link"
import { GalleryVerticalEnd } from "lucide-react"

import { Toaster } from "@/components/ui/sonner"

import { SignOutButton } from "./sign-out-button"

/**
 * Shell for every step between signing in and reaching the application:
 * onboarding, the organization selector and the billing pages.
 *
 * Deliberately outside `(protected)` — these pages are what a user sees when
 * they do *not* yet satisfy the protected layout's requirements, so nesting
 * them there would be circular.
 *
 * Like `(protected)/layout.tsx`, it performs no auth read of its own: each page
 * guards itself, so the shell stays static. It carries the same `Toaster`,
 * though — every step here reports its failures as toasts.
 */
export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <Link
        href="/"
        className="flex items-center gap-2 self-center font-medium"
      >
        <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <GalleryVerticalEnd className="size-4" />
        </div>
        VMaaS
      </Link>
      <div className="w-full max-w-md">{children}</div>
      <SignOutButton />
      <Toaster />
    </div>
  )
}
