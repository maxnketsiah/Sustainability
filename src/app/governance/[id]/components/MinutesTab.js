import styles from "./TabContent.module.css"

export default function MinutesTab({ governanceBodyId }) {
  return (
    <div className={styles.emptyState}>
      <p className={styles.emptyTitle}>No minutes uploaded</p>
      <p className={styles.emptyText}>
        Meeting minutes will appear here once the minutes feature is built.
      </p>
    </div>
  )
}