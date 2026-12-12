"use client"

import { useId } from "react"
import { type AnyFieldApi } from "@tanstack/react-form"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { fetchData } from "@/lib/data/data-fetch"
import { trackPriceSync } from "@/lib/price-sync"
import type { PricePublishOutcome } from "@vmaas/shared/types/configuration"
import type {
  InheritedQueueFullPolicy,
  QueueFullPolicy,
} from "@vmaas/shared/types/queue-full-policy"
import { SiteUsage } from "@vmaas/shared/types/site"
import { Site } from "@prisma"
import { siteWriteErrorMessage } from "./messages"
import { SiteStepperForm } from "./stepper-form"

/**
 * What `GET`/`PATCH /api/sites/:id` answer with — the row plus its usage
 * flags and the organization's queue-full policy, which the site follows while
 * its own `queueFullPolicy` is `null`. Composed here rather than in
 * `@vmaas/shared/types/site`, because the `@prisma` alias that `Site` comes
 * from only exists in this package.
 */
export type SiteDetail = Site & SiteUsage & InheritedQueueFullPolicy

/**
 * Mirrors `z.input<typeof createSiteSchema.shape.body>`. TanStack Form matches
 * the validator's input type against this one invariantly, so every field that
 * is optional in the schema has to be optional here too — a required `string`
 * makes the validator below stop type-checking.
 */
export type SiteFormValues = {
  name: string
  addressLine1?: string
  postalCode?: string
  city?: string
  countryCode?: string
  contactName?: string
  contactPhone?: string
  contactEmail?: string
  /**
   * Not typed into a field — the address search writes the pair, and the map
   * reads it. `null` rather than `undefined` is what clears the stored pin on
   * an edit, where an absent key means "leave the column alone".
   */
  latitude?: number | null
  longitude?: number | null
  /** Picked from a select, never typed. `null` is "use the organization's
   *  setting", and is sent as such: on an edit it is what clears the site's
   *  own value. */
  queueFullPolicy?: QueueFullPolicy | null
}

/** Every field blank — what the create dialog starts from. */
export const EMPTY_SITE: SiteFormValues = {
  name: "",
  addressLine1: "",
  postalCode: "",
  city: "",
  countryCode: "",
  contactName: "",
  contactPhone: "",
  contactEmail: "",
  latitude: null,
  longitude: null,
  queueFullPolicy: null,
}

/**
 * A short, meaningless token for a field name — `"contactEmail"` becomes
 * something like `"1f0kq2"`.
 *
 * Chrome classifies a field by its `name` and `id` and largely ignores
 * `autocomplete="off"` once it has decided it is looking at an address form;
 * it then offers to save this site's address into the user's own profile. A
 * name it cannot read gives those heuristics nothing to match. Nothing depends
 * on the real value: the form is submitted through TanStack and `fetchData`,
 * never natively, so these attributes are decoration the browser reads and the
 * app does not.
 */
function scrambleName(name: string): string {
  let hash = 0
  for (let index = 0; index < name.length; index++) {
    hash = (hash * 31 + name.charCodeAt(index)) | 0
  }
  return (hash >>> 0).toString(36)
}

/**
 * One labelled text input, bound to a TanStack field.
 *
 * Typed as `AnyFieldApi` rather than the exact field type: the nine fields
 * below differ only in their name and label, and spelling out each generic
 * would be nine near-identical signatures for no extra safety — `form.Field`
 * has already checked the name against `SiteFormValues` by the time this runs.
 */
