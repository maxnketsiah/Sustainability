
// app/register/page.js

"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { BUSINESS_TYPES, YEAR_ENDS } from "@/lib/constants"
import styles from "./register.module.css"

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    firstName: "",
    surname: "",
    email: "",
    contactNumber: "",
    organizationName: "",
    address: "",
    industry: "",
    businessType: "",
    yearEnd: "",
    password: "",
    confirmPassword: "",
  })
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function update(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match")
      return
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }

    setIsSubmitting(true)

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const text = await res.text()
      const data = text ? JSON.parse(text) : {}

      if (!res.ok) {
        setError(data.error || "Registration failed")
        setIsSubmitting(false)
        return
      }

      router.push("/login?registered=1")
    } catch (err) {
      console.error(err)
      setError("Network error. Please try again.")
      setIsSubmitting(false)
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Create your account</h1>
        <p className={styles.subtitle}>
          Set up your organisation to start sustainability reporting.
        </p>

        {error && <div className={styles.errorBanner}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>First name <span className={styles.required}>*</span></label>
              <input className={styles.input} value={form.firstName} onChange={update("firstName")} required />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Surname <span className={styles.required}>*</span></label>
              <input className={styles.input} value={form.surname} onChange={update("surname")} required />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>Email address <span className={styles.required}>*</span></label>
              <input className={styles.input} type="email" value={form.email} onChange={update("email")} required />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Contact number</label>
              <input className={styles.input} type="tel" value={form.contactNumber} onChange={update("contactNumber")} />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Organisation / business name <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.organizationName} onChange={update("organizationName")} required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Address</label>
            <textarea className={styles.textarea} rows={2} value={form.address} onChange={update("address")} />
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>Industry</label>
              <input className={styles.input} value={form.industry} onChange={update("industry")} />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Type of business</label>
              <select className={styles.select} value={form.businessType} onChange={update("businessType")}>
                <option value="">Select…</option>
                {BUSINESS_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Year end</label>
            <select className={styles.select} value={form.yearEnd} onChange={update("yearEnd")}>
              <option value="">Select…</option>
              {YEAR_ENDS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>Password <span className={styles.required}>*</span></label>
              <input className={styles.input} type="password" value={form.password} onChange={update("password")} required />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Confirm password <span className={styles.required}>*</span></label>
              <input className={styles.input} type="password" value={form.confirmPassword} onChange={update("confirmPassword")} required />
            </div>
          </div>

          <div className={styles.actions}>
            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              {isSubmitting ? "Creating account…" : "Create account"}
            </button>
          </div>

          <p className={styles.footer}>
            Already have an account? <Link href="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </main>
  )
}