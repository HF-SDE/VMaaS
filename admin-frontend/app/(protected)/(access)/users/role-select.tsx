"use client"

import { useState } from "react"
import { MembersResponse } from "@/types/responses"
import { TenantRole } from "./page"
import { fetchData } from "@/lib/data/data-fetch"
import { memberWriteErrorMessage } from "./messages"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"

interface RoleSelectProps {
  tenant_roles: TenantRole[]
  member: MembersResponse
}

/**
 * The member's role, saved as soon as another one is picked.
 *
 * Controlled, so a refused change can put the saved role back: left to itself
 * the select would keep showing a role the member does not have.
 */
export function RoleSelect({ tenant_roles, member }: RoleSelectProps) {
  const [roleId, setRoleId] = useState(member.role.id)

  async function handleRoleChange(nextRoleId: string) {
    const selectedRole = tenant_roles.find((role) => role.id === nextRoleId)

    if (!selectedRole) {
      console.error("Selected role not found:", nextRoleId)
      return
    }

    const previousRoleId = roleId
    setRoleId(nextRoleId)

    const [error] = await fetchData(
      `/api/tenants/members/${member.user.id}/role`,
      {
        method: "PUT",
        body: { roleName: selectedRole.name },
      }
    )
    if (error) {
      setRoleId(previousRoleId)
      toast.error(memberWriteErrorMessage(error))
    } else {
      toast.success("Role updated successfully")
    }
  }

  return (
    <Select
      items={tenant_roles.map((role) => ({ value: role.id, label: role.name }))}
      value={roleId}
      onValueChange={(value) => value && handleRoleChange(value)}
    >
      <SelectTrigger
        className="w-45"
        aria-label={`Role for ${member.user.name}`}
      >
        <SelectValue placeholder="Role" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {tenant_roles.map((role) => (
            <SelectItem key={role.id} value={role.id}>
              {role.name}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
