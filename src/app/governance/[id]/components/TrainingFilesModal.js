
// app/governance/[id]/components/TrainingFilesModal.js

"use client"
import styles from "./TrainingFilesModal.module.css"

export default function TrainingFilesModal({ training, onClose }) {
  const attachments = training.attachments || []

  const grouped = {
    CERTIFICATE: attachments.filter((a) => a.fileType === "CERTIFICATE"),
    MATERIAL: attachments.filter((a) => a.fileType === "MATERIAL"),
  }

  function formatSize(bytes) {
    if (!bytes) return ""
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>Training Files</h2>
            <p className={styles.subtitle}>
              {training.topic}
              {training.trainingDate
                ? ` · ${new Date(training.trainingDate).toLocaleDateString()}`
                : ""}
            </p>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose}>×</button>
        </div>

        <div className={styles.body}>
          {attachments.length === 0 && (
            <p className={styles.emptyText}>No files attached to this training.</p>
          )}

          {Object.entries(grouped).map(([type, files]) =>
            files.length > 0 ? (
              <div key={type} className={styles.group}>
                <h3 className={styles.groupTitle}>
                  {type === "CERTIFICATE" ? "Certificates" : "Training Materials"} ({files.length})
                </h3>
                <div className={styles.fileList}>
                  {files.map((a) => (
                    <div key={a.id} className={styles.fileRow}>
                      <span className={styles.fileTypeTag}>
                        {type === "CERTIFICATE" ? "CERT" : "MATERIAL"}
                      </span>
                      <div className={styles.fileInfo}>
                        <span className={styles.fileName}>{a.fileName}</span>
                        {a.fileSize && (
                          <span className={styles.fileMeta}>{formatSize(a.fileSize)}</span>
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