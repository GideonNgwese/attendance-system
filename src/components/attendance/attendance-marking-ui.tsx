"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { Calendar as CalendarIcon, CheckCircle2, XCircle, Clock, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { saveAttendance } from "@/actions/attendance-actions"
import { StatusBadge, AttendanceStatus as StatusType, statusConfig } from "@/components/attendance/status-badge"

type AttendanceStatus = StatusType

interface Student {
  id: string
  studentId: string
  fullName: string
  department: string
}

interface AttendanceMarkingUIProps {
  students: Student[]
  initialDate?: Date
}

export function AttendanceMarkingUI({ students, initialDate }: AttendanceMarkingUIProps) {
  const router = useRouter()
  const [date, setDate] = useState<Date>(initialDate || new Date())
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>(
    students.reduce((acc, student) => ({ ...acc, [student.id]: "PRESENT" }), {})
  )
  const [isLoading, setIsLoading] = useState(false)

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setAttendance((prev) => ({ ...prev, [studentId]: status }))
  }

  const markAll = (status: AttendanceStatus) => {
    const newAttendance = { ...attendance }
    students.forEach((student) => {
      newAttendance[student.id] = status
    })
    setAttendance(newAttendance)
    toast.info(`All students marked as ${status.toLowerCase()}`)
  }

  const resetAll = () => {
    const newAttendance = { ...attendance }
    students.forEach((student) => {
      newAttendance[student.id] = "PRESENT"
    })
    setAttendance(newAttendance)
    toast.info("All marks reset to present")
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      const result = await saveAttendance({
        date,
        records: Object.entries(attendance).map(([studentId, status]) => ({
          studentId,
          status,
        })),
      })

      if (result.error) {
        toast.error(result.error)
        return
      }

      toast.success("Attendance saved successfully")
      router.push("/attendance/history")
      router.refresh()
    } catch (error) {
      toast.error("Failed to save attendance")
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusIcon = (status: AttendanceStatus) => {
    switch (status) {
      case "PRESENT": return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case "ABSENT": return <XCircle className="h-4 w-4 text-red-500" />
      case "LATE": return <Clock className="h-4 w-4 text-orange-500" />
      case "EXCUSED": return <AlertCircle className="h-4 w-4 text-blue-500" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-[240px] justify-start text-left font-normal",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => d && setDate(d)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          <p className="text-sm text-muted-foreground">
            Select date for attendance session
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => markAll("PRESENT")}>
            Mark All Present
          </Button>
          <Button variant="outline" size="sm" onClick={() => markAll("ABSENT")}>
            Mark All Absent
          </Button>
          <Button variant="outline" size="sm" onClick={resetAll}>
            Reset
          </Button>
        </div>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Department</TableHead>
              <TableHead className="w-[200px]">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id}>
                <TableCell className="font-medium">{student.studentId}</TableCell>
                <TableCell>{student.fullName}</TableCell>
                <TableCell>{student.department}</TableCell>
                <TableCell>
                  <Select
                    value={attendance[student.id]}
                    onValueChange={(v) => handleStatusChange(student.id, v as AttendanceStatus)}
                  >
                    <SelectTrigger className={cn(
                      "w-full border-none",
                      statusConfig[attendance[student.id]].bg,
                      statusConfig[attendance[student.id]].color,
                      statusConfig[attendance[student.id]].darkColor
                    )}>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(attendance[student.id])}
                        <SelectValue />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(statusConfig).map(([key, config]) => {
                        const Icon = config.icon
                        return (
                          <SelectItem key={key} value={key} className="cursor-pointer">
                            <div className={cn("flex items-center gap-2 px-1 py-0.5 rounded-md", config.color, config.darkColor)}>
                              <Icon className="h-4 w-4" />
                              <span className="font-medium">{config.label}</span>
                            </div>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isLoading || students.length === 0} className="w-full md:w-auto px-10">
          {isLoading ? "Saving..." : "Save Attendance"}
        </Button>
      </div>
    </div>
  )
}
