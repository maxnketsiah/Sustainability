// "use client"
// import { useState, useEffect } from "react"
// import styles from "./ActualMeetingForm.module.css"

// export default function ActualMeetingForm({ governanceBodyId, onClose, onCreated }) {
//   const [meetingDate, setMeetingDate] = useState("")
//   const [venue, setVenue] = useState("")
//   const [keyDecisions, setKeyDecisions] = useState("")
//   const [agendaFile, setAgendaFile] = useState(null)
//   const [minutesFile, setMinutesFile] = useState(null)

//   const [members, setMembers] = useState([])
//   const [selectedAttendees, setSelectedAttendees] = useState([])
//   const [membersLoading, setMembersLoading] = useState(true)

//   const [error, setError] = useState(null)
//   const [isSubmitting, setIsSubmitting] = useState(false)

//   // Load members to show attendance checkboxes
//   useEffect(() => {
//     async function loadMembers() {
//       try {
//         const res = await fetch(
//           `/api/governance/governancemember?governanceBodyId=${governanceBodyId}&filter=active`
//         )
//         const text = await res.text()
//         const data = text ? JSON.parse(text) : {}
//         setMembers(data.members || [])
//       } catch (err) {
//         console.error("Failed to load members:", err)
//       } finally {
//         setMembersLoading(false)
//       }
//     }
//     loadMembers()
//   }, [governanceBodyId])

//   function toggleAttendee(id) {
//     setSelectedAttendees((prev) =>
//       prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
//     )
//   }

//   async function handleSubmit(e) {
//     e.preventDefault()
//     setError(null)

//     if (!meetingDate) {
//       setError("Meeting date is required")
//       return
//     }

//     setIsSubmitting(true)

//     try {
//       const fd = new FormData()
//       fd.append("governanceBodyId", governanceBodyId)
//       fd.append("meetingDate", meetingDate)
//       fd.append("venue", venue || "")
//       fd.append("keyDecisions", keyDecisions || "")
//       fd.append("attendeeIds", JSON.stringify(selectedAttendees))
//       if (agendaFile) fd.append("agendaFile", agendaFile)
//       if (minutesFile) fd.append("minutesFile", minutesFile)

//       const res = await fetch("/api/governance/actualmeeting", {
//         method: "POST",
//         body: fd,
//       })

//       const text = await res.text()
//       const data = text ? JSON.parse(text) : {}

//       if (!res.ok) {
//         setError(data.error || "Failed to save meeting")
//         setIsSubmitting(false)
//         return
//       }

//       onCreated?.()
//       onClose()
//     } catch (err) {
//       console.error(err)
//       setError("Network error. Please try again.")
//       setIsSubmitting(false)
//     }
//   }

//   return (
//     <div className={styles.overlay} onClick={onClose}>
//       <div
//         className={styles.modal}
//         onClick={(e) => e.stopPropagation()}
//         role="dialog"
//         aria-modal="true"
//       >
//         <div className={styles.header}>
//           <h2 className={styles.title}>Record Actual Meeting</h2>
//           <button type="button" className={styles.closeBtn} onClick={onClose}>
//             ×
//           </button>
//         </div>

//         <form onSubmit={handleSubmit} className={styles.form}>
//           {error && <div className={styles.errorBanner}>{error}</div>}

//           <div className={styles.row}>
//             <div className={styles.field}>
//               <label className={styles.label}>
//                 Meeting date <span className={styles.required}>*</span>
//               </label>
//               <input
//                 type="date"
//                 value={meetingDate}
//                 onChange={(e) => setMeetingDate(e.target.value)}
//                 className={styles.input}
//                 required
//               />
//             </div>
//             <div className={styles.field}>
//               <label className={styles.label}>Venue</label>
//               <input
//                 type="text"
//                 value={venue}
//                 onChange={(e) => setVenue(e.target.value)}
//                 className={styles.input}
//                 placeholder="e.g. Boardroom"
//               />
//             </div>
//           </div>

//           {/* Members present */}
//           <div className={styles.section}>
//             <div className={styles.sectionTitle}>
//               Members present ({selectedAttendees.length})
//             </div>
//             {membersLoading ? (
//               <div className={styles.helperText}>Loading members…</div>
//             ) : members.length === 0 ? (
//               <div className={styles.helperText}>
//                 No active members. Add members first.
//               </div>
//             ) : (
//               <div className={styles.memberGrid}>
//                 {members.map((m) => (
//                   <label key={m.id} className={styles.memberItem}>
//                     <input
//                       type="checkbox"
//                       checked={selectedAttendees.includes(m.id)}
//                       onChange={() => toggleAttendee(m.id)}
//                     />
//                     <span>
//                       {m.fullName}
//                       {m.role ? ` (${m.role})` : ""}
//                     </span>
//                   </label>
//                 ))}
//               </div>
//             )}
//           </div>

//           <div className={styles.field}>
//             <label className={styles.label}>Key decisions taken</label>
//             <textarea
//               rows={4}
//               value={keyDecisions}
//               onChange={(e) => setKeyDecisions(e.target.value)}
//               className={styles.textarea}
//               placeholder="Summarize key decisions and resolutions"
//             />
//           </div>

//           <div className={styles.row}>
//             <div className={styles.field}>
//               <label className={styles.label}>Upload agenda</label>
//               <input
//                 type="file"
//                 accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
//                 onChange={(e) => setAgendaFile(e.target.files?.[0] || null)}
//                 className={styles.fileInput}
//               />
//               {agendaFile && (
//                 <div className={styles.fileSelected}>
//                   📎 {agendaFile.name} ({(agendaFile.size / 1024).toFixed(1)} KB)
//                 </div>
//               )}
//             </div>

