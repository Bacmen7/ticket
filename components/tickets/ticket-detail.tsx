"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Ticket } from "@/lib/mock-data"
import { ArrowLeft, Send, Tag, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface TicketDetailProps {
  ticket: Ticket
  onBack: () => void
}

const statusColors: Record<Ticket["status"], string> = {
  open: "bg-amber-100 text-amber-700 border-amber-200",
  in_progress: "bg-blue-100 text-blue-700 border-blue-200",
  resolved: "bg-green-100 text-green-700 border-green-200",
  closed: "bg-gray-100 text-gray-600 border-gray-200",
}

const priorityColors: Record<Ticket["priority"], string> = {
  low: "bg-gray-100 text-gray-600",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-orange-100 text-orange-700",
  urgent: "bg-red-100 text-red-700",
}

export function TicketDetail({ ticket, onBack }: TicketDetailProps) {
  const [reply, setReply] = useState("")
  const [messages, setMessages] = useState(ticket.messages)
  const [status, setStatus] = useState(ticket.status)

  const handleSendReply = () => {
    if (!reply.trim()) return

    const newMessage = {
      id: `m${Date.now()}`,
      content: reply,
      sender: {
        id: "admin",
        name: "Admin",
        role: "admin" as const,
      },
      createdAt: new Date().toISOString(),
    }

    setMessages([...messages, newMessage])
    setReply("")
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack} className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold text-foreground">{ticket.subject}</h2>
              <span className="font-mono text-sm text-primary">{ticket.ticketNumber}</span>
            </div>
            <p className="text-sm text-muted-foreground">Created {formatDate(ticket.createdAt)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={status} onValueChange={(value: Ticket["status"]) => setStatus(value)}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Messages */}
        <div className="lg:col-span-2">
          <Card className="border-border bg-card shadow-sm">
            <CardHeader className="border-b border-border">
              <CardTitle className="text-foreground">Conversation</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-[500px] space-y-0 overflow-y-auto">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn("border-b border-border p-4", message.sender.role === "admin" && "bg-primary/5")}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback
                          className={cn(
                            message.sender.role === "admin"
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground",
                          )}
                        >
                          {message.sender.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">{message.sender.name}</span>
                          {message.sender.role === "admin" && (
                            <Badge variant="outline" className="border-primary/30 text-primary text-xs">
                              Admin
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground">{formatDate(message.createdAt)}</span>
                        </div>
                        <p className="mt-1 text-sm text-foreground leading-relaxed">{message.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply Box */}
              <div className="border-t border-border p-4">
                <Textarea
                  placeholder="Type your reply..."
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  className="min-h-[100px]"
                />
                <div className="mt-3 flex justify-end">
                  <Button onClick={handleSendReply} disabled={!reply.trim()}>
                    <Send className="mr-2 h-4 w-4" />
                    Send Reply
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Ticket Info */}
        <div className="space-y-4">
          <Card className="border-border bg-card shadow-sm">
            <CardHeader className="border-b border-border pb-3">
              <CardTitle className="text-sm text-foreground">Ticket Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <AlertCircle className="h-4 w-4" />
                  Status
                </span>
                <Badge variant="outline" className={cn("capitalize", statusColors[status])}>
                  {status.replace("_", " ")}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Tag className="h-4 w-4" />
                  Priority
                </span>
                <Badge className={cn("capitalize", priorityColors[ticket.priority])}>{ticket.priority}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Tag className="h-4 w-4" />
                  Category
                </span>
                <span className="text-sm capitalize text-foreground">{ticket.category}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-sm">
            <CardHeader className="border-b border-border pb-3">
              <CardTitle className="text-sm text-foreground">Requester Info</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-muted text-muted-foreground">
                    {ticket.createdBy.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-foreground">{ticket.createdBy.name}</p>
                  <p className="text-sm text-muted-foreground">{ticket.createdBy.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
