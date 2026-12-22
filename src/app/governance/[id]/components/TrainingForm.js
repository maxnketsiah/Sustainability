"use client"
import { useState, useEffect } from "react"
import styles from "./TrainingForm.module.css"

function toDateInput(dateStr) {
  return dateStr ? dateStr.split("T")[0] : ""
}

export default function TrainingForm({ governanceBodyId, training, onClose, onSaved }) {
  const isEdit = !!training

  const [trainingDate, setTrainingDate] = useState(toDateInput(training?.trainingDate))
  const [durationHours, setDurationHours] = useState(training?.durationHours ?? "")
  const [topic, setTopic] = useState(training?.topic || "")
  const [description, setDescription] = useState(training?.description || "")
  const [organizedBy, setOrganizedBy] = useState(training?.organizedBy || "")
  const [facilitatorName, setFacilitatorName] = useState(training?.facilitatorName || "")
  const [facilitatorCredential, setFacilitatorCredential] = useState(training?.facilitatorCredential || "")

  const existingAttachments = training?.attachments || []
  const [removedIds, setRemovedIds] = useState([])

  const [certificateFiles, setCertificateFiles] = useState([])
  const [materialFiles, setMaterialFiles] = useState([])

  const [members, setMembers] = useState([])
  const [selectedAttendees, setSelectedAttendees] = useState(
    training?.attendees?.map((a) => a.governanceMemberId) || []
  )
  const [membersLoading, setMembersLoading] = useState(true)

  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    async function loadMembers() {
      try {
        const res = await fetch(
          `/api/governance/governancemember?governanceBodyId=${governanceBodyId}&filter=active`
        )
        const text = await res.text()
        const data = text ? JSON.parse(text) : {}
        setMembers(data.members || [])
      } catch (err) {
        console.error("Failed to load members:", err)
      } finally {
        setMembersLoading(false)
      }
    }
    loadMembers()
  }, [governanceBodyId])

  function toggleAttendee(id) {
    setSelectedAttendees((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  function addFiles(setter, files) {
    const arr = Array.from(files || [])
    if (arr.length === 0) return
    setter((prev) => [...prev, ...arr])
  }

  function removeNewFile(setter, index) {
    setter((prev) => prev.filter((_, i) => i !== index))
  }

  function markExistingForRemoval(id) {
    setRemovedIds((prev) => [...prev, id])
  }

  function unmarkExistingRemoval(id) {
    setRemovedIds((prev) => prev.filter((x) => x !== id))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (!trainingDate) return setError("Training date is required")
    if (!topic.trim()) return setError("Training topic is required")

    setIsSubmitting(true)

    try {
      const fd = new FormData()
      fd.append("governanceBodyId", governanceBodyId)
      fd.append("trainingDate", trainingDate)
      fd.append("durationHours", durationHours || "")
      fd.append("topic", topic)
      fd.append("description", description || "")
      fd.append("organizedBy", organizedBy || "")
      fd.append("facilitatorName", facilitatorName || "")
      fd.append("facilitatorCredential", facilitatorCredential || "")
      fd.append("attendeeIds", JSON.stringify(selectedAttendees))
      fd.append("removeAttachmentIds", JSON.stringify(removedIds))

      for (const f of certificateFiles) fd.append("certificateFiles", f)
      for (const f of materialFiles) fd.append("materialFiles", f)

      const url = isEdit
        ? `/api/governance/training/${training.id}`
        : "/api/governance/training"
      const method = isEdit ? "PATCH" : "POST"

      const res = await fetch(url, { method, body: fd })
      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        setError(data.error || "Failed to save training")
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
          <h2 className={styles.title}>
            {isEdit ? "Edit Training" : "Record Training"}
          </h2>
          <button type="button" className={styles.closeBtn} onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.errorBanner}>{error}</div>}

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>
                Training date <span className={styles.required}>*</span>
              </label>
              <input
                type="date"
                value={trainingDate}
                onChange={(e) => setTrainingDate(e.target.value)}
                className={styles.input}
                required
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Duration (hours)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={durationHours}
                onChange={(e) => setDurationHours(e.target.value)}
                className={styles.input}
                placeholder="e.g. 4"
              />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>
              Training topic <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className={styles.input}
              required
              autoFocus
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Training description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={styles.textarea}
            />
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>Organized by</label>
              <input
                type="text"
                value={organizedBy}
                onChange={(e) => setOrganizedBy(e.target.value)}
                className={styles.input}
                placeholder="e.g. GRI Academy"
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Facilitator name</label>
              <input
                type="text"
                value={facilitatorName}
                onChange={(e) => setFacilitatorName(e.target.value)}
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Facilitator credential</label>
            <input
              type="text"
              value={facilitatorCredential}
              onChange={(e) => setFacilitatorCredential(e.target.value)}
              className={styles.input}
              placeholder="e.g. ESG expert"
            />
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>
              Members in attendance ({selectedAttendees.length})
            </div>
            {membersLoading ? (
              <div className={styles.helperText}>Loading members…</div>
            ) : members.length === 0 ? (
              <div className={styles.helperText}>No active members.</div>
            ) : (
              <div className={styles.memberGrid}>
                {members.map((m) => (
                  <label key={m.id} className={styles.memberItem}>
                    <input
                      type="checkbox"
                      checked={selectedAttendees.includes(m.id)}
                      onChange={() => toggleAttendee(m.id)}
                    />
                    <span>{m.fullName}{m.role ? ` (${m.role})` : ""}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {isEdit && existingAttachments.length > 0 && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Existing attachments</div>
              {existingAttachments.map((a) => {
                const isRemoved = removedIds.includes(a.id)
                return (
                  <div
                    key={a.id}
                    className={`${styles.fileRow} ${isRemoved ? styles.fileRowRemoved : ""}`}
                  >
                    <span className={styles.fileTypeTag}>{a.fileType}</span>
                    <a href={a.fileUrl} target="_blank" rel="noopener noreferrer" className={styles.fileLink}>
                      {a.fileName}
                    </a>
                    {isRemoved ? (
                      <button
                        type="button"
                        className={styles.undoBtn}
                        onClick={() => unmarkExistingRemoval(a.id)}
                      >
                        Undo
                      </button>
                    ) : (
                      <button
                        type="button"
                        className={styles.removeFileBtn}
                        onClick={() => markExistingForRemoval(a.id)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Upload certificates</div>
            <input
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              onChange={(e) => {
                const files = Array.from(e.target.files || [])
                addFiles(setCertificateFiles, files)
                e.target.value = ""
              }}
              className={styles.fileInput}
            />
            {certificateFiles.length > 0 && (
              <div className={styles.fileList}>
                {certificateFiles.map((f, i) => (
                  <div key={i} className={styles.fileRow}>
                    <span className={styles.fileTypeTag}>CERTIFICATE</span>
                    <span className={styles.fileLink}>{f.name} ({(f.size / 1024).toFixed(1)} KB)</span>
                    <button
                      type="button"
                      className={styles.removeFileBtn}
                      onClick={() => removeNewFile(setCertificateFiles, i)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Upload training materials</div>
            <input
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png"
              onChange={(e) => {
                const files = Array.from(e.target.files || [])
                addFiles(setMaterialFiles, files)
                e.target.value = ""
              }}
              className={styles.fileInput}
            />
            {materialFiles.length > 0 && (
              <div className={styles.fileList}>
                {materialFiles.map((f, i) => (
                  <div key={i} className={styles.fileRow}>
                    <span className={styles.fileTypeTag}>MATERIAL</span>
                    <span className={styles.fileLink}>{f.name} ({(f.size / 1024).toFixed(1)} KB)</span>
                    <button
                      type="button"
                      className={styles.removeFileBtn}
                      onClick={() => removeNewFile(setMaterialFiles, i)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : isEdit ? "Save Changes" : "Save Training"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}