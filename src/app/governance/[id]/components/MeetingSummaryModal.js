"use client"
import styles from "./MeetingSummaryModal.module.css"

export default function MeetingSummaryModal({ meeting, onClose }) {
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>AI Summary</h2>
            <p className={styles.subtitle}>
              {new Date(meeting.meetingDate).toLocaleDateString()}
              {meeting.venue ? ` · ${meeting.venue}` : ""}
            </p>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose}>×</button>
        </div>
        <div className={styles.body}>
          <pre className={styles.summaryText}>{meeting.aiSummary}</pre>
        </div>
        <div className={styles.footer}>
          <button type="button" className={styles.closeFooterBtn} onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}