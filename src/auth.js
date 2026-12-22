
// // app/auth.js
// import NextAuth from "next-auth"
// import Credentials from "next-auth/providers/credentials"
// import bcrypt from "bcryptjs"
// import { prisma } from "@/lib/prisma"
// import { authConfig } from "./auth.config"

// export const { handlers, auth, signIn, signOut } = NextAuth({
//   ...authConfig,
//   session: { strategy: "jwt" },
//   providers: [
//     Credentials({
//       credentials: {
//         email: { label: "Email", type: "email" },
//         password: { label: "Password", type: "password" },
//       },
//       authorize: async (credentials) => {
//         if (!credentials?.email || !credentials?.password) return null

//         const user = await prisma.user.findUnique({
//           where: { email: credentials.email.toLowerCase().trim() },
//         })
//         if (!user || !user.passwordHash) return null

//         const valid = await bcrypt.compare(credentials.password, user.passwordHash)
//         if (!valid) return null

//         return {
//           id: user.id,
//           email: user.email,
//           name: user.firstName ? `${user.firstName} ${user.surname || ""}`.trim() : user.name,
//         }
//       },
//     }),
//   ],
//   callbacks: {
//     async jwt({ token, user }) {
//       if (user) {
//         token.userId = user.id
//         // Load the user's first organization
//         const membership = await prisma.membership.findFirst({
//           where: { userId: user.id },
//           include: { organization: true },
//         })
//         if (membership) {
//           token.organizationId = membership.organizationId
//           token.organizationName = membership.organization.name
//           token.role = membership.role
//         }
//       }
//       return token
//     },
//     async session({ session, token }) {
//       session.user.id = token.userId
//       session.user.organizationId = token.organizationId
//       session.user.organizationName = token.organizationName
//       session.user.role = token.role
//       return session
//     },
//   },
// })






// // app/auth.js

// import NextAuth from "next-auth"
// import Credentials from "next-auth/providers/credentials"
// import { PrismaAdapter } from "@auth/prisma-adapter"
// import bcrypt from "bcryptjs"
// import { prisma } from "@/lib/prisma"
// import { authConfig } from "./auth.config"

// export const { handlers, auth, signIn, signOut } = NextAuth({
//   ...authConfig,
//   adapter: PrismaAdapter(prisma),
//   session: { strategy: "jwt" },
//   providers: [
//     Credentials({
//       credentials: {
//         email: { label: "Email", type: "email" },
//         password: { label: "Password", type: "password" },
//       },
//       authorize: async (credentials) => {
//         if (!credentials?.email || !credentials?.password) return null

//         const email = credentials.email.toLowerCase().trim()
//         const password = credentials.password

//         if (!email.includes("@") || email.length > 100) return null
//         if (password.length < 8) return null

//         const user = await prisma.user.findUnique({
//           where: { email },
//           include: {
//             memberships: {
//               where: { status: "ACTIVE" },
//               include: {
//                 organization: {
//                   select: {
//                     id: true,
//                     name: true,
//                     businessType: true,
//                     yearEnd: true,
//                   },
//                 },
//               },
//               orderBy: { createdAt: "asc" },
//             },
//           },
//         })

//         if (!user || !user.passwordHash) return null

//         const valid = await bcrypt.compare(password, user.passwordHash)
//         if (!valid) return null

//         // Stamp last login
//         await prisma.user.update({
//           where: { id: user.id },
//           data: { lastLoginAt: new Date() },
//         })

//         // Build organizations array from active memberships only
//         const organizations = user.memberships.map((m) => ({
//           id: m.organization.id,
//           name: m.organization.name,
//           businessType: m.organization.businessType,
//           yearEnd: m.organization.yearEnd,
//           role: m.role,
//         }))

//         // Pick current org — saved preference if still valid, otherwise first
//         const savedCurrentId = user.currentOrganizationId
//         const currentOrg =
//           organizations.find((o) => o.id === savedCurrentId) ||
//           organizations[0] ||
//           null

//         return {
//           id: user.id,
//           email: user.email,
//           name: user.firstName
//             ? `${user.firstName} ${user.surname || ""}`.trim()
//             : user.name,
//           organizations,
//           currentOrganization: currentOrg,
//         }
//       },
//     }),
//   ],
//   callbacks: {
//     async jwt({ token, user, trigger, session }) {
//       if (user) {
//         token.userId = user.id
//         token.organizations = user.organizations
//         token.currentOrganization = user.currentOrganization
//       }

