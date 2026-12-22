// import styles from "./TabContent.module.css"

// export default function DocumentsTab({ governanceBodyId }) {
//   return (
//     <div className={styles.emptyState}>
//       <p className={styles.emptyTitle}>No policy documents</p>
//       <p className={styles.emptyText}>
//         Board charter, terms of reference, and other policy documents will
//         appear here once the document upload feature is built.
//       </p>
//     </div>
//   )
// }







"use client"
import { useState, useEffect } from "react"
import PolicyForm from "./PolicyForm"
import { POLICY_CATEGORIES, CATEGORY_LABELS } from "./policyCategories"
import styles from "./DocumentsTab.module.css"

export default function DocumentsTab({ governanceBodyId }) {
  const [documents, setDocuments] = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, pageSize: 10, totalPages: 0 })
  const [category, setCategory] = useState("")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingPolicy, setEditingPolicy] = useState(null)

  async function loadDocuments() {
    setIsLoading(true)
    setLoadError(null)
    try {
      const params = new URLSearchParams({
        governanceBodyId,
        page: String(page),
        pageSize: "10",
      })
      if (category) params.set("category", category)
      if (search.trim()) params.set("search", search.trim())

      const res = await fetch(`/api/governance/policydocument?${params.toString()}`)
      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        setLoadError(data.error || "Failed to load policy documents")
        return
      }
      setDocuments(data.documents || [])
      setPagination(data.pagination || { total: 0, page: 1, pageSize: 10, totalPages: 0 })
    } catch (err) {
      console.error(err)
      setLoadError("Network error")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadDocuments()
  }, [governanceBodyId, category, search, page])

  async function handleDelete(doc) {
    if (!confirm(`Delete "${doc.name}"? This cannot be undone.`)) return
    try {
      const res = await fetch(`/api/governance/policydocument/${doc.id}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        const text = await res.text()
        const data = text ? JSON.parse(text) : {}
        alert(data.error || "Failed to delete")
        return
      }
      loadDocuments()
    } catch (err) {
      console.error(err)
      alert("Network error")
    }
  }

  function handleCategoryChange(e) {
    setCategory(e.target.value)
    setPage(1)
  }

  function handleSearchChange(e) {
    setSearch(e.target.value)
    setPage(1)
  }

  return (
    <div className={styles.tab}>
      <div className={styles.toolbar}>
        <h3 className={styles.toolbarTitle}>Policy Documents</h3>
        <button
          type="button"
          className={styles.addBtn}
          onClick={() => setIsCreateOpen(true)}
        >
          + Add Policy
        </button>
      </div>

      <div className={styles.filters}>
        <input
          type="search"
          placeholder="Search by policy name…"
          value={search}
          onChange={handleSearchChange}
          className={styles.searchInput}
        />
        <select
          value={category}
          onChange={handleCategoryChange}
          className={styles.categorySelect}
        >
          <option value="">All categories</option>
          {POLICY_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      {isLoading && <div className={styles.stateMessage}>Loading…</div>}
      {loadError && <div className={styles.errorBanner}>{loadError}</div>}

      {!isLoading && !loadError && documents.length === 0 && (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>No policy documents</p>
          <p className={styles.emptyText}>
            Add sustainability-related policies to this governance body.
          </p>
        </div>
      )}

      {!isLoading && !loadError && documents.length > 0 && (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              {/* <thead>
                <tr>
                  <th>Policy Name</th>
                  <th>Category</th>
                  <th>File</th>
                  <th></th>
                </tr>
              </thead> */}

              <thead>
  <tr>
    <th>Policy Name</th>
    <th>Category</th>
    <th>Approved</th>
    <th>Status</th>
    <th>File</th>
    <th></th>
  </tr>
</thead>


<thead>
  {/* <tr>
    <th>Policy Name</th>
    <th>Category</th>
    <th>Approved</th>
    <th>Status</th>
    <th>File</th>
    <th></th>
  </tr> */}
</thead>
<tbody>
  {documents.map((d) => {
    const isWithdrawn = !!d.withdrawnDate
    const isRevised = !!d.revisedDate
    return (
      <tr key={d.id}>
        <td className={styles.nameCell}>{d.name}</td>
        <td>{CATEGORY_LABELS[d.category] || d.category}</td>
        <td>
          {d.approvalDate
            ? new Date(d.approvalDate).toLocaleDateString()
            : "—"}
        </td>
        <td>
          {isWithdrawn ? (
            <span className={`${styles.statusBadge} ${styles.statusWithdrawn}`}>
              Withdrawn {d.withdrawnDate ? new Date(d.withdrawnDate).toLocaleDateString() : ""}
            </span>
          ) : isRevised ? (
            <span className={`${styles.statusBadge} ${styles.statusRevised}`}>
              Revised
            </span>
          ) : (
            <span className={`${styles.statusBadge} ${styles.statusActive}`}>
              Active
            </span>
          )}
        </td>
        <td>
          {d.fileUrl ? (
            <a
              href={`/api/governance/download?url=${encodeURIComponent(d.fileUrl)}&name=${encodeURIComponent(d.fileName || "policy")}`}
              className={styles.linkBtn}
            >
              Download
            </a>
          ) : "—"}
        </td>
        <td>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setEditingPolicy(d)}
              title="Edit"
            >
              ✎
            </button>
            <button
              type="button"
              className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
              onClick={() => handleDelete(d)}
              title="Delete"
            >
              ×
            </button>
          </div>
        </td>
      </tr>
    )
  })}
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
        <PolicyForm
          governanceBodyId={governanceBodyId}
          onClose={() => setIsCreateOpen(false)}
          onSaved={() => loadDocuments()}
        />
      )}

      {editingPolicy && (
        <PolicyForm
          governanceBodyId={governanceBodyId}
          policy={editingPolicy}
          onClose={() => setEditingPolicy(null)}
          onSaved={() => loadDocuments()}
        />
      )}
    </div>
  )
}