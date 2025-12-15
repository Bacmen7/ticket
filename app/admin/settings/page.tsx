"use client"

import { useState } from "react"
import { AdminHeader } from "@/components/admin-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useAuth, type ModeratorPermissions } from "@/lib/auth-context"
import { useNotifications } from "@/lib/notification-context"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Bell, User, Key, Users } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"

// Mock moderators list
const mockModerators = [
  {
    id: "2",
    name: "Content Moderator",
    email: "moderator@eventapp.com",
    permissions: {
      canApprove: true,
      canBlock: true,
      canClose: true,
      canBanUser: true,
      canViewReports: true,
    },
  },
  {
    id: "3",
    name: "Junior Moderator",
    email: "junior@eventapp.com",
    permissions: {
      canApprove: true,
      canBlock: false,
      canClose: true,
      canBanUser: false,
      canViewReports: true,
    },
  },
]

export default function SettingsPage() {
  const { admin } = useAuth()
  const { addNotification } = useNotifications()
  const [moderators, setModerators] = useState(mockModerators)

  const handlePermissionChange = (moderatorId: string, permission: keyof ModeratorPermissions, value: boolean) => {
    setModerators((prev) =>
      prev.map((mod) =>
        mod.id === moderatorId ? { ...mod, permissions: { ...mod.permissions, [permission]: value } } : mod,
      ),
    )
  }

  const savePermissions = (moderatorId: string) => {
    const mod = moderators.find((m) => m.id === moderatorId)
    if (mod) {
      addNotification({
        type: "success",
        title: "Permissions Updated",
        message: `Permissions for ${mod.name} have been saved`,
      })
    }
  }

  return (
    <div className="flex flex-col">
      <AdminHeader title="Settings" description="Manage your account and preferences" />
      <div className="p-6 space-y-6 max-w-4xl overflow-y-auto">
        {/* Profile Section */}
        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              <CardTitle className="text-foreground">Profile Settings</CardTitle>
            </div>
            <CardDescription className="text-muted-foreground">Manage your personal information</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="flex items-center gap-6">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                  {admin?.name?.charAt(0) || "A"}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-lg font-semibold text-foreground">{admin?.name}</h3>
                <p className="text-muted-foreground">{admin?.email}</p>
                <Badge className="mt-2 capitalize bg-primary/20 text-primary">{admin?.role?.replace("_", " ")}</Badge>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-foreground">
                  Full Name
                </Label>
                <Input id="name" defaultValue={admin?.name} className="bg-secondary text-foreground" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground">
                  Email
                </Label>
                <Input id="email" type="email" defaultValue={admin?.email} className="bg-secondary text-foreground" />
              </div>
            </div>
            <Button>Save Changes</Button>
          </CardContent>
        </Card>

        {/* Moderator Permissions Section - Only for Super Admin */}
        {admin?.role === "super_admin" && (
          <Card className="border-border bg-card">
            <CardHeader className="border-b border-border">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <CardTitle className="text-foreground">Moderator Permissions</CardTitle>
              </div>
              <CardDescription className="text-muted-foreground">
                Manage what actions each moderator can perform
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {moderators.map((mod) => (
                <div key={mod.id} className="border border-border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/20 text-primary">{mod.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-foreground">{mod.name}</p>
                        <p className="text-sm text-muted-foreground">{mod.email}</p>
                      </div>
                    </div>
                    <Button size="sm" onClick={() => savePermissions(mod.id)}>
                      Save
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`${mod.id}-approve`}
                        checked={mod.permissions.canApprove}
                        onCheckedChange={(checked) => handlePermissionChange(mod.id, "canApprove", checked as boolean)}
                      />
                      <Label htmlFor={`${mod.id}-approve`} className="text-sm text-foreground cursor-pointer">
                        Can Approve Content
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`${mod.id}-block`}
                        checked={mod.permissions.canBlock}
                        onCheckedChange={(checked) => handlePermissionChange(mod.id, "canBlock", checked as boolean)}
                      />
                      <Label htmlFor={`${mod.id}-block`} className="text-sm text-foreground cursor-pointer">
                        Can Block Content
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`${mod.id}-close`}
                        checked={mod.permissions.canClose}
                        onCheckedChange={(checked) => handlePermissionChange(mod.id, "canClose", checked as boolean)}
                      />
                      <Label htmlFor={`${mod.id}-close`} className="text-sm text-foreground cursor-pointer">
                        Can Close Cases
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`${mod.id}-ban`}
                        checked={mod.permissions.canBanUser}
                        onCheckedChange={(checked) => handlePermissionChange(mod.id, "canBanUser", checked as boolean)}
                      />
                      <Label htmlFor={`${mod.id}-ban`} className="text-sm text-foreground cursor-pointer">
                        Can Ban Users
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`${mod.id}-reports`}
                        checked={mod.permissions.canViewReports}
                        onCheckedChange={(checked) =>
                          handlePermissionChange(mod.id, "canViewReports", checked as boolean)
                        }
                      />
                      <Label htmlFor={`${mod.id}-reports`} className="text-sm text-foreground cursor-pointer">
                        Can View Reports
                      </Label>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Security Section */}
        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border">
            <div className="flex items-center gap-2">
              <Key className="h-5 w-5 text-primary" />
              <CardTitle className="text-foreground">Security</CardTitle>
            </div>
            <CardDescription className="text-muted-foreground">
              Manage your password and security settings
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="current-password" className="text-foreground">
                  Current Password
                </Label>
                <Input
                  id="current-password"
                  type="password"
                  placeholder="••••••••"
                  className="bg-secondary text-foreground"
                />
              </div>
              <div />
              <div className="space-y-2">
                <Label htmlFor="new-password" className="text-foreground">
                  New Password
                </Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="••••••••"
                  className="bg-secondary text-foreground"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password" className="text-foreground">
                  Confirm New Password
                </Label>
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="••••••••"
                  className="bg-secondary text-foreground"
                />
              </div>
            </div>
            <Button>Update Password</Button>
          </CardContent>
        </Card>

        {/* Notifications Section */}
        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              <CardTitle className="text-foreground">Notifications</CardTitle>
            </div>
            <CardDescription className="text-muted-foreground">Configure how you receive notifications</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Email Notifications</p>
                <p className="text-sm text-muted-foreground">Receive email alerts for new tickets</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Critical Moderation Alerts</p>
                <p className="text-sm text-muted-foreground">Instant alerts for critical content flags</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Survey Summaries</p>
                <p className="text-sm text-muted-foreground">Daily digest of new survey responses</p>
              </div>
              <Switch />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">System Updates</p>
                <p className="text-sm text-muted-foreground">Get notified about system maintenance</p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
