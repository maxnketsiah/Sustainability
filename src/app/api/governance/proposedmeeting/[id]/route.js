import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { errorResponse, requireSession } from "@/lib/api-helpers"

import { connection } from "next/server"

export async function PATCH(request, { params }) {
    await connection()

  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { id } = await params
    const existing = await prisma.proposedMeeting.findUnique({
      where: { id },
      include: { governanceBody: { select: { organizationId: true } } },
    })
    if (!existing) return errorResponse("Meeting not found", 404)
    if (existing.governanceBody.organizationId !== session.user.organizationId) {
      return errorResponse("Meeting not found", 404)
    }

    const { proposedDate, location, time } = await request.json()

    const updated = await prisma.proposedMeeting.update({
      where: { id },
      data: {
        proposedDate: proposedDate ? new Date(proposedDate) : existing.proposedDate,
        location: location?.trim() || null,
        time: time?.trim() || null,
      },
    })

    return NextResponse.json({ meeting: updated })
  } catch (error) {
    console.error("PATCH /api/governance/proposedmeeting/[id] error:", error)
    return errorResponse("Failed to update meeting: " + error.message, 500)
  }
}

export async function DELETE(request, { params }) {
    await connection()
    
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { id } = await params
    const existing = await prisma.proposedMeeting.findUnique({
      where: { id },
      include: { governanceBody: { select: { organizationId: true } } },
    })
    if (!existing) return errorResponse("Meeting not found", 404)
    if (existing.governanceBody.organizationId !== session.user.organizationId) {
      return errorResponse("Meeting not found", 404)
    }

    await prisma.proposedMeeting.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/governance/proposedmeeting/[id] error:", error)
    return errorResponse("Failed to delete meeting: " + error.message, 500)
  }
}