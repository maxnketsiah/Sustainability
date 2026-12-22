
// // app/api/governance/actualmeeting/route.js
// import { NextResponse } from "next/server"
// import { prisma } from "@/lib/prisma"
// import {
//   errorResponse,
//   requireSession,
//   verifyGovernanceBodyAccess,
// } from "@/lib/api-helpers"
// import { uploadToCloudinary, validateFile } from "@/lib/cloudinary"

// export async function GET(request) {
//   try {
//     const session = await requireSession()
//     if (!session) return errorResponse("Unauthorized", 401)

//     const { searchParams } = new URL(request.url)
//     const governanceBodyId = searchParams.get("governanceBodyId")
//     if (!governanceBodyId) return errorResponse("governanceBodyId is required", 400)

//     const body = await verifyGovernanceBodyAccess(
//       governanceBodyId,
//       session.user.organizationId
//     )
//     if (!body) return errorResponse("Governance body not found", 404)

//     const meetings = await prisma.actualMeeting.findMany({
//       where: { governanceBodyId },
//       orderBy: { meetingDate: "desc" },
//       include: {
//         attendees: {
//           include: {
//             governanceMember: {
//               select: { id: true, fullName: true, role: true },
//             },
//           },
//         },
//       },
//     })

//     return NextResponse.json(
//       { meetings },
//       { headers: { "Cache-Control": "no-cache, no-store, must-revalidate" } }
//     )
//   } catch (error) {
//     console.error("GET /api/governance/actualmeeting error:", error)
//     return errorResponse("Failed to fetch actual meetings: " + error.message, 500)
//   }
// }

// export async function POST(request) {
//   try {
//     const session = await requireSession()
//     if (!session) return errorResponse("Unauthorized", 401)

//     const formData = await request.formData()
//     const governanceBodyId = formData.get("governanceBodyId")
//     const meetingDate = formData.get("meetingDate")
//     const venue = formData.get("venue")
//     const keyDecisions = formData.get("keyDecisions")
//     const attendeeIdsRaw = formData.get("attendeeIds") // JSON array of member ids
//     const agendaFile = formData.get("agendaFile")
//     const minutesFile = formData.get("minutesFile")

//     if (!governanceBodyId) return errorResponse("governanceBodyId is required", 400)
//     if (!meetingDate) return errorResponse("Meeting date is required", 400)

//     const body = await verifyGovernanceBodyAccess(
//       governanceBodyId,
//       session.user.organizationId
//     )
//     if (!body) return errorResponse("Governance body not found", 404)

//     // Parse attendee ids
//     let attendeeIds = []
//     try {
//       attendeeIds = attendeeIdsRaw ? JSON.parse(attendeeIdsRaw) : []
//     } catch {
//       return errorResponse("Invalid attendee list", 400)
//     }

//     // Validate files
//     if (agendaFile && agendaFile.size > 0) {
//       const err = validateFile(agendaFile)
//       if (err) return errorResponse("Agenda: " + err, 400)
//     }
//     if (minutesFile && minutesFile.size > 0) {
//       const err = validateFile(minutesFile)
//       if (err) return errorResponse("Minutes: " + err, 400)
//     }

//     // Verify all attendee ids belong to this governance body
//     if (attendeeIds.length > 0) {
//       const validMembers = await prisma.governanceMember.findMany({
//         where: { id: { in: attendeeIds }, governanceBodyId },
//         select: { id: true },
//       })
//       if (validMembers.length !== attendeeIds.length) {
//         return errorResponse("One or more selected members are invalid", 400)
//       }
//     }

//     // Upload files to Cloudinary
//     const folder = `governance/${governanceBodyId}/meetings`
//     let agendaData = {}
//     let minutesData = {}

//     if (agendaFile && agendaFile.size > 0) {
//       const uploaded = await uploadToCloudinary(agendaFile, folder, "agenda_")
//       agendaData = {
//         agendaFileUrl: uploaded.url,
//         agendaFileName: uploaded.name,
//         agendaFileSize: uploaded.size,
//         agendaFilePublicId: uploaded.publicId,
//       }
//     }
//     if (minutesFile && minutesFile.size > 0) {
//       const uploaded = await uploadToCloudinary(minutesFile, folder, "minutes_")
//       minutesData = {
//         minutesFileUrl: uploaded.url,
//         minutesFileName: uploaded.name,
//         minutesFileSize: uploaded.size,
//         minutesFilePublicId: uploaded.publicId,
//       }
//     }

//     // Create meeting + attendees in a transaction
//     const created = await prisma.$transaction(async (tx) => {
//       const meeting = await tx.actualMeeting.create({
//         data: {
//           governanceBodyId,
//           meetingDate: new Date(meetingDate),
//           venue: venue?.trim() || null,
//           keyDecisions: keyDecisions?.trim() || null,
//           ...agendaData,
//           ...minutesData,
//         },
//       })

