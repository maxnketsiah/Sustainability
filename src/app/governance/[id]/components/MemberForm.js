

// // app/governance/[id]/components/MemberForm.js
// "use client"
// import { useState } from "react"
// import { CERTIFICATION_OPTIONS } from "./certifications"
// import styles from "./MemberForm.module.css"

// const ROLES = [
//   "Chair",
//   "Vice Chair",
//   "Member",
//   "Independent Director",
//   "Secretary",
//   "Other",
// ]

// export default function MemberForm({ governanceBodyId, onClose, onCreated }) {
//   const [fullName, setFullName] = useState("")
//   const [role, setRole] = useState("Member")
//   const [email, setEmail] = useState("")
//   const [phone, setPhone] = useState("")
//   const [dateOfBirth, setDateOfBirth] = useState("")
//   const [appointmentDate, setAppointmentDate] = useState("")
//   const [appointedBy, setAppointedBy] = useState("")
//   const [isIndependent, setIsIndependent] = useState(false)

//   // Certifications state
//   const [selectedCerts, setSelectedCerts] = useState([])
//   const [otherCertChecked, setOtherCertChecked] = useState(false)
//   const [otherCertText, setOtherCertText] = useState("")

//   const [error, setError] = useState(null)
//   const [isSubmitting, setIsSubmitting] = useState(false)

//   function toggleCert(cert) {
//     if (cert === "Other") {
//       setOtherCertChecked((prev) => !prev)
//       return
//     }
//     setSelectedCerts((prev) =>
//       prev.includes(cert)
//         ? prev.filter((c) => c !== cert)
//         : [...prev, cert]
//     )
//   }

//   function buildCertifications() {
//     const list = [...selectedCerts]
//     if (otherCertChecked && otherCertText.trim()) {
//       list.push(`Other: ${otherCertText.trim()}`)
//     }
//     return list
//   }

//   async function handleSubmit(e) {
//     e.preventDefault()
//     setError(null)

//     if (otherCertChecked && !otherCertText.trim()) {
//       setError("Please enter the other certification name")
//       return
//     }

//     setIsSubmitting(true)

//     try {
//       const res = await fetch("/api/governance/governancemember", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           governanceBodyId,
//           fullName,
//           role,
//           email: email || null,
//           phone: phone || null,
//           dateOfBirth: dateOfBirth || null,
//           appointmentDate: appointmentDate || null,
//           appointedBy: appointedBy || null,
//           isIndependent,
//           certifications: buildCertifications(),
//         }),
//       })

//       const text = await res.text()
//       const data = text ? JSON.parse(text) : {}

//       if (!res.ok) {
//         setError(data.error || "Failed to create member")
//         setIsSubmitting(false)
//         return
//       }

//       onCreated?.(data.member)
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
//           <h2 className={styles.title}>Register Member</h2>
//           <button
//             type="button"
//             className={styles.closeBtn}
//             onClick={onClose}
//             aria-label="Close"
//           >
//             ×
//           </button>
//         </div>

//         <form onSubmit={handleSubmit} className={styles.form}>
//           {error && <div className={styles.errorBanner}>{error}</div>}

//           {/* ── Identity ── */}
//           <div className={styles.field}>
//             <label htmlFor="fullName" className={styles.label}>
//               Full name <span className={styles.required}>*</span>
//             </label>
//             <input
//               id="fullName"
//               type="text"
//               value={fullName}
//               onChange={(e) => setFullName(e.target.value)}
//               className={styles.input}
//               required
//               autoFocus
//             />
//           </div>

//           <div className={styles.row}>
//             <div className={styles.field}>
//               <label htmlFor="dateOfBirth" className={styles.label}>
//                 Date of birth
//               </label>
//               <input
//                 id="dateOfBirth"
//                 type="date"
//                 value={dateOfBirth}
//                 onChange={(e) => setDateOfBirth(e.target.value)}
//                 className={styles.input}
//               />
//             </div>

//             <div className={styles.field}>
//               <label htmlFor="role" className={styles.label}>Role</label>
//               <select
//                 id="role"
//                 value={role}
//                 onChange={(e) => setRole(e.target.value)}
//                 className={styles.select}
//               >
//                 {ROLES.map((r) => (
//                   <option key={r} value={r}>{r}</option>
//                 ))}
//               </select>
//             </div>
//           </div>

//           <div className={styles.row}>
//             <div className={styles.field}>
//               <label htmlFor="email" className={styles.label}>Email</label>
//               <input
//                 id="email"
//                 type="email"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 className={styles.input}
//               />
//             </div>

//             <div className={styles.field}>
//               <label htmlFor="phone" className={styles.label}>Phone</label>
//               <input
//                 id="phone"
//                 type="tel"
//                 value={phone}
//                 onChange={(e) => setPhone(e.target.value)}
//                 className={styles.input}
//               />
//             </div>
//           </div>

