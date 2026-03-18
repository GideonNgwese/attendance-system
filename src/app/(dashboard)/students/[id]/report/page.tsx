import { db } from "@/lib/db/prisma"
import { notFound } from "next/navigation"
import { format } from "date-fns"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { StudentReportActions } from "@/components/students/student-report-actions"

export const dynamic = "force-dynamic"

function getPerformanceLabel(pct: number) {
  if (pct >= 80) return "Excellent"
  if (pct >= 50) return "Average"
  return "Poor"
}

function getPerformanceColor(pct: number) {
  if (pct >= 80) return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
  if (pct >= 50) return "bg-yellow-100 text-yellow-700 dark:bg-yellow-300/90"
  return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
}

function computeBestStreak(statuses: ("PRESENT" | "LATE" | "EXCUSED" | "ABSENT")[]) {
  let best = 0
  let current = 0
  for (const s of statuses) {
    if (s === "ABSENT") {
      current = 0
    } else {
      current += 1
      if (current > best) best = current
    }
  }
  return best
}

export default async function StudentReportPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const student = await db.student.findUnique({
    where: { id, isDeleted: false },
    include: {
      attendanceRecords: {
        include: { session: true },
        orderBy: {
          session: {
            date: "asc",
          },
        },
      },
    },
  })

  if (!student) {
    notFound()
  }

  const records = student.attendanceRecords
  const total = records.length
  const present = records.filter((r) => r.status === "PRESENT").length
  const absent = records.filter((r) => r.status === "ABSENT").length
  const late = records.filter((r) => r.status === "LATE").length
  const excused = records.filter((r) => r.status === "EXCUSED").length

  const score = present + late * 0.5 + excused * 0.8
  const percentage = total > 0 ? Math.round((score / total) * 100 * 10) / 10 : 0
  const performanceLabel = getPerformanceLabel(percentage)

  const streak = computeBestStreak(records.map((r) => r.status as any))

  const history = records.map((r) => ({
    id: r.id,
    date: format(r.session.date, "MMM dd, yyyy"),
    status: r.status as "PRESENT" | "ABSENT" | "LATE" | "EXCUSED",
  }))

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Student Report Card</h2>
          <p className="text-muted-foreground">
            Premium attendance report for this student, ready to download as PDF.
          </p>
        </div>
        <StudentReportActions
          student={{
            name: student.fullName,
            studentId: student.studentId,
            phone: student.phone,
            department: student.department,
          }}
          summary={{
            total,
            present,
            absent,
            late,
            excused,
            percentage,
            performanceLabel,
          }}
          history={history.map((h) => ({
            date: h.date,
            status: h.status,
          }))}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="col-span-1 md:col-span-2 lg:col-span-2 rounded-xl shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-semibold">Attendance Performance</CardTitle>
            <Badge className={getPerformanceColor(percentage)}>{performanceLabel}</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="text-3xl font-bold">{percentage.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground">Overall attendance rate</p>
              </div>
              <div className="text-right text-xs text-muted-foreground">
                <div>Total sessions: {total}</div>
                <div>Best attendance streak: {streak} day(s)</div>
              </div>
            </div>
            <Progress value={percentage} className="h-2 rounded-full" />
          </CardContent>
        </Card>

        <Card className="rounded-xl shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Present</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{present}</div>
            <p className="text-xs text-muted-foreground">Times marked present</p>
          </CardContent>
        </Card>

        <Card className="rounded-xl shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Absent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{absent}</div>
            <p className="text-xs text-muted-foreground">Times marked absent</p>
          </CardContent>
        </Card>

        <Card className="rounded-xl shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Late</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{late}</div>
            <p className="text-xs text-muted-foreground">Times marked late</p>
          </CardContent>
        </Card>

        <Card className="rounded-xl shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Excused</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{excused}</div>
            <p className="text-xs text-muted-foreground">Times marked excused</p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-xl shadow-md">
        <CardHeader>
          <CardTitle>Student Details</CardTitle>
          <CardDescription>Profile information for this student.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Name</p>
            <p className="font-medium">{student.fullName}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Student ID</p>
            <p className="font-mono text-sm font-semibold">{student.studentId}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Department</p>
            <p className="font-medium">{student.department}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Email</p>
            <p className="text-sm">{student.email || "No email provided"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Phone</p>
            <p className="text-sm">{student.phone || "No phone provided"}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Joined</p>
            <p className="text-sm">{format(student.createdAt, "MMM dd, yyyy")}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl shadow-md">
        <CardHeader>
          <CardTitle>Attendance History</CardTitle>
          <CardDescription>All recorded sessions for this student.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
            <Table className="min-w-full">
              <TableHeader className="sticky top-0 z-10">
                <TableRow className="bg-slate-900 text-slate-50">
                  <TableHead className="px-4 py-3">Date</TableHead>
                  <TableHead className="px-4 py-3">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="px-4 py-6 text-center text-sm text-muted-foreground"
                    >
                      No attendance records available.
                    </TableCell>
                  </TableRow>
                ) : (
                  history.map((h) => (
                    <TableRow
                      key={h.id}
                      className="even:bg-slate-950/40 odd:bg-slate-900/80 text-slate-50"
                    >
                      <TableCell className="px-4 py-3">{h.date}</TableCell>
                      <TableCell className="px-4 py-3">
                        <span className="inline-flex items-center rounded-full bg-slate-800 px-2 py-1 text-xs font-semibold">
                          {h.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

