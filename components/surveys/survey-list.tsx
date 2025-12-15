"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { mockSurveys, type Survey } from "@/lib/mock-data"
import { Search, Star, ThumbsUp, ThumbsDown, Eye } from "lucide-react"
import { cn } from "@/lib/utils"

export function SurveyList() {
  const [surveys] = useState<Survey[]>(mockSurveys)
  const [searchQuery, setSearchQuery] = useState("")
  const [eventFilter, setEventFilter] = useState<string>("all")
  const [selectedSurvey, setSelectedSurvey] = useState<Survey | null>(null)

  const events = [...new Set(surveys.map((s) => s.eventName))]

  const filteredSurveys = surveys.filter((survey) => {
    const matchesSearch =
      survey.respondentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      survey.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      survey.feedback.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesEvent = eventFilter === "all" || survey.eventName === eventFilter
    return matchesSearch && matchesEvent
  })

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn("h-4 w-4", star <= rating ? "fill-amber-400 text-amber-400" : "text-gray-300")}
          />
        ))}
      </div>
    )
  }

  const avgOverall = (
    filteredSurveys.reduce((acc, s) => acc + s.overallRating, 0) / filteredSurveys.length || 0
  ).toFixed(1)
  const recommendRate = (
    (filteredSurveys.filter((s) => s.wouldRecommend).length / filteredSurveys.length) * 100 || 0
  ).toFixed(0)

  return (
    <>
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card className="border-border bg-card shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Responses</p>
                <p className="text-2xl font-bold text-foreground">{filteredSurveys.length}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Star className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Average Rating</p>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold text-foreground">{avgOverall}</p>
                  {renderStars(Math.round(Number(avgOverall)))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Would Recommend</p>
                <p className="text-2xl font-bold text-green-600">{recommendRate}%</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                <ThumbsUp className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border bg-card shadow-sm">
        <CardHeader className="border-b border-border">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-foreground">Post Event Surveys</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search surveys..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-48 pl-9"
                />
              </div>
              <Select value={eventFilter} onValueChange={setEventFilter}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="All Events" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Events</SelectItem>
                  {events.map((event) => (
                    <SelectItem key={event} value={event}>
                      {event}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Event</TableHead>
                <TableHead className="text-muted-foreground">Respondent</TableHead>
                <TableHead className="text-muted-foreground">Overall Rating</TableHead>
                <TableHead className="text-muted-foreground">Recommend</TableHead>
                <TableHead className="text-muted-foreground">Submitted</TableHead>
                <TableHead className="text-muted-foreground">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSurveys.map((survey) => (
                <TableRow key={survey.id} className="border-border hover:bg-muted/50">
                  <TableCell className="text-foreground font-medium">{survey.eventName}</TableCell>
                  <TableCell>
                    <div>
                      <p className="text-sm text-foreground">{survey.respondentName}</p>
                      <p className="text-xs text-muted-foreground">{survey.respondentEmail}</p>
                    </div>
                  </TableCell>
                  <TableCell>{renderStars(survey.overallRating)}</TableCell>
                  <TableCell>
                    {survey.wouldRecommend ? (
                      <Badge className="bg-green-100 text-green-700">
                        <ThumbsUp className="mr-1 h-3 w-3" />
                        Yes
                      </Badge>
                    ) : (
                      <Badge className="bg-red-100 text-red-700">
                        <ThumbsDown className="mr-1 h-3 w-3" />
                        No
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(survey.submittedAt)}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-primary hover:text-primary/80"
                      onClick={() => setSelectedSurvey(survey)}
                    >
                      <Eye className="mr-1 h-4 w-4" />
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredSurveys.length === 0 && (
            <div className="flex h-32 items-center justify-center text-muted-foreground">No surveys found</div>
          )}
        </CardContent>
      </Card>

      {/* View Survey Dialog */}
      <Dialog open={!!selectedSurvey} onOpenChange={() => setSelectedSurvey(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Survey Response Details</DialogTitle>
          </DialogHeader>
          {selectedSurvey && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Event</p>
                  <p className="font-medium text-foreground">{selectedSurvey.eventName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Respondent</p>
                  <p className="font-medium text-foreground">{selectedSurvey.respondentName}</p>
                  <p className="text-sm text-muted-foreground">{selectedSurvey.respondentEmail}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Overall Rating</span>
                    {renderStars(selectedSurvey.overallRating)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Venue Rating</span>
                    {renderStars(selectedSurvey.venueRating)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Content Rating</span>
                    {renderStars(selectedSurvey.contentRating)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Organization Rating</span>
                    {renderStars(selectedSurvey.organizationRating)}
                  </div>
                </div>
                <div className="flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-2">Would Recommend</p>
                    {selectedSurvey.wouldRecommend ? (
                      <div className="flex items-center justify-center gap-2 text-green-600">
                        <ThumbsUp className="h-8 w-8" />
                        <span className="text-xl font-bold">Yes</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2 text-red-600">
                        <ThumbsDown className="h-8 w-8" />
                        <span className="text-xl font-bold">No</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Feedback</p>
                <div className="rounded-lg bg-muted p-4">
                  <p className="text-foreground leading-relaxed">{selectedSurvey.feedback}</p>
                </div>
              </div>

              {selectedSurvey.suggestions && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Suggestions</p>
                  <div className="rounded-lg bg-muted p-4">
                    <p className="text-foreground leading-relaxed">{selectedSurvey.suggestions}</p>
                  </div>
                </div>
              )}

              <div className="text-sm text-muted-foreground">Submitted on {formatDate(selectedSurvey.submittedAt)}</div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
