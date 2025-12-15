export interface Ticket {
  id: string
  ticketNumber: string
  subject: string
  description: string
  status: "open" | "in_progress" | "resolved" | "closed"
  priority: "low" | "medium" | "high" | "urgent"
  category: "technical" | "billing" | "general" | "event" | "feedback"
  createdBy: {
    id: string
    name: string
    email: string
    avatar?: string
  }
  assignedTo?: {
    id: string
    name: string
  }
  messages: TicketMessage[]
  createdAt: string
  updatedAt: string
}

export interface TicketMessage {
  id: string
  content: string
  sender: {
    id: string
    name: string
    role: "user" | "admin"
    avatar?: string
  }
  createdAt: string
  attachments?: string[]
}

export interface Survey {
  id: string
  eventId: string
  eventName: string
  respondentId: string
  respondentName: string
  respondentEmail: string
  submittedAt: string
  overallRating: number
  venueRating: number
  contentRating: number
  organizationRating: number
  feedback: string
  wouldRecommend: boolean
  suggestions?: string
}

export interface ModeratedMessage {
  id: string
  userId: string
  userName: string
  userEmail: string
  content: string
  flaggedReason: "abusive" | "sexual" | "spam" | "harassment" | "hate_speech" | "other"
  severity: "low" | "medium" | "high" | "critical"
  status: "pending" | "blocked" | "approved" | "warning_issued"
  reportedBy: string
  reportedAt: string
  reviewedBy?: string
  reviewedAt?: string
  context: {
    eventId?: string
    eventName?: string
    channelType: "broadcast" | "chat" | "comment" | "post"
  }
}

// Generate mock tickets
export const mockTickets: Ticket[] = [
  {
    id: "1",
    ticketNumber: "TKT-001",
    subject: "Cannot access event livestream",
    description:
      "I purchased a ticket for the Tech Summit 2024 but cannot access the livestream. The page shows an error message.",
    status: "open",
    priority: "high",
    category: "technical",
    createdBy: {
      id: "u1",
      name: "Rahul Sharma",
      email: "rahul@example.com",
    },
    messages: [
      {
        id: "m1",
        content:
          "I purchased a ticket for the Tech Summit 2024 but cannot access the livestream. The page shows an error message.",
        sender: { id: "u1", name: "Rahul Sharma", role: "user" },
        createdAt: "2024-12-14T10:30:00Z",
      },
      {
        id: "m2",
        content: "Hi Rahul, thank you for reaching out. Could you please share a screenshot of the error message?",
        sender: { id: "a1", name: "Support Team", role: "admin" },
        createdAt: "2024-12-14T11:15:00Z",
      },
    ],
    createdAt: "2024-12-14T10:30:00Z",
    updatedAt: "2024-12-14T11:15:00Z",
  },
  {
    id: "2",
    ticketNumber: "TKT-002",
    subject: "Refund request for cancelled event",
    description: "The music concert on Dec 20 was cancelled but I haven't received my refund yet. It's been 5 days.",
    status: "in_progress",
    priority: "medium",
    category: "billing",
    createdBy: {
      id: "u2",
      name: "Priya Patel",
      email: "priya@example.com",
    },
    assignedTo: { id: "a2", name: "Billing Team" },
    messages: [
      {
        id: "m3",
        content: "The music concert on Dec 20 was cancelled but I haven't received my refund yet. It's been 5 days.",
        sender: { id: "u2", name: "Priya Patel", role: "user" },
        createdAt: "2024-12-13T09:00:00Z",
      },
    ],
    createdAt: "2024-12-13T09:00:00Z",
    updatedAt: "2024-12-13T14:30:00Z",
  },
  {
    id: "3",
    ticketNumber: "TKT-003",
    subject: "App crashes when scanning QR code",
    description: "The mobile app keeps crashing whenever I try to scan my ticket QR code at the venue entry.",
    status: "resolved",
    priority: "urgent",
    category: "technical",
    createdBy: {
      id: "u3",
      name: "Amit Kumar",
      email: "amit@example.com",
    },
    messages: [
      {
        id: "m4",
        content: "The mobile app keeps crashing whenever I try to scan my ticket QR code at the venue entry.",
        sender: { id: "u3", name: "Amit Kumar", role: "user" },
        createdAt: "2024-12-12T16:00:00Z",
      },
      {
        id: "m5",
        content: "We've identified and fixed the issue. Please update the app to the latest version (2.4.1).",
        sender: { id: "a1", name: "Tech Support", role: "admin" },
        createdAt: "2024-12-12T18:30:00Z",
      },
      {
        id: "m6",
        content: "Thank you! The update fixed it.",
        sender: { id: "u3", name: "Amit Kumar", role: "user" },
        createdAt: "2024-12-12T19:00:00Z",
      },
    ],
    createdAt: "2024-12-12T16:00:00Z",
    updatedAt: "2024-12-12T19:00:00Z",
  },
  {
    id: "4",
    ticketNumber: "TKT-004",
    subject: "Wrong seat allocation",
    description:
      "I booked VIP seats but was given general admission tickets. Need this corrected before the event tomorrow.",
    status: "open",
    priority: "urgent",
    category: "event",
    createdBy: {
      id: "u4",
      name: "Sneha Reddy",
      email: "sneha@example.com",
    },
    messages: [
      {
        id: "m7",
        content:
          "I booked VIP seats but was given general admission tickets. Need this corrected before the event tomorrow.",
        sender: { id: "u4", name: "Sneha Reddy", role: "user" },
        createdAt: "2024-12-15T08:00:00Z",
      },
    ],
    createdAt: "2024-12-15T08:00:00Z",
    updatedAt: "2024-12-15T08:00:00Z",
  },
  {
    id: "5",
    ticketNumber: "TKT-005",
    subject: "Great event! Some suggestions",
    description: "Loved the workshop. Just wanted to share some feedback about the registration process.",
    status: "closed",
    priority: "low",
    category: "feedback",
    createdBy: {
      id: "u5",
      name: "Vikram Singh",
      email: "vikram@example.com",
    },
    messages: [
      {
        id: "m8",
        content:
          "Loved the workshop. Just wanted to share some feedback about the registration process - it could be more streamlined.",
        sender: { id: "u5", name: "Vikram Singh", role: "user" },
        createdAt: "2024-12-10T12:00:00Z",
      },
      {
        id: "m9",
        content: "Thank you for the valuable feedback! We're working on improving our registration flow.",
        sender: { id: "a1", name: "Support Team", role: "admin" },
        createdAt: "2024-12-10T14:00:00Z",
      },
    ],
    createdAt: "2024-12-10T12:00:00Z",
    updatedAt: "2024-12-10T14:00:00Z",
  },
]

