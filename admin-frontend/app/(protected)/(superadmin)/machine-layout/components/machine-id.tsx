"use client"

import { useEffect, useState } from "react"
import { Check, Copy } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

/**
 * The machine's id, with a copy button. The main controller's config.json
 * needs it as `machine_id` before the machine ships, and nothing else on the
 * page shows it.
 */
export function MachineId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false)

  // Reverting the tick is what makes the button say "Copy" again; without it a
  // second copy looks like nothing happened.
  useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timeout)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(id)
      setCopied(true)
    } catch {
      // A denied clipboard permission, or an insecure origin. The id is on
      // screen either way, so this is worth a word but not an error state.
      toast.error("Could not copy. Read the machine ID off the screen instead.")
    }
  }

  return (
    <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      Machine ID: <span className="font-mono break-all">{id}</span>
      <Button type="button" variant="outline" size="xs" onClick={copy}>
        {copied ? <Check /> : <Copy />}
        {copied ? "Copied" : "Copy"}
      </Button>
    </p>
  )
}
