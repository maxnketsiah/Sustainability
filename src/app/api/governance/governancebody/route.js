// import { NextResponse } from "next/server"
// import { prisma } from "@/lib/prisma"
// import { auth } from "@/auth"

// export async function POST(request) {
//   const session = await auth()
//   if (!session) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
//   }

//   let body
//   try {
//     body = await request.json()
//   } catch {
//     return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
//   }

//   const { bodyType, name, establishedDate, establishedBy } = body

//   if (!bodyType) {
//     return NextResponse.json({ error: "Body type is required" }, { status: 400 })
//   }
//   if (!name || !name.trim()) {
//     return NextResponse.json({ error: "Name is required" }, { status: 400 })
//   }

//   try {
//     const governanceBody = await prisma.governanceBody.create({
//       data: {
//         bodyType,
//         name: name.trim(),
//         establishedDate: establishedDate ? new Date(establishedDate) : null,
//         establishedBy: establishedBy?.trim() || null,
//         reportingYear: new Date().getFullYear(),
//       },
//     })

//     return NextResponse.json({ governanceBody }, { status: 201 })
//   } catch (err) {
//     console.error(err)
//     if (err.code === "P2002") {
//       return NextResponse.json(
//         { error: "A governance unit with this name already exists" },
//         { status: 409 }
//       )
//     }
//     return NextResponse.json(
//       { error: "Failed to create governance unit" },
//       { status: 500 }
//     )
//   }
// }

// export async function GET() {
//   const session = await auth()
//   if (!session) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
//   }

//   const bodies = await prisma.governanceBody.findMany({
//     orderBy: { createdAt: "desc" },
//     include: {
//       _count: {
//         select: { members: true, documents: true, meetings: true },
//       },
//     },
//   })

//   return NextResponse.json({ bodies })
// }






// import { NextResponse } from "next/server"
// import { prisma } from "@/lib/prisma"

// export async function POST(request) {
//   let body
//   try {
//     body = await request.json()
//   } catch {
//     return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
//   }

//   const { bodyType, name, establishedDate, establishedBy } = body

//   if (!bodyType) {
//     return NextResponse.json({ error: "Body type is required" }, { status: 400 })
//   }
//   if (!name || !name.trim()) {
//     return NextResponse.json({ error: "Name is required" }, { status: 400 })
//   }

//   try {
//     const governanceBody = await prisma.governanceBody.create({
//       data: {
//         bodyType,
//         name: name.trim(),
//         establishedDate: establishedDate ? new Date(establishedDate) : null,
//         establishedBy: establishedBy?.trim() || null,
//         reportingYear: new Date().getFullYear(),
//       },
//     })

//     return NextResponse.json({ governanceBody }, { status: 201 })
//   } catch (err) {
//     console.error(err)
//     if (err.code === "P2002") {
//       return NextResponse.json(
//         { error: "A governance unit with this name already exists" },
//         { status: 409 }
//       )
//     }
//     return NextResponse.json(
//       { error: "Failed to create governance unit" },
//       { status: 500 }
//     )
//   }
// }

// // export async function GET() {
// //   const bodies = await prisma.governanceBody.findMany({
// //     orderBy: { createdAt: "desc" },
// //     include: {
// //       _count: {
// //         select: { members: true, documents: true, meetings: true },
// //       },
// //     },
// //   })

// //   return NextResponse.json({ bodies })
// // }



// export async function GET() {
//   const bodies = await prisma.governanceBody.findMany({
//     orderBy: { createdAt: "desc" },
//   })

//   return NextResponse.json({ bodies })
// }





import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import {connection} from "next/server"




export async function POST(request) {
    await connection()
    
  const session = await auth()
  if (!session?.user?.organizationId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const organizationId = session.user.organizationId

  let body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const { bodyType, name, establishedDate, establishedBy } = body

  if (!bodyType) return NextResponse.json({ error: "Body type is required" }, { status: 400 })
  if (!name || !name.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 })

  try {
    const governanceBody = await prisma.governanceBody.create({
      data: {
        organizationId,
        bodyType,
        name: name.trim(),
        establishedDate: establishedDate ? new Date(establishedDate) : null,
        establishedBy: establishedBy?.trim() || null,
        reportingYear: new Date().getFullYear(),
      },
    })

    return NextResponse.json({ governanceBody }, { status: 201 })
  } catch (err) {
    console.error(err)
    if (err.code === "P2002") {
      return NextResponse.json({ error: "A governance unit with this name already exists" }, { status: 409 })
    }
    return NextResponse.json({ error: "Failed to create governance unit" }, { status: 500 })
  }
}

export async function GET() {
  const session = await auth()
  if (!session?.user?.organizationId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const bodies = await prisma.governanceBody.findMany({
    where: { organizationId: session.user.organizationId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { members: true } },
    },
  })

  return NextResponse.json({ bodies })
}