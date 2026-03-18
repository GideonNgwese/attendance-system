import { QuickActions } from "@/components/dashboard/quick-actions"
import { RecentAttendance } from "@/components/dashboard/recent-attendance"
import { TopAbsentStudents } from "@/components/dashboard/top-absent-students"
import { TodaysAttendanceStatus } from "@/components/dashboard/todays-attendance-status"
import { AttendanceCalendar } from "@/components/dashboard/attendance-calendar"
import { RecentStudents } from "@/components/dashboard/recent-students"
import { SystemStats } from "@/components/dashboard/system-stats"
import { ActivityLog } from "@/components/dashboard/activity-log"
import { InteractiveCalendar } from "@/components/dashboard/interactive-calendar"
import { DashboardInsights } from "@/components/dashboard/dashboard-insights"
import { RecentAttendanceActivity } from "@/components/dashboard/recent-attendance-activity"
import { PlanSummary } from "@/components/dashboard/plan-summary"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  return (
    <div className="flex-col bg-muted/40">
      <div className="flex-1 space-y-8 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        </div>

        <PlanSummary />

        {/* Section 1: Quick Actions */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Quick Actions</h3>
          <QuickActions />
        </div>

        {/* Section 2: System Stats */}
        <SystemStats />

        {/* Section 2b: Advanced Insights */}
        <DashboardInsights />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          {/* Section 3: Recent Attendance */}
          <RecentAttendance />

          {/* Section 4: Top Absent Students */}
          <TopAbsentStudents />

          {/* Section 5: Today's Status */}
          <TodaysAttendanceStatus />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          {/* Section 6: Recent Students */}
          <RecentStudents />

          {/* Section 7: Attendance Calendar */}
          <InteractiveCalendar />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <RecentAttendanceActivity />
          <ActivityLog />
        </div>

      </div>
    </div>
  )
}
