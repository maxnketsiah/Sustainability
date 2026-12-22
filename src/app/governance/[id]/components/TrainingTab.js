// // app/governance/[id]/components/TrainingTab.js
// "use client"
// import { useState, useEffect } from "react"
// import TrainingForm from "./TrainingForm"
// import styles from "./TrainingTab.module.css"

// export default function TrainingTab({ governanceBodyId }) {
//   const [trainings, setTrainings] = useState([])
//   const [pagination, setPagination] = useState({ total: 0, page: 1, pageSize: 10, totalPages: 0 })
//   const [search, setSearch] = useState("")
//   const [page, setPage] = useState(1)
//   const [isLoading, setIsLoading] = useState(true)
//   const [loadError, setLoadError] = useState(null)
//   const [isCreateOpen, setIsCreateOpen] = useState(false)
//   const [editingTraining, setEditingTraining] = useState(null)

//   async function loadTrainings() {
//     setIsLoading(true)
//     setLoadError(null)
//     try {
//       const params = new URLSearchParams({
//         governanceBodyId,
//         page: String(page),
//         pageSize: "10",
//       })
//       if (search.trim()) params.set("search", search.trim())

//       const res = await fetch(`/api/governance/training?${params.toString()}`)
//       const text = await res.text()
//       const data = text ? JSON.parse(text) : {}

