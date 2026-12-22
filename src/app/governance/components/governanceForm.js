"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import styles from "./governanceForm.module.css"

const BODY_TYPES = [
  { value: "BOARD", label: "Board" },
  { value: "COMMITTEE", label: "Committee" },
  { value: "INDIVIDUAL", label: "Individual" },
]

export default function GovernanceForm({ onClose, onCreated }) {
  const router = useRouter()
  const [bodyType, setBodyType] = useState("BOARD")
  const [name, setName] = useState("")
  const [establishedDate, setEstablishedDate] = useState("")
  const [establishedBy, setEstablishedBy] = useState("")
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const res = await fetch("api/governance/governancebody", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bodyType,
          name,
          establishedDate: establishedDate || null,
          establishedBy: establishedBy || null,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Failed to create governance unit")
        setIsSubmitting(false)
        return
      }

      // Reset form
      setName("")
      setEstablishedDate("")
      setEstablishedBy("")
      setBodyType("BOARD")

      onCreated?.(data.governanceBody)
      router.refresh()
      onClose()
    } catch (err) {
      console.error(err)
      setError("Network error. Please try again.")
      setIsSubmitting(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="governance-form-title"
      >
        <div className={styles.header}>
          <h2 id="governance-form-title" className={styles.title}>
            Create Governance Unit
          </h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.errorBanner}>{error}</div>}

          <div className={styles.field}>
            <label htmlFor="bodyType" className={styles.label}>
              Body type <span className={styles.required}>*</span>
            </label>
            <select
              id="bodyType"
              value={bodyType}
              onChange={(e) => setBodyType(e.target.value)}
              className={styles.select}
              required
            >
              {BODY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="name" className={styles.label}>
              Name <span className={styles.required}>*</span>
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={styles.input}
              placeholder="e.g. Board of Directors"
              required
              autoFocus
            />
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="establishedDate" className={styles.label}>
                Established date
              </label>
              <input
                id="establishedDate"
                type="date"
                value={establishedDate}
                onChange={(e) => setEstablishedDate(e.target.value)}
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="establishedBy" className={styles.label}>
                Established by
              </label>
              <input
                id="establishedBy"
                type="text"
                value={establishedBy}
                onChange={(e) => setEstablishedBy(e.target.value)}
                className={styles.input}
                placeholder="e.g. Board resolution"
              />
            </div>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating…" : "Create Governance Unit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}