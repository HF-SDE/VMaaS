"use client"

import { QUEUE_FULL_POLICIES } from "@vmaas/shared/types/queue-full-policy"
import type { QueueFullPolicy } from "@vmaas/shared/types/queue-full-policy"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  INHERIT,
  QUEUE_FULL_POLICY_APPLIES,
  QUEUE_FULL_POLICY_HELP,
  QUEUE_FULL_POLICY_LABEL,
  QUEUE_FULL_POLICY_TITLE,
  choiceToPolicy,
  policyToChoice,
} from "@/lib/queue-full-policy"

/** The inherit option: its text, and the value it stands for right now
 *  (`null` when that is not known). */
export type QueueFullPolicyInherit = {
  label: string
  policy: QueueFullPolicy | null
}

type QueueFullPolicySelectProps = {
  id?: string
  value: QueueFullPolicy | null
  onValueChange: (value: QueueFullPolicy | null) => void
  /** Leave out at the organization level, which always has a value of its
   *  own; a site or a machine passes it, and `null` then means inherit. */
  inherit?: QueueFullPolicyInherit
  disabled?: boolean
  invalid?: boolean
  /** For a select with no `<FieldLabel>` pointing at it. */
  "aria-label"?: string
}

/**
 * The choice itself, for any of the three levels. The inherit option is the
 * select's own `"inherit"` value; it never leaves this component, which hands
 * the caller `null` instead (see `choiceToPolicy`).
 */
export function QueueFullPolicySelect({
  id,
  value,
  onValueChange,
  inherit,
  disabled,
  invalid,
  "aria-label": ariaLabel,
}: QueueFullPolicySelectProps) {
  const items = [
    ...(inherit ? [{ value: INHERIT, label: inherit.label }] : []),
    ...QUEUE_FULL_POLICIES.map((policy) => ({
      value: policy,
      label: QUEUE_FULL_POLICY_LABEL[policy],
    })),
  ]

  return (
    <Select
      items={items}
      value={policyToChoice(value)}
      onValueChange={(choice) => {
        // A single select cannot be cleared, so `null` never arrives here.
        if (choice !== null) onValueChange(choiceToPolicy(choice))
      }}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        className="w-full"
        aria-invalid={invalid}
        aria-label={ariaLabel}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

/**
 * What the chosen value does, and when it matters at all. For the inherit
 * option it describes the inherited value, when that is known.
 */
export function QueueFullPolicyHelp({
  value,
  inherit,
}: {
  value: QueueFullPolicy | null
  inherit?: QueueFullPolicyInherit
}) {
  const effective = value ?? inherit?.policy ?? null

  return (
    <>
      {effective && (
        <FieldDescription>{QUEUE_FULL_POLICY_HELP[effective]}</FieldDescription>
      )}
      <FieldDescription>{QUEUE_FULL_POLICY_APPLIES}</FieldDescription>
    </>
  )
}

/** The labelled field the site and machine forms use. */
export function QueueFullPolicyField({
  id,
  value,
  onValueChange,
  inherit,
  disabled,
  errors,
}: Omit<QueueFullPolicySelectProps, "invalid" | "aria-label"> & {
  id: string
  /** The field's validation errors; the select only offers valid values, so
   *  these are not expected, but a form should never swallow one. */
  errors?: Array<{ message?: string } | undefined>
}) {
  const isInvalid = Boolean(errors?.length)

  return (
    <Field data-invalid={isInvalid} orientation="vertical">
      <FieldLabel htmlFor={id}>{QUEUE_FULL_POLICY_TITLE}</FieldLabel>
      <QueueFullPolicySelect
        id={id}
        value={value}
        onValueChange={onValueChange}
        inherit={inherit}
        disabled={disabled}
        invalid={isInvalid}
      />
      <QueueFullPolicyHelp value={value} inherit={inherit} />
      {isInvalid && <FieldError errors={errors} />}
    </Field>
  )
}
