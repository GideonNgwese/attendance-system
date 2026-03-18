import { db } from "@/lib/db/prisma"
import { format } from "date-fns"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { StatusBadge } from "@/components/attendance/status-badge"

export async function RecentAttendanceActivity() {
  const items = await db.attendanceRecord.findMany({
    take: 15,
    orderBy: { createdAt: "desc" },
    where: {
      student: { isDeleted: false },
    },
    include: {
      student: { select: { fullName: true, studentId: true } },
      session: { select: { date: true } },
    },
  })

  return (
    <Card className="rounded-xl shadow-md hover:shadow-lg transition">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest attendance changes (real-time order)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length === 0 ? (
          <div className="text-sm text-muted-foreground">No activity yet.</div>
        ) : (
          items.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-4 rounded-lg border bg-card px-3 py-2"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{r.student.fullName}</div>
                <div className="text-xs text-muted-foreground">
                  {format(r.session.date, "MMM dd, yyyy")} · {format(r.createdAt, "h:mm a")}
                </div>
              </div>
              <StatusBadge status={r.status as any} />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}

