import { db } from "@/lib/db/prisma"
import { formatDistanceToNow } from "date-fns"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { FilePlus, UserPlus, CalendarPlus } from "lucide-react"

export async function ActivityLog() {
  const recentStudents = await db.student.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    where: { isDeleted: false },
  })

  const recentSessions = await db.attendanceSession.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
  })

  const activities = [
    ...recentStudents.map((s) => ({ ...s, type: "student" })),
    ...recentSessions.map((s) => ({ ...s, type: "session" })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 10)

  const getIcon = (type: string) => {
    switch (type) {
      case "student": return <UserPlus className="h-4 w-4" />
      case "session": return <CalendarPlus className="h-4 w-4" />
      default: return <FilePlus className="h-4 w-4" />
    }
  }

  return (
    <Card className="col-span-1 lg:col-span-3">
      <CardHeader>
        <CardTitle>Activity Log</CardTitle>
        <CardDescription>A log of recent system activities.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-center space-x-4">
            <div className="p-2 bg-muted rounded-full">
              {getIcon(activity.type)}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium leading-none">
                {activity.type === "student"
                  ? `New student added: ${(activity as any).fullName}`
                  : `Attendance session created`}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatDistanceToNow(activity.createdAt, { addSuffix: true })}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
