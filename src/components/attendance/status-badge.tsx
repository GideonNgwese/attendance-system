import * as React from "react"
import { CheckCircle2, XCircle, Clock, AlertCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED"

export const statusConfig = {
  PRESENT: {
    label: "Present",
    icon: CheckCircle2,
    color: "text-green-700",
    bg: "bg-green-100 dark:bg-green-900",
    darkColor: "dark:text-green-300",
    pdfBg: [220, 252, 231], // bg-green-100
    pdfText: [21, 128, 61], // text-green-700
  },
  ABSENT: {
    label: "Absent",
    icon: XCircle,
    color: "text-red-700",
    bg: "bg-red-100 dark:bg-red-900",
    darkColor: "dark:text-red-300",
    pdfBg: [254, 226, 226], // bg-red-100
    pdfText: [185, 28, 28], // text-red-700
  },
  LATE: {
    label: "Late",
    icon: Clock,
    color: "text-yellow-700",
    bg: "bg-yellow-100 dark:bg-yellow-900",
    darkColor: "dark:text-yellow-300",
    pdfBg: [254, 249, 195], // bg-yellow-100
    pdfText: [161, 98, 7], // text-yellow-700
  },
  EXCUSED: {
    label: "Excused",
    icon: AlertCircle,
    color: "text-blue-700",
    bg: "bg-blue-100 dark:bg-blue-900",
    darkColor: "dark:text-blue-300",
    pdfBg: [219, 234, 254], // bg-blue-100
    pdfText: [29, 78, 216], // text-blue-700
  },
}

export function StatusBadge({ status, className }: { status: AttendanceStatus; className?: string }) {
  const config = statusConfig[status]
  if (!config) return <Badge variant="outline">{status}</Badge>

  const Icon = config.icon

  return (
    <Badge
      variant="outline"
      className={cn(
        "flex w-fit items-center gap-1.5 border-none font-medium px-2.5 py-0.5",
        config.bg,
        config.color,
        config.darkColor,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </Badge>
  )
}
