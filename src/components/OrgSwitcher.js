"use client"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import styles from "./OrgSwitcher.module.css"

export default function OrgSwitcher() {
  const { data: session, update } = useSession()
  const router = useRouter()
  const [isSwitching, setIsSwitching] = useState(false)

  const orgs = session?.user?.organizations || []
  const current = session?.user?.currentOrganization

  async function handleSwitch(e) {
    const nextId = e.target.value
    if (nextId === current?.id) return

    setIsSwitching(true)

    // Persist in DB (backup for next login)
    await fetch("/api/organizations/switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organizationId: nextId }),
    })

    // Update the session JWT so all subsequent requests use the new org.
    await update({ currentOrganizationId: nextId })

    router.refresh()
    setIsSwitching(false)
  }

  if (orgs.length <= 1) return null

  return (
    <div className={styles.wrapper}>
      <label className={styles.label}>Organization</label>
      <select
        className={styles.select}
        value={current?.id || ""}
        onChange={handleSwitch}
        disabled={isSwitching}
      >
        {orgs.map((org) => (
          <option key={org.id} value={org.id}>
            {org.name} ({org.role})
          </option>
        ))}
      </select>
    </div>
  )
}