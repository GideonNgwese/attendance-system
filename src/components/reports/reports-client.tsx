"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

type Row = {
  id: string
  name: string
  studentId: string
  department: string
  present: number
  absent: number
  late: number
  excused: number
  total: number
  rate: number
}

type SortKey = "rate_desc" | "rate_asc" | "absent_desc" | "absent_asc" | "late_desc" | "late_asc"

const ALL_DEPARTMENTS = "__all__"

function statusBadge(label: string, value: number, className: string) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold",
        className
      )}
    >
      {label}: {value}
    </span>
  )
}

function percentStyle(pct: number) {
  if (pct >= 80) return { text: "text-green-700 dark:text-green-300", bg: "bg-green-100 dark:bg-green-900/30", bar: "bg-green-500" }
  if (pct >= 50) return { text: "text-yellow-700 dark:text-yellow-300", bg: "bg-yellow-100 dark:bg-yellow-900/30", bar: "bg-yellow-500" }
  return { text: "text-red-700 dark:text-red-300", bg: "bg-red-100 dark:bg-red-900/30", bar: "bg-red-500" }
}

function sortLabel(sort: SortKey) {
  switch (sort) {
    case "rate_desc": return { key: "%", dir: "desc" as const }
    case "rate_asc": return { key: "%", dir: "asc" as const }
    case "absent_desc": return { key: "absent", dir: "desc" as const }
    case "absent_asc": return { key: "absent", dir: "asc" as const }
    case "late_desc": return { key: "late", dir: "desc" as const }
    case "late_asc": return { key: "late", dir: "asc" as const }
  }
}

