import { db } from "@/lib/db/prisma"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export async function TopAbsentStudents() {
  const students = await db.student.findMany({
    where: { isDeleted: false },
    include: {
      attendanceRecords: true,
    },
  })

  const studentPerformance = students
    .map((student) => {
      const total = student.attendanceRecords.length
      const present = student.attendanceRecords.filter(
        (r) => r.status === "PRESENT" || r.status === "LATE"
      ).length
      const rate = total > 0 ? (present / total) * 100 : 100
      return {
        ...student,
        rate,
      }
    })
    .sort((a, b) => a.rate - b.rate)
    .slice(0, 5)

  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle>Top Absent Students</CardTitle>
        <CardDescription>Students with the lowest attendance rates.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {studentPerformance.map((student) => (
          <div key={student.id} className="flex items-center space-x-4">
            <Avatar>
              <AvatarFallback>{student.fullName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="text-sm font-medium leading-none">{student.fullName}</p>
              <p className="text-sm text-muted-foreground">{student.department}</p>
            </div>
            <div
              className={`font-semibold ${student.rate < 50 ? "text-red-500" : "text-orange-500"}`}>
              {student.rate.toFixed(0)}%
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
