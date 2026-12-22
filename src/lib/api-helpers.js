


// app/lib/api-helpers.js
import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"


export const errorResponse = (message, status = 400) =>
  NextResponse.json({ error: message }, { status })

export async function getSession() {
  try {
    return await auth()
  } catch (err) {
    console.error("Error getting session:", err)
    return null
  }
}

/**
 * Returns the session if authenticated and has a current organization.
 * Otherwise returns null.
 */
export async function requireSession() {
  const session = await getSession()
  if (!session?.user?.id) return null
  if (!session.user.organizationId) return null
  return session
}

/**
 * Verify a governance body belongs to the given organization.
 * Returns the body row (id only) or null.
 */
export async function verifyGovernanceBodyAccess(governanceBodyId, organizationId) {
  return prisma.governanceBody.findFirst({
    where: { id: governanceBodyId, organizationId },
    select: { id: true },
  })
}