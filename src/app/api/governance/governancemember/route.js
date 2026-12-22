
// // app/api/governance/governancemember/route.js
// import { NextResponse } from "next/server"
// import { prisma } from "@/lib/prisma"



// export async function POST(request) {
//   let body
//   try {
//     body = await request.json()
//   } catch {
//     return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
//   }

//   const {
//     governanceBodyId,
//     fullName,
//     role,
//     email,
//     phone,
//     dateOfBirth,
//     appointmentDate,
//     appointedBy,
//     isIndependent,
//     certifications,
//   } = body

//   if (!governanceBodyId) {
//     return NextResponse.json(
//       { error: "Governance body ID is required" },
//       { status: 400 }
//     )
//   }
//   if (!fullName || !fullName.trim()) {
//     return NextResponse.json({ error: "Full name is required" }, { status: 400 })
//   }

//   // Normalize certifications to an array of trimmed strings
//   const certList = Array.isArray(certifications)
//     ? certifications.map((c) => String(c).trim()).filter(Boolean)
//     : []

//   try {
//     const member = await prisma.governanceMember.create({
//       data: {
//         governanceBodyId,
//         fullName: fullName.trim(),
//         role: role?.trim() || null,
//         email: email?.trim() || null,
//         phone: phone?.trim() || null,
//         dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
//         appointmentDate: appointmentDate ? new Date(appointmentDate) : null,
//         appointedBy: appointedBy?.trim() || null,
//         isIndependent: Boolean(isIndependent),
//         certifications: certList,
//       },
//     })

//     return NextResponse.json({ member }, { status: 201 })
//   } catch (err) {
//     console.error(err)
//     return NextResponse.json(
//       { error: "Failed to create governance member" },
//       { status: 500 }
//     )
//   }
// }


// export async function GET(request) {
//   const { searchParams } = new URL(request.url)
//   const governanceBodyId = searchParams.get("governanceBodyId")

//   if (!governanceBodyId) {
//     return NextResponse.json(
//       { error: "governanceBodyId query param is required" },
//       { status: 400 }
//     )
//   }

//   const members = await prisma.governanceMember.findMany({
//     where: { governanceBodyId },
//     orderBy: { createdAt: "desc" },
//   })

//   return NextResponse.json({ members })
// }










import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  errorResponse,
  requireSession,
  verifyGovernanceBodyAccess,
} from "@/lib/api-helpers"

// export async function GET(request) {
//   try {
//     const session = await requireSession()
//     if (!session) return errorResponse("Unauthorized", 401)

//     const { searchParams } = new URL(request.url)
//     const governanceBodyId = searchParams.get("governanceBodyId")

//     if (!governanceBodyId) {
//       return errorResponse("governanceBodyId query param is required", 400)
//     }

//     // Verify the governance body belongs to the session's current organization
//     const body = await verifyGovernanceBodyAccess(
//       governanceBodyId,
//       session.user.organizationId
//     )
//     if (!body) return errorResponse("Governance body not found", 404)

//     const members = await prisma.governanceMember.findMany({
//       where: { governanceBodyId },
//       orderBy: { createdAt: "desc" },
//     })

//     return NextResponse.json(
//       { members },
//       {
//         headers: { "Cache-Control": "no-cache, no-store, must-revalidate" },
//       }
//     )
//   } catch (error) {
//     console.error("GET /api/governance/governancemember error:", error)
//     return errorResponse("Failed to fetch members: " + error.message, 500)
//   }
// }

import { NextResponse } from "next/server"

export async function GET(request) {
    await connection()

  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { searchParams } = new URL(request.url)
    const governanceBodyId = searchParams.get("governanceBodyId")
    const filter = searchParams.get("filter") // 'active' | 'past' | null

    if (!governanceBodyId) {
      return errorResponse("governanceBodyId query param is required", 400)
    }

    const body = await verifyGovernanceBodyAccess(
      governanceBodyId,
      session.user.organizationId
    )
    if (!body) return errorResponse("Governance body not found", 404)

    const where = { governanceBodyId }
    if (filter === "active") {
      where.status = "ACTIVE"
    } else if (filter === "past") {
      where.status = { in: ["RESIGNED", "RETIRED", "SUSPENDED"] }
    }

    const members = await prisma.governanceMember.findMany({
      where,
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(
      { members },
      {
        headers: { "Cache-Control": "no-cache, no-store, must-revalidate" },
      }
    )
  } catch (error) {
    console.error("GET /api/governance/governancemember error:", error)
    return errorResponse("Failed to fetch members: " + error.message, 500)
  }
}



export async function POST(request) {
    await connection()
    
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    let body
    try {
      body = await request.json()
    } catch {
      return errorResponse("Invalid JSON body", 400)
    }

    const {
      governanceBodyId,
      fullName,
      role,
      email,
      phone,
      dateOfBirth,
      appointmentDate,
      appointedBy,
      isIndependent,
      certifications,
    } = body

    if (!governanceBodyId) {
      return errorResponse("Governance body ID is required", 400)
    }
    if (!fullName || !fullName.trim()) {
      return errorResponse("Full name is required", 400)
    }

    // Verify the governance body belongs to the session's current organization
    const govBody = await verifyGovernanceBodyAccess(
      governanceBodyId,
      session.user.organizationId
    )
    if (!govBody) return errorResponse("Governance body not found", 404)

    // Normalize certifications to an array of trimmed strings
    const certList = Array.isArray(certifications)
      ? certifications.map((c) => String(c).trim()).filter(Boolean)
      : []

    const member = await prisma.governanceMember.create({
      data: {
        governanceBodyId,
        fullName: fullName.trim(),
        role: role?.trim() || null,
        email: email?.trim() || null,
        phone: phone?.trim() || null,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        appointmentDate: appointmentDate ? new Date(appointmentDate) : null,
        appointedBy: appointedBy?.trim() || null,
        isIndependent: Boolean(isIndependent),
        certifications: certList,
      },
    })

    return NextResponse.json({ member }, { status: 201 })
  } catch (error) {
    console.error("POST /api/governance/governancemember error:", error)
    return errorResponse("Failed to create governance member", 500)
  }
}