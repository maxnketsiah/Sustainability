// // app/api/governance/actualmeeting/[id]/analyze/route.js

// import { NextResponse } from "next/server"
// import { prisma } from "@/lib/prisma"
// import { errorResponse, requireSession } from "@/lib/api-helpers"

// // Free tier model — low latency, supports PDF input
// const GEMINI_MODEL = "gemini-3.1-flash-lite"

// function extractSummaryText(data) {
//   // Gemini response shape: candidates[0].content.parts[].text
//   const candidates = data?.candidates || []
//   for (const candidate of candidates) {
//     const parts = candidate?.content?.parts || []
//     for (const part of parts) {
//       if (part.text) return part.text
//     }
//   }
//   return ""
// }

// export async function POST(request, { params }) {
//   try {
//     const session = await requireSession()
//     if (!session) return errorResponse("Unauthorized", 401)

//     const { id } = await params

//     const meeting = await prisma.actualMeeting.findUnique({
//       where: { id },
//       include: {
//         attachments: true,
//         governanceBody: { select: { organizationId: true, name: true } },
//       },
//     })

//     if (!meeting) return errorResponse("Meeting not found", 404)
//     if (meeting.governanceBody.organizationId !== session.user.organizationId) {
//       return errorResponse("Meeting not found", 404)
//     }
//     if (!meeting.attachments || meeting.attachments.length === 0) {
//       return errorResponse("No files attached to analyze", 400)
//     }

//     const apiKey = process.env.GEMINI_API_KEY
//     if (!apiKey) {
//       return errorResponse("GEMINI_API_KEY is not configured", 500)
//     }

//     // Build parts: text prompt + PDF file_data references
//     const prompt = `You are analyzing documents from a governance meeting.

// Meeting date: ${new Date(meeting.meetingDate).toLocaleDateString()}
// Venue: ${meeting.venue || "Not specified"}
// Key decisions recorded: ${meeting.keyDecisions || "None"}

// Analyze the attached files (agenda and minutes) and provide:
// 1. A concise summary of the meeting's purpose and content
// 2. Key decisions or resolutions identified
// 3. Action items or follow-ups mentioned
// 4. Any notable risks, concerns, or governance issues raised

// Be factual and cite the source document where possible.`

//     const parts = [
//       { text: prompt },
//       ...meeting.attachments.map((a) => ({
//         file_data: {
//           mime_type: "application/pdf",
//           file_uri: a.fileUrl,
//         },
//       })),
//     ]

//     const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`

//     const response = await fetch(url, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         contents: [{ parts }],
//         tools: [{ url_context: {} }],  // Enable URL fetching for PDF links
//       }),
//     })

//     if (!response.ok) {
//       const errText = await response.text()
//       console.error("Gemini error:", response.status, errText)

//       if (response.status === 429) {
//         return errorResponse(
//           "Gemini rate limit reached. Free tier quotas reset at midnight Pacific Time. Check your limits in Google AI Studio.",
//           429
//         )
//       }
//       return errorResponse("AI analysis failed: " + errText, 502)
//     }

//     const data = await response.json()
//     console.log("Gemini response:", JSON.stringify(data, null, 2))

//     const summary = extractSummaryText(data)

//     if (!summary) {
//       console.error("No text extracted from Gemini response")
//       return errorResponse("AI returned an empty response. Try re-analyzing.", 502)
//     }

//     await prisma.actualMeeting.update({
//       where: { id },
//       data: {
//         aiSummary: summary,
//         aiSummaryAt: new Date(),
//         aiSummaryModel: GEMINI_MODEL,
//       },
//     })

//     return NextResponse.json({ summary, model: GEMINI_MODEL })
//   } catch (error) {
//     console.error("POST analyze error:", error)
//     return errorResponse("Analysis failed: " + error.message, 500)
//   }
// }






// app/api/governance/governancebody/actualmeeting/[id]/analyze/route.js
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { errorResponse, requireSession } from "@/lib/api-helpers"

import { connection } from "next/server"





const GEMINI_MODEL = "gemini-3.1-flash-lite"

function extractSummaryText(data) {
  const candidates = data?.candidates || []
  for (const candidate of candidates) {
    const parts = candidate?.content?.parts || []
    for (const part of parts) {
      if (part.text) return part.text
    }
  }
  return ""
}

