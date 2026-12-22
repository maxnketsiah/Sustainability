import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  errorResponse,
  requireSession,
  verifyGovernanceBodyAccess,
} from "@/lib/api-helpers"
import { uploadToCloudinary, validateFile } from "@/lib/cloudinary"
import { connection } from "next/server"


export async function GET(request) {
    await connection()
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { searchParams } = new URL(request.url)
    const governanceBodyId = searchParams.get("governanceBodyId")
    const search = searchParams.get("search") || ""
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"))
    const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get("pageSize") || "10")))

    if (!governanceBodyId) return errorResponse("governanceBodyId is required", 400)

    const body = await verifyGovernanceBodyAccess(
      governanceBodyId,
      session.user.organizationId
    )
    if (!body) return errorResponse("Governance body not found", 404)

    const where = { governanceBodyId }
    if (search.trim()) {
      where.OR = [
        { topic: { contains: search.trim(), mode: "insensitive" } },
        { organizer: { contains: search.trim(), mode: "insensitive" } },
      ]
    }

    const [total, trainings] = await prisma.$transaction([
      prisma.governanceTraining.count({ where }),
      prisma.governanceTraining.findMany({
        where,
        orderBy: { trainingDate: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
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
      }),
    ])

    return NextResponse.json(
      {
        trainings,
        pagination: {
          total,
          page,
          pageSize,
          totalPages: Math.ceil(total / pageSize),
        },
      },
      { headers: { "Cache-Control": "no-cache, no-store, must-revalidate" } }
    )
  } catch (error) {
    console.error("GET /api/governance/training error:", error)
    return errorResponse("Failed to fetch trainings: " + error.message, 500)
  }
}

export async function POST(request) {
    await connection()
    
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const formData = await request.formData()
    const governanceBodyId = formData.get("governanceBodyId")
    const trainingDate = formData.get("trainingDate")
    const durationHours = formData.get("durationHours")
    const topic = formData.get("topic")
    const description = formData.get("description")
    const organizedBy = formData.get("organizedBy")
    const facilitatorName = formData.get("facilitatorName")
    const facilitatorCredential = formData.get("facilitatorCredential")
    const attendeeIdsRaw = formData.get("attendeeIds")

    if (!governanceBodyId) return errorResponse("governanceBodyId is required", 400)
    if (!trainingDate) return errorResponse("Training date is required", 400)
    if (!topic?.trim()) return errorResponse("Training topic is required", 400)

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

    if (attendeeIds.length > 0) {
      const validMembers = await prisma.governanceMember.findMany({
        where: { id: { in: attendeeIds }, governanceBodyId },
        select: { id: true },
      })
      if (validMembers.length !== attendeeIds.length) {
        return errorResponse("One or more selected members are invalid", 400)
      }
    }

    const certFiles = formData.getAll("certificateFiles").filter((f) => f && f.size > 0)
    const materialFiles = formData.getAll("materialFiles").filter((f) => f && f.size > 0)

    for (const f of [...certFiles, ...materialFiles]) {
      const err = validateFile(f)
      if (err) return errorResponse(`${f.name}: ${err}`, 400)
    }

    const folder = `governance/${governanceBodyId}/trainings`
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

    const created = await prisma.$transaction(async (tx) => {
      const training = await tx.governanceTraining.create({
        data: {
          governanceBodyId,
          trainingDate: new Date(trainingDate),
          durationHours: durationHours ? parseFloat(durationHours) : null,
          topic: topic.trim(),
          description: description?.trim() || null,
          organizedBy: organizedBy?.trim() || null,
          facilitatorName: facilitatorName?.trim() || null,
          facilitatorCredential: facilitatorCredential?.trim() || null,
        },
      })

      if (attendeeIds.length > 0) {
        await tx.trainingAttendee.createMany({
          data: attendeeIds.map((id) => ({
            governanceTrainingId: training.id,
            governanceMemberId: id,
          })),
        })
      }

      if (uploadedAttachments.length > 0) {
        await tx.trainingAttachment.createMany({
          data: uploadedAttachments.map((a) => ({
            governanceTrainingId: training.id,
            ...a,
          })),
        })
      }

      return tx.governanceTraining.findUnique({
        where: { id: training.id },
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

    return NextResponse.json({ training: created }, { status: 201 })
  } catch (error) {
    console.error("POST /api/governance/training error:", error)
    return errorResponse("Failed to create training: " + error.message, 500)
  }
}