// Generate mock surveys
export const mockSurveys: Survey[] = [
  {
    id: "s1",
    eventId: "e1",
    eventName: "Tech Summit 2024",
    respondentId: "u1",
    respondentName: "Rahul Sharma",
    respondentEmail: "rahul@example.com",
    submittedAt: "2024-12-14T18:30:00Z",
    overallRating: 5,
    venueRating: 4,
    contentRating: 5,
    organizationRating: 4,
    feedback: "Excellent event! The speakers were top-notch and the networking opportunities were great.",
    wouldRecommend: true,
    suggestions: "More food options would be nice.",
  },
  {
    id: "s2",
    eventId: "e1",
    eventName: "Tech Summit 2024",
    respondentId: "u2",
    respondentName: "Priya Patel",
    respondentEmail: "priya@example.com",
    submittedAt: "2024-12-14T19:00:00Z",
    overallRating: 4,
    venueRating: 5,
    contentRating: 4,
    organizationRating: 3,
    feedback: "Good content but registration lines were too long.",
    wouldRecommend: true,
  },
  {
    id: "s3",
    eventId: "e2",
    eventName: "Music Festival Night",
    respondentId: "u3",
    respondentName: "Amit Kumar",
    respondentEmail: "amit@example.com",
    submittedAt: "2024-12-13T23:00:00Z",
    overallRating: 5,
    venueRating: 5,
    contentRating: 5,
    organizationRating: 5,
    feedback: "Best concert I've attended! Amazing sound quality and great crowd management.",
    wouldRecommend: true,
  },
  {
    id: "s4",
    eventId: "e3",
    eventName: "Startup Pitch Day",
    respondentId: "u4",
    respondentName: "Sneha Reddy",
    respondentEmail: "sneha@example.com",
    submittedAt: "2024-12-12T17:00:00Z",
    overallRating: 3,
    venueRating: 4,
    contentRating: 3,
    organizationRating: 2,
    feedback: "The pitches were interesting but the event started late and ran over time.",
    wouldRecommend: false,
    suggestions: "Better time management needed.",
  },
  {
    id: "s5",
    eventId: "e3",
    eventName: "Startup Pitch Day",
    respondentId: "u5",
    respondentName: "Vikram Singh",
    respondentEmail: "vikram@example.com",
    submittedAt: "2024-12-12T17:30:00Z",
    overallRating: 4,
    venueRating: 4,
    contentRating: 5,
    organizationRating: 3,
    feedback: "Great startups presented. Would love to see more Q&A time.",
    wouldRecommend: true,
  },
  {
    id: "s6",
    eventId: "e4",
    eventName: "Wellness Workshop",
    respondentId: "u6",
    respondentName: "Anita Desai",
    respondentEmail: "anita@example.com",
    submittedAt: "2024-12-11T14:00:00Z",
    overallRating: 5,
    venueRating: 5,
    contentRating: 5,
    organizationRating: 5,
    feedback: "Very peaceful and well-organized. The instructors were amazing!",
    wouldRecommend: true,
  },
]

