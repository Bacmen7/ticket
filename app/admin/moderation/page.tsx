import { AdminHeader } from "@/components/admin-header"
import { ModerationList } from "@/components/moderation/moderation-list"

export default function ModerationPage() {
  return (
    <div className="flex flex-col">
      <AdminHeader
        title="Content Moderation"
        description="Review and manage flagged content from broadcasts and chats"
      />
      <div className="p-6">
        <ModerationList />
      </div>
    </div>
  )
}
