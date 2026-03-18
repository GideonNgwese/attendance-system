import { db } from "@/lib/db/prisma"
import { NextResponse } from "next/server"
import { endOfMonth, startOfMonth } from "date-fns"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const month = searchParams.get("month") // YYYY-MM
    const rangeStart = month ? startOfMonth(new Date(`${month}-01T00:00:00.000Z`)) : undefined
    const rangeEnd = month ? endOfMonth(new Date(`${month}-01T00:00:00.000Z`)) : undefined

    const sessions = await db.attendanceSession.findMany({
      where: month
        ? {
            date: {
              gte: rangeStart!,
              lte: rangeEnd!,
            },
          }
        : undefined,
      include: {
        attendanceRecords: {
          select: {
            status: true,
          },
          where: {
            student: { isDeleted: false },
          },
        },
      },
    })

    const summary = sessions.map(session => {
      const present = session.attendanceRecords.filter(r => r.status === "PRESENT").length
      const absent = session.attendanceRecords.filter(r => r.status === "ABSENT").length
      const late = session.attendanceRecords.filter(r => r.status === "LATE").length
      const excused = session.attendanceRecords.filter(r => r.status === "EXCUSED").length
      return {
        date: session.date.toISOString().split('T')[0], // YYYY-MM-DD
        present,
        absent,
        late,
        excused,
      }
    })

    return NextResponse.json(summary)
  } catch (error) {
    console.error("Failed to fetch attendance summary:", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}
