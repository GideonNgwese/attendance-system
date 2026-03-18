import * as XLSX from "xlsx"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import { format } from "date-fns"
import { statusConfig, AttendanceStatus } from "@/components/attendance/status-badge"

export const exportToExcel = (data: any[], fileName: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance")
  XLSX.writeFile(workbook, `${fileName}.xlsx`)
}

export const exportToPDF = (
  data: any[],
  fileName: string,
  headers: string[],
  metadata: {
    attendanceDate: string
    totalStudents: number
    presentCount: number
    absentCount: number
    lateCount: number
    excusedCount: number
    percentage: number
  }
) => {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.width
  const margin = 14

  // --- HEADER SECTION ---
  doc.setFillColor(3, 105, 161) // sky-700
  doc.rect(0, 0, pageWidth, 40, "F")

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(24)
  doc.setFont("helvetica", "bold")
  doc.text("WISE TECH", margin, 18)

  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text("Attendance Management System", margin, 24)

  doc.setFontSize(16)
  doc.setFont("helvetica", "bold")
  doc.text("Attendance Report", pageWidth - margin, 18, { align: "right" })
  
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(`Generated: ${format(new Date(), "MMM dd, yyyy HH:mm")}`, pageWidth - margin, 24, { align: "right" })

  // --- METADATA SECTION ---
  let y = 50
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Report Summary", margin, y)
  
  y += 8
  doc.setDrawColor(229, 231, 235) // gray-200
  doc.line(margin, y - 2, pageWidth - margin, y - 2)

  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  
  // Two columns for metadata
  const col1 = margin
  const col2 = pageWidth / 2
  
  doc.text(`Attendance Date: ${metadata.attendanceDate}`, col1, y + 5)
  doc.text(`Total Records: ${metadata.totalStudents}`, col1, y + 12)
  doc.text(`Attendance Rate: ${metadata.percentage.toFixed(1)}%`, col1, y + 19)

  doc.setTextColor(21, 128, 61) // green-700
  doc.text(`Present: ${metadata.presentCount}`, col2, y + 5)
  doc.setTextColor(185, 28, 28) // red-700
  doc.text(`Absent: ${metadata.absentCount}`, col2, y + 12)
  doc.setTextColor(161, 98, 7) // yellow-700
  doc.text(`Late: ${metadata.lateCount}`, col2, y + 19)
  doc.setTextColor(29, 78, 216) // blue-700
  doc.text(`Excused: ${metadata.excusedCount}`, col2, y + 26)

  y += 35

  // --- STUDENT TABLE ---
  const tableData = data.map(item => [
    item.studentId,
    item.fullName,
    item.department,
    item.status
  ])

  autoTable(doc, {
    head: [headers],
    body: tableData,
    startY: y,
    theme: "striped",
    headStyles: {
      fillColor: [3, 105, 161],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    bodyStyles: {
      fontSize: 9,
    },
    columnStyles: {
      3: { cellWidth: 30, halign: "center" }
    },
    didDrawCell: (data) => {
      // Custom rendering for the Status column (index 3)
      if (data.section === "body" && data.column.index === 3) {
        const status = data.cell.raw as AttendanceStatus
        const config = statusConfig[status]
        
        if (config) {
          const { x, y, width, height } = data.cell
          
          // Draw badge background
          doc.setFillColor(config.pdfBg[0], config.pdfBg[1], config.pdfBg[2])
          // Center the badge within the cell
          const badgeWidth = 24
          const badgeHeight = 6
          const badgeX = x + (width - badgeWidth) / 2
          const badgeY = y + (height - badgeHeight) / 2
          
          doc.roundedRect(badgeX, badgeY, badgeWidth, badgeHeight, 1, 1, "F")
          
          // Draw text
          doc.setTextColor(config.pdfText[0], config.pdfText[1], config.pdfText[2])
          doc.setFontSize(7)
          doc.setFont("helvetica", "bold")
          doc.text(config.label, badgeX + badgeWidth / 2, badgeY + badgeHeight / 2 + 0.5, { align: "center", baseline: "middle" })
        }
      }
    }
  })

  // --- FOOTER ---
  const pageCount = (doc.internal as any).getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(100, 116, 139) // slate-500
    doc.text("@GideonWise", margin, doc.internal.pageSize.height - 10)
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, doc.internal.pageSize.height - 10, { align: "right" })
  }

  doc.save(`${fileName}.pdf`)
}

