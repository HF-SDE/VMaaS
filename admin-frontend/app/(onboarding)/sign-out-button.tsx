"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2, LogOut } from "lucide-react"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

/**
 * The way out of onboarding.
 *
 * These pages have no sidebar, so without this a user who signed in with the
 * wrong account — or who is waiting on an owner to pay — had no way to sign out
 * short of typing in the address of the Account page.
 */
export function SignOutButton() {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function signOut() {
    startTransition(async () => {
      const { error } = await authClient.signOut()

      if (error) {
        toast.error("Could not sign out. Please try again.")
        return
      }

      router.push("/login")
      router.refresh()
    })
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="self-center text-muted-foreground"
      onClick={signOut}
      disabled={pending}
    >
      {pending ? <Loader2 className="animate-spin" /> : <LogOut />}
      Sign out
    </Button>
  )
}