// Generate mock moderated messages
export const mockModeratedMessages: ModeratedMessage[] = [
  {
    id: "mod1",
    userId: "u101",
    userName: "ToxicUser123",
    userEmail: "toxic@example.com",
    content: "This event is [explicit content removed] and everyone here is [removed]...",
    flaggedReason: "abusive",
    severity: "high",
    status: "pending",
    reportedBy: "auto_filter",
    reportedAt: "2024-12-15T09:30:00Z",
    context: {
      eventId: "e1",
      eventName: "Tech Summit 2024",
      channelType: "broadcast",
    },
  },
  {
    id: "mod2",
    userId: "u102",
    userName: "SpamBot",
    userEmail: "spam@example.com",
    content: "Buy cheap tickets at scam-site.com! 90% off! Click now! Limited time offer!!!",
    flaggedReason: "spam",
    severity: "medium",
    status: "blocked",
    reportedBy: "auto_filter",
    reportedAt: "2024-12-15T08:00:00Z",
    reviewedBy: "Admin",
    reviewedAt: "2024-12-15T08:15:00Z",
    context: {
      channelType: "chat",
    },
  },
  {
    id: "mod3",
    userId: "u103",
    userName: "HarasserAccount",
    userEmail: "harasser@example.com",
    content: "Stop messaging me or I'll find where you live. You're not safe anywhere.",
    flaggedReason: "harassment",
    severity: "critical",
    status: "blocked",
    reportedBy: "user_report",
    reportedAt: "2024-12-14T22:00:00Z",
    reviewedBy: "Admin",
    reviewedAt: "2024-12-14T22:30:00Z",
    context: {
      eventId: "e2",
      eventName: "Music Festival Night",
      channelType: "chat",
    },
  },
  {
    id: "mod4",
    userId: "u104",
    userName: "InappropriateUser",
    userEmail: "inappropriate@example.com",
    content: "[Sexual content removed - inappropriate solicitation]",
    flaggedReason: "sexual",
    severity: "critical",
    status: "blocked",
    reportedBy: "user_report",
    reportedAt: "2024-12-14T20:00:00Z",
    reviewedBy: "Moderator",
    reviewedAt: "2024-12-14T20:10:00Z",
    context: {
      eventId: "e2",
      eventName: "Music Festival Night",
      channelType: "broadcast",
    },
  },
  {
    id: "mod5",
    userId: "u105",
    userName: "HatefulPerson",
    userEmail: "hateful@example.com",
    content: "[Hate speech targeting specific community removed]",
    flaggedReason: "hate_speech",
    severity: "critical",
    status: "pending",
    reportedBy: "user_report",
    reportedAt: "2024-12-15T10:00:00Z",
    context: {
      eventId: "e3",
      eventName: "Startup Pitch Day",
      channelType: "comment",
    },
  },
  {
    id: "mod6",
    userId: "u106",
    userName: "MinorViolation",
    userEmail: "minor@example.com",
    content: "This speaker sucks! What a waste of my time and money. Boring!!!",
    flaggedReason: "other",
    severity: "low",
    status: "warning_issued",
    reportedBy: "auto_filter",
    reportedAt: "2024-12-13T15:00:00Z",
    reviewedBy: "Moderator",
    reviewedAt: "2024-12-13T15:30:00Z",
    context: {
      eventId: "e1",
      eventName: "Tech Summit 2024",
      channelType: "comment",
    },
  },
  {
    id: "mod7",
    userId: "u107",
    userName: "AggressiveCommenter",
    userEmail: "aggressive@example.com",
    content: "If you disagree with me you're an idiot. Fight me in the parking lot.",
    flaggedReason: "abusive",
    severity: "high",
    status: "pending",
    reportedBy: "user_report",
    reportedAt: "2024-12-15T11:00:00Z",
    context: {
      eventId: "e4",
      eventName: "Wellness Workshop",
      channelType: "comment",
    },
  },
]

// Dashboard stats
export const dashboardStats = {
  totalTickets: 156,
  openTickets: 42,
  resolvedToday: 18,
  avgResponseTime: "2.4h",
  totalSurveys: 1247,
  avgRating: 4.2,
  totalModerated: 89,
  pendingReview: 12,
}
