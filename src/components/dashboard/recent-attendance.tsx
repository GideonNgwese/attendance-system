import { db } from "@/lib/db/prisma"
import { format } from "date-fns"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

export async function RecentAttendance() {
  const sessions = await db.attendanceSession.findMany({
    take: 5,
    orderBy: {
      date: "desc",
    },
    include: {
      attendanceRecords: {
        where: { student: { isDeleted: false } },
      }, // Fetch only non-deleted students
    },
  })

  return (
    <Card className="col-span-1 lg:col-span-3">
      <CardHeader>
        <CardTitle>Recent Attendance Activity</CardTitle>
        <CardDescription>Last 5 attendance sessions recorded.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Present</TableHead>
              <TableHead>Absent</TableHead>
              <TableHead className="text-right">Rate</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.map((session) => {
              const total = session.attendanceRecords.length
              const present = session.attendanceRecords.filter(r => r.status === "PRESENT").length
              const absent = total - present
              const rate = total > 0 ? (present / total) * 100 : 0

              return (
                <TableRow key={session.id}>
                  <TableCell className="font-medium">
                    {format(session.date, "MMM dd, yyyy")}
                  </TableCell>
                  <TableCell className="text-green-600">{present}</TableCell>
                  <TableCell className="text-red-600">{absent}</TableCell>
                  <TableCell className="text-right">
                    <Badge
                      className={rate > 80 ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}
                    >
                      {rate.toFixed(0)}%
                    </Badge>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
