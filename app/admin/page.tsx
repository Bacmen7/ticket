"use client"

import { AdminHeader } from "@/components/admin-header"
import { StatCard } from "@/components/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { dashboardStats, mockTickets, mockModeratedMessages } from "@/lib/mock-data"
import { Ticket, ClipboardList, Shield, Clock, TrendingUp, AlertTriangle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"

export default function AdminDashboard() {
  const { admin } = useAuth()
  const recentTickets = mockTickets.slice(0, 4)
  const pendingModeration = mockModeratedMessages.filter((m) => m.status === "pending").slice(0, 3)

  const isModerator = admin?.role === "moderator"

  return (
    <div className="flex flex-col">
      <AdminHeader
        title="Dashboard"
        description={isModerator ? "Content moderation overview" : "Overview of your admin panel"}
      />
      <div className="p-6 space-y-6">
        {/* Stats Grid - Show limited stats for moderator */}
        <div className={cn("grid gap-4", isModerator ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-4")}>
          {!isModerator && (
            <>
              <StatCard
                title="Open Tickets"
                value={dashboardStats.openTickets}
                icon={Ticket}
                trend={{ value: 12, isPositive: false }}
              />
              <StatCard
                title="Resolved Today"
                value={dashboardStats.resolvedToday}
                icon={TrendingUp}
                trend={{ value: 8, isPositive: true }}
              />
              <StatCard
                title="Survey Responses"
                value={dashboardStats.totalSurveys}
                icon={ClipboardList}
                trend={{ value: 24, isPositive: true }}
              />
            </>
          )}
          <StatCard
            title="Pending Moderation"
            value={dashboardStats.pendingReview}
            icon={Shield}
            trend={{ value: 5, isPositive: false }}
          />
          {isModerator && (
            <StatCard
              title="Total Moderated"
              value={dashboardStats.totalModerated}
              icon={Shield}
              trend={{ value: 15, isPositive: true }}
            />
          )}
        </div>

        <div className={cn("grid gap-6", isModerator ? "lg:grid-cols-1" : "lg:grid-cols-2")}>
          {/* Recent Tickets - Only show for admins */}
          {!isModerator && (
            <Card className="border-border bg-card">
              <CardHeader className="border-b border-border">
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <Ticket className="h-5 w-5 text-primary" />
                  Recent Tickets
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {recentTickets.map((ticket) => (
                    <div key={ticket.id} className="flex items-center justify-between p-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm text-primary">{ticket.ticketNumber}</span>
                          <Badge
                            variant="outline"
                            className={cn(
                              "text-xs capitalize",
                              ticket.status === "open" && "border-chart-3/30 text-chart-3",
                              ticket.status === "in_progress" && "border-chart-2/30 text-chart-2",
                              ticket.status === "resolved" && "border-primary/30 text-primary",
                              ticket.status === "closed" && "border-muted text-muted-foreground",
                            )}
                          >
                            {ticket.status.replace("_", " ")}
                          </Badge>
                        </div>
                        <p className="mt-1 truncate text-sm text-foreground">{ticket.subject}</p>
                        <p className="text-xs text-muted-foreground">{ticket.createdBy.name}</p>
                      </div>
                      <Badge
                        className={cn(
                          "ml-2 text-xs capitalize",
                          ticket.priority === "urgent" && "bg-destructive/20 text-destructive",
                          ticket.priority === "high" && "bg-chart-4/20 text-chart-4",
                          ticket.priority === "medium" && "bg-chart-3/20 text-chart-3",
                          ticket.priority === "low" && "bg-muted text-muted-foreground",
                        )}
                      >
                        {ticket.priority}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Pending Moderation - Show for everyone */}
          <Card className="border-border bg-card">
            <CardHeader className="border-b border-border">
              <CardTitle className="flex items-center gap-2 text-foreground">
                <AlertTriangle className="h-5 w-5 text-chart-3" />
                Pending Moderation
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {pendingModeration.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">No pending items for moderation</div>
                ) : (
                  pendingModeration.map((msg) => (
                    <div key={msg.id} className="flex items-center justify-between p-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground">{msg.userName}</span>
                          <Badge
                            className={cn(
                              "text-xs capitalize",
                              msg.severity === "critical" && "bg-destructive/20 text-destructive",
                              msg.severity === "high" && "bg-chart-4/20 text-chart-4",
                              msg.severity === "medium" && "bg-chart-3/20 text-chart-3",
                              msg.severity === "low" && "bg-muted text-muted-foreground",
                            )}
                          >
                            {msg.severity}
                          </Badge>
                        </div>
                        <p className="mt-1 truncate text-sm text-muted-foreground">{msg.content}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge
                            variant="outline"
                            className={cn(
                              "text-xs",
                              msg.flaggedReason === "abusive" && "text-chart-4",
                              msg.flaggedReason === "sexual" && "text-destructive",
                              msg.flaggedReason === "harassment" && "text-destructive",
                            )}
                          >
                            {msg.flaggedReason.replace("_", " ")}
                          </Badge>
                          {msg.context.eventName && (
                            <span className="text-xs text-muted-foreground">{msg.context.eventName}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats - Show limited stats for moderator */}
        <div className={cn("grid gap-4", isModerator ? "md:grid-cols-2" : "md:grid-cols-3")}>
          {!isModerator && (
            <>
              <Card className="border-border bg-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      <Clock className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Avg Response Time</p>
                      <p className="text-2xl font-bold text-foreground">{dashboardStats.avgResponseTime}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-border bg-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-chart-3/10">
                      <TrendingUp className="h-6 w-6 text-chart-3" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Avg Survey Rating</p>
                      <p className="text-2xl font-bold text-foreground">{dashboardStats.avgRating}/5</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
          <Card className="border-border bg-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                  <Shield className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Moderated</p>
                  <p className="text-2xl font-bold text-foreground">{dashboardStats.totalModerated}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          {isModerator && (
            <Card className="border-border bg-card">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-chart-3/10">
                    <Clock className="h-6 w-6 text-chart-3" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Review Time</p>
                    <p className="text-2xl font-bold text-foreground">2.5 min</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
