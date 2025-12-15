import { AdminHeader } from "@/components/admin-header"
import { TicketList } from "@/components/tickets/ticket-list"

export default function TicketsPage() {
  return (
    <div className="flex flex-col">
      <AdminHeader title="Support Tickets" description="Manage and respond to user support requests" />
      <div className="p-6">
        <TicketList />
      </div>
    </div>
  )
}