export const exportStudentReportCardPDF = (
  student: {
    name: string
    studentId: string
    phone?: string | null
    department: string
  },
  summary: {
    total: number
    present: number
    absent: number
    late: number
    excused: number
    percentage: number
    performanceLabel: string
  },
  history: { date: string; status: AttendanceStatus }[]
) => {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.width
  const margin = 14

  // Header with logo + title
  doc.setFillColor(15, 23, 42) // slate-900
  doc.rect(0, 0, pageWidth, 40, "F")

  doc.setTextColor(248, 250, 252) // slate-50
  doc.setFontSize(22)
  doc.setFont("helvetica", "bold")
  doc.text("WISE TECH", margin, 18)

  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text("Smart Attendance Management System", margin, 24)

  doc.setFontSize(16)
  doc.setFont("helvetica", "bold")
  doc.text("Attendance Report Card", pageWidth - margin, 18, { align: "right" })

  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(`Generated: ${format(new Date(), "MMM dd, yyyy HH:mm")}`, pageWidth - margin, 24, {
    align: "right",
  })

  // Student info
  let y = 50
  doc.setTextColor(15, 23, 42)
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Student Information", margin, y)
  y += 6
  doc.setDrawColor(226, 232, 240)
  doc.line(margin, y, pageWidth - margin, y)

  y += 8
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(`Name: ${student.name}`, margin, y)
  y += 5
  doc.text(`Student ID: ${student.studentId}`, margin, y)
  y += 5
  if (student.phone) {
    doc.text(`Phone: ${student.phone}`, margin, y)
    y += 5
  }
  doc.text(`Department: ${student.department}`, margin, y)

  // Summary / performance
  y += 10
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Attendance Summary", margin, y)
  y += 6
  doc.line(margin, y, pageWidth - margin, y)
  y += 6

  const col1 = margin
  const col2 = pageWidth / 2

  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(`Total Sessions: ${summary.total}`, col1, y)
  doc.text(`Present: ${summary.present}`, col1, y + 6)
  doc.text(`Absent: ${summary.absent}`, col1, y + 12)
  doc.text(`Late: ${summary.late}`, col1, y + 18)
  doc.text(`Excused: ${summary.excused}`, col1, y + 24)

  // Performance badge
  const pct = summary.percentage
  let perfColor: [number, number, number] = [22, 163, 74] // green-600
  if (pct < 50) perfColor = [220, 38, 38] // red-600
  else if (pct < 80) perfColor = [202, 138, 4] // yellow-600

  doc.setTextColor(15, 23, 42)
  doc.text(`Attendance %: ${pct.toFixed(1)}%`, col2, y)
  y += 8

  doc.setDrawColor(perfColor[0], perfColor[1], perfColor[2])
  doc.setFillColor(perfColor[0], perfColor[1], perfColor[2])
  doc.setTextColor(248, 250, 252)
  const badgeWidth = 40
  const badgeHeight = 8
  const bx = col2
  const by = y
  doc.roundedRect(bx, by, badgeWidth, badgeHeight, 2, 2, "F")
  doc.setFontSize(8)
  doc.setFont("helvetica", "bold")
  doc.text(summary.performanceLabel, bx + badgeWidth / 2, by + badgeHeight / 2 + 0.5, {
    align: "center",
    baseline: "middle",
  })

  y += 18

  // Attendance history table
  doc.setTextColor(15, 23, 42)
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Attendance History", margin, y)
  y += 4

  const historyRows = history.map((h) => [h.date, statusConfig[h.status].label])

  autoTable(doc, {
    head: [["Date", "Status"]],
    body: historyRows,
    startY: y + 4,
    theme: "striped",
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [248, 250, 252],
      fontStyle: "bold",
    },
    bodyStyles: {
      fontSize: 9,
    },
  })

  // Footer
  const pageCount = (doc.internal as any).getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(100, 116, 139) // slate-500
    doc.text("Generated by WISE TECH — @GideonWise", margin, doc.internal.pageSize.height - 10)
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, doc.internal.pageSize.height - 10, {
      align: "right",
    })
  }

  const safeId = student.studentId || student.name.replace(/\s+/g, "_")
  doc.save(`${safeId}_report_card.pdf`)
}

