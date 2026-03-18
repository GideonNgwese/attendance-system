import { db } from "@/lib/db/prisma"
import { startOfToday, endOfToday } from "date-fns"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export async function TodaysAttendanceStatus() {
  const todayStart = startOfToday()
  const todayEnd = endOfToday()

  const records = await db.attendanceRecord.findMany({
    where: {
      session: {
        date: {
          gte: todayStart,
          lte: todayEnd,
        },
      },
      student: { isDeleted: false },
    },
  })

  const total = records.length
  const present = records.filter((r) => r.status === "PRESENT").length
  const absent = records.filter((r) => r.status === "ABSENT").length
  const late = records.filter((r) => r.status === "LATE").length
  const excused = records.filter((r) => r.status === "EXCUSED").length
  const safeTotal = total || 1

  return (
      <Card className="col-span-1 lg:col-span-2 rounded-xl shadow-md hover:shadow-lg transition">
      <CardHeader>
        <CardTitle>Today's Attendance Status</CardTitle>
        <CardDescription>A snapshot of today's attendance records.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-green-600">Present</span>
            <span className="text-sm font-medium text-green-600">
              {present} / {total}
            </span>
          </div>
          <Progress value={(present / safeTotal) * 100} className="h-2 bg-green-100 [&>*]:bg-green-500" />
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-red-600">Absent</span>
            <span className="text-sm font-medium text-red-600">
              {absent} / {total}
            </span>
          </div>
          <Progress value={(absent / safeTotal) * 100} className="h-2 bg-red-100 [&>*]:bg-red-500" />
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-orange-600">Late</span>
            <span className="text-sm font-medium text-orange-600">
              {late} / {total}
            </span>
          </div>
          <Progress value={(late / safeTotal) * 100} className="h-2 bg-orange-100 [&>*]:bg-orange-500" />
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-blue-600">Excused</span>
            <span className="text-sm font-medium text-blue-600">
              {excused} / {total}
            </span>
          </div>
          <Progress value={(excused / safeTotal) * 100} className="h-2 bg-blue-100 [&>*]:bg-blue-500" />
        </div>
      </CardContent>
    </Card>
  )
}
