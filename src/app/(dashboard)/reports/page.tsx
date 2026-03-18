import { db } from "@/lib/db/prisma"
import { ReportsClient } from "@/components/reports/reports-client"

export const dynamic = "force-dynamic"

export default async function ReportsPage() {
  const students = await db.student.findMany({
    where: { isDeleted: false },
    include: { attendanceRecords: true },
    orderBy: { fullName: "asc" },
  })

  const departments = [...new Set(students.map((s) => s.department))].sort((a, b) =>
    a.localeCompare(b)
  )

  const performance = students.map((student) => {
    const total = student.attendanceRecords.length
    const present = student.attendanceRecords.filter((r) => r.status === "PRESENT").length
    const absent = student.attendanceRecords.filter((r) => r.status === "ABSENT").length
    const late = student.attendanceRecords.filter((r) => r.status === "LATE").length
    const excused = student.attendanceRecords.filter((r) => r.status === "EXCUSED").length
    // Weighted attendance:
    // (PRESENT + 0.5 * LATE + 0.8 * EXCUSED) / TOTAL * 100
    const score = present + late * 0.5 + excused * 0.8
    const rate = total > 0 ? Math.round((score / total) * 100) : 0

    return {
      id: student.id,
      name: student.fullName,
      studentId: student.studentId,
      department: student.department,
      present,
      absent,
      late,
      excused,
      total,
      rate,
    }
  })

  return <ReportsClient departments={departments} performance={performance} />
}
