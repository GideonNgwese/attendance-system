"use client"

import {
  Bar,
  BarChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function WeeklyBarAndStatusPie({
  weekly,
  statusCounts,
}: {
  weekly: {
    date: string
    rate: number
    present: number
    absent: number
    late: number
    excused: number
    total: number
  }[]
  statusCounts: { present: number; absent: number; late: number; excused: number; total: number }
}) {
  const pieData = [
    { name: "Present", value: statusCounts.present, color: "#16a34a" },
    { name: "Absent", value: statusCounts.absent, color: "#dc2626" },
    { name: "Late", value: statusCounts.late, color: "#f59e0b" },
    { name: "Excused", value: statusCounts.excused, color: "#2563eb" },
  ].filter((d) => d.value > 0)

  return (
    <div className="grid gap-4 lg:col-span-2 md:grid-cols-2">
      <Card className="rounded-xl shadow-md hover:shadow-lg transition">
        <CardHeader>
          <CardTitle>Attendance per Day</CardTitle>
        </CardHeader>
        <CardContent className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekly}>
              <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}%`}
                domain={[0, 100]}
              />
              <Tooltip
                contentStyle={{ backgroundColor: "#111827", border: "none", borderRadius: 8 }}
                itemStyle={{ color: "#fff" }}
                labelStyle={{ color: "#fff" }}
              />
              <Bar dataKey="rate" fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="rounded-xl shadow-md hover:shadow-lg transition">
        <CardHeader>
          <CardTitle>Status Distribution</CardTitle>
        </CardHeader>
        <CardContent className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip
                contentStyle={{ backgroundColor: "#111827", border: "none", borderRadius: 8 }}
                itemStyle={{ color: "#fff" }}
                labelStyle={{ color: "#fff" }}
              />
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={2}
              >
                {pieData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}