//       if (attendeeIds.length > 0) {
//         await tx.meetingAttendee.createMany({
//           data: attendeeIds.map((id) => ({
//             actualMeetingId: meeting.id,
//             governanceMemberId: id,
//           })),
//         })
//       }

//       return tx.actualMeeting.findUnique({
//         where: { id: meeting.id },
//         include: {
//           attendees: {
//             include: {
//               governanceMember: {
//                 select: { id: true, fullName: true, role: true },
//               },
//             },
//           },
//         },
//       })
//     })

//     return NextResponse.json({ meeting: created }, { status: 201 })
//   } catch (error) {
//     console.error("POST /api/governance/actualmeeting error:", error)
//     return errorResponse("Failed to create meeting: " + error.message, 500)
//   }
// }








import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  errorResponse,
  requireSession,
  verifyGovernanceBodyAccess,
} from "@/lib/api-helpers"
import { uploadToCloudinary, validateFile } from "@/lib/cloudinary"


export const dynamic = "force-dynamic"

export async function GET(request) {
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

    const meetings = await prisma.actualMeeting.findMany({
      where: { governanceBodyId },
      orderBy: { meetingDate: "desc" },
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

    return NextResponse.json(
      { meetings },
      { headers: { "Cache-Control": "no-cache, no-store, must-revalidate" } }
    )
  } catch (error) {
    console.error("GET /api/governance/actualmeeting error:", error)
    return errorResponse("Failed to fetch actual meetings: " + error.message, 500)
  }
}

export async function POST(request) {
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const formData = await request.formData()
    const governanceBodyId = formData.get("governanceBodyId")
    const meetingDate = formData.get("meetingDate")
    const venue = formData.get("venue")
    const keyDecisions = formData.get("keyDecisions")
    const attendeeIdsRaw = formData.get("attendeeIds")

    if (!governanceBodyId) return errorResponse("governanceBodyId is required", 400)
    if (!meetingDate) return errorResponse("Meeting date is required", 400)

    const body = await verifyGovernanceBodyAccess(
      governanceBodyId,
      session.user.organizationId
    )
    if (!body) return errorResponse("Governance body not found", 404)

    let attendeeIds = []
    try {
      attendeeIds = attendeeIdsRaw ? JSON.parse(attendeeIdsRaw) : []
    } catch {
      return errorResponse("Invalid attendee list", 400)
    }

    // Collect all files — FormData can have multiple entries per key
    const agendaFiles = formData.getAll("agendaFiles").filter((f) => f && f.size > 0)
    const minutesFiles = formData.getAll("minutesFiles").filter((f) => f && f.size > 0)

    // Validate
    for (const f of [...agendaFiles, ...minutesFiles]) {
      const err = validateFile(f)
      if (err) return errorResponse(`${f.name}: ${err}`, 400)
    }

    // Verify attendee ids
    if (attendeeIds.length > 0) {
      const validMembers = await prisma.governanceMember.findMany({
        where: { id: { in: attendeeIds }, governanceBodyId },
        select: { id: true },
      })
      if (validMembers.length !== attendeeIds.length) {
        return errorResponse("One or more selected members are invalid", 400)
      }
    }

    // Upload all files
    const folder = `governance/${governanceBodyId}/meetings`
    const uploadedAttachments = []

    for (const f of agendaFiles) {
      const uploaded = await uploadToCloudinary(f, folder, "agenda_")
      uploadedAttachments.push({
        fileType: "AGENDA",
        fileName: uploaded.name,
        fileUrl: uploaded.url,
        fileSize: uploaded.size,
        publicId: uploaded.publicId,
      })
    }
    for (const f of minutesFiles) {
      const uploaded = await uploadToCloudinary(f, folder, "minutes_")
      uploadedAttachments.push({
        fileType: "MINUTES",
        fileName: uploaded.name,
        fileUrl: uploaded.url,
        fileSize: uploaded.size,
        publicId: uploaded.publicId,
      })
    }

    // Create meeting + attendees + attachments in a transaction
    const created = await prisma.$transaction(async (tx) => {
      const meeting = await tx.actualMeeting.create({
        data: {
          governanceBodyId,
          meetingDate: new Date(meetingDate),
          venue: venue?.trim() || null,
          keyDecisions: keyDecisions?.trim() || null,
        },
      })

      if (attendeeIds.length > 0) {
        await tx.meetingAttendee.createMany({
          data: attendeeIds.map((id) => ({
            actualMeetingId: meeting.id,
            governanceMemberId: id,
          })),
        })
      }

      if (uploadedAttachments.length > 0) {
        await tx.meetingAttachment.createMany({
          data: uploadedAttachments.map((a) => ({
            actualMeetingId: meeting.id,
            ...a,
          })),
        })
      }

      return tx.actualMeeting.findUnique({
        where: { id: meeting.id },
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

    return NextResponse.json({ meeting: created }, { status: 201 })
  } catch (error) {
    console.error("POST /api/governance/actualmeeting error:", error)
    return errorResponse("Failed to create meeting: " + error.message, 500)
  }
}