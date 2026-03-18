import { db } from "@/lib/db/prisma"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Users,
  CalendarDays,
  TrendingUp,
  Award,
} from "lucide-react"

export async function SystemStats() {
  const totalStudents = await db.student.count({
    where: { isDeleted: false },
  })

  const thisMonth = new Date()
  thisMonth.setDate(1)
  thisMonth.setHours(0, 0, 0, 0)

  const sessionsThisMonth = await db.attendanceSession.count({
    where: {
      date: {
        gte: thisMonth,
      },
    },
  })

  const allRecords = await db.attendanceRecord.findMany({
    where: { student: { isDeleted: false } },
  })
  const presentRecords = allRecords.filter((r) => r.status === "PRESENT" || r.status === "LATE").length
  const averageRate = allRecords.length > 0 ? (presentRecords / allRecords.length) * 100 : 0

  const students = await db.student.findMany({
    where: { isDeleted: false },
    include: { attendanceRecords: true },
  })
  const perfectAttendanceStudents = students.filter(student => {
    if (student.attendanceRecords.length === 0) return false
    return student.attendanceRecords.every(r => r.status === "PRESENT" || r.status === "LATE")
  }).length

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="rounded-xl shadow-md hover:shadow-lg transition">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Students</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalStudents}</div>
          <p className="text-xs text-muted-foreground">Registered in the system</p>
        </CardContent>
      </Card>
      <Card className="rounded-xl shadow-md hover:shadow-lg transition">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Sessions This Month</CardTitle>
          <CalendarDays className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{sessionsThisMonth}</div>
          <p className="text-xs text-muted-foreground">Attendance sessions created</p>
        </CardContent>
      </Card>
      <Card className="rounded-xl shadow-md hover:shadow-lg transition">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Average Attendance</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{averageRate.toFixed(1)}%</div>
          <p className="text-xs text-muted-foreground">Overall attendance rate</p>
        </CardContent>
      </Card>
      <Card className="rounded-xl shadow-md hover:shadow-lg transition">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Perfect Attendance</CardTitle>
          <Award className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{perfectAttendanceStudents}</div>
          <p className="text-xs text-muted-foreground">Students with 100% rate</p>
        </CardContent>
      </Card>
    </div>
  )
}
