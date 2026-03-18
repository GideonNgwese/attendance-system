"use server"

import { db } from "@/lib/db/prisma"
import { requireOrgContext } from "@/lib/org"
import { revalidatePath } from "next/cache"

export async function createStudent(values: {
  studentId: string
  fullName: string
  email?: string
  phone?: string
  department: string
}) {
  try {
    const { orgId } = await requireOrgContext()
    const existingStudent = await db.student.findUnique({
      where: {
        studentId: values.studentId,
      },
    })

    if (existingStudent) {
      return { error: "Student ID already exists" }
    }

    if (values.email) {
      const existingEmail = await db.student.findUnique({
        where: {
          email: values.email,
        },
      })
      if (existingEmail) {
        return { error: "Email already exists" }
      }
    }

    await db.student.create({
      data: {
        studentId: values.studentId,
        fullName: values.fullName,
        email: values.email || null,
        phone: values.phone || null,
        department: values.department,
        organization: { connect: { id: orgId } },
      },
    })

    revalidatePath("/students")
    return { success: true }
  } catch (error) {
    console.error("Failed to create student:", error)
    return { error: "Failed to create student" }
  }
}

export async function updateStudent(id: string, values: {
  studentId: string
  fullName: string
  email?: string
  phone?: string
  department: string
}) {
  try {
    const { orgId } = await requireOrgContext()
    const existingStudent = await db.student.findFirst({
      where: {
        studentId: values.studentId,
        NOT: { id },
      },
    })

    if (existingStudent) {
      return { error: "Student ID already exists for another student" }
    }

    if (values.email) {
      const existingEmail = await db.student.findFirst({
        where: {
          email: values.email,
          NOT: { id },
        },
      })
      if (existingEmail) {
        return { error: "Email already exists for another student" }
      }
    }

    await db.student.update({
      where: { id },
      data: {
        studentId: values.studentId,
        fullName: values.fullName,
        email: values.email || null,
        phone: values.phone || null,
        department: values.department,
        organizationId: orgId,
      },
    })
    revalidatePath("/students")
    revalidatePath(`/students/${id}`)
    return { success: true }
  } catch (error) {
    console.error("Failed to update student:", error)
    return { error: "Failed to update student" }
  }
}

export async function deleteStudent(id: string) {
  try {
    await db.student.update({
      where: { id },
      data: { isDeleted: true },
    })
    revalidatePath("/students")
    revalidatePath("/dashboard")
    revalidatePath("/attendance")
    revalidatePath("/reports")
    return { success: true }
  } catch (error) {
    console.error("Failed to delete student:", error)
    return { error: "Failed to delete student" }
  }
}

export async function deleteAllStudents() {
  try {
    await db.student.updateMany({
      data: { isDeleted: true },
    })
    revalidatePath("/students")
    revalidatePath("/dashboard")
    return { success: true }
  } catch (error) {
    console.error("Failed to delete all students:", error)
    return { error: "Failed to delete all students" }
  }
}
