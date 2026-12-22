"use client"
import { useState, useEffect } from "react"
import ProposedMeetingForm from "./ProposedMeetingForm"
import EditProposedMeetingForm from "./EditProposedMeetingForm"
import styles from "./MeetingsTab.module.css"

export default function ProposedMeetingsSection({ governanceBodyId }) {
  const [meetings, setMeetings] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingMeeting, setEditingMeeting] = useState(null)

  async function loadMeetings() {
    setIsLoading(true)
    setLoadError(null)
    try {
      const res = await fetch(
        `/api/governance/proposedmeeting?governanceBodyId=${governanceBodyId}`
      )
      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        setLoadError(data.error || "Failed to load proposed meetings")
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
    if (!confirm(`Delete proposed meeting on ${new Date(meeting.proposedDate).toLocaleDateString()}?`)) return

    try {
      const res = await fetch(
        `/api/governance/proposedmeeting/${meeting.id}`,
        { method: "DELETE" }
      )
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

  return (
    <section className={styles.section}>
      <div className={styles.toolbar}>
        <h3 className={styles.toolbarTitle}>Proposed Meeting Dates</h3>
        <button
          type="button"
          className={styles.addBtn}
          onClick={() => setIsCreateOpen(true)}
        >
          + Add Proposed Meetings
        </button>
      </div>

      {isLoading && <div className={styles.stateMessage}>Loading…</div>}
      {loadError && <div className={styles.errorBanner}>{loadError}</div>}

      {!isLoading && !loadError && meetings.length === 0 && (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>No proposed meetings</p>
          <p className={styles.emptyText}>
            Propose dates for upcoming governance meetings.
          </p>
        </div>
      )}

      {!isLoading && !loadError && meetings.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Proposed Date</th>
                <th>Location</th>
                <th>Time</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {meetings.map((m) => (
                <tr key={m.id}>
                  <td className={styles.nameCell}>
                    {new Date(m.proposedDate).toLocaleDateString()}
                  </td>
                  <td>{m.location || "—"}</td>
                  <td>{m.time || "—"}</td>
                  <td>
                    <div className={styles.actions}>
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
        <ProposedMeetingForm
          governanceBodyId={governanceBodyId}
          onClose={() => setIsCreateOpen(false)}
          onCreated={() => loadMeetings()}
        />
      )}

      {editingMeeting && (
        <EditProposedMeetingForm
          meeting={editingMeeting}
          onClose={() => setEditingMeeting(null)}
          onUpdated={() => loadMeetings()}
        />
      )}
    </section>
  )
}