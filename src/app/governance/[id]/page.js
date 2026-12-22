
// app/governance/[id]/page.js
import { notFound } from "next/navigation"
import Link from "next/link"
import { prisma } from "@/lib/prisma"
import Tabs from "./components/Tabs"
import MembersTab from "./components/MembersTab"
import MeetingsTab from "./components/MeetingsTab"
// import MinutesTab from "./components/MinutesTab"
import DocumentsTab from "./components/DocumentsTab"
import TrainingTab from "./components/TrainingTab"

import styles from "./page.module.css"

export const instant = false

const BODY_TYPE_LABELS = {
  BOARD: "Board",
  COMMITTEE: "Committee",
  INDIVIDUAL: "Individual",
}

export default async function GovernanceDetailPage({ params }) {
  const { id } = await params

  const body = await prisma.governanceBody.findUnique({
    where: { id },
  })

  if (!body) notFound()

  return (
    <main className={styles.page}>
      <Link href="/governance" className={styles.back}>
        ← Back to Governance
      </Link>

      <div className={styles.header}>
        <span className={styles.typeBadge}>
          {BODY_TYPE_LABELS[body.bodyType] || body.bodyType}
        </span>
        <h1 className={styles.title}>{body.name}</h1>
        <div className={styles.meta}>
          {body.establishedDate && (
            <span>
              Established {new Date(body.establishedDate).toLocaleDateString()}
            </span>
          )}
          {body.establishedBy && (
            <span>Established by: {body.establishedBy}</span>
          )}
        </div>
      </div>

      <Tabs
        tabs={[
          {
            key: "members",
            label: "Governing Members",
            content: <MembersTab governanceBodyId={body.id} />,
          },
          {
            key: "meetings",
            label: "Meetings",
            content: <MeetingsTab governanceBodyId={body.id} />,
          },
          {
            key: "training",
            label: "Training",
            // content: <MinutesTab governanceBodyId={body.id} />,
            content: <TrainingTab governanceBodyId={body.id} />,
          },
          {
            key: "documents",
            label: "Policy Documents",
            content: <DocumentsTab governanceBodyId={body.id} />,
          },
        ]}
      />
    </main>
  )
}