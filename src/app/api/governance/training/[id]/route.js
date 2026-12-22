import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { errorResponse, requireSession } from "@/lib/api-helpers"
import {
  uploadToCloudinary,
  validateFile,
  deleteFromCloudinary,
} from "@/lib/cloudinary"

import { connection } from "next/server"


async function verifyAccess(id, organizationId) {
  const training = await prisma.governanceTraining.findUnique({
    where: { id },
    include: {
      governanceBody: { select: { organizationId: true } },
      attachments: true,
    },
  })
  if (!training) return null
  if (training.governanceBody.organizationId !== organizationId) return null
  return training
}

export async function PATCH(request, { params }) {
  await connection()
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { id } = await params
    const existing = await verifyAccess(id, session.user.organizationId)
    if (!existing) return errorResponse("Training not found", 404)

    const formData = await request.formData()
    const trainingDate = formData.get("trainingDate")
    const durationHours = formData.get("durationHours")
    const topic = formData.get("topic")
    const description = formData.get("description")
    const organizedBy = formData.get("organizedBy")
    const facilitatorName = formData.get("facilitatorName")
    const facilitatorCredential = formData.get("facilitatorCredential")
    const attendeeIdsRaw = formData.get("attendeeIds")
    const removeAttachmentIdsRaw = formData.get("removeAttachmentIds")

    let attendeeIds = []
    try {
      attendeeIds = attendeeIdsRaw ? JSON.parse(attendeeIdsRaw) : []
    } catch {
      return errorResponse("Invalid attendee list", 400)
    }

    let removeIds = []
    try {
      removeIds = removeAttachmentIdsRaw ? JSON.parse(removeAttachmentIdsRaw) : []
    } catch {
      return errorResponse("Invalid removal list", 400)
    }

    if (attendeeIds.length > 0) {
      const validMembers = await prisma.governanceMember.findMany({
        where: { id: { in: attendeeIds }, governanceBodyId: existing.governanceBodyId },
        select: { id: true },
      })
      if (validMembers.length !== attendeeIds.length) {
        return errorResponse("One or more selected members are invalid", 400)
      }
    }

    const attachmentsToRemove = existing.attachments.filter((a) =>
      removeIds.includes(a.id)
    )

    const certFiles = formData.getAll("certificateFiles").filter((f) => f && f.size > 0)
    const materialFiles = formData.getAll("materialFiles").filter((f) => f && f.size > 0)

    for (const f of [...certFiles, ...materialFiles]) {
      const err = validateFile(f)
      if (err) return errorResponse(`${f.name}: ${err}`, 400)
    }

    const folder = `governance/${existing.governanceBodyId}/trainings`
    const uploadedAttachments = []
    for (const f of certFiles) {
      const up = await uploadToCloudinary(f, folder, "certificate_")
      uploadedAttachments.push({
        fileType: "CERTIFICATE",
        fileName: up.name,
        fileUrl: up.url,
        fileSize: up.size,
        publicId: up.publicId,
      })
    }
    for (const f of materialFiles) {
      const up = await uploadToCloudinary(f, folder, "material_")
      uploadedAttachments.push({
        fileType: "MATERIAL",
        fileName: up.name,
        fileUrl: up.url,
        fileSize: up.size,
        publicId: up.publicId,
      })
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.governanceTraining.update({
        where: { id },
        data: {
          trainingDate: trainingDate ? new Date(trainingDate) : existing.trainingDate,
          durationHours: durationHours ? parseFloat(durationHours) : null,
          topic: topic?.trim() || existing.topic,
          description: description?.trim() || null,
          organizedBy: organizedBy?.trim() || null,
          facilitatorName: facilitatorName?.trim() || null,
          facilitatorCredential: facilitatorCredential?.trim() || null,
        },
      })

      await tx.trainingAttendee.deleteMany({
        where: { governanceTrainingId: id },
      })
      if (attendeeIds.length > 0) {
        await tx.trainingAttendee.createMany({
          data: attendeeIds.map((mid) => ({
            governanceTrainingId: id,
            governanceMemberId: mid,
          })),
        })
      }

      if (attachmentsToRemove.length > 0) {
        await tx.trainingAttachment.deleteMany({
          where: { id: { in: attachmentsToRemove.map((a) => a.id) } },
        })
      }

      if (uploadedAttachments.length > 0) {
        await tx.trainingAttachment.createMany({
          data: uploadedAttachments.map((a) => ({
            governanceTrainingId: id,
            ...a,
          })),
        })
      }

      return tx.governanceTraining.findUnique({
        where: { id },
        include: {
          attendees: {
            include: {
              governanceMember: {
                select: { id: true, fullName: true, role: true },
              },
            },
          },
          attachments: true,
        },
      })
    })

    for (const a of attachmentsToRemove) {
      await deleteFromCloudinary(a.publicId, false)
    }

    return NextResponse.json({ training: updated })
  } catch (error) {
    console.error("PATCH /api/governance/training/[id] error:", error)
    return errorResponse("Failed to update training: " + error.message, 500)
  }
}

export async function DELETE(request, { params }) {
    await connection()
    
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { id } = await params
    const existing = await verifyAccess(id, session.user.organizationId)
    if (!existing) return errorResponse("Training not found", 404)

    await prisma.governanceTraining.delete({ where: { id } })

    for (const a of existing.attachments) {
      await deleteFromCloudinary(a.publicId, false)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/governance/training/[id] error:", error)
    return errorResponse("Failed to delete training: " + error.message, 500)
  }
}