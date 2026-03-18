import { db } from "@/lib/db/prisma"
import { subDays, startOfDay, endOfDay, format } from "date-fns"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { WeeklyBarAndStatusPie } from "./weekly-bar-and-status-pie"

function rateForCounts(present: number, late: number, excused: number, total: number) {
  if (total === 0) return 0
  return ((present + late + excused) / total) * 100
}

export async function DashboardInsights() {
  const totalRecords = await db.attendanceRecord.count({
    where: { student: { isDeleted: false } },
  })

  const all = await db.attendanceRecord.findMany({
    select: { status: true },
    where: { student: { isDeleted: false } },
  })
  const counts = all.reduce(
    (acc, r) => {
      acc.total += 1
      if (r.status === "PRESENT") acc.present += 1
      else if (r.status === "ABSENT") acc.absent += 1
      else if (r.status === "LATE") acc.late += 1
      else if (r.status === "EXCUSED") acc.excused += 1
      return acc
    },
    { total: 0, present: 0, absent: 0, late: 0, excused: 0 }
  )
  const attendanceRate = rateForCounts(counts.present, counts.late, counts.excused, counts.total)

  const todayStart = startOfDay(new Date())
  const todayEnd = endOfDay(new Date())
  const today = await db.attendanceRecord.findMany({
    where: {
      student: { isDeleted: false },
      session: { date: { gte: todayStart, lte: todayEnd } },
    },
    select: { status: true },
  })
  const todayCounts = today.reduce(
    (acc, r) => {
      acc.total += 1
      if (r.status === "PRESENT") acc.present += 1
      else if (r.status === "ABSENT") acc.absent += 1
      else if (r.status === "LATE") acc.late += 1
      else if (r.status === "EXCUSED") acc.excused += 1
      return acc
    },
    { total: 0, present: 0, absent: 0, late: 0, excused: 0 }
  )

  // Weekly trend (last 7 days)
  const start = subDays(new Date(), 6)
  const sessions = await db.attendanceSession.findMany({
    where: { date: { gte: startOfDay(start), lte: todayEnd } },
    orderBy: { date: "asc" },
    include: {
      attendanceRecords: {
        where: { student: { isDeleted: false } },
        select: { status: true },
      },
    },
  })

  const weekly = sessions.map((s) => {
    const t = s.attendanceRecords.length
    const p = s.attendanceRecords.filter((r) => r.status === "PRESENT").length
    const a = s.attendanceRecords.filter((r) => r.status === "ABSENT").length
    const l = s.attendanceRecords.filter((r) => r.status === "LATE").length
    const e = s.attendanceRecords.filter((r) => r.status === "EXCUSED").length
    return {
      date: format(s.date, "EEE"),
      total: t,
      present: p,
      absent: a,
      late: l,
      excused: e,
      rate: rateForCounts(p, l, e, t),
    }
  })

  // Performance insights (last 30 days)
  const last30Start = startOfDay(subDays(new Date(), 29))
  const sessions30 = await db.attendanceSession.findMany({
    where: { date: { gte: last30Start, lte: todayEnd } },
    include: {
      attendanceRecords: {
        where: { student: { isDeleted: false } },
        select: { status: true },
      },
    },
  })

  const dayStats = sessions30.map((s) => {
    const t = s.attendanceRecords.length
    const p = s.attendanceRecords.filter((r) => r.status === "PRESENT").length
    const l = s.attendanceRecords.filter((r) => r.status === "LATE").length
    const e = s.attendanceRecords.filter((r) => r.status === "EXCUSED").length
    return { date: s.date, rate: rateForCounts(p, l, e, t), total: t }
  }).filter((d) => d.total > 0)

  const bestDay = dayStats.length ? dayStats.reduce((a, b) => (b.rate > a.rate ? b : a)) : null
  const worstDay = dayStats.length ? dayStats.reduce((a, b) => (b.rate < a.rate ? b : a)) : null

  const mostActive = await db.attendanceRecord.groupBy({
    by: ["studentId"],
    where: { student: { isDeleted: false } },
    _count: { studentId: true },
    orderBy: { _count: { studentId: "desc" } },
    take: 1,
  })
  const mostActiveStudent =
    mostActive.length > 0
      ? await db.student.findUnique({ where: { id: mostActive[0].studentId } })
      : null

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-xl shadow-md hover:shadow-lg transition">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
            <CardDescription>All time (non-deleted)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRecords}</div>
          </CardContent>
        </Card>
        <Card className="rounded-xl shadow-md hover:shadow-lg transition">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <CardDescription>Present + Late + Excused</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendanceRate.toFixed(1)}%</div>
          </CardContent>
        </Card>
        <Card className="rounded-xl shadow-md hover:shadow-lg transition">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Today&apos;s Summary</CardTitle>
            <CardDescription>{todayCounts.total} record(s)</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Badge className="bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">P: {todayCounts.present}</Badge>
            <Badge className="bg-red-600/15 text-red-700 dark:text-red-300">A: {todayCounts.absent}</Badge>
            <Badge className="bg-amber-600/15 text-amber-700 dark:text-amber-300">L: {todayCounts.late}</Badge>
            <Badge className="bg-blue-600/15 text-blue-700 dark:text-blue-300">E: {todayCounts.excused}</Badge>
          </CardContent>
        </Card>
        <Card className="rounded-xl shadow-md hover:shadow-lg transition">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Weekly Trend</CardTitle>
            <CardDescription>Last 7 sessions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {weekly.length ? weekly[weekly.length - 1].rate.toFixed(0) : "—"}%
            </div>
            <div className="text-xs text-muted-foreground">
              Latest day rate
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <WeeklyBarAndStatusPie weekly={weekly} statusCounts={counts} />
        <Card className="rounded-xl shadow-md hover:shadow-lg transition lg:col-span-1">
          <CardHeader>
            <CardTitle>Performance Insights</CardTitle>
            <CardDescription>Based on last 30 days</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Best Attendance Day</span>
              <span className="font-medium">
                {bestDay ? `${format(bestDay.date, "MMM d")} (${bestDay.rate.toFixed(0)}%)` : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Worst Attendance Day</span>
              <span className="font-medium">
                {worstDay ? `${format(worstDay.date, "MMM d")} (${worstDay.rate.toFixed(0)}%)` : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Most Active Student</span>
              <span className="font-medium truncate max-w-[180px]">
                {mostActiveStudent ? mostActiveStudent.fullName : "—"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

