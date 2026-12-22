

// // app/page.js
// import Image from "next/image";
// import styles from "./page.module.css";

// export default function Home() {
//   return (
//     <div className={styles.page}>
//       <main className={styles.main}>
//         <Image
//           className={styles.logo}
//           src="/next.svg"
//           alt="Next.js logo"
//           width={100}
//           height={20}
//           priority
//         />
//         <div className={styles.intro}>
//           <h1>
//             To get started, edit the{" "}
//             <code className={styles.code}>page.js</code> file.
//           </h1>
//           <p>
//             Looking for a starting point or more instructions? Head over to{" "}
//             <a
//               href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
//               target="_blank"
//               rel="noopener noreferrer"
//             >
//               Templates
//             </a>{" "}
//             or the{" "}
//             <a
//               href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
//               target="_blank"
//               rel="noopener noreferrer"
//             >
//               Learning
//             </a>{" "}
//             center.
//           </p>
//         </div>
//         <div className={styles.ctas}>
//           <a
//             className={styles.primary}
//             href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app"
//             target="_blank"
//             rel="noopener noreferrer"
//           >
//             <Image
//               className={styles.logo}
//               src="/vercel.svg"
//               alt="Vercel logomark"
//               width={16}
//               height={14}
//             />
//             Deploy Now
//           </a>
//           <a
//             className={styles.secondary}
//             href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app"
//             target="_blank"
//             rel="noopener noreferrer"
//           >
//             Documentation
//           </a>
//         </div>
//       </main>
//     </div>
//   );
// }




// // app/page.js
// "use client"
// import { useEffect } from "react"
// import { useRouter } from "next/navigation"
// import { useSession } from "next-auth/react"

// export default function Home() {
//   const router = useRouter()
//   const { status } = useSession()

//   useEffect(() => {
//     if (status === "loading") return

//     if (status === "authenticated") {
//       router.replace("/governance")
//     } else {
//       router.replace("/register")
//     }
//   }, [status, router])

//   return (
//     <div
//       style={{
//         padding: 40,
//         textAlign: "center",
//         fontFamily: "var(--font-regular)",
//         color: "var(--text-secondary)",
//       }}
//     >
//       Loading…
//     </div>
//   )
// }





// //app/page.js

// import { redirect } from "next/navigation"
// import { auth } from "@/auth"

// export default async function Home() {
//   const session = await auth()
//   if (session) redirect("/governance")
//   redirect("/register")
// }




// import { redirect } from "next/navigation"
// import { connection } from "next/server"
// import { auth } from "@/auth"

// export default async function Home() {
//   await connection()
//   const session = await auth()
//   if (session) redirect("/governance")
//   redirect("/register")
// }












// src/app/page.js
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { auth } from "@/auth"

async function AuthRedirect() {
  const session = await auth()
  if (session) redirect("/governance")
  redirect("/register")
}

export default function Home() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading…</div>}>
      <AuthRedirect />
    </Suspense>
  )
}