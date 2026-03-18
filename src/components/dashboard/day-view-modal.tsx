"use client"

import { useEffect, useState } from "react"
import { format } from "date-fns"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { StatusBadge, AttendanceStatus } from "@/components/attendance/status-badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

interface DayViewModalProps {
  date: Date | null
  onClose: () => void
}

interface DayDetails {
  date: string
  records: {
    student: {
      fullName: string
      studentId: string
    }
    status: AttendanceStatus
  }[]
}

export function DayViewModal({ date, onClose }: DayViewModalProps) {
  const [details, setDetails] = useState<DayDetails | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (date) {
      setIsLoading(true)
      const dateString = format(date, "yyyy-MM-dd")
      fetch(`/api/attendance/details?date=${dateString}`)
        .then(res => res.json())
        .then(data => {
          setDetails(data)
        })
        .catch(err => {
          console.error(err)
          setDetails(null)
        })
        .finally(() => setIsLoading(false))
    }
  }, [date])

  if (!date) return null

  const presentCount = details?.records.filter(r => r.status === "PRESENT").length || 0
  const absentCount = details?.records.filter(r => r.status === "ABSENT").length || 0
  const lateCount = details?.records.filter(r => r.status === "LATE").length || 0
  const excusedCount = details?.records.filter(r => r.status === "EXCUSED").length || 0
  const totalCount = presentCount + absentCount + lateCount + excusedCount
  const attendanceRate = totalCount > 0 ? ((presentCount + lateCount + excusedCount) / totalCount) * 100 : 0
  const chartData = [
    { name: "Present", value: presentCount },
    { name: "Absent", value: absentCount },
    { name: "Late", value: lateCount },
    { name: "Excused", value: excusedCount },
  ]

  return (
    <Dialog open={!!date} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Attendance for {format(date, "MMMM dd, yyyy")}</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="text-center p-10">Loading...</div>
        ) : details && details.records.length > 0 ? (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-4 text-center">
              <div className="p-2 bg-green-100 rounded-md">
                <p className="font-bold text-green-700">{presentCount}</p>
                <p className="text-xs text-green-600">Present</p>
              </div>
              <div className="p-2 bg-red-100 rounded-md">
                <p className="font-bold text-red-700">{absentCount}</p>
                <p className="text-xs text-red-600">Absent</p>
              </div>
              <div className="p-2 bg-yellow-100 rounded-md">
                <p className="font-bold text-yellow-700">{lateCount}</p>
                <p className="text-xs text-yellow-600">Late</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-md">
                <p className="font-bold text-blue-700">{excusedCount}</p>
                <p className="text-xs text-blue-600">Excused</p>
              </div>
              <div className="p-2 bg-muted rounded-md">
                <p className="font-bold">{attendanceRate.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground">Attendance</p>
              </div>
            </div>

            <div className="h-[160px] w-full mb-4 rounded-xl border bg-card p-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#111827", border: "none", borderRadius: 8 }}
                    itemStyle={{ color: "#fff" }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Bar dataKey="value" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <ScrollArea className="h-[50vh]">
              <div className="space-y-4 pr-6">
                {details.records.map((record, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{record.student.fullName}</p>
                      <p className="text-sm text-muted-foreground">{record.student.studentId}</p>
                    </div>
                    <StatusBadge status={record.status} />
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        ) : (
          <div className="text-center p-10 text-muted-foreground">No attendance records for this date.</div>
        )}
      </DialogContent>
    </Dialog>
  )
}
