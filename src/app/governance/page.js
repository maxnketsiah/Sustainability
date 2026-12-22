"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import GovernanceForm from "./components/governanceForm"
import styles from "./page.module.css"

const BODY_TYPE_LABELS = {
  BOARD: "Board",
  COMMITTEE: "Committee",
  INDIVIDUAL: "Individual",
}

export default function GovernancePage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [bodies, setBodies] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)

  async function loadBodies() {
    setIsLoading(true)
    setLoadError(null)
    try {
      const res = await fetch("/api/governance/governancebody")
      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        setLoadError(data.error || "Failed to load governance units")
        return
      }
      setBodies(data.bodies || [])
    } catch (err) {
      console.error(err)
      setLoadError("Network error while loading governance units")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadBodies()
  }, [])

  return (
    <main className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Governance</h1>
          <p className={styles.subtitle}>
            Define the board, committee, or individual responsible for overseeing
            sustainability-related risks and opportunities.
          </p>
        </div>
        <button
          type="button"
          className={styles.createBtn}
          onClick={() => setIsModalOpen(true)}
        >
          + Create Governance Unit
        </button>
      </div>

      {isLoading && (
        <div className={styles.stateMessage}>Loading governance units…</div>
      )}

      {loadError && (
        <div className={styles.errorBanner}>{loadError}</div>
      )}

      {!isLoading && !loadError && bodies.length === 0 && (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>No governance units yet</p>
          <p className={styles.emptyText}>
            IFRS S1 requires disclosure of the body or individual responsible for
            overseeing sustainability-related risks and opportunities. Start by
            creating your first governance unit.
          </p>
          <button
            type="button"
            className={styles.createBtn}
            onClick={() => setIsModalOpen(true)}
          >
            + Create Governance Unit
          </button>
        </div>
      )}

      {!isLoading && !loadError && bodies.length > 0 && (
        <div className={styles.grid}>
          {bodies.map((body) => (
            <Link
              key={body.id}
              href={`/governance/${body.id}`}
              className={styles.card}
            >
              <div className={styles.cardHeader}>
                <span className={styles.typeBadge}>
                  {BODY_TYPE_LABELS[body.bodyType] || body.bodyType}
                </span>
              </div>
              <h3 className={styles.cardTitle}>{body.name}</h3>
              <div className={styles.cardMeta}>
                {body.establishedDate && (
                  <span>
                    Established{" "}
                    {new Date(body.establishedDate).toLocaleDateString()}
                  </span>
                )}
                {body.establishedBy && (
                  <span>By: {body.establishedBy}</span>
                )}
              </div>
              <div className={styles.cardCounts}>
                <span>{body._count?.members ?? 0} members</span>
                <span>{body._count?.documents ?? 0} documents</span>
                <span>{body._count?.meetings ?? 0} meetings</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {isModalOpen && (
        <GovernanceForm
          onClose={() => setIsModalOpen(false)}
          onCreated={() => loadBodies()}
        />
      )}
    </main>
  )
}