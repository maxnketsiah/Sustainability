// app/api/organizations/route.js

import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { errorResponse, requireSession } from "@/lib/api-helpers"
import { connection } from "next/server"



export async function POST(request) {
    await connection()

  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { name, address, industry, businessType, yearEnd } = await request.json()
    if (!name?.trim()) return errorResponse("Organization name is required", 400)

    const result = await prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          name: name.trim(),
          address: address?.trim() || null,
          industry: industry?.trim() || null,
          businessType: businessType || null,
          yearEnd: yearEnd || null,
        },
      })

      await tx.membership.create({
        data: {
          userId: session.user.id,
          organizationId: org.id,
          role: "OWNER",
        },
      })

      return org
    })

    return NextResponse.json({ organization: result }, { status: 201 })
  } catch (error) {
    console.error("POST /api/organizations error:", error)
    return errorResponse("Failed to create organization", 500)
  }
}

export async function GET() {
    await connection()
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const memberships = await prisma.membership.findMany({
      where: { userId: session.user.id, status: "ACTIVE" },
      include: { organization: true },
      orderBy: { createdAt: "asc" },
    })

    const organizations = memberships.map((m) => ({
      ...m.organization,
      role: m.role,
    }))

    return NextResponse.json({ organizations })
  } catch (error) {
    console.error("GET /api/organizations error:", error)
    return errorResponse("Failed to fetch organizations", 500)
  }
}