"use client"

import { useState } from "react"
import { useForm } from "@tanstack/react-form"
import { Loader2, Lock } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { updateTenantSettingsSchema } from "@vmaas/shared/schemas"
import type { QueueFullPolicy } from "@vmaas/shared/types/queue-full-policy"
import type { UpdateTenantSettingsResponse } from "@vmaas/shared/types/tenants"

import {
  QueueFullPolicyHelp,
  QueueFullPolicySelect,
} from "@/components/queue-full-policy-select"
import { QueueFullPolicySummary } from "@/components/queue-full-policy-summary"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldError, FieldGroup } from "@/components/ui/field"
import { fetchData } from "@/lib/data/data-fetch"
import { trackPriceSync } from "@/lib/price-sync"
import { QUEUE_FULL_POLICY_TITLE } from "@/lib/queue-full-policy"

import { settingsWriteErrorMessage } from "./messages"

/** Mirrors `z.input<typeof updateTenantSettingsSchema.shape.body>`. No `null`:
 *  the organization is the level everything else inherits from. */
type TenantSettingsFormValues = {
  queueFullPolicy: QueueFullPolicy
}

/**
 * The organization's "when the sales queue is full" value.
 *
 * A user with `tenant:manage` (the owner, or a super admin) gets the form;
 * everyone else sees the value read-only. Hiding the form is UI only: the
 * backend refuses the write without the permission either way.
 */
export function QueueFullPolicyCard({
  policy,
  canManage,
}: {
  policy: QueueFullPolicy
  canManage: boolean
}) {
  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>{QUEUE_FULL_POLICY_TITLE}</CardTitle>
        <CardDescription>
          What a machine does when it has been offline so long that its queue of
          unsent sales is full. Sites and machines follow this unless they have
          a setting of their own.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {canManage ? (
          <QueueFullPolicyForm policy={policy} />
        ) : (
          <>
            <QueueFullPolicySummary policy={policy} />
            <p className="mt-2 flex items-center gap-2 text-muted-foreground">
              <Lock className="size-4 shrink-0" />
              Only the organization&apos;s owner can change this.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )
}

function QueueFullPolicyForm({ policy }: { policy: QueueFullPolicy }) {
  const router = useRouter()
  // What the backend holds, so Save is only offered for a real change. Held
  // here rather than read off the prop: the prop only catches up once the
  // refresh below has re-rendered the page.
  const [saved, setSaved] = useState(policy)

  const form = useForm({
    defaultValues: { queueFullPolicy: policy } as TenantSettingsFormValues,
    validators: {
      onSubmit: updateTenantSettingsSchema.shape.body,
    },

    onSubmit: async ({ value }) => {
      const [error, result] = await fetchData<UpdateTenantSettingsResponse>(
        "/api/tenants/settings",
        {
          method: "PATCH",
          body: { queueFullPolicy: value.queueFullPolicy },
        }
      )

      if (error) {
        toast.error(settingsWriteErrorMessage(error.status))
        return
      }

      setSaved(result.queueFullPolicy)
      toast.success("Settings saved.")
      // One outcome per machine that follows the organization's value; empty
      // when nothing needed sending, and then there is nothing more to say.
      trackPriceSync(result.publish)
      router.refresh()
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.Field name="queueFullPolicy">
          {(field) => {
            const isInvalid = !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid} orientation="vertical">
                <QueueFullPolicySelect
                  value={field.state.value}
                  onValueChange={(value) => {
                    // The organization level has no inherit option, so the
                    // select never hands back `null` here.
                    if (value) field.handleChange(value)
                  }}
                  invalid={isInvalid}
                  aria-label={QUEUE_FULL_POLICY_TITLE}
                />
                <QueueFullPolicyHelp value={field.state.value} />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        </form.Field>

        <div className="flex justify-end">
          <form.Subscribe
            selector={(s) => ({
              value: s.values.queueFullPolicy,
              isSubmitting: s.isSubmitting,
            })}
          >
            {({ value, isSubmitting }) => (
              <Button type="submit" disabled={isSubmitting || value === saved}>
                {isSubmitting && <Loader2 className="animate-spin" />}
                Save
              </Button>
            )}
          </form.Subscribe>
        </div>
      </FieldGroup>
    </form>
  )
}
