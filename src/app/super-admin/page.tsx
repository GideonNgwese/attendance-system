import { db } from "@/lib/db/prisma"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DashboardInsights } from "@/components/dashboard/dashboard-insights"
import { AttendanceTrendChart, WeeklyAttendanceChart } from "@/components/dashboard/dashboard-charts"

export const dynamic = "force-dynamic"

export default async function SuperAdminDashboardPage() {
  const [orgCount, userCount, studentCount, recordCount] = await Promise.all([
    db.organization.count(),
    db.user.count(),
    db.student.count(),
    db.attendanceRecord.count(),
  ])

  const activeOrgCount = orgCount // placeholder: all active for now
  const inactiveOrgCount = 0

  const weekly = [] as any[]
  const trend = [] as any[]

  return (
    <div className="flex-1 space-y-8 bg-slate-950 p-4 text-slate-50 md:p-8 pt-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Super Admin Overview</h2>
          <p className="text-sm text-slate-400">
            Global control panel for organizations, users, and system-wide analytics.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-xl border border-slate-800 bg-slate-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Organizations</CardTitle>
            <CardDescription>Total organizations in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orgCount}</div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-slate-800 bg-slate-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Users</CardTitle>
            <CardDescription>All accounts across organizations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userCount}</div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-slate-800 bg-slate-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Students</CardTitle>
            <CardDescription>Total active students</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studentCount}</div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-slate-800 bg-slate-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Attendance records</CardTitle>
            <CardDescription>All recorded sessions globally</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recordCount}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-xl border border-slate-800 bg-slate-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active organizations</CardTitle>
            <CardDescription>Currently all organizations are active.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeOrgCount}</div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-slate-800 bg-slate-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Inactive organizations</CardTitle>
            <CardDescription>Suspension controls can be added later.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inactiveOrgCount}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <WeeklyAttendanceChart data={weekly} />
        <AttendanceTrendChart data={trend} />
      </div>

      <DashboardInsights />
    </div>
  )
}

