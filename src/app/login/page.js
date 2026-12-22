
// // app/login/page.js

// "use client"
// import { useState } from "react"
// import { useRouter, useSearchParams } from "next/navigation"
// import { signIn } from "next-auth/react"
// import Link from "next/link"
// import styles from "./login.module.css"

// export default function LoginPage() {
//   const router = useRouter()
//   const searchParams = useSearchParams()
//   const registered = searchParams.get("registered") === "1"

//   const [email, setEmail] = useState("")
//   const [password, setPassword] = useState("")
//   const [error, setError] = useState(null)
//   const [isSubmitting, setIsSubmitting] = useState(false)

//   async function handleSubmit(e) {
//     e.preventDefault()
//     setError(null)
//     setIsSubmitting(true)

//     const result = await signIn("credentials", {
//       email,
//       password,
//       redirect: false,
//     })

//     if (result?.error) {
//       setError("Invalid email or password")
//       setIsSubmitting(false)
//       return
//     }

//     router.push("/governance")
//     router.refresh()
//   }

//   return (
//     <main className={styles.page}>
//       <div className={styles.card}>
//         <h1 className={styles.title}>Sign in</h1>
//         {registered && (
//           <div className={styles.successBanner}>
//             Account created. Please sign in.
//           </div>
//         )}
//         {error && <div className={styles.errorBanner}>{error}</div>}

//         <form onSubmit={handleSubmit} className={styles.form}>
//           <div className={styles.field}>
//             <label className={styles.label}>Email address</label>
//             <input
//               className={styles.input}
//               type="email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//               autoFocus
//             />
//           </div>
//           <div className={styles.field}>
//             <label className={styles.label}>Password</label>
//             <input
//               className={styles.input}
//               type="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               required
//             />
//           </div>
//           <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
//             {isSubmitting ? "Signing in…" : "Sign in"}
//           </button>
//           <p className={styles.footer}>
//             Don't have an account? <Link href="/register">Create one</Link>
//           </p>
//         </form>
//       </div>
//     </main>
//   )
// }












// // app/login/page.js
// "use client"
// import { Suspense, useState } from "react"
// import { useRouter, useSearchParams } from "next/navigation"
// import { signIn } from "next-auth/react"
// import Link from "next/link"
// import styles from "./login.module.css"

// function LoginForm() {
//   const router = useRouter()
//   const searchParams = useSearchParams()
//   const registered = searchParams.get("registered") === "1"

//   const [email, setEmail] = useState("")
//   const [password, setPassword] = useState("")
//   const [error, setError] = useState(null)
//   const [isSubmitting, setIsSubmitting] = useState(false)

//   async function handleSubmit(e) {
//     e.preventDefault()
//     setError(null)
//     setIsSubmitting(true)

//     const result = await signIn("credentials", {
//       email,
//       password,
//       redirect: false,
//     })

//     if (result?.error) {
//       setError("Invalid email or password")
//       setIsSubmitting(false)
//       return
//     }

//     router.push("/governance")
//     router.refresh()
//   }

//   return (
//     <div className={styles.card}>
//       <h1 className={styles.title}>Sign in</h1>
//       {registered && (
//         <div className={styles.successBanner}>
//           Account created. Please sign in.
//         </div>
//       )}
//       {error && <div className={styles.errorBanner}>{error}</div>}

//       <form onSubmit={handleSubmit} className={styles.form}>
//         <div className={styles.field}>
//           <label className={styles.label}>Email address</label>
//           <input
//             className={styles.input}
//             type="email"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             required
//             autoFocus
//           />
//         </div>
//         <div className={styles.field}>
//           <label className={styles.label}>Password</label>
//           <input
//             className={styles.input}
//             type="password"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             required
//           />
//         </div>
//         <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
//           {isSubmitting ? "Signing in…" : "Sign in"}
//         </button>
//         <p className={styles.footer}>
//           Don't have an account? <Link href="/register">Create one</Link>
//         </p>
//       </form>
//     </div>
//   )
// }

// export default function LoginPage() {
//   return (
//     <main className={styles.page}>
//       <Suspense fallback={<div className={styles.card}>Loading…</div>}>
//         <LoginForm />
//       </Suspense>
//     </main>
//   )
// }



"use client"
import { Suspense, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { signIn } from "next-auth/react"
import Link from "next/link"
import styles from "./login.module.css"

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const registered = searchParams.get("registered") === "1"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    console.log("[login] submitting:", { email, passwordLength: password.length })

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })

      console.log("[login] signIn result:", result)

      if (result?.error) {
        console.error("[login] signIn error:", result.error)
        setError(`Sign-in failed: ${result.error}`)
        setIsSubmitting(false)
        return
      }

      console.log("[login] success, redirecting to /governance")
      router.push("/governance")
      router.refresh()
    } catch (err) {
      console.error("[login] thrown error:", err)
      setError(`Unexpected error: ${err.message}`)
      setIsSubmitting(false)
    }
  }

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>Sign in</h1>
      {registered && (
        <div className={styles.successBanner}>
          Account created. Please sign in.
        </div>
      )}
      {error && <div className={styles.errorBanner}>{error}</div>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label}>Email address</label>
          <input
            className={styles.input}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Password</label>
          <input
            className={styles.input}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
        <p className={styles.footer}>
          Don't have an account? <Link href="/register">Create one</Link>
        </p>
      </form>
    </div>
  )
}

export default function LoginPage() {
  return (
    <main className={styles.page}>
      <Suspense fallback={<div className={styles.card}>Loading…</div>}>
        <LoginForm />
      </Suspense>
    </main>
  )
}