export async function POST(request, { params }) {

    await connection()
  try {
    const session = await requireSession()
    if (!session) return errorResponse("Unauthorized", 401)

    const { id } = await params

    const meeting = await prisma.actualMeeting.findUnique({
      where: { id },
      include: {
        attachments: true,
        governanceBody: {
          select: {
            organizationId: true,
            name: true,
            bodyType: true,
          },
        },
      },
    })

    if (!meeting) return errorResponse("Meeting not found", 404)
    if (meeting.governanceBody.organizationId !== session.user.organizationId) {
      return errorResponse("Meeting not found", 404)
    }
    if (!meeting.attachments || meeting.attachments.length === 0) {
      return errorResponse("No files attached to analyze", 400)
    }

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return errorResponse("GEMINI_API_KEY is not configured", 500)
    }

    const prompt = `You are analyzing documents attached to a governance meeting record for the purpose of IFRS S1 sustainability reporting.

Meeting context:
- Governance body: ${meeting.governanceBody.name} (${meeting.governanceBody.bodyType})
- Meeting date: ${new Date(meeting.meetingDate).toLocaleDateString()}
- Venue: ${meeting.venue || "Not specified"}
- Recorded key decisions: ${meeting.keyDecisions || "None"}

The attached files may include agendas, minutes, supporting documents, or other materials. Your task is to identify and extract sustainability-related content that is relevant to IFRS S1 disclosure. Sustainability matters include climate, environmental, social, and governance topics — for example emissions, energy, water, waste, biodiversity, labour practices, community impact, health and safety, diversity, ethics, and board oversight of sustainability.

Please produce a structured analysis with the following sections:

1. DOCUMENT OVERVIEW
Identify each attached document (title/type/purpose). Note whether it is meeting-specific (agenda/minutes) or general supporting material.

2. SUSTAINABILITY DISCUSSIONS
Summarize any sustainability-related discussions, presentations, or agenda items. For each, note:
- The topic (e.g. climate risk, emissions target, community engagement)
- Which IFRS S1 pillar it relates to: Governance, Strategy, Risk Management, or Metrics & Targets
- The outcome or current status

3. DECISIONS AND RESOLUTIONS
List any sustainability-related decisions or resolutions taken. Include the decision text, the date if stated, and the pillar it relates to.

4. ACTION ITEMS AND FOLLOW-UPS
List any sustainability-related action items, owners (if named), and due dates (if stated).

5. RISKS, OPPORTUNITIES, AND CONCERNS
Flag any sustainability-related risks, opportunities, or governance concerns raised — including gaps in oversight, missing data, or unresolved issues.

6. IFRS S1 DISCLOSURE RELEVANCE
Summarize which IFRS S1 disclosure requirements this meeting contributes evidence for (e.g. governance oversight of sustainability risks, target setting, risk management processes). Note any gaps where the meeting did not address sustainability matters.

Be factual. Cite the source document for each claim where possible using the citation markers provided. If no sustainability-related content is present, state that explicitly and summarize what the documents do cover.`

    const parts = [
      { text: prompt },
      ...meeting.attachments.map((a) => ({
        file_data: {
          mime_type: "application/pdf",
          file_uri: a.fileUrl,
        },
      })),
    ]

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        tools: [{ url_context: {} }],
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error("Gemini error:", response.status, errText)
      if (response.status === 429) {
        return errorResponse(
          "Gemini rate limit reached. Free tier quotas reset at midnight Pacific Time.",
          429
        )
      }
      return errorResponse("AI analysis failed: " + errText, 502)
    }

    const data = await response.json()
    const summary = extractSummaryText(data)

    if (!summary) {
      console.error("No text extracted from Gemini response")
      return errorResponse("AI returned an empty response. Try re-analyzing.", 502)
    }

    await prisma.actualMeeting.update({
      where: { id },
      data: {
        aiSummary: summary,
        aiSummaryAt: new Date(),
        aiSummaryModel: GEMINI_MODEL,
      },
    })

    return NextResponse.json({ summary, model: GEMINI_MODEL })
  } catch (error) {
    console.error("POST analyze error:", error)
    return errorResponse("Analysis failed: " + error.message, 500)
  }
}