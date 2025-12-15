"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export interface ModeratorPermissions {
  canApprove: boolean
  canBlock: boolean
  canClose: boolean
  canBanUser: boolean
  canViewReports: boolean
}

interface Admin {
  id: string
  email: string
  name: string
  role: "super_admin" | "admin" | "moderator"
  avatar?: string
  permissions?: ModeratorPermissions
}

interface AuthContextType {
  admin: Admin | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  hasPermission: (permission: keyof ModeratorPermissions) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const DEMO_ADMINS: Record<string, { password: string; admin: Admin }> = {
  "admin@eventapp.com": {
    password: "admin123",
    admin: {
      id: "1",
      email: "admin@eventapp.com",
      name: "Super Admin",
      role: "super_admin",
    },
  },
  "moderator@eventapp.com": {
    password: "mod123",
    admin: {
      id: "2",
      email: "moderator@eventapp.com",
      name: "Content Moderator",
      role: "moderator",
      permissions: {
        canApprove: true,
        canBlock: true,
        canClose: true,
        canBanUser: true,
        canViewReports: true,
      },
    },
  },
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const stored = sessionStorage.getItem("admin_session")
    if (stored) {
      try {
        setAdmin(JSON.parse(stored))
      } catch {
        sessionStorage.removeItem("admin_session")
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 800))

    const demoAccount = DEMO_ADMINS[email.toLowerCase()]
    if (demoAccount && demoAccount.password === password) {
      setAdmin(demoAccount.admin)
      sessionStorage.setItem("admin_session", JSON.stringify(demoAccount.admin))
      return true
    }
    return false
  }

  const logout = () => {
    setAdmin(null)
    sessionStorage.removeItem("admin_session")
  }

  const hasPermission = (permission: keyof ModeratorPermissions): boolean => {
    if (!admin) return false
    // Super admin and admin have all permissions
    if (admin.role === "super_admin" || admin.role === "admin") return true
    // Moderator checks specific permissions
    if (admin.role === "moderator" && admin.permissions) {
      return admin.permissions[permission]
    }
    return false
  }

  return (
    <AuthContext.Provider value={{ admin, isLoading, login, logout, hasPermission }}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
