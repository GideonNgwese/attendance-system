import { db } from "@/lib/db/prisma"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ExportButtons } from "@/components/history/export-buttons"
import { HistorySearch, DepartmentFilter } from "@/components/history/filters/history-filters"
import { StatusBadge, AttendanceStatus } from "@/components/attendance/status-badge"
import { ClearAttendanceHistory } from "@/components/attendance/clear-attendance-history"
import { DeleteAttendanceRange } from "@/components/attendance/delete-attendance-range"
import { requireOrgContext } from "@/lib/org"

export const dynamic = "force-dynamic"

export default async function AttendanceHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; q?: string; dept?: string }>
}) {
  const { q, dept: d, date } = await searchParams
  const query = q || ""
  const dept = d || ""
  const { orgId } = await requireOrgContext()
  
  const records = await db.attendanceRecord.findMany({
    where: {
      organizationId: orgId,
      OR: [
        { student: { fullName: { contains: query, mode: "insensitive" } } },
        { student: { studentId: { contains: query, mode: "insensitive" } } },
      ],
      student: {
        isDeleted: false,
        department: { contains: dept, mode: "insensitive" },
      },
    },
    include: {
      student: true,
      session: true,
    },
    orderBy: {
      session: {
        date: "desc",
      },
    },
  })

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Attendance History</h2>
        <div className="flex items-center gap-2">
          <DeleteAttendanceRange />
          <ClearAttendanceHistory />
          <ExportButtons data={records} />
        </div>
      </div>
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <HistorySearch />
        <DepartmentFilter />
        <Button variant="ghost">
          <Filter className="mr-2 h-4 w-4" />
          More Filters
        </Button>
      </div>
      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Student ID</TableHead>
              <TableHead>Full Name</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                  No records found.
                </TableCell>
              </TableRow>
            ) : (
              records.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>{format(record.session.date, "MMM dd, yyyy")}</TableCell>
                  <TableCell className="font-medium">{record.student.studentId}</TableCell>
                  <TableCell>{record.student.fullName}</TableCell>
                  <TableCell>{record.student.department}</TableCell>
                  <TableCell>
                    <StatusBadge status={record.status as AttendanceStatus} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
