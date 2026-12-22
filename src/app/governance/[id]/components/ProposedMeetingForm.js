"use client"
import { useState } from "react"
import styles from "./ProposedMeetingForm.module.css"

function emptyRow() {
  return { proposedDate: "", location: "", time: "" }
}

export default function ProposedMeetingForm({ governanceBodyId, onClose, onCreated }) {
  const [rows, setRows] = useState([emptyRow()])
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateRow(index, field, value) {
    setRows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, [field]: value } : r))
    )
  }

  function addRow() {
    setRows((prev) => [...prev, emptyRow()])
  }

  function removeRow(index) {
    setRows((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (rows.length === 0) {
      setError("Add at least one meeting")
      return
    }
    if (rows.some((r) => !r.proposedDate)) {
      setError("Each row needs a proposed date")
      return
    }

    setIsSubmitting(true)

    try {
      const res = await fetch("/api/governance/proposedmeeting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ governanceBodyId, meetings: rows }),
      })
      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        setError(data.error || "Failed to save meetings")
        setIsSubmitting(false)
        return
      }

      onCreated?.()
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
      >
        <div className={styles.header}>
          <h2 className={styles.title}>Add Proposed Meetings</h2>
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

          <div className={styles.rows}>
            {rows.map((row, index) => (
              <div key={index} className={styles.row}>
                <div className={styles.rowFields}>
                  <div className={styles.field}>
                    <label className={styles.label}>
                      Proposed date <span className={styles.required}>*</span>
                    </label>
                    <input
                      type="date"
                      value={row.proposedDate}
                      onChange={(e) =>
                        updateRow(index, "proposedDate", e.target.value)
                      }
                      className={styles.input}
                      required
                    />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Location</label>
                    <input
                      type="text"
                      value={row.location}
                      onChange={(e) =>
                        updateRow(index, "location", e.target.value)
                      }
                      className={styles.input}
                      placeholder="e.g. Boardroom"
                    />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Time</label>
                    <input
                      type="time"
                      value={row.time}
                      onChange={(e) => updateRow(index, "time", e.target.value)}
                      className={styles.input}
                    />
                  </div>
                </div>
                {rows.length > 1 && (
                  <button
                    type="button"
                    className={styles.removeRowBtn}
                    onClick={() => removeRow(index)}
                    aria-label="Remove row"
                    title="Remove"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            className={styles.addRowBtn}
            onClick={addRow}
          >
            + Add another meeting
          </button>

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
              {isSubmitting ? "Saving…" : "Save Proposed Meetings"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}