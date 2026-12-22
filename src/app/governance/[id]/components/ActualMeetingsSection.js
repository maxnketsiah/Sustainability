// "use client"
// import { useState, useEffect } from "react"
// import ActualMeetingForm from "./ActualMeetingForm"
// import styles from "./MeetingsTab.module.css"

// export default function ActualMeetingsSection({ governanceBodyId }) {
//   const [meetings, setMeetings] = useState([])
//   const [isLoading, setIsLoading] = useState(true)
//   const [loadError, setLoadError] = useState(null)
//   const [isCreateOpen, setIsCreateOpen] = useState(false)

//   async function loadMeetings() {
//     setIsLoading(true)
//     setLoadError(null)
//     try {
//       const res = await fetch(
//         `/api/governance/actualmeeting?governanceBodyId=${governanceBodyId}`
//       )
//       const text = await res.text()
//       const data = text ? JSON.parse(text) : {}

//       if (!res.ok) {
//         setLoadError(data.error || "Failed to load actual meetings")
//         return
//       }
//       setMeetings(data.meetings || [])
//     } catch (err) {
//       console.error(err)
//       setLoadError("Network error")
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   useEffect(() => {
//     loadMeetings()
//   }, [governanceBodyId])

//   async function handleDelete(meeting) {
//     if (!confirm(`Delete meeting on ${new Date(meeting.meetingDate).toLocaleDateString()}?`)) return

//     try {
//       const res = await fetch(`/api/governance/actualmeeting/${meeting.id}`, {
//         method: "DELETE",
//       })
//       if (!res.ok) {
//         const text = await res.text()
//         const data = text ? JSON.parse(text) : {}
//         alert(data.error || "Failed to delete")
//         return
//       }
//       loadMeetings()
//     } catch (err) {
//       console.error(err)
//       alert("Network error")
//     }
//   }

//   return (
//     <section className={styles.section}>
//       <div className={styles.toolbar}>
//         <h3 className={styles.toolbarTitle}>Actual Meetings</h3>
//         <button
//           type="button"
//           className={styles.addBtn}
//           onClick={() => setIsCreateOpen(true)}
//         >
//           + Record Meeting
//         </button>
//       </div>

//       {isLoading && <div className={styles.stateMessage}>Loading…</div>}
//       {loadError && <div className={styles.errorBanner}>{loadError}</div>}

//       {!isLoading && !loadError && meetings.length === 0 && (
//         <div className={styles.emptyState}>
//           <p className={styles.emptyTitle}>No actual meetings recorded</p>
//           <p className={styles.emptyText}>
//             Record meetings with attendance, decisions, agenda, and minutes.
//           </p>
//         </div>
//       )}

//       {!isLoading && !loadError && meetings.length > 0 && (
//         <div className={styles.tableWrap}>
//           <table className={styles.table}>
//             <thead>
//               <tr>
//                 <th>Meeting Date</th>
//                 <th>Venue</th>
//                 <th>Attendees</th>
//                 <th>Agenda</th>
//                 <th>Minutes</th>
//                 <th></th>
//               </tr>
//             </thead>
//             <tbody>
//               {meetings.map((m) => (
//                 <tr key={m.id}>
//                   <td className={styles.nameCell}>
//                     {new Date(m.meetingDate).toLocaleDateString()}
//                   </td>
//                   <td>{m.venue || "—"}</td>
//                   <td>{m.attendees?.length ?? 0}</td>
//                   <td>
//                     {m.agendaFileUrl ? (
//                       <a
//                         href={m.agendaFileUrl}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className={styles.linkBtn}
//                       >
//                         View
//                       </a>
//                     ) : "—"}
//                   </td>
//                   <td>
//                     {m.minutesFileUrl ? (
//                       <a
//                         href={m.minutesFileUrl}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className={styles.linkBtn}
//                       >
//                         View
//                       </a>
//                     ) : "—"}
//                   </td>
//                   <td>
//                     <div className={styles.actions}>
//                       <button
//                         type="button"
//                         className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
//                         onClick={() => handleDelete(m)}
//                         aria-label="Delete"
//                         title="Delete"
//                       >
//                         ×
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {isCreateOpen && (
//         <ActualMeetingForm
//           governanceBodyId={governanceBodyId}
//           onClose={() => setIsCreateOpen(false)}
//           onCreated={() => loadMeetings()}
//         />
//       )}
//     </section>
//   )
// }







// "use client"
// import { useState, useEffect } from "react"
// import ActualMeetingForm from "./ActualMeetingForm"
// import MeetingFilesModal from "./MeetingFilesModal"
// import styles from "./MeetingsTab.module.css"

// export default function ActualMeetingsSection({ governanceBodyId }) {
//   const [meetings, setMeetings] = useState([])
//   const [isLoading, setIsLoading] = useState(true)
//   const [loadError, setLoadError] = useState(null)
//   const [isCreateOpen, setIsCreateOpen] = useState(false)
//   const [editingMeeting, setEditingMeeting] = useState(null)
//   const [filesMeeting, setFilesMeeting] = useState(null)

//   async function loadMeetings() {
//     setIsLoading(true)
//     setLoadError(null)
//     try {
//       const res = await fetch(
//         `/api/governance/actualmeeting?governanceBodyId=${governanceBodyId}`
//       )
//       const text = await res.text()
//       const data = text ? JSON.parse(text) : {}

//       if (!res.ok) {
//         setLoadError(data.error || "Failed to load actual meetings")
//         return
//       }
//       setMeetings(data.meetings || [])
//     } catch (err) {
//       console.error(err)
//       setLoadError("Network error")
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   useEffect(() => {
//     loadMeetings()
//   }, [governanceBodyId])

//   async function handleDelete(meeting) {
//     if (!confirm(`Delete meeting on ${new Date(meeting.meetingDate).toLocaleDateString()}?`)) return

//     try {
//       const res = await fetch(`/api/governance/actualmeeting/${meeting.id}`, {
//         method: "DELETE",
//       })
//       if (!res.ok) {
//         const text = await res.text()
//         const data = text ? JSON.parse(text) : {}
//         alert(data.error || "Failed to delete")
//         return
//       }
//       loadMeetings()
//     } catch (err) {
//       console.error(err)
//       alert("Network error")
//     }
//   }

//   function fileCount(meeting) {
//     return meeting.attachments?.length || 0
//   }

//   return (
//     <section className={styles.section}>
//       <div className={styles.toolbar}>
//         <h3 className={styles.toolbarTitle}>Actual Meetings</h3>
//         <button
//           type="button"
//           className={styles.addBtn}
//           onClick={() => setIsCreateOpen(true)}
//         >
//           + Record Meeting
//         </button>
//       </div>

//       {isLoading && <div className={styles.stateMessage}>Loading…</div>}
//       {loadError && <div className={styles.errorBanner}>{loadError}</div>}

//       {!isLoading && !loadError && meetings.length === 0 && (
//         <div className={styles.emptyState}>
//           <p className={styles.emptyTitle}>No actual meetings recorded</p>
//           <p className={styles.emptyText}>
//             Record meetings with attendance, decisions, agenda, and minutes.
//           </p>
//         </div>
//       )}

//       {!isLoading && !loadError && meetings.length > 0 && (
//         <div className={styles.tableWrap}>
//           <table className={styles.table}>
//             <thead>
//               <tr>
//                 <th>Meeting Date</th>
//                 <th>Venue</th>
//                 <th>Attendees</th>
//                 <th>Files</th>
//                 <th></th>
//               </tr>
//             </thead>
//             <tbody>
//               {meetings.map((m) => (
//                 <tr key={m.id}>
//                   <td className={styles.nameCell}>
//                     {new Date(m.meetingDate).toLocaleDateString()}
//                   </td>
//                   <td>{m.venue || "—"}</td>
//                   <td>{m.attendees?.length ?? 0}</td>
//                   <td>
//                     {fileCount(m) > 0 ? (
//                       <button
//                         type="button"
//                         className={styles.linkBtn}
//                         onClick={() => setFilesMeeting(m)}
//                       >
//                         View files ({fileCount(m)})
//                       </button>
//                     ) : (
//                       "—"
//                     )}
//                   </td>
//                   <td>
//                     <div className={styles.actions}>
//                       <button
//                         type="button"
//                         className={styles.iconBtn}
//                         onClick={() => setEditingMeeting(m)}
//                         aria-label="Edit"
//                         title="Edit"
//                       >
//                         ✎
//                       </button>
//                       <button
//                         type="button"
//                         className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
//                         onClick={() => handleDelete(m)}
//                         aria-label="Delete"
//                         title="Delete"
//                       >
//                         ×
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {isCreateOpen && (
//         <ActualMeetingForm
//           governanceBodyId={governanceBodyId}
//           onClose={() => setIsCreateOpen(false)}
//           onCreated={() => loadMeetings()}
//         />
//       )}

//       {editingMeeting && (
//         <ActualMeetingForm
//           governanceBodyId={governanceBodyId}
//           meeting={editingMeeting}
//           onClose={() => setEditingMeeting(null)}
//           onCreated={() => loadMeetings()}
//         />
//       )}

//       {filesMeeting && (
//         <MeetingFilesModal
//           meeting={filesMeeting}
//           onClose={() => setFilesMeeting(null)}
//         />
//       )}
//     </section>
//   )
// }










"use client"
import { useState, useEffect } from "react"
import ActualMeetingForm from "./ActualMeetingForm"
import MeetingFilesModal from "./MeetingFilesModal"
import MeetingSummaryModal from "./MeetingSummaryModal"
import styles from "./MeetingsTab.module.css"

export default function ActualMeetingsSection({ governanceBodyId }) {
  const [meetings, setMeetings] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingMeeting, setEditingMeeting] = useState(null)
  const [filesMeeting, setFilesMeeting] = useState(null)
  const [summaryMeeting, setSummaryMeeting] = useState(null)
  const [analyzingId, setAnalyzingId] = useState(null)

  async function loadMeetings() {
    setIsLoading(true)
    setLoadError(null)
    try {
      const res = await fetch(
        `/api/governance/actualmeeting?governanceBodyId=${governanceBodyId}`
      )
      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        setLoadError(data.error || "Failed to load actual meetings")
        return
      }
      setMeetings(data.meetings || [])
    } catch (err) {
      console.error(err)
      setLoadError("Network error")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadMeetings()
  }, [governanceBodyId])

  async function handleDelete(meeting) {
    if (!confirm(`Delete meeting on ${new Date(meeting.meetingDate).toLocaleDateString()}?`)) return

    try {
      const res = await fetch(`/api/governance/actualmeeting/${meeting.id}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        const text = await res.text()
        const data = text ? JSON.parse(text) : {}
        alert(data.error || "Failed to delete")
        return
      }
      loadMeetings()
    } catch (err) {
      console.error(err)
      alert("Network error")
    }
  }

  async function handleAnalyze(meeting) {
    setAnalyzingId(meeting.id)
    try {
      const res = await fetch(
        `/api/governance/actualmeeting/${meeting.id}/analyze`,
        { method: "POST" }
      )
      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        alert(data.error || "Analysis failed")
        return
      }

      // Reload so the list reflects the stored summary
      await loadMeetings()

      // Open the summary modal with the returned summary
      setSummaryMeeting({
        ...meeting,
        aiSummary: data.summary,
        aiSummaryAt: new Date().toISOString(),
      })
    } catch (err) {
      console.error(err)
      alert("Network error")
    } finally {
      setAnalyzingId(null)
    }
  }

  function fileCount(meeting) {
    return meeting.attachments?.length || 0
  }

  return (
    <section className={styles.section}>
      <div className={styles.toolbar}>
        <h3 className={styles.toolbarTitle}>Actual Meetings</h3>
        <button
          type="button"
          className={styles.addBtn}
          onClick={() => setIsCreateOpen(true)}
        >
          + Record Meeting
        </button>
      </div>

      {isLoading && <div className={styles.stateMessage}>Loading…</div>}
      {loadError && <div className={styles.errorBanner}>{loadError}</div>}

      {!isLoading && !loadError && meetings.length === 0 && (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>No actual meetings recorded</p>
          <p className={styles.emptyText}>
            Record meetings with attendance, decisions, agenda, and minutes.
          </p>
        </div>
      )}

      {!isLoading && !loadError && meetings.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Meeting Date</th>
                <th>Venue</th>
                <th>Attendees</th>
                <th>Files</th>
                <th>Summary</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {meetings.map((m) => (
                <tr key={m.id}>
                  <td className={styles.nameCell}>
                    {new Date(m.meetingDate).toLocaleDateString()}
                  </td>
                  <td>{m.venue || "—"}</td>
                  <td>{m.attendees?.length ?? 0}</td>
                  <td>
                    {fileCount(m) > 0 ? (
                      <button
                        type="button"
                        className={styles.linkBtn}
                        onClick={() => setFilesMeeting(m)}
                      >
                        View files ({fileCount(m)})
                      </button>
                    ) : "—"}
                  </td>
                  <td>
                    {m.aiSummary ? (
                      <button
                        type="button"
                        className={styles.linkBtn}
                        onClick={() => setSummaryMeeting(m)}
                      >
                        View summary
                      </button>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    <div className={styles.actions}>
                      {fileCount(m) > 0 && (
                        <button
                          type="button"
                          className={styles.iconBtn}
                          onClick={() => handleAnalyze(m)}
                          disabled={analyzingId === m.id}
                          title="Analyze files"
                        >
                          {analyzingId === m.id ? "…" : "🤖"}
                        </button>
                      )}
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => setEditingMeeting(m)}
                        aria-label="Edit"
                        title="Edit"
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                        onClick={() => handleDelete(m)}
                        aria-label="Delete"
                        title="Delete"
                      >
                        ×
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isCreateOpen && (
        <ActualMeetingForm
          governanceBodyId={governanceBodyId}
          onClose={() => setIsCreateOpen(false)}
          onCreated={() => loadMeetings()}
        />
      )}

      {editingMeeting && (
        <ActualMeetingForm
          governanceBodyId={governanceBodyId}
          meeting={editingMeeting}
          onClose={() => setEditingMeeting(null)}
          onCreated={() => loadMeetings()}
        />
      )}

      {filesMeeting && (
        <MeetingFilesModal
          meeting={filesMeeting}
          onClose={() => setFilesMeeting(null)}
        />
      )}

      {summaryMeeting && (
        <MeetingSummaryModal
          meeting={summaryMeeting}
          onClose={() => setSummaryMeeting(null)}
        />
      )}
    </section>
  )
}