"use client"
import { useState } from "react"
import { POLICY_CATEGORIES } from "./policyCategories"
import styles from "./PolicyForm.module.css"

function toDateInput(dateStr) {
  return dateStr ? dateStr.split("T")[0] : ""
}

export default function PolicyForm({ governanceBodyId, policy, onClose, onSaved }) {
  const isEdit = !!policy

  const [name, setName] = useState(policy?.name || "")
  const [category, setCategory] = useState(policy?.category || "")

  // Dates + signatories
  const [approvalDate, setApprovalDate] = useState(toDateInput(policy?.approvalDate))
  const [approvedBy, setApprovedBy] = useState(policy?.approvedBy || "")
  const [withdrawnDate, setWithdrawnDate] = useState(toDateInput(policy?.withdrawnDate))
  const [withdrawnBy, setWithdrawnBy] = useState(policy?.withdrawnBy || "")
  const [revisedDate, setRevisedDate] = useState(toDateInput(policy?.revisedDate))
  const [revisedBy, setRevisedBy] = useState(policy?.revisedBy || "")

  const [file, setFile] = useState(null)
  const [removeExistingFile, setRemoveExistingFile] = useState(false)
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (!name.trim()) return setError("Policy name is required")
    if (!category) return setError("Please select a category")

    setIsSubmitting(true)

    try {
      const fd = new FormData()
      fd.append("governanceBodyId", governanceBodyId)
      fd.append("name", name)
      fd.append("category", category)
      fd.append("approvalDate", approvalDate || "")
      fd.append("approvedBy", approvedBy || "")
      fd.append("withdrawnDate", withdrawnDate || "")
      fd.append("withdrawnBy", withdrawnBy || "")
      fd.append("revisedDate", revisedDate || "")
      fd.append("revisedBy", revisedBy || "")
      if (file) fd.append("policyFile", file)
      if (isEdit && removeExistingFile) fd.append("removeFile", "true")

      const url = isEdit
        ? `/api/governance/policydocument/${policy.id}`
        : "/api/governance/policydocument"
      const method = isEdit ? "PATCH" : "POST"

      const res = await fetch(url, { method, body: fd })
      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        setError(data.error || "Failed to save policy")
        setIsSubmitting(false)
        return
      }

      onSaved?.()
      onClose()
    } catch (err) {
      console.error(err)
      setError("Network error. Please try again.")
      setIsSubmitting(false)
    }
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>{isEdit ? "Edit Policy" : "Add Policy"}</h2>
          <button type="button" className={styles.closeBtn} onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.errorBanner}>{error}</div>}

          {/* ── Identity ── */}
          <div className={styles.field}>
            <label className={styles.label}>
              Policy name <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={styles.input}
              required
              autoFocus
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>
              Policy category <span className={styles.required}>*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={styles.select}
              required
            >
              <option value="">Select…</option>
              {POLICY_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* ── Approval ── */}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Approval</div>
            <div className={styles.row}>
              <div className={styles.field}>
                <label className={styles.label}>Approval date</label>
                <input
                  type="date"
                  value={approvalDate}
                  onChange={(e) => setApprovalDate(e.target.value)}
                  className={styles.input}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Approved by</label>
                <input
                  type="text"
                  value={approvedBy}
                  onChange={(e) => setApprovedBy(e.target.value)}
                  className={styles.input}
                  placeholder="e.g. Board of Directors"
                />
              </div>
            </div>
          </div>

          {/* ── Withdrawal ── */}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Withdrawal</div>
            <div className={styles.row}>
              <div className={styles.field}>
                <label className={styles.label}>Withdrawn date</label>
                <input
                  type="date"
                  value={withdrawnDate}
                  onChange={(e) => setWithdrawnDate(e.target.value)}
                  className={styles.input}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Withdrawn by</label>
                <input
                  type="text"
                  value={withdrawnBy}
                  onChange={(e) => setWithdrawnBy(e.target.value)}
                  className={styles.input}
                  placeholder="e.g. Board resolution"
                />
              </div>
            </div>
          </div>

          {/* ── Revision ── */}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Revision</div>
            <div className={styles.row}>
              <div className={styles.field}>
                <label className={styles.label}>Revised date</label>
                <input
                  type="date"
                  value={revisedDate}
                  onChange={(e) => setRevisedDate(e.target.value)}
                  className={styles.input}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Revised by</label>
                <input
                  type="text"
                  value={revisedBy}
                  onChange={(e) => setRevisedBy(e.target.value)}
                  className={styles.input}
                  placeholder="e.g. Sustainability Committee"
                />
              </div>
            </div>
          </div>

          {/* ── File ── */}
          {isEdit && policy.fileUrl && !removeExistingFile && (
            <div className={styles.existingFile}>
              <span className={styles.fileLabel}>Current file:</span>
              <a href={policy.fileUrl} target="_blank" rel="noopener noreferrer" className={styles.fileLink}>
                {policy.fileName}
              </a>
              <button
                type="button"
                className={styles.removeFileBtn}
                onClick={() => setRemoveExistingFile(true)}
              >
                Remove
              </button>
            </div>
          )}

          {isEdit && removeExistingFile && (
            <div className={styles.warningBanner}>
              The existing file will be removed when you save.
              <button
                type="button"
                className={styles.undoBtn}
                onClick={() => setRemoveExistingFile(false)}
              >
                Undo
              </button>
            </div>
          )}

          <div className={styles.field}>
            <label className={styles.label}>
              Upload policy {isEdit ? "(optional — replaces current)" : ""}
            </label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className={styles.fileInput}
            />
            {file && (
              <div className={styles.fileSelected}>
                📎 {file.name} ({(file.size / 1024).toFixed(1)} KB)
              </div>
            )}
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : isEdit ? "Save Changes" : "Add Policy"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}