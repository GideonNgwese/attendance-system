"use client"

import { useTransition } from "react"
import { Button } from "@/components/ui/button"
import { exportStudentReportCardPDF } from "@/lib/export/export-utils"

type HistoryRow = {
  date: string
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED"
}

export function StudentReportActions(props: {
  student: {
    name: string
    studentId: string
    phone?: string | null
    department: string
  }
  summary: {
    total: number
    present: number
    absent: number
    late: number
    excused: number
    percentage: number
    performanceLabel: string
  }
  history: HistoryRow[]
}) {
  const [isPending, startTransition] = useTransition()

  const handleDownload = () => {
    startTransition(() => {
      exportStudentReportCardPDF(
        {
          name: props.student.name,
          studentId: props.student.studentId,
          phone: props.student.phone,
          department: props.student.department,
        },
        props.summary,
        props.history
      )
    })
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        onClick={handleDownload}
        disabled={isPending}
        className="rounded-xl bg-slate-900 text-slate-50 hover:bg-slate-800"
      >
        {isPending ? "Generating PDF..." : "Download Report Card"}
      </Button>
    </div>
  )
}

