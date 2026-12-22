// import { NextResponse } from "next/server"
// import { prisma } from "@/lib/prisma"
// import { errorResponse, requireSession } from "@/lib/api-helpers"
// import { deleteFromCloudinary } from "@/lib/cloudinary"

// export async function DELETE(request, { params }) {
//   try {
//     const session = await requireSession()
//     if (!session) return errorResponse("Unauthorized", 401)

//     const { id } = await params
//     const existing = await prisma.actualMeeting.findUnique({
//       where: { id },
//       include: { governanceBody: { select: { organizationId: true } } },
//     })
//     if (!existing) return errorResponse("Meeting not found", 404)
//     if (existing.governanceBody.organizationId !== session.user.organizationId) {
//       return errorResponse("Meeting not found", 404)
//     }

//     // Clean up Cloudinary files
//     if (existing.agendaFilePublicId) {
//       await deleteFromCloudinary(existing.agendaFilePublicId, false)
//     }
//     if (existing.minutesFilePublicId) {
//       await deleteFromCloudinary(existing.minutesFilePublicId, false)
//     }

//     await prisma.actualMeeting.delete({ where: { id } })

//     return NextResponse.json({ success: true })
//   } catch (error) {
//     console.error("DELETE /api/governance/actualmeeting/[id] error:", error)
//     return errorResponse("Failed to delete meeting: " + error.message, 500)
//   }
// }





// app/api/governance/actualmeeting/[id]/route.js
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { errorResponse, requireSession } from "@/lib/api-helpers"
import {
  uploadToCloudinary,
  validateFile,
  deleteFromCloudinary,
} from "@/lib/cloudinary"

import { connection } from "next/server"

async function verifyMeetingAccess(id, organizationId) {
  const meeting = await prisma.actualMeeting.findUnique({
    where: { id },
    include: {
      governanceBody: { select: { organizationId: true } },
      attachments: true,
    },
  })
  if (!meeting) return null
  if (meeting.governanceBody.organizationId !== organizationId) return null
  return meeting
}

export async function PATCH(request, { params }) {
        await connection()

  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { id } = await params
    const existing = await verifyMeetingAccess(id, session.user.organizationId)
    if (!existing) return errorResponse("Meeting not found", 404)

    const formData = await request.formData()
    const meetingDate = formData.get("meetingDate")
    const venue = formData.get("venue")
    const keyDecisions = formData.get("keyDecisions")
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

    // Validate attendee ids belong to this body
    if (attendeeIds.length > 0) {
      const validMembers = await prisma.governanceMember.findMany({
        where: { id: { in: attendeeIds }, governanceBodyId: existing.governanceBodyId },
        select: { id: true },
      })
      if (validMembers.length !== attendeeIds.length) {
        return errorResponse("One or more selected members are invalid", 400)
      }
    }

    // Determine which attachments to remove — only ones belonging to this meeting
    const attachmentsToRemove = existing.attachments.filter((a) =>
      removeIds.includes(a.id)
    )

    // Collect new files
    const agendaFiles = formData.getAll("agendaFiles").filter((f) => f && f.size > 0)
    const minutesFiles = formData.getAll("minutesFiles").filter((f) => f && f.size > 0)

    for (const f of [...agendaFiles, ...minutesFiles]) {
      const err = validateFile(f)
      if (err) return errorResponse(`${f.name}: ${err}`, 400)
    }

    // Upload new files
    const folder = `governance/${existing.governanceBodyId}/meetings`
    const uploadedAttachments = []
    for (const f of agendaFiles) {
      const up = await uploadToCloudinary(f, folder, "agenda_")
      uploadedAttachments.push({
        fileType: "AGENDA",
        fileName: up.name,
        fileUrl: up.url,
        fileSize: up.size,
        publicId: up.publicId,
      })
    }
    for (const f of minutesFiles) {
      const up = await uploadToCloudinary(f, folder, "minutes_")
      uploadedAttachments.push({
        fileType: "MINUTES",
        fileName: up.name,
        fileUrl: up.url,
        fileSize: up.size,
        publicId: up.publicId,
      })
    }

    // Transaction: update meeting, replace attendees, remove old attachments, add new ones
    const updated = await prisma.$transaction(async (tx) => {
      await tx.actualMeeting.update({
        where: { id },
        data: {
          meetingDate: meetingDate ? new Date(meetingDate) : existing.meetingDate,
          venue: venue?.trim() || null,
          keyDecisions: keyDecisions?.trim() || null,
        },
      })

      // Replace attendees
      await tx.meetingAttendee.deleteMany({
        where: { actualMeetingId: id },
      })
      if (attendeeIds.length > 0) {
        await tx.meetingAttendee.createMany({
          data: attendeeIds.map((mid) => ({
            actualMeetingId: id,
            governanceMemberId: mid,
          })),
        })
      }

      // Remove selected attachments
      if (attachmentsToRemove.length > 0) {
        await tx.meetingAttachment.deleteMany({
          where: { id: { in: attachmentsToRemove.map((a) => a.id) } },
        })
      }

      // Add new attachments
      if (uploadedAttachments.length > 0) {
        await tx.meetingAttachment.createMany({
          data: uploadedAttachments.map((a) => ({
            actualMeetingId: id,
            ...a,
          })),
        })
      }

      return tx.actualMeeting.findUnique({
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

    // Clean up Cloudinary files AFTER DB succeeds
    for (const a of attachmentsToRemove) {
      await deleteFromCloudinary(a.publicId, false)
    }

    return NextResponse.json({ meeting: updated })
  } catch (error) {
    console.error("PATCH /api/governance/actualmeeting/[id] error:", error)
    return errorResponse("Failed to update meeting: " + error.message, 500)
  }
}

export async function DELETE(request, { params }) {
        await connection()
        
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { id } = await params
    const existing = await verifyMeetingAccess(id, session.user.organizationId)
    if (!existing) return errorResponse("Meeting not found", 404)

    await prisma.actualMeeting.delete({ where: { id } })

    // Clean up Cloudinary files
    for (const a of existing.attachments) {
      await deleteFromCloudinary(a.publicId, false)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/governance/actualmeeting/[id] error:", error)
    return errorResponse("Failed to delete meeting: " + error.message, 500)
  }
}