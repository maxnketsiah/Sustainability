// // app/api/governance/download/route.js

// import { NextResponse } from "next/server"
// import { errorResponse, requireSession } from "@/lib/api-helpers"

// export const instant = false

// export async function GET(request) {
//   try {
//     const session = await requireSession()
//     if (!session) return errorResponse("Unauthorized", 401)

//     const { searchParams } = new URL(request.url)
//     const url = searchParams.get("url")
//     const name = searchParams.get("name") || "download"

//     if (!url) return errorResponse("url is required", 400)

//     // Only allow Cloudinary URLs to prevent SSRF
//     let parsed
//     try {
//       parsed = new URL(url)
//     } catch {
//       return errorResponse("Invalid URL", 400)
//     }
//     if (!parsed.hostname.endsWith("cloudinary.com")) {
//       return errorResponse("Only Cloudinary URLs are allowed", 400)
//     }

//     const upstream = await fetch(url)
//     if (!upstream.ok) {
//       return errorResponse("Failed to fetch file", 502)
//     }

//     const contentType =
//       upstream.headers.get("content-type") || "application/octet-stream"

//     // Sanitize filename for the header
//     const safeName = name.replace(/[^\w.\-() ]/g, "_")

//     const headers = new Headers()
//     headers.set("Content-Type", contentType)
//     headers.set(
//       "Content-Disposition",
//       `attachment; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(name)}`
//     )
//     const contentLength = upstream.headers.get("content-length")
//     if (contentLength) headers.set("Content-Length", contentLength)

//     return new Response(upstream.body, { status: 200, headers })
//   } catch (error) {
//     console.error("GET /api/governance/download error:", error)
//     return errorResponse("Download failed: " + error.message, 500)
//   }
// }








// app/api/governance/download/route.js

import { NextResponse } from "next/server"
import { connection } from "next/server"
import { errorResponse, requireSession } from "@/lib/api-helpers"
import {connection} from "next/server"


export async function GET(request) {
  // Stop prerendering before reading request-time data (auth → headers)
  await connection()

  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { searchParams } = new URL(request.url)
    const url = searchParams.get("url")
    const name = searchParams.get("name") || "download"

    if (!url) return errorResponse("url is required", 400)

    // Only allow Cloudinary URLs to prevent SSRF
    let parsed
    try {
      parsed = new URL(url)
    } catch {
      return errorResponse("Invalid URL", 400)
    }
    if (!parsed.hostname.endsWith("cloudinary.com")) {
      return errorResponse("Only Cloudinary URLs are allowed", 400)
    }

    const upstream = await fetch(url)
    if (!upstream.ok) {
      return errorResponse("Failed to fetch file", 502)
    }

    const contentType =
      upstream.headers.get("content-type") || "application/octet-stream"

    // Sanitize filename for the header
    const safeName = name.replace(/[^\w.\-() ]/g, "_")

    const headers = new Headers()
    headers.set("Content-Type", contentType)
    headers.set(
      "Content-Disposition",
      `attachment; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(name)}`
    )
    const contentLength = upstream.headers.get("content-length")
    if (contentLength) headers.set("Content-Length", contentLength)

    return new Response(upstream.body, { status: 200, headers })
  } catch (error) {
    console.error("GET /api/governance/download error:", error)
    return errorResponse("Download failed: " + error.message, 500)
  }
}