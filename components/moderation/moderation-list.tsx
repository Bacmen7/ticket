"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { mockModeratedMessages, type ModeratedMessage } from "@/lib/mock-data"
import { Search, Shield, Ban, CheckCircle, AlertTriangle, MessageSquare, Eye, UserX, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"
import { useNotifications } from "@/lib/notification-context"

const reasonLabels: Record<ModeratedMessage["flaggedReason"], string> = {
  abusive: "Abusive Language",
  sexual: "Sexual Content",
  spam: "Spam",
  harassment: "Harassment",
  hate_speech: "Hate Speech",
  other: "Other Violation",
}

const reasonColors: Record<ModeratedMessage["flaggedReason"], string> = {
  abusive: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  sexual: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  spam: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  harassment: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  hate_speech: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  other: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
}

const severityColors: Record<ModeratedMessage["severity"], string> = {
  low: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  high: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  critical: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
}

const statusColors: Record<ModeratedMessage["status"] | "closed" | "user_banned", string> = {
  pending:
    "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800",
  blocked: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800",
  approved:
    "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800",
  warning_issued:
    "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800",
  closed: "bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700",
  user_banned: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800",
}

type ExtendedStatus = ModeratedMessage["status"] | "closed" | "user_banned"

interface ExtendedModeratedMessage extends Omit<ModeratedMessage, "status"> {
  status: ExtendedStatus
  userBanned?: boolean
}

export function ModerationList() {
  const { admin, hasPermission } = useAuth()
  const { addNotification } = useNotifications()
  const [messages, setMessages] = useState<ExtendedModeratedMessage[]>(
    mockModeratedMessages.map((m) => ({ ...m, userBanned: false })),
  )
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [reasonFilter, setReasonFilter] = useState<string>("all")
  const [selectedMessage, setSelectedMessage] = useState<ExtendedModeratedMessage | null>(null)
  const [actionDialogOpen, setActionDialogOpen] = useState(false)
  const [actionType, setActionType] = useState<"block" | "approve" | "close" | "ban_user" | null>(null)
  const [actionNote, setActionNote] = useState("")
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [viewingMessage, setViewingMessage] = useState<ExtendedModeratedMessage | null>(null)

  const filteredMessages = messages.filter((msg) => {
    const matchesSearch =
      msg.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.context.eventName?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || msg.status === statusFilter
    const matchesReason = reasonFilter === "all" || msg.flaggedReason === reasonFilter
    return matchesSearch && matchesStatus && matchesReason
  })

  const pendingCount = messages.filter((m) => m.status === "pending").length
  const blockedCount = messages.filter((m) => m.status === "blocked").length
  const bannedCount = messages.filter((m) => m.userBanned).length

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const handleAction = (message: ExtendedModeratedMessage, action: "block" | "approve" | "close" | "ban_user") => {
    // Check permissions
    if (action === "approve" && !hasPermission("canApprove")) return
    if (action === "block" && !hasPermission("canBlock")) return
    if (action === "close" && !hasPermission("canClose")) return
    if (action === "ban_user" && !hasPermission("canBanUser")) return

    setSelectedMessage(message)
    setActionType(action)
    setActionDialogOpen(true)
  }

  const confirmAction = () => {
    if (!selectedMessage || !actionType) return

    const statusMap: Record<string, ExtendedStatus> = {
      block: "blocked",
      approve: "approved",
      close: "closed",
      ban_user: "user_banned",
    }

    const notificationMessages: Record<string, { title: string; message: string; type: "success" | "warning" }> = {
      block: {
        title: "Content Blocked",
        message: `Content from ${selectedMessage.userName} has been blocked`,
        type: "success",
      },
      approve: {
        title: "Content Approved",
        message: `Content from ${selectedMessage.userName} has been approved`,
        type: "success",
      },
      close: {
        title: "Case Closed",
        message: `Moderation case for ${selectedMessage.userName} has been closed`,
        type: "success",
      },
      ban_user: {
        title: "User Banned",
        message: `${selectedMessage.userName} has been permanently banned from the platform`,
        type: "warning",
      },
    }

    setMessages(
      messages.map((m) =>
        m.id === selectedMessage.id
          ? {
              ...m,
              status: statusMap[actionType],
              userBanned: actionType === "ban_user" ? true : m.userBanned,
              reviewedBy: admin?.name || "Moderator",
              reviewedAt: new Date().toISOString(),
            }
          : m,
      ),
    )

    // Add notification
    const notif = notificationMessages[actionType]
    addNotification({
      type: notif.type,
      title: notif.title,
      message: notif.message,
    })

    setActionDialogOpen(false)
    setSelectedMessage(null)
    setActionType(null)
    setActionNote("")
  }

  const handleView = (msg: ExtendedModeratedMessage) => {
    setViewingMessage(msg)
    setViewDialogOpen(true)
  }

  return (
    <>
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <Card className="border-border bg-card shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Review</p>
                <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Blocked Content</p>
                <p className="text-2xl font-bold text-red-600">{blockedCount}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
                <Ban className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Banned Users</p>
                <p className="text-2xl font-bold text-red-600">{bannedCount}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
                <UserX className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Reviewed</p>
                <p className="text-2xl font-bold text-primary">
                  {messages.filter((m) => m.status !== "pending").length}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Shield className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border bg-card shadow-sm">
        <CardHeader className="border-b border-border">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-foreground">Content Moderation Queue</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-40 pl-9"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                  <SelectItem value="user_banned">User Banned</SelectItem>
                </SelectContent>
              </Select>
              <Select value={reasonFilter} onValueChange={setReasonFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Reasons</SelectItem>
                  <SelectItem value="abusive">Abusive</SelectItem>
                  <SelectItem value="sexual">Sexual</SelectItem>
                  <SelectItem value="spam">Spam</SelectItem>
                  <SelectItem value="harassment">Harassment</SelectItem>
                  <SelectItem value="hate_speech">Hate Speech</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">User</TableHead>
                <TableHead className="text-muted-foreground">Content</TableHead>
                <TableHead className="text-muted-foreground">Reason</TableHead>
                <TableHead className="text-muted-foreground">Severity</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground">Reported</TableHead>
                <TableHead className="text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMessages.map((msg) => (
                <TableRow key={msg.id} className="border-border hover:bg-muted/50">
                  <TableCell>
                    <div>
                      <p className="text-sm font-medium text-foreground flex items-center gap-2">
                        {msg.userName}
                        {msg.userBanned && (
                          <Badge variant="destructive" className="text-xs">
                            Banned
                          </Badge>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">{msg.userEmail}</p>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[200px]">
                    <p className="truncate text-sm text-foreground">{msg.content}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Badge variant="outline" className="text-xs border-border text-muted-foreground">
                        <MessageSquare className="mr-1 h-3 w-3" />
                        {msg.context.channelType}
                      </Badge>
                      {msg.context.eventName && (
                        <span className="text-xs text-muted-foreground truncate max-w-[100px]">
                          {msg.context.eventName}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn("text-xs", reasonColors[msg.flaggedReason])}>
                      {reasonLabels[msg.flaggedReason]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn("capitalize text-xs", severityColors[msg.severity])}>{msg.severity}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("capitalize text-xs", statusColors[msg.status])}>
                      {msg.status.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(msg.reportedAt)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-primary"
                        onClick={() => handleView(msg)}
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {msg.status === "pending" && (
                        <>
                          {/* Approve Button */}
                          {hasPermission("canApprove") && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-green-600 hover:bg-green-100 hover:text-green-700 dark:hover:bg-green-900/30"
                              onClick={() => handleAction(msg, "approve")}
                              title="Approve"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}
                          {/* Block Button */}
                          {hasPermission("canBlock") && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-red-600 hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-900/30"
                              onClick={() => handleAction(msg, "block")}
                              title="Block Content"
                            >
                              <Ban className="h-4 w-4" />
                            </Button>
                          )}
                          {/* Close Button */}
                          {hasPermission("canClose") && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-gray-600 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800"
                              onClick={() => handleAction(msg, "close")}
                              title="Close Case"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          )}
                          {/* Ban User Button */}
                          {hasPermission("canBanUser") && !msg.userBanned && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-red-600 hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-900/30"
                              onClick={() => handleAction(msg, "ban_user")}
                              title="Ban User"
                            >
                              <UserX className="h-4 w-4" />
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredMessages.length === 0 && (
            <div className="flex h-32 items-center justify-center text-muted-foreground">No flagged messages found</div>
          )}
        </CardContent>
      </Card>

      {/* View Details Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Message Details</DialogTitle>
          </DialogHeader>
          {viewingMessage && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">User</p>
                  <p className="font-medium text-foreground flex items-center gap-2">
                    {viewingMessage.userName}
                    {viewingMessage.userBanned && (
                      <Badge variant="destructive" className="text-xs">
                        Banned
                      </Badge>
                    )}
                  </p>
                  <p className="text-sm text-muted-foreground">{viewingMessage.userEmail}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Reported</p>
                  <p className="font-medium text-foreground">{formatDate(viewingMessage.reportedAt)}</p>
                  <p className="text-sm text-muted-foreground">by {viewingMessage.reportedBy}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Flagged Content</p>
                <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4">
                  <p className="text-foreground">{viewingMessage.content}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Reason</p>
                  <Badge className={cn("mt-1", reasonColors[viewingMessage.flaggedReason])}>
                    {reasonLabels[viewingMessage.flaggedReason]}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Severity</p>
                  <Badge className={cn("mt-1 capitalize", severityColors[viewingMessage.severity])}>
                    {viewingMessage.severity}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge variant="outline" className={cn("mt-1 capitalize", statusColors[viewingMessage.status])}>
                    {viewingMessage.status.replace("_", " ")}
                  </Badge>
                </div>
              </div>
              {viewingMessage.context.eventName && (
                <div>
                  <p className="text-sm text-muted-foreground">Event</p>
                  <p className="font-medium text-foreground">{viewingMessage.context.eventName}</p>
                </div>
              )}
              {viewingMessage.reviewedBy && (
                <div className="pt-2 border-t border-border">
                  <p className="text-sm text-muted-foreground">
                    Reviewed by <span className="font-medium text-foreground">{viewingMessage.reviewedBy}</span> on{" "}
                    {viewingMessage.reviewedAt && formatDate(viewingMessage.reviewedAt)}
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Action Confirmation Dialog */}
      <Dialog open={actionDialogOpen} onOpenChange={setActionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === "block" && "Block Content"}
              {actionType === "approve" && "Approve Content"}
              {actionType === "close" && "Close Case"}
              {actionType === "ban_user" && "Ban User Permanently"}
            </DialogTitle>
            <DialogDescription>
              {actionType === "block" && "This will block the content from being visible to users."}
              {actionType === "approve" && "This content will be marked as appropriate and remain visible."}
              {actionType === "close" && "This case will be closed without taking action on the content."}
              {actionType === "ban_user" &&
                "This will permanently ban the user from the platform. This action cannot be undone easily."}
            </DialogDescription>
          </DialogHeader>
          {selectedMessage && (
            <div className="space-y-4">
              <div className="rounded-lg bg-muted p-4">
                <p className="text-sm text-foreground">{selectedMessage.content}</p>
                <p className="mt-2 text-xs text-muted-foreground">Posted by {selectedMessage.userName}</p>
              </div>
              <div>
                <Label>Add a note (optional)</Label>
                <Textarea
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  placeholder="Enter moderation notes..."
                  className="mt-1"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={confirmAction}
              className={cn(
                actionType === "block" && "bg-red-600 text-white hover:bg-red-700",
                actionType === "approve" && "bg-green-600 text-white hover:bg-green-700",
                actionType === "close" && "bg-gray-600 text-white hover:bg-gray-700",
                actionType === "ban_user" && "bg-red-600 text-white hover:bg-red-700",
              )}
            >
              {actionType === "block" && "Block Content"}
              {actionType === "approve" && "Approve"}
              {actionType === "close" && "Close Case"}
              {actionType === "ban_user" && "Ban User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