//             <div className={styles.field}>
//               <label className={styles.label}>Upload minutes</label>
//               <input
//                 type="file"
//                 accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
//                 onChange={(e) => setMinutesFile(e.target.files?.[0] || null)}
//                 className={styles.fileInput}
//               />
//               {minutesFile && (
//                 <div className={styles.fileSelected}>
//                   📎 {minutesFile.name} ({(minutesFile.size / 1024).toFixed(1)} KB)
//                 </div>
//               )}
//             </div>
//           </div>

//           <div className={styles.actions}>
//             <button
//               type="button"
//               className={styles.cancelBtn}
//               onClick={onClose}
//               disabled={isSubmitting}
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               className={styles.submitBtn}
//               disabled={isSubmitting}
//             >
//               {isSubmitting ? "Saving…" : "Save Meeting"}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   )
// }




// app/governance/[id]/components/ActualMeetingForm.js

"use client"
import { useState, useEffect } from "react"
import styles from "./ActualMeetingForm.module.css"

function toDateInput(dateStr) {
  return dateStr ? dateStr.split("T")[0] : ""
}

export default function ActualMeetingForm({
  governanceBodyId,
  meeting,           // if provided → edit mode
  onClose,
  onCreated,
}) {
  const isEdit = !!meeting

  const [meetingDate, setMeetingDate] = useState(toDateInput(meeting?.meetingDate))
  const [venue, setVenue] = useState(meeting?.venue || "")
  const [keyDecisions, setKeyDecisions] = useState(meeting?.keyDecisions || "")

  // Existing attachments in edit mode
  const existingAttachments = meeting?.attachments || []
  const [removedIds, setRemovedIds] = useState([])

  // New files to upload
  const [agendaFiles, setAgendaFiles] = useState([])
  const [minutesFiles, setMinutesFiles] = useState([])

  // Members for attendance
  const [members, setMembers] = useState([])
  const [selectedAttendees, setSelectedAttendees] = useState(
    meeting?.attendees?.map((a) => a.governanceMemberId) || []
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
    if (!files || files.length === 0) return
    setter((prev) => [...prev, ...Array.from(files)])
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

    if (!meetingDate) {
      setError("Meeting date is required")
      return
    }

    setIsSubmitting(true)

    try {
      const fd = new FormData()
      fd.append("governanceBodyId", governanceBodyId)
      fd.append("meetingDate", meetingDate)
      fd.append("venue", venue || "")
      fd.append("keyDecisions", keyDecisions || "")
      fd.append("attendeeIds", JSON.stringify(selectedAttendees))
      fd.append("removeAttachmentIds", JSON.stringify(removedIds))

      for (const f of agendaFiles) fd.append("agendaFiles", f)
      for (const f of minutesFiles) fd.append("minutesFiles", f)

      const url = isEdit
        ? `/api/governance/actualmeeting/${meeting.id}`
        : "/api/governance/actualmeeting"
      const method = isEdit ? "PATCH" : "POST"

      const res = await fetch(url, { method, body: fd })
      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        setError(data.error || "Failed to save meeting")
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
          <h2 className={styles.title}>
            {isEdit ? "Edit Meeting" : "Record Actual Meeting"}
          </h2>
          <button type="button" className={styles.closeBtn} onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.errorBanner}>{error}</div>}

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>
                Meeting date <span className={styles.required}>*</span>
              </label>
              <input
                type="date"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                className={styles.input}
                required
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Venue</label>
              <input
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className={styles.input}
                placeholder="e.g. Boardroom"
              />
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>
              Members present ({selectedAttendees.length})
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
                    <span>
                      {m.fullName}{m.role ? ` (${m.role})` : ""}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Key decisions taken</label>
            <textarea
              rows={4}
              value={keyDecisions}
              onChange={(e) => setKeyDecisions(e.target.value)}
              className={styles.textarea}
              placeholder="Summarize key decisions and resolutions"
            />
          </div>

          {/* Existing attachments */}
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

          {/* Upload agenda files */}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Agenda files</div>
            <input
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
             
            //   onChange={(e) => {
            //     addFiles(setAgendaFiles, e.target.files)
            //     e.target.value = ""
            //   }}

onChange={(e) => {
  const files = Array.from(e.target.files || [])
  addFiles(setAgendaFiles, files)
  e.target.value = ""
}}

              className={styles.fileInput}
            />
            {agendaFiles.length > 0 && (
              <div className={styles.fileList}>
                {agendaFiles.map((f, i) => (
                  <div key={i} className={styles.fileRow}>
                    <span className={styles.fileTypeTag}>AGENDA</span>
                    <span className={styles.fileLink}>{f.name} ({(f.size / 1024).toFixed(1)} KB)</span>
                    <button
                      type="button"
                      className={styles.removeFileBtn}
                      onClick={() => removeNewFile(setAgendaFiles, i)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upload minutes files */}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Minutes files</div>
            <input
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
            //   onChange={(e) => {
            //     addFiles(setMinutesFiles, e.target.files)
            //     e.target.value = ""
            //   }}

            onChange={(e) => {
  const files = Array.from(e.target.files || [])
  addFiles(setMinutesFiles, files)
  e.target.value = ""
}}


              className={styles.fileInput}
            />
            {minutesFiles.length > 0 && (
              <div className={styles.fileList}>
                {minutesFiles.map((f, i) => (
                  <div key={i} className={styles.fileRow}>
                    <span className={styles.fileTypeTag}>MINUTES</span>
                    <span className={styles.fileLink}>{f.name} ({(f.size / 1024).toFixed(1)} KB)</span>
                    <button
                      type="button"
                      className={styles.removeFileBtn}
                      onClick={() => removeNewFile(setMinutesFiles, i)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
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
              {isSubmitting ? "Saving…" : isEdit ? "Save Changes" : "Save Meeting"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}