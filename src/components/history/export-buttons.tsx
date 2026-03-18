"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Download, Loader2 } from "lucide-react"
import { exportToExcel, exportToPDF } from "@/lib/export/export-utils"
import { format } from "date-fns"
import { toast } from "sonner"

interface ExportButtonsProps {
  data: any[]
}

export function ExportButtons({ data }: ExportButtonsProps) {
  const [isExportingPDF, setIsExportingPDF] = useState(false)
  const [isExportingExcel, setIsExportingExcel] = useState(false)

  const formattedData = data.map((record) => ({
    studentId: record.student.studentId,
    fullName: record.student.fullName,
    department: record.student.department,
    status: record.status,
  }))

  const handleExportExcel = async () => {
    if (data.length === 0) return
    setIsExportingExcel(true)
    try {
      exportToExcel(formattedData, `Attendance_Report_${format(new Date(), "yyyyMMdd")}`)
      toast.success("Excel report generated successfully")
    } catch (error) {
      toast.error("Failed to generate Excel report")
    } finally {
      setIsExportingExcel(false)
    }
  }

  const handleExportPDF = async () => {
    if (data.length === 0) return
    setIsExportingPDF(true)
    try {
      // Calculate metadata for PDF
      const totalStudents = data.length
      const presentCount = data.filter(r => r.status === "PRESENT").length
      const absentCount = data.filter(r => r.status === "ABSENT").length
      const lateCount = data.filter(r => r.status === "LATE").length
      const excusedCount = data.filter(r => r.status === "EXCUSED").length
      const percentage = totalStudents > 0 ? ((presentCount + lateCount) / totalStudents) * 100 : 0
      
      // Get unique dates from records to show in report
      const dates = Array.from(new Set(data.map(r => format(new Date(r.session.date), "MMM dd, yyyy"))))
      const dateRange = dates.length === 1 ? dates[0] : `${dates[dates.length - 1]} - ${dates[0]}`

      exportToPDF(
        formattedData,
        `Attendance_Report_${format(new Date(), "yyyyMMdd")}`,
        ["Student ID", "Full Name", "Department", "Status"],
        {
          attendanceDate: dateRange,
          totalStudents,
          presentCount,
          absentCount,
          lateCount,
          excusedCount,
          percentage
        }
      )
      toast.success("PDF report generated successfully")
    } catch (error) {
      console.error(error)
      toast.error("Failed to generate PDF report")
    } finally {
      setIsExportingPDF(false)
    }
  }

  return (
    <div className="flex gap-2">
      <Button 
        variant="outline" 
        size="sm" 
        onClick={handleExportExcel} 
        disabled={data.length === 0 || isExportingExcel}
      >
        {isExportingExcel ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Download className="mr-2 h-4 w-4" />
        )}
        Export Excel
      </Button>
      <Button 
        variant="outline" 
        size="sm" 
        onClick={handleExportPDF} 
        disabled={data.length === 0 || isExportingPDF}
      >
        {isExportingPDF ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Download className="mr-2 h-4 w-4" />
        )}
        Export PDF
      </Button>
    </div>
  )
}
