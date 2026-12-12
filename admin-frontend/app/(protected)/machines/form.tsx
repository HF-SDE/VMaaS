"use client"

import { useForm } from "@tanstack/react-form"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Loader2 } from "lucide-react"

import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { machineFormSchema } from "@vmaas/shared/schemas"
import { fetchData } from "@/lib/data/data-fetch"
import { trackPriceSync } from "@/lib/price-sync"
import { inheritOptionLabel, type InheritSource } from "@/lib/queue-full-policy"
import type { PricePublishOutcome } from "@vmaas/shared/types/configuration"
import {
  MachineKpis,
  MachineSite,
  MachineUsage,
} from "@vmaas/shared/types/machine"
import type {
  InheritedQueueFullPolicy,
  QueueFullPolicy,
} from "@vmaas/shared/types/queue-full-policy"
import { Machine } from "@prisma"
import { QueueFullPolicyField } from "@/components/queue-full-policy-select"
import { SitePicker } from "@/components/site-picker"
import { machineWriteErrorMessage } from "./messages"

/**
 * What `GET`/`PATCH /api/machines/:id` answer with — the row, the site it stands
 * at, its usage flags, the KPI block the overview cards read, and the
 * queue-full policy the machine follows while its own is `null`. Composed here
 * rather than in `@vmaas/shared/types/machine`, because the `@prisma` alias that
 * `Machine` comes from only exists in this package.
 */
export type MachineDetail = Machine &
  MachineSite &
  MachineUsage &
  MachineKpis &
  InheritedQueueFullPolicy

/** A machine as the list returns it: the row plus its site, no usage flags. */
export type MachineListItem = Machine & MachineSite

/**
 * Mirrors `z.input<typeof machineFormSchema>`. TanStack Form matches
 * the validator's input type against this one invariantly, so every field is
 * required here exactly as it is in the schema.
 *
 * `siteId` is `""` until the picker has a selection — the schema's uuid check is
 * what turns that into the "site is required" message.
 *
 * `queueFullPolicy` is `null` for "use the site's setting", and is sent as
 * such: it is what clears the machine's own value.
 */
export type MachineFormValues = {
  name: string
  siteId: string
  queueFullPolicy: QueueFullPolicy | null
}

/** What "inherit" means for the machine being edited, for the policy
 *  select's inherit option. */
export type MachinePolicyInheritance = {
  /** The machine's site, or the organization when it stands at none. */
  source: InheritSource
  /** What following that level means right now. */
  policy: QueueFullPolicy
}

type MachineFormProps = {
  defaultValues: MachineFormValues
  /** Pre-fills the site picker's input when editing a machine already placed. */
  defaultSiteName?: string
  inheritance: MachinePolicyInheritance
  submitLabel: string
  onCancel: () => void
  /** Resolves to an error message to show, or null when the write succeeded. */
  onSubmit: (values: MachineFormValues) => Promise<string | null>
}

/**
 * The fields shared by creating and editing a machine.
 *
 * It owns validation and the submitting state but not what submitting *does* —
 * the caller passes that in, so one set of fields serves both the new-machine
 * dialog and the edit dialog on a machine's page.
 *
 * `machineFormSchema` is the validator: the edit endpoint accepts partial input,
 * but this form always sends every field, so requiring a name and a site here
 * is what the user should actually be held to.
 *
 * `status` is not a field: the firmware reports it, an admin does not set it.
 */
export function MachineForm({
  defaultValues,
  defaultSiteName,
  inheritance,
  submitLabel,
  onCancel,
  onSubmit,
}: MachineFormProps) {
  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: machineFormSchema,
    },

    onSubmit: async ({ value }) => {
      const message = await onSubmit({
        name: value.name,
        siteId: value.siteId,
        queueFullPolicy: value.queueFullPolicy,
      })
      if (message) toast.error(message)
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
        <form.Field name="name">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid} orientation="vertical">
                <FieldLabel htmlFor={field.name}>Name*</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="text"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="e.g. Canteen machine"
                  autoComplete="off"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        </form.Field>

        {/* The picker holds the site's *name* in its input and hands back the
            row; the field itself only ever stores the id, which is what the
            endpoints take. Clearing the picker writes "" back, so the site
            becomes required again rather than silently keeping the old id. */}
        <form.Field name="siteId">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid} orientation="vertical">
                <FieldLabel htmlFor={field.name}>Site*</FieldLabel>
                <SitePicker
                  id={field.name}
                  name={field.name}
                  defaultValue={defaultSiteName}
                  onSelect={(site) => {
                    field.handleChange(site?.id ?? "")
                    // Picking is this field's equivalent of blurring an input —
                    // without it the error only appears after a submit attempt.
                    field.handleBlur()
                  }}
                />

                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        </form.Field>

        {/* The inherit option names the value it stands for, which belongs to
            the site the machine stands at now. Once another site is picked
            that value is not known here, so the option names the level
            alone until the save has happened. */}
        <form.Subscribe selector={(s) => s.values.siteId}>
          {(siteId) => (
            <form.Field name="queueFullPolicy">
              {(field) => {
                const sameSite = siteId === defaultValues.siteId
                return (
                  <QueueFullPolicyField
                    id={field.name}
                    value={field.state.value}
                    onValueChange={(value) => field.handleChange(value)}
                    inherit={{
                      label: inheritOptionLabel(
                        inheritance.source,
                        sameSite ? inheritance.policy : null
                      ),
                      policy: sameSite ? inheritance.policy : null,
                    }}
                    errors={field.state.meta.errors}
                  />
                )
              }}
            </form.Field>
          )}
        </form.Subscribe>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={() => onCancel()}>
            Cancel
          </Button>
          <form.Subscribe selector={(s) => s.isSubmitting}>
            {(isSubmitting) => (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="animate-spin" />}
                {submitLabel}
              </Button>
            )}
          </form.Subscribe>
        </div>
      </FieldGroup>
    </form>
  )
}

export function EditMachineForm({
  id,
  defaultValues,
  defaultSiteName,
  inheritance,
  onSaved,
  onCancel,
}: {
  id: string
  defaultValues: MachineFormValues
  defaultSiteName?: string
  inheritance: MachinePolicyInheritance
  onSaved: () => void
  onCancel: () => void
}) {
  const router = useRouter()

  return (
    <MachineForm
      defaultValues={defaultValues}
      defaultSiteName={defaultSiteName}
      inheritance={inheritance}
      submitLabel="Save changes"
      onCancel={onCancel}
      onSubmit={async (values) => {
        // Every field goes every time even when only one changed: the endpoint
        // takes a partial body, and a write that names the same site or policy
        // again is a no-op rather than something to detect here.
        const [error, saved] = await fetchData<
          MachineDetail & { publish?: PricePublishOutcome[] }
        >(`/api/machines/${id}`, {
          method: "PATCH",
          body: {
            name: values.name,
            siteId: values.siteId,
            queueFullPolicy: values.queueFullPolicy,
          },
        })

        if (error) return machineWriteErrorMessage(error.status)

        toast.success("Machine saved.")
        // The machine is republished when its policy changed or it moved to
        // another site; empty otherwise.
        trackPriceSync(saved.publish)
        onSaved()
        // This is what makes the open page re-render with the saved values.
        router.refresh()
        return null
      }}
    />
  )
}
