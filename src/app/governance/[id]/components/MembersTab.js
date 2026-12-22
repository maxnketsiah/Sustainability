// import styles from "./TabContent.module.css"

// export default function MembersTab({ governanceBodyId }) {
//   return (
//     <div className={styles.emptyState}>
//       <p className={styles.emptyTitle}>No members yet</p>
//       <p className={styles.emptyText}>
//         Governing members will appear here once the member management feature
//         is built.
//       </p>
//     </div>
//   )
// }






// // app/governance/[id]/components/MeetingsTab.js
// "use client"
// import { useState, useEffect } from "react"
// import MemberForm from "./MemberForm"
// import styles from "./MembersTab.module.css"

// const STATUS_LABELS = {
//   ACTIVE: "Active",
//   RESIGNED: "Resigned",
//   RETIRED: "Retired",
//   SUSPENDED: "Suspended",
// }

// export default function MembersTab({ governanceBodyId }) {
//   const [members, setMembers] = useState([])
//   const [isLoading, setIsLoading] = useState(true)
//   const [loadError, setLoadError] = useState(null)
//   const [isModalOpen, setIsModalOpen] = useState(false)

//   async function loadMembers() {
//     setIsLoading(true)
//     setLoadError(null)
//     try {
//       const res = await fetch(
//         `/api/governance/governancemember?governanceBodyId=${governanceBodyId}`
//       )
//       const text = await res.text()
//       const data = text ? JSON.parse(text) : {}