//           {/* ── Appointment ── */}
//           <div className={styles.row}>
//             <div className={styles.field}>
//               <label htmlFor="appointmentDate" className={styles.label}>
//                 Appointment date
//               </label>
//               <input
//                 id="appointmentDate"
//                 type="date"
//                 value={appointmentDate}
//                 onChange={(e) => setAppointmentDate(e.target.value)}
//                 className={styles.input}
//               />
//             </div>

//             <div className={styles.field}>
//               <label htmlFor="appointedBy" className={styles.label}>
//                 Appointed by
//               </label>
//               <input
//                 id="appointedBy"
//                 type="text"
//                 value={appointedBy}
//                 onChange={(e) => setAppointedBy(e.target.value)}
//                 className={styles.input}
//                 placeholder="e.g. Board resolution"
//               />
//             </div>
//           </div>

//           <div className={styles.checkboxField}>
//             <input
//               id="isIndependent"
//               type="checkbox"
//               checked={isIndependent}
//               onChange={(e) => setIsIndependent(e.target.checked)}
//             />
//             <label htmlFor="isIndependent" className={styles.checkboxLabel}>
//               Independent member
//             </label>
//           </div>

//           {/* ── Certifications ── */}
//           <div className={styles.section}>
//             <div className={styles.sectionTitle}>Certifications &amp; Qualifications</div>
//             <div className={styles.certGrid}>
//               {CERTIFICATION_OPTIONS.map((cert) => {
//                 if (cert === "Other") {
//                   return (
//                     <div key={cert} className={styles.certOtherWrap}>
//                       <label className={styles.certItem}>
//                         <input
//                           type="checkbox"
//                           checked={otherCertChecked}
//                           onChange={() => toggleCert("Other")}
//                         />
//                         <span>Other certification</span>
//                       </label>
//                       {otherCertChecked && (
//                         <input
//                           type="text"
//                           value={otherCertText}
//                           onChange={(e) => setOtherCertText(e.target.value)}
//                           className={styles.input}
//                           placeholder="Enter certification name"
//                           required
//                         />
//                       )}
//                     </div>
//                   )
//                 }
//                 return (
//                   <label key={cert} className={styles.certItem}>
//                     <input
//                       type="checkbox"
//                       checked={selectedCerts.includes(cert)}
//                       onChange={() => toggleCert(cert)}
//                     />
//                     <span>{cert}</span>
//                   </label>
//                 )
//               })}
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
//               {isSubmitting ? "Saving…" : "Register Member"}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   )
// }








"use client"
import { useState } from "react"
import { CERTIFICATION_OPTIONS } from "./certifications"
import styles from "./MemberForm.module.css"

const ROLES = [
  "Chair",
  "Vice Chair",
  "Member",
  "Independent Director",
  "Secretary",
  "Other",
]

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "RESIGNED", label: "Resigned" },
  { value: "RETIRED", label: "Retired" },
  { value: "SUSPENDED", label: "Suspended" },
]

