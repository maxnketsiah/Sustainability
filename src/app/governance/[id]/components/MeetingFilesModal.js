
// app/governance/[id]/components/MeetingFilesModal.js
"use client"
import styles from "./MeetingFilesModal.module.css"

export default function MeetingFilesModal({ meeting, onClose }) {
  const attachments = meeting.attachments || []

  const grouped = {
    AGENDA: attachments.filter((a) => a.fileType === "AGENDA"),
    MINUTES: attachments.filter((a) => a.fileType === "MINUTES"),
  }

  function formatSize(bytes) {
    if (!bytes) return ""
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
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
          <div>
            <h2 className={styles.title}>Meeting Files</h2>
            <p className={styles.subtitle}>
              {new Date(meeting.meetingDate).toLocaleDateString()}
              {meeting.venue ? ` · ${meeting.venue}` : ""}
            </p>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className={styles.body}>
          {attachments.length === 0 && (
            <p className={styles.emptyText}>No files attached to this meeting.</p>
          )}

          {Object.entries(grouped).map(([type, files]) =>
            files.length > 0 ? (
              <div key={type} className={styles.group}>
                <h3 className={styles.groupTitle}>
                  {type === "AGENDA" ? "Agenda" : "Minutes"} ({files.length})
                </h3>
                <div className={styles.fileList}>
                  {files.map((a) => (
                    <div key={a.id} className={styles.fileRow}>
                      <span className={styles.fileTypeTag}>{type}</span>
                      <div className={styles.fileInfo}>
                        <span className={styles.fileName}>{a.fileName}</span>
                        {a.fileSize && (
                          <span className={styles.fileMeta}>
                            {formatSize(a.fileSize)}
                          </span>
                        )}
                      </div>
                                            <a
                        href={`/api/governance/download?url=${encodeURIComponent(a.fileUrl)}&name=${encodeURIComponent(a.fileName)}`}
                        className={styles.downloadBtn}
                        >
                        Download
                            </a>

                    </div>
                  ))}
                </div>
              </div>
            ) : null
          )}
        </div>

        <div className={styles.footer}>
          <button type="button" className={styles.closeFooterBtn} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}