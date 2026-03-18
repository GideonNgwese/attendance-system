"use server"

import { db } from "@/lib/db/prisma"
import { revalidatePath } from "next/cache"
import { AttendanceStatus } from "@prisma/client"
import { requireOrgContext } from "@/lib/org"
import { endOfDay, startOfDay } from "date-fns"

export async function saveAttendance({
  date,
  records,
}: {
  date: Date
  records: { studentId: string; status: AttendanceStatus }[]
}) {
  try {
    const { orgId } = await requireOrgContext()

    // Check if a session already exists for this date
    let session = await db.attendanceSession.findUnique({
      where: {
        organizationId_date: {
          organizationId: orgId,
          date,
        },
      },
    })

    if (!session) {
      session = await db.attendanceSession.create({
        data: { date, organizationId: orgId },
      })
    }

    // Upsert attendance records
    await Promise.all(
      records.map((record) =>
        db.attendanceRecord.upsert({
          where: {
            sessionId_studentId: {
              sessionId: session!.id,
              studentId: record.studentId,
            },
          },
          update: {
            status: record.status,
          },
          create: {
            sessionId: session!.id,
            studentId: record.studentId,
            status: record.status,
            organizationId: orgId,
          },
        })
      )
    )

    revalidatePath("/attendance/history")
    revalidatePath("/dashboard")
    return { success: true }
  } catch (error) {
    console.error("Failed to save attendance:", error)
    return { error: "Failed to save attendance" }
  }
}

export async function bulkCreateAttendance({
  startDate,
  endDate,
  status = "PRESENT",
}: {
  startDate: Date
  endDate: Date
  status?: AttendanceStatus
}) {
  try {
    const { orgId } = await requireOrgContext()

    const students = await db.student.findMany({
      where: { isDeleted: false, organizationId: orgId },
    })
    const days = []
    let current = new Date(startDate)
    
    while (current <= endDate) {
      days.push(new Date(current))
      current.setDate(current.getDate() + 1)
    }

    for (const day of days) {
      // Only weekdays maybe? User didn't specify. Let's do all for now.
      let session = await db.attendanceSession.findUnique({
        where: {
          organizationId_date: {
            organizationId: orgId,
            date: day,
          },
        },
      })

      if (!session) {
        session = await db.attendanceSession.create({
          data: { date: day, organizationId: orgId },
        })
      }

      await Promise.all(
        students.map((student) =>
          db.attendanceRecord.upsert({
            where: {
              sessionId_studentId: {
                sessionId: session!.id,
                studentId: student.id,
              },
            },
            update: {
              status: status,
            },
            create: {
              sessionId: session!.id,
              studentId: student.id,
            status: status,
            organizationId: orgId,
            },
          })
        )
      )
    }

    revalidatePath("/attendance/history")
    return { success: true }
  } catch (error) {
    console.error("Failed to create bulk attendance:", error)
    return { error: "Failed to create bulk attendance" }
  }
}

export async function clearAttendanceHistory() {
  try {
    const { orgId } = await requireOrgContext()
    await db.attendanceRecord.deleteMany({
      where: { organizationId: orgId },
    })
    await db.attendanceSession.deleteMany({
      where: { organizationId: orgId },
    })
    
    revalidatePath("/dashboard")
    revalidatePath("/attendance/history")
    revalidatePath("/reports")
    
    return { success: true }
  } catch (error) {
    console.error("Failed to clear attendance history:", error)
    return { error: "Failed to clear attendance history" }
  }
}

export async function deleteAttendanceHistoryInRange(values: {
  startDate: Date
  endDate: Date
}) {
  try {
    const { orgId } = await requireOrgContext()
    const start = startOfDay(values.startDate)
    const end = endOfDay(values.endDate)

    const [deletedRecords, deletedSessions] = await db.$transaction([
      db.attendanceRecord.deleteMany({
        where: {
          organizationId: orgId,
          session: {
            date: { gte: start, lte: end },
          },
        },
      }),
      // After deleting records, remove sessions in range (now empty).
      db.attendanceSession.deleteMany({
        where: {
          organizationId: orgId,
          date: { gte: start, lte: end },
        },
      }),
    ])

    revalidatePath("/dashboard")
    revalidatePath("/attendance/history")
    revalidatePath("/reports")

    return {
      success: true,
      deletedRecords: deletedRecords.count,
      deletedSessions: deletedSessions.count,
    }
  } catch (error) {
    console.error("Failed to delete attendance history in range:", error)
    return { error: "Failed to delete attendance history for the selected date range" }
  }
}
