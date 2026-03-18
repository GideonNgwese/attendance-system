"use client"

import { useMemo, useState, useEffect } from "react"
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isToday,
} from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DayViewModal } from "./day-view-modal"
import { cn } from "@/lib/utils"

interface AttendanceSummary {
  date: string
  present: number
  absent: number
  late: number
  excused: number
}

export function InteractiveCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [days, setDays] = useState<Date[]>([])
  const [attendanceData, setAttendanceData] = useState<Record<string, AttendanceSummary>>({})
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)

  useEffect(() => {
    const start = startOfMonth(currentDate)
    const end = endOfMonth(currentDate)
    setDays(eachDayOfInterval({ start, end }))

    const monthKey = format(currentDate, "yyyy-MM")
    fetch(`/api/attendance/summary?month=${monthKey}`)
      .then(res => res.json())
      .then(data => {
        const mappedData = data.reduce((acc: any, item: AttendanceSummary) => {
          acc[item.date] = item
          return acc
        }, {})
        setAttendanceData(mappedData)
      })
  }, [currentDate])

  const firstDayOfMonth = getDay(startOfMonth(currentDate))

  const prevMonth = () => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
  const nextMonth = () => setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  const monthKey = useMemo(() => format(currentDate, "yyyy-MM"), [currentDate])

  function getHeatmapClass(data?: AttendanceSummary) {
    if (!data) return "bg-muted/40"
    const total = data.present + data.absent + data.late + data.excused
    if (total === 0) return "bg-muted/40"
    const attended = data.present + data.late + data.excused
    const rate = attended / total
    if (rate >= 0.85) return "bg-emerald-600/20 hover:bg-emerald-600/30"
    if (rate >= 0.65) return "bg-emerald-500/15 hover:bg-emerald-500/25"
    if (rate >= 0.45) return "bg-lime-500/15 hover:bg-lime-500/25"
    if (rate >= 0.25) return "bg-orange-500/15 hover:bg-orange-500/25"
    return "bg-red-500/15 hover:bg-red-500/25"
  }

  function tooltipText(data?: AttendanceSummary) {
    if (!data) return "No attendance records"
    return `Present: ${data.present} | Absent: ${data.absent} | Late: ${data.late} | Excused: ${data.excused}`
  }

  return (
    <div className="p-4 bg-background rounded-xl shadow-md border col-span-1 lg:col-span-7">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">{format(currentDate, "MMMM yyyy")}</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={prevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={nextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div
        key={monthKey}
        className="grid grid-cols-7 gap-2 animate-in fade-in duration-300"
      >
        {weekdays.map(day => (
          <div key={day} className="text-center font-medium text-muted-foreground text-sm">
            {day}
          </div>
        ))}
        {Array.from({ length: firstDayOfMonth }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {days.map(day => {
          const dayKey = format(day, "yyyy-MM-dd")
          const data = attendanceData[dayKey]
          const total = data ? data.present + data.absent + data.late + data.excused : 0
          const attended = data ? data.present + data.late + data.excused : 0
          const rate = total > 0 ? Math.round((attended / total) * 100) : null
          return (
            <div
              key={day.toString()}
              className={cn(
                "relative group p-2 rounded-xl border cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-lg",
                getHeatmapClass(data),
                isToday(day) && "ring-2 ring-primary"
              )}
              onClick={() => setSelectedDay(day)}
            >
              <div className="flex items-start justify-between">
                <div className="font-semibold">{format(day, "d")}</div>
                {rate !== null && (
                  <div className="text-[10px] font-semibold text-muted-foreground">
                    {rate}%
                  </div>
                )}
              </div>

              {data ? (
                <div className="mt-1 space-y-0.5 text-[10px] leading-tight text-muted-foreground">
                  <div className="flex justify-between">
                    <span>P:</span>
                    <span className="font-medium text-emerald-700 dark:text-emerald-300">{data.present}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>A:</span>
                    <span className="font-medium text-red-700 dark:text-red-300">{data.absent}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>L:</span>
                    <span className="font-medium text-amber-700 dark:text-amber-300">{data.late}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>E:</span>
                    <span className="font-medium text-blue-700 dark:text-blue-300">{data.excused}</span>
                  </div>
                </div>
              ) : (
                <div className="mt-2 text-[10px] text-muted-foreground/70">
                  —
                </div>
              )}

              {/* Hover tooltip */}
              <div className="pointer-events-none absolute z-20 left-1/2 top-[-8px] -translate-x-1/2 -translate-y-full opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="rounded-lg border bg-popover px-2 py-1 text-[11px] shadow-md whitespace-nowrap">
                  {tooltipText(data)}
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <DayViewModal date={selectedDay} onClose={() => setSelectedDay(null)} />
    </div>
  )
}