//       if (!res.ok) {
//         setLoadError(data.error || "Failed to load members")
//         return
//       }
//       setMembers(data.members || [])
//     } catch (err) {
//       console.error(err)
//       setLoadError("Network error while loading members")
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   useEffect(() => {
//     loadMembers()
//   }, [governanceBodyId])

//   return (
//     <div className={styles.tab}>
//       <div className={styles.toolbar}>
//         <h3 className={styles.toolbarTitle}>Governing Members</h3>
//         <button
//           type="button"
//           className={styles.addBtn}
//           onClick={() => setIsModalOpen(true)}
//         >
//           + Add Member
//         </button>
//       </div>

//       {isLoading && (
//         <div className={styles.stateMessage}>Loading members…</div>
//       )}

//       {loadError && (
//         <div className={styles.errorBanner}>{loadError}</div>
//       )}

//       {!isLoading && !loadError && members.length === 0 && (
//         <div className={styles.emptyState}>
//           <p className={styles.emptyTitle}>No members registered</p>
//           <p className={styles.emptyText}>
//             Add members to this governance body to track their roles,
//             appointments, and status.
//           </p>
//           <button
//             type="button"
//             className={styles.addBtn}
//             onClick={() => setIsModalOpen(true)}
//           >
//             + Add Member
//           </button>
//         </div>
//       )}

//       {!isLoading && !loadError && members.length > 0 && (
//         <div className={styles.tableWrap}>
//           <table className={styles.table}>
//             <thead>
//               <tr>
//                 <th>Name</th>
//                 <th>Role</th>
//                 <th>Email</th>
//                 <th>Appointment Date</th>
//                 <th>Status</th>
//                 <th>Independent</th>
//               </tr>
//             </thead>
//             <tbody>
//               {members.map((m) => (
//                 <tr key={m.id}>
//                   <td className={styles.nameCell}>{m.fullName}</td>
//                   <td>{m.role || "—"}</td>
//                   <td>{m.email || "—"}</td>
//                   <td>
//                     {m.appointmentDate
//                       ? new Date(m.appointmentDate).toLocaleDateString()
//                       : "—"}
//                   </td>
//                   <td>
//                     <span
//                       className={
//                         m.status === "ACTIVE"
//                           ? `${styles.statusBadge} ${styles.statusActive}`
//                           : `${styles.statusBadge} ${styles.statusInactive}`
//                       }
//                     >
//                       {STATUS_LABELS[m.status] || m.status}
//                     </span>
//                   </td>
//                   <td>{m.isIndependent ? "Yes" : "No"}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {isModalOpen && (
//         <MemberForm
//           governanceBodyId={governanceBodyId}
//           onClose={() => setIsModalOpen(false)}
//           onCreated={() => loadMembers()}
//         />
//       )}
//     </div>
//   )
// }







"use client"
import { useState, useEffect } from "react"
import MemberForm from "./MemberForm"
import styles from "./MembersTab.module.css"

const STATUS_LABELS = {
  ACTIVE: "Active",
  RESIGNED: "Resigned",
  RETIRED: "Retired",
  SUSPENDED: "Suspended",
}

export default function MembersTab({ governanceBodyId }) {
  const [members, setMembers] = useState([])
  const [filter, setFilter] = useState("active") // 'active' | 'past' | 'all'
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingMember, setEditingMember] = useState(null)

  async function loadMembers(currentFilter = filter) {
    setIsLoading(true)
    setLoadError(null)
    try {
      const qs =
        currentFilter === "all"
          ? ""
          : `&filter=${currentFilter}`
      const res = await fetch(
        `/api/governance/governancemember?governanceBodyId=${governanceBodyId}${qs}`
      )
      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        setLoadError(data.error || "Failed to load members")
        return
      }
      setMembers(data.members || [])
    } catch (err) {
      console.error(err)
      setLoadError("Network error while loading members")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadMembers(filter)
  }, [governanceBodyId, filter])

  function openCreate() {
    setEditingMember(null)
    setIsModalOpen(true)
  }

  function openEdit(member) {
    setEditingMember(member)
    setIsModalOpen(true)
  }

  async function handleDelete(member) {
    if (!confirm(`Delete ${member.fullName}? This cannot be undone.`)) return

    try {
      const res = await fetch(
        `/api/governance/governancemember/${member.id}`,
        { method: "DELETE" }
      )
      if (!res.ok) {
        const text = await res.text()
        const data = text ? JSON.parse(text) : {}
        alert(data.error || "Failed to delete member")
        return
      }
      loadMembers(filter)
    } catch (err) {
      console.error(err)
      alert("Network error. Please try again.")
    }
  }

  return (
    <div className={styles.tab}>
      <div className={styles.toolbar}>
        <h3 className={styles.toolbarTitle}>Governing Members</h3>
        <div className={styles.toolbarRight}>
          <div className={styles.filterGroup}>
            <button
              type="button"
              className={
                filter === "active"
                  ? `${styles.filterBtn} ${styles.filterBtnActive}`
                  : styles.filterBtn
              }
              onClick={() => setFilter("active")}
            >
              Active
            </button>
            <button
              type="button"
              className={
                filter === "past"
                  ? `${styles.filterBtn} ${styles.filterBtnActive}`
                  : styles.filterBtn
              }
              onClick={() => setFilter("past")}
            >
              Past members
            </button>
          </div>
          <button
            type="button"
            className={styles.addBtn}
            onClick={openCreate}
          >
            + Add Member
          </button>
        </div>
      </div>

      {isLoading && (
        <div className={styles.stateMessage}>Loading members…</div>
      )}

      {loadError && (
        <div className={styles.errorBanner}>{loadError}</div>
      )}

      {!isLoading && !loadError && members.length === 0 && (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>
            {filter === "past"
              ? "No past members"
              : "No members registered"}
          </p>
          <p className={styles.emptyText}>
            {filter === "past"
              ? "Members who resigned, retired, or were suspended will appear here."
              : "Add members to this governance body to track their roles, appointments, and status."}
          </p>
          {filter !== "past" && (
            <button
              type="button"
              className={styles.addBtn}
              onClick={openCreate}
            >
              + Add Member
            </button>
          )}
        </div>
      )}

      {!isLoading && !loadError && members.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Email</th>
                <th>Appointment Date</th>
                <th>Status</th>
                <th>Independent</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <td className={styles.nameCell}>{m.fullName}</td>
                  <td>{m.role || "—"}</td>
                  <td>{m.email || "—"}</td>
                  <td>
                    {m.appointmentDate
                      ? new Date(m.appointmentDate).toLocaleDateString()
                      : "—"}
                  </td>
                  <td>
                    <span
                      className={
                        m.status === "ACTIVE"
                          ? `${styles.statusBadge} ${styles.statusActive}`
                          : `${styles.statusBadge} ${styles.statusInactive}`
                      }
                    >
                      {STATUS_LABELS[m.status] || m.status}
                    </span>
                  </td>
                  <td>{m.isIndependent ? "Yes" : "No"}</td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => openEdit(m)}
                        aria-label="Edit member"
                        title="Edit"
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                        onClick={() => handleDelete(m)}
                        aria-label="Delete member"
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

      {isModalOpen && (
        <MemberForm
          governanceBodyId={governanceBodyId}
          member={editingMember}
          onClose={() => setIsModalOpen(false)}
          onCreated={() => loadMembers(filter)}
        />
      )}
    </div>
  )
}