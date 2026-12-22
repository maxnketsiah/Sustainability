// app/api/governance/policydocument/[id]/route.js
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
  const doc = await prisma.policyDocument.findUnique({
    where: { id },
    include: { governanceBody: { select: { organizationId: true } } },
  })
  if (!doc) return null
  if (doc.governanceBody.organizationId !== organizationId) return null
  return doc
}


export async function PATCH(request, { params }) {
    await connection()
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { id } = await params
    const existing = await verifyAccess(id, session.user.organizationId)
    if (!existing) return errorResponse("Policy document not found", 404)

    const formData = await request.formData()
    const name = formData.get("name")
    const category = formData.get("category")
    const approvalDate = formData.get("approvalDate")
    const approvedBy = formData.get("approvedBy")
    const withdrawnDate = formData.get("withdrawnDate")
    const withdrawnBy = formData.get("withdrawnBy")
    const revisedDate = formData.get("revisedDate")
    const revisedBy = formData.get("revisedBy")
    const policyFile = formData.get("policyFile")
    const removeFile = formData.get("removeFile") === "true"

    if (!name?.trim()) return errorResponse("Policy name is required", 400)
    if (!category) return errorResponse("Policy category is required", 400)

    let fileData = {}
    let oldPublicIdToDelete = null

    if (removeFile && existing.publicId) {
      oldPublicIdToDelete = existing.publicId
      fileData = { fileName: null, fileUrl: null, fileSize: null, publicId: null }
    } else if (policyFile && policyFile.size > 0) {
      const err = validateFile(policyFile)
      if (err) return errorResponse(err, 400)

      const folder = `governance/${existing.governanceBodyId}/policies`
      const uploaded = await uploadToCloudinary(policyFile, folder, "policy_")
      fileData = {
        fileName: uploaded.name,
        fileUrl: uploaded.url,
        fileSize: uploaded.size,
        publicId: uploaded.publicId,
      }
      if (existing.publicId) oldPublicIdToDelete = existing.publicId
    }

    const updated = await prisma.policyDocument.update({
      where: { id },
      data: {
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

    if (oldPublicIdToDelete) {
      await deleteFromCloudinary(oldPublicIdToDelete, false)
    }

    return NextResponse.json({ document: updated })
  } catch (error) {
    console.error("PATCH /api/governance/policydocument/[id] error:", error)
    return errorResponse("Failed to update policy document: " + error.message, 500)
  }
}


export async function DELETE(request, { params }) {
    await connection()
    
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { id } = await params
    const existing = await verifyAccess(id, session.user.organizationId)
    if (!existing) return errorResponse("Policy document not found", 404)

    await prisma.policyDocument.delete({ where: { id } })

    if (existing.publicId) {
      await deleteFromCloudinary(existing.publicId, false)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/governance/policydocument/[id] error:", error)
    return errorResponse("Failed to delete policy document: " + error.message, 500)
  }
}