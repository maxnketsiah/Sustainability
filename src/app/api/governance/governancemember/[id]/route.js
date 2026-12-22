import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  errorResponse,
  requireSession,
  verifyGovernanceBodyAccess,
} from "@/lib/api-helpers"

import { connection } from "next/server"


// PATCH — update a member
export async function PATCH(request, { params }) {
    await connection()
    
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { id } = await params
    const body = await request.json()

    const existing = await prisma.governanceMember.findUnique({
      where: { id },
      include: { governanceBody: { select: { organizationId: true } } },
    })
    if (!existing) return errorResponse("Member not found", 404)

    if (existing.governanceBody.organizationId !== session.user.organizationId) {
      return errorResponse("Member not found", 404)
    }

    const {
      fullName,
      role,
      email,
      phone,
      dateOfBirth,
      appointmentDate,
      appointedBy,
      isIndependent,
      certifications,
      status,
      resignationDate,
      resignationReason,
    } = body

    const certList = Array.isArray(certifications)
      ? certifications.map((c) => String(c).trim()).filter(Boolean)
      : []

    const data = {
      fullName: fullName?.trim() || existing.fullName,
      role: role?.trim() || null,
      email: email?.trim() || null,
      phone: phone?.trim() || null,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
      appointmentDate: appointmentDate ? new Date(appointmentDate) : null,
      appointedBy: appointedBy?.trim() || null,
      isIndependent: Boolean(isIndependent),
      certifications: certList,
      status: status || existing.status,
    }

    // Conditional fields for non-active statuses
    if (status === "RESIGNED" || status === "RETIRED" || status === "SUSPENDED") {
      data.resignationDate = resignationDate ? new Date(resignationDate) : null
      data.resignationReason = resignationReason?.trim() || null
    } else {
      data.resignationDate = null
      data.resignationReason = null
    }

    const member = await prisma.governanceMember.update({
      where: { id },
      data,
    })

    return NextResponse.json({ member })
  } catch (error) {
    console.error("PATCH /api/governance/governancemember/[id] error:", error)
    return errorResponse("Failed to update member: " + error.message, 500)
  }
}

// DELETE — remove a member
export async function DELETE(request, { params }) {
  await connection()
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { id } = await params

    const existing = await prisma.governanceMember.findUnique({
      where: { id },
      include: { governanceBody: { select: { organizationId: true } } },
    })
    if (!existing) return errorResponse("Member not found", 404)

    if (existing.governanceBody.organizationId !== session.user.organizationId) {
      return errorResponse("Member not found", 404)
    }

    await prisma.governanceMember.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/governance/governancemember/[id] error:", error)
    return errorResponse("Failed to delete member: " + error.message, 500)
  }
}