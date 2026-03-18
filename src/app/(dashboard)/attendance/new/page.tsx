import { db } from "@/lib/db/prisma"
import { AttendanceMarkingUI } from "@/components/attendance/attendance-marking-ui"

export const dynamic = "force-dynamic"

export default async function NewAttendancePage() {
  const students = await db.student.findMany({
    where: { isDeleted: false },
    orderBy: {
      fullName: "asc",
    },
  })

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Record Attendance</h2>
      </div>
      <div className="p-4 bg-muted/50 rounded-lg border mb-6">
        <p className="text-sm text-muted-foreground">
          Mark attendance for today or select a different date for backdated entry.
        </p>
      </div>
      <AttendanceMarkingUI students={students.map(s => ({
        id: s.id,
        studentId: s.studentId,
        fullName: s.fullName,
        department: s.department,
      }))} />
    </div>
  )
}
