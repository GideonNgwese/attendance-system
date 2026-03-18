import { db } from "@/lib/db/prisma"
import { NextResponse } from "next/server"
import { startOfDay, endOfDay } from "date-fns"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const date = searchParams.get("date")

  if (!date) {
    return new NextResponse("Date parameter is required", { status: 400 })
  }

  try {
    const requestedDate = new Date(date)
    const start = startOfDay(requestedDate)
    const end = endOfDay(requestedDate)

    const records = await db.attendanceRecord.findMany({
      where: {
        session: {
          date: {
            gte: start,
            lte: end,
          },
        },
        student: {
          isDeleted: false,
        },
      },
      include: {
        student: {
          select: {
            fullName: true,
            studentId: true,
          },
        },
      },
      orderBy: {
        student: {
          fullName: "asc",
        },
      },
    })

    return NextResponse.json({ date, records })
  } catch (error) {
    console.error("Failed to fetch attendance details:", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}
