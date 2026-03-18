import { db } from "@/lib/db/prisma"
import { notFound } from "next/navigation"
import { StudentForm } from "@/components/students/student-form"

export const dynamic = "force-dynamic"

export default async function EditStudentPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const student = await db.student.findUnique({
    where: { id, isDeleted: false },
  })

  if (!student) {
    notFound()
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <StudentForm initialData={{
        id: student.id,
        studentId: student.studentId,
        fullName: student.fullName,
        email: student.email || undefined,
        phone: student.phone || undefined,
        department: student.department,
      }} />
    </div>
  )
}
