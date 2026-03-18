import { db } from "@/lib/db/prisma"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export const dynamic = "force-dynamic"

export default async function SuperAdminLogsPage() {
  const logs = await db.auditLog.findMany({
    include: {
      user: true,
      organization: true,
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  })

  return (
    <div className="flex-1 space-y-6 bg-slate-950 p-4 text-slate-50 md:p-8 pt-6">
      <div className="space-y-1">
        <h2 className="text-3xl font-bold tracking-tight">Audit logs</h2>
        <p className="text-sm text-slate-400">
          Recent sensitive actions across the platform, scoped by user and organization.
        </p>
      </div>

      <Card className="rounded-2xl border border-slate-800 bg-slate-900">
        <CardHeader>
          <CardTitle className="text-base">Recent activity</CardTitle>
          <CardDescription>Up to the last 100 audit entries.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <Table className="min-w-full text-sm">
              <TableHeader className="sticky top-0 z-10">
                <TableRow className="bg-slate-900">
                  <TableHead className="px-4 py-3">Action</TableHead>
                  <TableHead className="px-4 py-3">User</TableHead>
                  <TableHead className="px-4 py-3">Organization</TableHead>
                  <TableHead className="px-4 py-3">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id} className="odd:bg-slate-900 even:bg-slate-950/80">
                    <TableCell className="px-4 py-3 text-xs">{log.action}</TableCell>
                    <TableCell className="px-4 py-3 text-xs">
                      {log.user.email ?? log.user.id}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-xs">
                      {log.organization.name}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-xs">
                      {log.createdAt.toISOString()}
                    </TableCell>
                  </TableRow>
                ))}
                {logs.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="px-4 py-6 text-center text-sm text-slate-400"
                    >
                      No audit activity recorded yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