//       // Org switch — client calls update({ currentOrganizationId })
//       if (trigger === "update" && session?.currentOrganizationId) {
//         const orgs = token.organizations || []
//         const next = orgs.find((o) => o.id === session.currentOrganizationId)
//         if (next) {
//           token.currentOrganization = next
//           // Persist preference so next login opens the same org
//           await prisma.user.update({
//             where: { id: token.userId },
//             data: { currentOrganizationId: next.id },
//           })
//         }
//       }

//       return token
//     },

//     async session({ session, token }) {
//       if (token) {
//         session.user.id = token.userId
//         session.user.organizations = token.organizations || []
//         session.user.currentOrganization = token.currentOrganization || null
//         session.user.organizationId = token.currentOrganization?.id || null
//         session.user.role = token.currentOrganization?.role || null
//       }
//       return session
//     },
//   },
// })







// app/auth.js
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { authConfig } from "./auth.config"

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        console.log("🔐 authorize() called")
        console.log("   credentials:", {
          email: credentials?.email,
          passwordLength: credentials?.password?.length,
        })

        if (!credentials?.email || !credentials?.password) {
          console.log("❌ FAIL: missing email or password")
          return null
        }

        const email = credentials.email.toLowerCase().trim()
        const password = credentials.password

        if (!email.includes("@") || email.length > 100) {
          console.log("❌ FAIL: invalid email format:", email)
          return null
        }
        if (password.length < 8) {
          console.log("❌ FAIL: password too short:", password.length)
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email },
          include: {
            memberships: {
              where: { status: "ACTIVE" },
              include: {
                organization: {
                  select: {
                    id: true,
                    name: true,
                    businessType: true,
                    yearEnd: true,
                  },
                },
              },
              orderBy: { createdAt: "asc" },
            },
          },
        })

        console.log("👤 user lookup:", user
          ? {
              id: user.id,
              email: user.email,
              hasPasswordHash: !!user.passwordHash,
              passwordHashPrefix: user.passwordHash?.slice(0, 7),
              membershipCount: user.memberships?.length,
            }
          : null
        )

        if (!user) {
          console.log("❌ FAIL: user not found")
          return null
        }
        if (!user.passwordHash) {
          console.log("❌ FAIL: user has no passwordHash")
          return null
        }

        const valid = await bcrypt.compare(password, user.passwordHash)
        console.log("🔑 bcrypt.compare result:", valid)

        if (!valid) {
          console.log("❌ FAIL: password mismatch")
          return null
        }

        // Stamp last login
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        })

        const organizations = user.memberships.map((m) => ({
          id: m.organization.id,
          name: m.organization.name,
          businessType: m.organization.businessType,
          yearEnd: m.organization.yearEnd,
          role: m.role,
        }))

        const savedCurrentId = user.currentOrganizationId
        const currentOrg =
          organizations.find((o) => o.id === savedCurrentId) ||
          organizations[0] ||
          null

        console.log("✅ SUCCESS:", {
          userId: user.id,
          organizationsCount: organizations.length,
          currentOrgId: currentOrg?.id || null,
        })

        return {
          id: user.id,
          email: user.email,
          name: user.firstName
            ? `${user.firstName} ${user.surname || ""}`.trim()
            : user.name,
          organizations,
          currentOrganization: currentOrg,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.userId = user.id
        token.organizations = user.organizations
        token.currentOrganization = user.currentOrganization
      }

      if (trigger === "update" && session?.currentOrganizationId) {
        const orgs = token.organizations || []
        const next = orgs.find((o) => o.id === session.currentOrganizationId)
        if (next) {
          token.currentOrganization = next
          await prisma.user.update({
            where: { id: token.userId },
            data: { currentOrganizationId: next.id },
          })
        }
      }

      return token
    },

    async session({ session, token }) {
      if (token) {
        session.user.id = token.userId
        session.user.organizations = token.organizations || []
        session.user.currentOrganization = token.currentOrganization || null
        session.user.organizationId = token.currentOrganization?.id || null
        session.user.role = token.currentOrganization?.role || null
      }
      return session
    },
  },
})