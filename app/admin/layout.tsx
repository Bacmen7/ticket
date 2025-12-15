"use client"

import type React from "react"

import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { AuthProvider, useAuth } from "@/lib/auth-context"
import { AdminSidebar } from "@/components/admin-sidebar"

const routePermissions: Record<string, string[]> = {
  "/admin": ["super_admin", "admin", "moderator"],
  "/admin/tickets": ["super_admin", "admin"],
  "/admin/surveys": ["super_admin", "admin"],
  "/admin/moderation": ["super_admin", "admin", "moderator"],
  "/admin/settings": ["super_admin"],
}

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const { admin, isLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!isLoading && !admin) {
      router.push("/")
    }
  }, [admin, isLoading, router])

  useEffect(() => {
    if (!isLoading && admin) {
      // Find matching route permission
      const matchingRoute = Object.keys(routePermissions).find(
        (route) => pathname === route || pathname.startsWith(route + "/"),
      )

      if (matchingRoute) {
        const allowedRoles = routePermissions[matchingRoute]
        if (!allowedRoles.includes(admin.role)) {
          // Redirect to moderation for moderators, dashboard for others
          if (admin.role === "moderator") {
            router.push("/admin/moderation")
          } else {
            router.push("/admin")
          }
        }
      }
    }
  }, [admin, isLoading, pathname, router])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!admin) {
    return null
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </AuthProvider>
  )
}