export default function MemberForm({ governanceBodyId, member, onClose, onCreated }) {
  const isEdit = !!member

  const [fullName, setFullName] = useState(member?.fullName || "")
  const [role, setRole] = useState(member?.role || "Member")
  const [email, setEmail] = useState(member?.email || "")
  const [phone, setPhone] = useState(member?.phone || "")
  const [dateOfBirth, setDateOfBirth] = useState(
    member?.dateOfBirth ? member.dateOfBirth.split("T")[0] : ""
  )
  const [appointmentDate, setAppointmentDate] = useState(
    member?.appointmentDate ? member.appointmentDate.split("T")[0] : ""
  )
  const [appointedBy, setAppointedBy] = useState(member?.appointedBy || "")
  const [isIndependent, setIsIndependent] = useState(member?.isIndependent || false)

  // Status
  const [status, setStatus] = useState(member?.status || "ACTIVE")
  const [resignationDate, setResignationDate] = useState(
    member?.resignationDate ? member.resignationDate.split("T")[0] : ""
  )
  const [resignationReason, setResignationReason] = useState(
    member?.resignationReason || ""
  )

  // Certifications
  const initialCerts = Array.isArray(member?.certifications)
    ? member.certifications
    : []
  const initialOther = initialCerts.find((c) => c.startsWith("Other: "))
  const [selectedCerts, setSelectedCerts] = useState(
    initialCerts.filter((c) => !c.startsWith("Other: "))
  )
  const [otherCertChecked, setOtherCertChecked] = useState(!!initialOther)
  const [otherCertText, setOtherCertText] = useState(
    initialOther ? initialOther.replace("Other: ", "") : ""
  )

  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const showStatusDate = ["RESIGNED", "RETIRED", "SUSPENDED"].includes(status)

  function toggleCert(cert) {
    if (cert === "Other") {
      setOtherCertChecked((prev) => !prev)
      return
    }
    setSelectedCerts((prev) =>
      prev.includes(cert) ? prev.filter((c) => c !== cert) : [...prev, cert]
    )
  }

  function buildCertifications() {
    const list = [...selectedCerts]
    if (otherCertChecked && otherCertText.trim()) {
      list.push(`Other: ${otherCertText.trim()}`)
    }
    return list
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (otherCertChecked && !otherCertText.trim()) {
      setError("Please enter the other certification name")
      return
    }
    if (showStatusDate && !resignationDate) {
      setError("Please provide a date for this status change")
      return
    }

    setIsSubmitting(true)

    try {
      const url = isEdit
        ? `/api/governance/governancemember/${member.id}`
        : "/api/governance/governancemember"
      const method = isEdit ? "PATCH" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          governanceBodyId,
          fullName,
          role,
          email: email || null,
          phone: phone || null,
          dateOfBirth: dateOfBirth || null,
          appointmentDate: appointmentDate || null,
          appointedBy: appointedBy || null,
          isIndependent,
          certifications: buildCertifications(),
          status,
          resignationDate: showStatusDate ? resignationDate : null,
          resignationReason: showStatusDate ? resignationReason : null,
        }),
      })

      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        setError(data.error || `Failed to ${isEdit ? "update" : "create"} member`)
        setIsSubmitting(false)
        return
      }

      onCreated?.(data.member)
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
            {isEdit ? "Edit Member" : "Register Member"}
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
            <label htmlFor="fullName" className={styles.label}>
              Full name <span className={styles.required}>*</span>
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={styles.input}
              required
              autoFocus
            />
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="dateOfBirth" className={styles.label}>
                Date of birth
              </label>
              <input
                id="dateOfBirth"
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="role" className={styles.label}>Role</label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className={styles.select}
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="email" className={styles.label}>Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="phone" className={styles.label}>Phone</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="appointmentDate" className={styles.label}>
                Appointment date
              </label>
              <input
                id="appointmentDate"
                type="date"
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="appointedBy" className={styles.label}>
                Appointed by
              </label>
              <input
                id="appointedBy"
                type="text"
                value={appointedBy}
                onChange={(e) => setAppointedBy(e.target.value)}
                className={styles.input}
                placeholder="e.g. Board resolution"
              />
            </div>
          </div>

          <div className={styles.checkboxField}>
            <input
              id="isIndependent"
              type="checkbox"
              checked={isIndependent}
              onChange={(e) => setIsIndependent(e.target.checked)}
            />
            <label htmlFor="isIndependent" className={styles.checkboxLabel}>
              Independent member
            </label>
          </div>

          {/* ── Status ── */}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>Member Status</div>

            <div className={styles.field}>
              <label htmlFor="status" className={styles.label}>Status</label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={styles.select}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>

            {showStatusDate && (
              <>
                <div className={styles.field}>
                  <label htmlFor="resignationDate" className={styles.label}>
                    {status === "RESIGNED" ? "Resignation date" :
                     status === "RETIRED" ? "Retirement date" :
                     "Suspension date"} <span className={styles.required}>*</span>
                  </label>
                  <input
                    id="resignationDate"
                    type="date"
                    value={resignationDate}
                    onChange={(e) => setResignationDate(e.target.value)}
                    className={styles.input}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="resignationReason" className={styles.label}>
                    Reason / notes
                  </label>
                  <textarea
                    id="resignationReason"
                    rows={2}
                    value={resignationReason}
                    onChange={(e) => setResignationReason(e.target.value)}
                    className={styles.input}
                    placeholder="Optional notes about this status change"
                  />
                </div>
              </>
            )}
          </div>

          {/* ── Certifications ── */}
          <div className={styles.section}>
            <div className={styles.sectionTitle}>
              Certifications &amp; Qualifications
            </div>
            <div className={styles.certGrid}>
              {CERTIFICATION_OPTIONS.map((cert) => {
                if (cert === "Other") {
                  return (
                    <div key={cert} className={styles.certOtherWrap}>
                      <label className={styles.certItem}>
                        <input
                          type="checkbox"
                          checked={otherCertChecked}
                          onChange={() => toggleCert("Other")}
                        />
                        <span>Other certification</span>
                      </label>
                      {otherCertChecked && (
                        <input
                          type="text"
                          value={otherCertText}
                          onChange={(e) => setOtherCertText(e.target.value)}
                          className={styles.input}
                          placeholder="Enter certification name"
                          required
                        />
                      )}
                    </div>
                  )
                }
                return (
                  <label key={cert} className={styles.certItem}>
                    <input
                      type="checkbox"
                      checked={selectedCerts.includes(cert)}
                      onChange={() => toggleCert(cert)}
                    />
                    <span>{cert}</span>
                  </label>
                )
              })}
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
              {isSubmitting
                ? "Saving…"
                : isEdit ? "Save Changes" : "Register Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}