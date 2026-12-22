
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










// "use client"
// import ProposedMeetingsSection from "./ProposedMeetingsSection"
// import styles from "./MeetingsTab.module.css"

// export default function MeetingsTab({ governanceBodyId }) {
//   return (
//     <div className={styles.tab}>
//       <ProposedMeetingsSection governanceBodyId={governanceBodyId} />
//       {/* Actual meetings section will be added next */}
//     </div>
//   )
// }







// app/governance/[id]/components/MeetingsTab.js

"use client"
import ProposedMeetingsSection from "./ProposedMeetingsSection"
import ActualMeetingsSection from "./ActualMeetingsSection"
import styles from "./MeetingsTab.module.css"

export default function MeetingsTab({ governanceBodyId }) {
  return (
    <div className={styles.tab}>
      <ProposedMeetingsSection governanceBodyId={governanceBodyId} />
      <ActualMeetingsSection governanceBodyId={governanceBodyId} />
    </div>
  )
}