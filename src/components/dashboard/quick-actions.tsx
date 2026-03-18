"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Plus, CalendarCheck, BarChart3, Users } from "lucide-react"

export function QuickActions() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Button asChild variant="outline" className="h-20 flex-col gap-2 transition-all hover:bg-accent">
        <Link href="/attendance/new">
          <CalendarCheck className="h-6 w-6" />
          <span>Start Session</span>
        </Link>
      </Button>
      <Button asChild variant="outline" className="h-20 flex-col gap-2 transition-all hover:bg-accent">
        <Link href="/students/new">
          <Plus className="h-6 w-6" />
          <span>Add Student</span>
        </Link>
      </Button>
      <Button asChild variant="outline" className="h-20 flex-col gap-2 transition-all hover:bg-accent">
        <Link href="/attendance/bulk">
          <Users className="h-6 w-6" />
          <span>Bulk Entry</span>
        </Link>
      </Button>
      <Button asChild variant="outline" className="h-20 flex-col gap-2 transition-all hover:bg-accent">
        <Link href="/reports">
          <BarChart3 className="h-6 w-6" />
          <span>View Reports</span>
        </Link>
      </Button>
    </div>
  )
}
