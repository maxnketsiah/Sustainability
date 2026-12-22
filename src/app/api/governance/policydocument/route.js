
// app/api/governance/policydocument/route.js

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
    const category = searchParams.get("category")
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
    if (category) where.category = category
    if (search.trim()) {
      where.name = { contains: search.trim(), mode: "insensitive" }
    }

    const [total, documents] = await prisma.$transaction([
      prisma.policyDocument.count({ where }),
      prisma.policyDocument.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ])

    return NextResponse.json(
      {
        documents,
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
    console.error("GET /api/governance/policydocument error:", error)
    return errorResponse("Failed to fetch policy documents: " + error.message, 500)
  }
}



export async function POST(request) {

    await connection()
    
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const formData = await request.formData()
    const governanceBodyId = formData.get("governanceBodyId")
    const name = formData.get("name")
    const category = formData.get("category")
    const approvalDate = formData.get("approvalDate")
    const approvedBy = formData.get("approvedBy")
    const withdrawnDate = formData.get("withdrawnDate")
    const withdrawnBy = formData.get("withdrawnBy")
    const revisedDate = formData.get("revisedDate")
    const revisedBy = formData.get("revisedBy")
    const policyFile = formData.get("policyFile")

    if (!governanceBodyId) return errorResponse("governanceBodyId is required", 400)
    if (!name?.trim()) return errorResponse("Policy name is required", 400)
    if (!category) return errorResponse("Policy category is required", 400)

    const body = await verifyGovernanceBodyAccess(
      governanceBodyId,
      session.user.organizationId
    )
    if (!body) return errorResponse("Governance body not found", 404)

    let fileData = {}
    if (policyFile && policyFile.size > 0) {
      const err = validateFile(policyFile)
      if (err) return errorResponse(err, 400)

      const folder = `governance/${governanceBodyId}/policies`
      const uploaded = await uploadToCloudinary(policyFile, folder, "policy_")
      fileData = {
        fileName: uploaded.name,
        fileUrl: uploaded.url,
        fileSize: uploaded.size,
        publicId: uploaded.publicId,
      }
    }

    const document = await prisma.policyDocument.create({
      data: {
        governanceBodyId,
        name: name.trim(),
        category,
        approvalDate: approvalDate ? new Date(approvalDate) : null,
        approvedBy: approvedBy?.trim() || null,
        withdrawnDate: withdrawnDate ? new Date(withdrawnDate) : null,
        withdrawnBy: withdrawnBy?.trim() || null,
        revisedDate: revisedDate ? new Date(revisedDate) : null,
        revisedBy: revisedBy?.trim() || null,
        ...fileData,
      },
    })

    return NextResponse.json({ document }, { status: 201 })
  } catch (error) {
    console.error("POST /api/governance/policydocument error:", error)
    return errorResponse("Failed to create policy document: " + error.message, 500)
  }
}