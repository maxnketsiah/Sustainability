
// app/api/register/route.js

import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"

export async function POST(request) {
  let body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const {
    firstName,
    surname,
    email,
    contactNumber,
    organizationName,
    address,
    industry,
    businessType,
    yearEnd,
    password,
  } = body

  // Validate
  if (!firstName?.trim()) return NextResponse.json({ error: "First name is required" }, { status: 400 })
  if (!surname?.trim()) return NextResponse.json({ error: "Surname is required" }, { status: 400 })
  if (!email?.trim()) return NextResponse.json({ error: "Email is required" }, { status: 400 })
  if (!organizationName?.trim()) return NextResponse.json({ error: "Organisation name is required" }, { status: 400 })
  if (!password || password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 })

  const normalizedEmail = email.trim().toLowerCase()

  try {
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } })
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          firstName: firstName.trim(),
          surname: surname.trim(),
          name: `${firstName.trim()} ${surname.trim()}`,
          email: normalizedEmail,
          passwordHash,
        },
      })

      const organization = await tx.organization.create({
        data: {
          name: organizationName.trim(),
          address: address?.trim() || null,
          industry: industry?.trim() || null,
          businessType: businessType || null,
          yearEnd: yearEnd || null,
        },
      })

      await tx.membership.create({
        data: {
          userId: user.id,
          organizationId: organization.id,
          role: "OWNER",
        },
      })

      return { user, organization }
    })

    return NextResponse.json({ success: true, userId: result.user.id }, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Registration failed" }, { status: 500 })
  }
}
