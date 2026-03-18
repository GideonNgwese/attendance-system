"use client"

import { useState, useEffect } from "react"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function AttendanceCalendar() {
  const [sessions, setSessions] = useState<Date[]>([])
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())

  useEffect(() => {
    // In a real app, you'd fetch this from an API route
    // For this example, we'll just simulate it.
    const fetchSessions = async () => {
      const demoSessions = [
        new Date(2026, 2, 5),
        new Date(2026, 2, 10),
        new Date(2026, 2, 12),
        new Date(2026, 2, 15),
      ]
      setSessions(demoSessions)
    }
    fetchSessions()
  }, [])

  return (
    <Card className="col-span-1 lg:col-span-3">
      <CardHeader>
        <CardTitle>Attendance Calendar</CardTitle>
      </CardHeader>
      <CardContent className="flex justify-center">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={setSelectedDate}
          className="rounded-md border p-0"
          modifiers={{
            highlighted: sessions,
          }}
          modifiersClassNames={{
            highlighted: "attendance-session",
          }}
          modifiersStyles={{
            highlighted: {
              border: "2px solid var(--primary)",
              borderRadius: "var(--radius-sm)",
            },
          }}
        />
      </CardContent>
    </Card>
  )
}
