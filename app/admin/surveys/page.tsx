import { AdminHeader } from "@/components/admin-header"
import { SurveyList } from "@/components/surveys/survey-list"

export default function SurveysPage() {
  return (
    <div className="flex flex-col">
      <AdminHeader title="Post Event Surveys" description="View feedback collected from mobile app users" />
      <div className="p-6">
        <SurveyList />
      </div>
    </div>
  )
}