//       if (!res.ok) {
//         setLoadError(data.error || "Failed to load trainings")
//         return
//       }
//       setTrainings(data.trainings || [])
//       setPagination(data.pagination || { total: 0, page: 1, pageSize: 10, totalPages: 0 })
//     } catch (err) {
//       console.error(err)
//       setLoadError("Network error")
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   useEffect(() => {
//     loadTrainings()
//   }, [governanceBodyId, search, page])

//   async function handleDelete(training) {
//     if (!confirm(`Delete training "${training.topic}"? This cannot be undone.`)) return
//     try {
//       const res = await fetch(`/api/governance/training/${training.id}`, {
//         method: "DELETE",
//       })
//       if (!res.ok) {
//         const text = await res.text()
//         const data = text ? JSON.parse(text) : {}
//         alert(data.error || "Failed to delete")
//         return
//       }
//       loadTrainings()
//     } catch (err) {
//       console.error(err)
//       alert("Network error")
//     }
//   }

//   function handleSearchChange(e) {
//     setSearch(e.target.value)
//     setPage(1)
//   }

//   return (
//     <div className={styles.tab}>
//       <div className={styles.toolbar}>
//         <h3 className={styles.toolbarTitle}>Training Records</h3>
//         <button
//           type="button"
//           className={styles.addBtn}
//           onClick={() => setIsCreateOpen(true)}
//         >
//           + Record Training
//         </button>
//       </div>

//       <div className={styles.filters}>
//         <input
//           type="search"
//           placeholder="Search by topic or organizer…"
//           value={search}
//           onChange={handleSearchChange}
//           className={styles.searchInput}
//         />
//       </div>

//       {isLoading && <div className={styles.stateMessage}>Loading…</div>}
//       {loadError && <div className={styles.errorBanner}>{loadError}</div>}

//       {!isLoading && !loadError && trainings.length === 0 && (
//         <div className={styles.emptyState}>
//           <p className={styles.emptyTitle}>No trainings recorded</p>
//           <p className={styles.emptyText}>
//             Record sustainability-related trainings attended by governance members.
//           </p>
//         </div>
//       )}

//       {!isLoading && !loadError && trainings.length > 0 && (
//         <>
//           <div className={styles.tableWrap}>
//             <table className={styles.table}>
//               <thead>
//                 <tr>
//                   <th>Date</th>
//                   <th>Topic</th>
//                   <th>Organized By</th>
//                   <th>Facilitator</th>
//                   <th>Attendees</th>
//                   <th>Files</th>
//                   <th></th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {trainings.map((t) => (
//                   <tr key={t.id}>
//                     <td className={styles.nameCell}>
//                       {new Date(t.trainingDate).toLocaleDateString()}
//                     </td>
//                     <td>{t.topic}</td>
//                     <td>{t.organizedBy || "—"}</td>
//                     <td>
//                       {t.facilitatorName || "—"}
//                       {t.facilitatorCredential ? ` (${t.facilitatorCredential})` : ""}
//                     </td>
//                     <td>{t.attendees?.length ?? 0}</td>
//                     <td>{t.attachments?.length ?? 0}</td>
//                     <td>
//                       <div className={styles.actions}>
//                         <button
//                           type="button"
//                           className={styles.iconBtn}
//                           onClick={() => setEditingTraining(t)}
//                           title="Edit"
//                         >
//                           ✎
//                         </button>
//                         <button
//                           type="button"
//                           className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
//                           onClick={() => handleDelete(t)}
//                           title="Delete"
//                         >
//                           ×
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>

//           {pagination.totalPages > 1 && (
//             <div className={styles.pagination}>
//               <button
//                 type="button"
//                 className={styles.pageBtn}
//                 disabled={page <= 1}
//                 onClick={() => setPage(page - 1)}
//               >
//                 ← Previous
//               </button>
//               <span className={styles.pageInfo}>
//                 Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
//               </span>
//               <button
//                 type="button"
//                 className={styles.pageBtn}
//                 disabled={page >= pagination.totalPages}
//                 onClick={() => setPage(page + 1)}
//               >
//                 Next →
//               </button>
//             </div>
//           )}
//         </>
//       )}

//       {isCreateOpen && (
//         <TrainingForm
//           governanceBodyId={governanceBodyId}
//           onClose={() => setIsCreateOpen(false)}
//           onSaved={() => loadTrainings()}
//         />
//       )}

//       {editingTraining && (
//         <TrainingForm
//           governanceBodyId={governanceBodyId}
//           training={editingTraining}
//           onClose={() => setEditingTraining(null)}
//           onSaved={() => loadTrainings()}
//         />
//       )}
//     </div>
//   )
// }







"use client"
import { useState, useEffect } from "react"
import TrainingForm from "./TrainingForm"
import TrainingFilesModal from "./TrainingFilesModal"
import styles from "./TrainingTab.module.css"

export default function TrainingTab({ governanceBodyId }) {
  const [trainings, setTrainings] = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, pageSize: 10, totalPages: 0 })
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingTraining, setEditingTraining] = useState(null)
  const [filesTraining, setFilesTraining] = useState(null)

  async function loadTrainings() {
    setIsLoading(true)
    setLoadError(null)
    try {
      const params = new URLSearchParams({
        governanceBodyId,
        page: String(page),
        pageSize: "10",
      })
      if (search.trim()) params.set("search", search.trim())

      const res = await fetch(`/api/governance/training?${params.toString()}`)
      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        setLoadError(data.error || "Failed to load trainings")
        return
      }
      setTrainings(data.trainings || [])
      setPagination(data.pagination || { total: 0, page: 1, pageSize: 10, totalPages: 0 })
    } catch (err) {
      console.error(err)
      setLoadError("Network error")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadTrainings()
  }, [governanceBodyId, search, page])

  async function handleDelete(training) {
    if (!confirm(`Delete training "${training.topic}"? This cannot be undone.`)) return
    try {
      const res = await fetch(`/api/governance/training/${training.id}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        const text = await res.text()
        const data = text ? JSON.parse(text) : {}
        alert(data.error || "Failed to delete")
        return
      }
      loadTrainings()
    } catch (err) {
      console.error(err)
      alert("Network error")
    }
  }

  function handleSearchChange(e) {
    setSearch(e.target.value)
    setPage(1)
  }

  return (
    <div className={styles.tab}>
      <div className={styles.toolbar}>
        <h3 className={styles.toolbarTitle}>Training Records</h3>
        <button
          type="button"
          className={styles.addBtn}
          onClick={() => setIsCreateOpen(true)}
        >
          + Record Training
        </button>
      </div>

      <div className={styles.filters}>
        <input
          type="search"
          placeholder="Search by topic or organizer…"
          value={search}
          onChange={handleSearchChange}
          className={styles.searchInput}
        />
      </div>

      {isLoading && <div className={styles.stateMessage}>Loading…</div>}
      {loadError && <div className={styles.errorBanner}>{loadError}</div>}

      {!isLoading && !loadError && trainings.length === 0 && (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>No trainings recorded</p>
          <p className={styles.emptyText}>
            Record sustainability-related trainings attended by governance members.
          </p>
        </div>
      )}

      {!isLoading && !loadError && trainings.length > 0 && (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Topic</th>
                  <th>Organized By</th>
                  <th>Facilitator</th>
                  <th>Attendees</th>
                  <th>Files</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {trainings.map((t) => (
                  <tr key={t.id}>
                    <td className={styles.nameCell}>
                      {new Date(t.trainingDate).toLocaleDateString()}
                    </td>
                    <td>{t.topic}</td>
                    <td>{t.organizedBy || "—"}</td>
                    <td>
                      {t.facilitatorName || "—"}
                      {t.facilitatorCredential ? ` (${t.facilitatorCredential})` : ""}
                    </td>
                    <td>{t.attendees?.length ?? 0}</td>
                    <td>
                      {t.attachments?.length > 0 ? (
                        <button
                          type="button"
                          className={styles.linkBtn}
                          onClick={() => setFilesTraining(t)}
                        >
                          View files ({t.attachments.length})
                        </button>
                      ) : "—"}
                    </td>
                    <td>
                      <div className={styles.actions}>
                        <button
                          type="button"
                          className={styles.iconBtn}
                          onClick={() => setEditingTraining(t)}
                          title="Edit"
                        >
                          ✎
                        </button>
                        <button
                          type="button"
                          className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                          onClick={() => handleDelete(t)}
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

          {pagination.totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                type="button"
                className={styles.pageBtn}
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                ← Previous
              </button>
              <span className={styles.pageInfo}>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <button
                type="button"
                className={styles.pageBtn}
                disabled={page >= pagination.totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}

      {isCreateOpen && (
        <TrainingForm
          governanceBodyId={governanceBodyId}
          onClose={() => setIsCreateOpen(false)}
          onSaved={() => loadTrainings()}
        />
      )}

      {editingTraining && (
        <TrainingForm
          governanceBodyId={governanceBodyId}
          training={editingTraining}
          onClose={() => setEditingTraining(null)}
          onSaved={() => loadTrainings()}
        />
      )}

      {filesTraining && (
        <TrainingFilesModal
          training={filesTraining}
          onClose={() => setFilesTraining(null)}
        />
      )}
    </div>
  )
}