export function TextField({
  field,
  label,
  placeholder,
  type = "text",
  inputMode,
}: {
  field: AnyFieldApi
  label: string
  placeholder?: string
  type?: string
  /** Picks the touch keyboard without `type="email"` / `type="tel"`, which are
   *  the strongest autofill hints a field can carry. */
  inputMode?: React.ComponentProps<"input">["inputMode"]
}) {
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  // The `useId` half differs per mounted dialog, so the same field is not even
  // consistently named across visits for a heuristic to learn from.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "")
  const domId = `f${uid}${scrambleName(field.name)}`

  return (
    <Field data-invalid={isInvalid} orientation="vertical">
      <FieldLabel htmlFor={domId}>{label}</FieldLabel>
      <Input
        id={domId}
        name={domId}
        type={type}
        inputMode={inputMode}
        // The schema leaves optional fields as `string | undefined`, and an
        // undefined `value` would make this an uncontrolled input.
        value={field.state.value ?? ""}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        aria-invalid={isInvalid}
        placeholder={placeholder}
        autoComplete="off"
        // Honoured by 1Password and LastPass respectively; both otherwise put
        // an inline icon on anything that looks like a contact field.
        data-1p-ignore=""
        data-lpignore="true"
      />
      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}

/**
 * Creating a site.
 *
 * `createSiteSchema.shape.body` is what the stepper validates against, which is
 * also what this endpoint parses. Everything but the name stays optional — the
 * columns are nullable, so a site can be created from a name alone and filled
 * in later.
 */
export function CreateSiteForm({
  organizationPolicy,
  triggerCloseDialog,
}: {
  /** What "use the organization's setting" means right now, or `null` when
   *  it could not be read. */
  organizationPolicy: QueueFullPolicy | null
  triggerCloseDialog: () => void
}) {
  const router = useRouter()

  return (
    <SiteStepperForm
      defaultValues={EMPTY_SITE}
      inheritedPolicy={organizationPolicy}
      submitLabel="Create site"
      onCancel={triggerCloseDialog}
      onSubmit={async (values) => {
        const [error, site] = await fetchData<Site>("/api/sites", {
          method: "POST",
          body: values,
        })

        // Branching on error.status, not error.reason: `reason` is only the
        // HTTP status text (see claim-form.tsx). The page's write gate only
        // hides the trigger (it does not redirect), so a 403 here means the
        // backend itself denied the write. Nothing else redirects for it, so do
        // it here rather than leave the button silent.
        if (error) {
          if (error.status === 403) {
            router.push(
              "/forbidden?reason=" +
                encodeURIComponent(
                  "You do not have permission to create sites."
                )
            )
          } else if (error.status === 401) {
            router.push("/login")
          } else {
            // POST /api/sites answers neither 404 nor 409.
            toast.error(siteWriteErrorMessage(error.status))
          }
        } else {
          triggerCloseDialog()
          router.push("/sites/" + site.id)
        }
        return null
      }}
    />
  )
}

/**
 * Editing a site, through the same stepper as creating one.
 *
 * The edit endpoint accepts partial input, but this form always sends every
 * field, so holding the user to a non-empty name is right on both sides.
 */
export function EditSiteForm({
  id,
  defaultValues,
  inheritedPolicy,
  onSaved,
  onCancel,
}: {
  id: string
  /** Includes the site's stored coordinates, so the map opens on the existing
   *  pin rather than waiting for the user to pick a new address. */
  defaultValues: SiteFormValues
  /** The organization's value, which the site follows while it has none. */
  inheritedPolicy: QueueFullPolicy
  onSaved: () => void
  onCancel: () => void
}) {
  const router = useRouter()

  return (
    <SiteStepperForm
      defaultValues={defaultValues}
      inheritedPolicy={inheritedPolicy}
      submitLabel="Save changes"
      onCancel={onCancel}
      onSubmit={async (values) => {
        // The policy goes every time like the other fields. Sending the value
        // already stored is not a change, so an address edit does not
        // republish the site's machines.
        const [error, saved] = await fetchData<
          SiteDetail & { publish?: PricePublishOutcome[] }
        >(`/api/sites/${id}`, {
          method: "PATCH",
          body: values,
        })

        if (error) return siteWriteErrorMessage(error.status)

        toast.success("Site saved.")
        // One outcome per machine at the site that follows its policy; empty
        // unless the policy changed.
        trackPriceSync(saved.publish)
        onSaved()
        // This is what makes the open page re-render with the saved values.
        router.refresh()
        return null
      }}
    />
  )
}
