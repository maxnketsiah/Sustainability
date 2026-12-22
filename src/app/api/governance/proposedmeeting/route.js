import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  errorResponse,
  requireSession,
  verifyGovernanceBodyAccess,
} from "@/lib/api-helpers"

import { connection } from "next/server"

export async function GET(request) {
    await connection()

  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { searchParams } = new URL(request.url)
    const governanceBodyId = searchParams.get("governanceBodyId")
    if (!governanceBodyId) return errorResponse("governanceBodyId is required", 400)

    const body = await verifyGovernanceBodyAccess(
      governanceBodyId,
      session.user.organizationId
    )
    if (!body) return errorResponse("Governance body not found", 404)

    const meetings = await prisma.proposedMeeting.findMany({
      where: { governanceBodyId },
      orderBy: { proposedDate: "asc" },
    })

    return NextResponse.json(
      { meetings },
      { headers: { "Cache-Control": "no-cache, no-store, must-revalidate" } }
    )
  } catch (error) {
    console.error("GET /api/governance/proposedmeeting error:", error)
    return errorResponse("Failed to fetch proposed meetings: " + error.message, 500)
  }
}

export async function POST(request) {
  await connection()
  
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { governanceBodyId, meetings } = await request.json()

    if (!governanceBodyId) return errorResponse("governanceBodyId is required", 400)
    if (!Array.isArray(meetings) || meetings.length === 0) {
      return errorResponse("At least one meeting is required", 400)
    }

    const body = await verifyGovernanceBodyAccess(
      governanceBodyId,
      session.user.organizationId
    )
    if (!body) return errorResponse("Governance body not found", 404)

    // Validate each row
    const cleaned = []
    for (const m of meetings) {
      if (!m.proposedDate) {
        return errorResponse("Each meeting must have a proposed date", 400)
      }
      cleaned.push({
        governanceBodyId,
        proposedDate: new Date(m.proposedDate),
        location: m.location?.trim() || null,
        time: m.time?.trim() || null,
      })
    }

    const created = await prisma.$transaction(
      cleaned.map((data) => prisma.proposedMeeting.create({ data }))
    )

    return NextResponse.json({ meetings: created }, { status: 201 })
  } catch (error) {
    console.error("POST /api/governance/proposedmeeting error:", error)
    return errorResponse("Failed to create proposed meetings: " + error.message, 500)
  }
}