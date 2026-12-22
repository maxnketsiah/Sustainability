
// import NextAuth from "next-auth"
// import { authConfig } from "@/auth.config"

// export const { auth: middleware } = NextAuth(authConfig)

// export const config = {
//   matcher: ["/((?!api/auth|api/register|_next/static|_next/image|favicon.ico).*)"],

// }




// import NextAuth from "next-auth"
// import { authConfig } from "@/auth.config"

// export const { auth: middleware } = NextAuth(authConfig)

// export const config = {
//   matcher: ["/((?!api/auth|api/register|_next/static|_next/image|favicon.ico).*)"],
// }





// // src/middleware.js
// import NextAuth from "next-auth"
// import { authConfig } from "@/auth.config"

// export const { auth: middleware } = NextAuth(authConfig)

// export const config = {
//   matcher: [
//     "/((?!api/auth|api/register|login|register|invite|_next/static|_next/image|favicon.ico).*)",
//   ],
// }




// import NextAuth from "next-auth"
// import { authConfig } from "@/auth.config"

// export const { auth: middleware } = NextAuth(authConfig)

// export const config = {
//   matcher: [
//     "/((?!api/auth|api/register|_next/static|_next/image|favicon.ico|next.svg|vercel.svg|file.svg|globe.svg|window.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|woff|woff2|ttf|eot)$).*)",
//   ],
// }





// import { auth } from "@/auth"

// export default auth((req) => {
//   const isLoggedIn = !!req.auth
//   const path = req.nextUrl.pathname

//   // Public routes — middleware shouldn't even run on these, but guard anyway
//   const publicPaths = ["/", "/login", "/register", "/invite"]
//   if (publicPaths.some((p) => path === p || path.startsWith(p + "/"))) {
//     return
//   }

//   // Protected route + not logged in → redirect to login
//   if (!isLoggedIn) {
//     const loginUrl = new URL("/login", req.url)
//     loginUrl.searchParams.set("callbackUrl", path)
//     return Response.redirect(loginUrl)
//   }
// })

// export const config = {
//   matcher: [
//     "/governance/:path*",
//     "/disclosures/:path*",
//     "/reports/:path*",
//     "/settings/:path*",
//     // add new protected route prefixes here
//   ],
// }











import { NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"

export async function middleware(request) {
  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
  })

  const isLoggedIn = !!token
  const path = request.nextUrl.pathname

  // Public routes — middleware shouldn't even run on these, but guard anyway
  const publicPaths = ["/", "/login", "/register", "/invite"]
  if (publicPaths.some((p) => path === p || path.startsWith(p + "/"))) {
    return NextResponse.next()
  }

  // Protected route + not logged in → redirect to login
  if (!isLoggedIn) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("callbackUrl", path)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/governance/:path*",
    "/disclosures/:path*",
    "/reports/:path*",
    "/settings/:path*",
  ],
}