export function ReportsClient({
  departments,
  performance,
}: {
  departments: string[]
  performance: Row[]
}) {
  const [search, setSearch] = useState("")
  const [department, setDepartment] = useState<string>(ALL_DEPARTMENTS)
  const [sort, setSort] = useState<SortKey>("rate_desc")
  const [page, setPage] = useState(1)
  const pageSize = 20

  const rankMap = useMemo(() => {
    const byRate = [...performance].sort((a, b) => b.rate - a.rate)
    const map = new Map<string, number>()
    byRate.forEach((r, idx) => {
      map.set(r.id, idx + 1)
    })
    return map
  }, [performance])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return performance.filter((r) => {
      const matchesSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.studentId.toLowerCase().includes(q)
      const matchesDept = department === ALL_DEPARTMENTS || r.department === department
      return matchesSearch && matchesDept
    })
  }, [performance, search, department])

  const sorted = useMemo(() => {
    const arr = [...filtered]
    const cmp = (a: number, b: number) => a - b
    switch (sort) {
      case "rate_desc":
        arr.sort((a, b) => cmp(b.rate, a.rate))
        break
      case "rate_asc":
        arr.sort((a, b) => cmp(a.rate, b.rate))
        break
      case "absent_desc":
        arr.sort((a, b) => cmp(b.absent, a.absent))
        break
      case "absent_asc":
        arr.sort((a, b) => cmp(a.absent, b.absent))
        break
      case "late_desc":
        arr.sort((a, b) => cmp(b.late, a.late))
        break
      case "late_asc":
        arr.sort((a, b) => cmp(a.late, b.late))
        break
    }
    return arr
  }, [filtered, sort])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const pageSafe = Math.min(page, totalPages)
  const paged = useMemo(() => {
    const start = (pageSafe - 1) * pageSize
    return sorted.slice(start, start + pageSize)
  }, [sorted, pageSafe])

  const lateRanking = useMemo(() => {
    return [...filtered].sort((a, b) => b.late - a.late)
  }, [filtered])

  const sortState = sortLabel(sort)
  const toggleSort = (col: "rate" | "absent" | "late") => {
    if (col === "rate") {
      setSort((prev) => (prev === "rate_desc" ? "rate_asc" : "rate_desc"))
      return
    }
    if (col === "absent") {
      setSort((prev) => (prev === "absent_desc" ? "absent_asc" : "absent_desc"))
      return
    }
    setSort((prev) => (prev === "late_desc" ? "late_asc" : "late_desc"))
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Reports & Analytics</h2>
          <p className="text-muted-foreground">
            Full student performance, late ranking, and filters (data-driven).
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/reports/export">Export</Link>
          </Button>
        </div>
      </div>

      <Card className="rounded-2xl shadow-md hover:shadow-lg transition bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800">
        <CardHeader>
          <CardTitle>Student Performance (All Students)</CardTitle>
          <CardDescription>
            Search, filter by department, sort, and paginate.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search by name or student ID..."
              className="rounded-xl md:max-w-sm"
            />
            <Select
              value={department}
              onValueChange={(v) => {
                setDepartment(v)
                setPage(1)
              }}
            >
              <SelectTrigger className="rounded-xl md:w-[220px]">
                <SelectValue placeholder="All departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_DEPARTMENTS}>All departments</SelectItem>
                {departments.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger className="rounded-xl md:w-[260px]">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rate_desc">Highest attendance → lowest</SelectItem>
                <SelectItem value="rate_asc">Lowest attendance → highest</SelectItem>
                <SelectItem value="absent_desc">Most absent → least</SelectItem>
                <SelectItem value="absent_asc">Least absent → most</SelectItem>
                <SelectItem value="late_desc">Most late → least</SelectItem>
                <SelectItem value="late_asc">Least late → most</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800">
            <Table className="min-w-full">
              <TableHeader className="sticky top-0 z-10">
                <TableRow className="bg-slate-900 text-slate-50">
                  <TableHead className="px-4 py-3 font-semibold">Student</TableHead>
                  <TableHead className="px-4 py-3 font-semibold">Department</TableHead>
                  <TableHead className="px-4 py-3 text-right font-semibold">Present</TableHead>
                  <TableHead
                    className="px-4 py-3 text-right cursor-pointer select-none font-semibold"
                    onClick={() => toggleSort("absent")}
                    title="Sort by absent"
                  >
                    Absent{" "}
                    <span className="text-xs text-muted-foreground">
                      {sortState.key === "absent" ? (sortState.dir === "desc" ? "↓" : "↑") : ""}
                    </span>
                  </TableHead>
                  <TableHead
                    className="px-4 py-3 text-right cursor-pointer select-none font-semibold"
                    onClick={() => toggleSort("late")}
                    title="Sort by late"
                  >
                    Late{" "}
                    <span className="text-xs text-muted-foreground">
                      {sortState.key === "late" ? (sortState.dir === "desc" ? "↓" : "↑") : ""}
                    </span>
                  </TableHead>
                  <TableHead className="px-4 py-3 text-right font-semibold">Excused</TableHead>
                  <TableHead
                    className="px-4 py-3 text-right cursor-pointer select-none font-semibold"
                    onClick={() => toggleSort("rate")}
                    title="Sort by attendance %"
                  >
                    Attendance{" "}
                    <span className="text-xs text-muted-foreground">
                      {sortState.key === "%" ? (sortState.dir === "desc" ? "↓" : "↑") : ""}
                    </span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paged.map((r, idx) => (
                  <TableRow
                    key={r.id}
                    className={cn(
                      "transition-colors hover:bg-slate-800/80",
                      idx === 0 ? "bg-slate-900" : "bg-slate-900/95",
                      "text-slate-50"
                    )}
                  >
                    <TableCell className="px-4 py-3">
                      <div className="max-w-[220px]">
                        <Link
                          href={`/students/${r.id}/report`}
                          className="block font-semibold hover:underline text-slate-50 truncate"
                        >
                          {r.name}
                        </Link>
                        <div className="flex items-center gap-2 text-xs text-slate-300/80 truncate">
                          <span className="truncate">{r.studentId}</span>
                          {(() => {
                            const rank = rankMap.get(r.id)
                            if (!rank) return null
                            let medal = ""
                            if (rank === 1) medal = "🥇"
                            else if (rank === 2) medal = "🥈"
                            else if (rank === 3) medal = "🥉"
                            return (
                              <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5">
                                {medal && <span>{medal}</span>}
                                <span className="text-[10px] font-semibold">Rank {rank}</span>
                              </span>
                            )
                          })()}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <div className="max-w-[150px] truncate text-slate-200/90">{r.department}</div>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      {statusBadge("P", r.present, "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300")}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      {statusBadge(
                        "A",
                        r.absent,
                        r.absent >= 5
                          ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                          : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      {statusBadge("L", r.late, "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300")}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      {statusBadge("E", r.excused, "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300")}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      {(() => {
                        const pct = Math.max(0, Math.min(100, r.rate))
                        const s = percentStyle(pct)
                        return (
                          <div className="min-w-[160px]">
                            <div className={cn("inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold", s.bg, s.text)}>
                              {pct}%
                            </div>
                            <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <div
                                className={cn("h-2 rounded-full transition-all", s.bar)}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        )
                      })()}
                    </TableCell>
                  </TableRow>
                ))}
                {paged.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-muted-foreground px-4">
                      No student data available
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div className="text-sm text-muted-foreground">
              {sorted.length} student(s) · Page {pageSafe} of {totalPages}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="rounded-xl"
                disabled={pageSafe <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                className="rounded-xl"
                disabled={pageSafe >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl shadow-md hover:shadow-lg transition">
        <CardHeader>
          <CardTitle>Late Attendance Ranking (Full List)</CardTitle>
          <CardDescription>All students sorted by late count</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {lateRanking.slice(0, 20).map((r) => (
              <div
                key={r.id}
                className="flex items-center gap-2 rounded-xl border bg-card px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{r.name}</div>
                  <div className="text-xs text-muted-foreground">{r.department}</div>
                </div>
                {statusBadge("Late", r.late, "bg-amber-600/15 text-amber-700 dark:text-amber-300")}
              </div>
            ))}
          </div>
          <div className="text-xs text-muted-foreground">
            Showing first 20 chips for quick scanning. Full ranking is available via sorting above.
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

