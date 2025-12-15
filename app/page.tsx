"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { AuthProvider, useAuth } from "@/lib/auth-context"
import { LoginForm } from "@/components/login-form"

function AuthenticatedRedirect() {
  const { admin, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && admin) {
      router.push("/admin")
    }
  }, [admin, isLoading, router])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!admin) {
    return <LoginForm />
  }

  return null
}

export default function HomePage() {
  return (
    <AuthProvider>
      <AuthenticatedRedirect />
    </AuthProvider>
  )
}
