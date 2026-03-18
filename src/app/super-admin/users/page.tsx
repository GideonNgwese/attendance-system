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
import { Badge } from "@/components/ui/badge"

export const dynamic = "force-dynamic"

export default async function SuperAdminUsersPage() {
  const users = await db.user.findMany({
    include: {
      organization: true,
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  })

  return (
    <div className="flex-1 space-y-6 bg-slate-950 p-4 text-slate-50 md:p-8 pt-6">
      <div className="space-y-1">
        <h2 className="text-3xl font-bold tracking-tight">Users</h2>
        <p className="text-sm text-slate-400">
          Global view of all users across organizations. (Actions are UI-ready placeholders.)
        </p>
      </div>

      <Card className="rounded-2xl border border-slate-800 bg-slate-900">
        <CardHeader>
          <CardTitle className="text-base">All users</CardTitle>
          <CardDescription>Roles, organizations, and account metadata.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <Table className="min-w-full text-sm">
              <TableHeader className="sticky top-0 z-10">
                <TableRow className="bg-slate-900">
                  <TableHead className="px-4 py-3">Email</TableHead>
                  <TableHead className="px-4 py-3">Role</TableHead>
                  <TableHead className="px-4 py-3">Organization</TableHead>
                  <TableHead className="px-4 py-3">Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id} className="odd:bg-slate-900 even:bg-slate-950/80">
                    <TableCell className="px-4 py-3">
                      <div className="font-medium">{user.email}</div>
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <Badge variant="outline" className="rounded-full border-slate-700 text-xs">
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-xs text-slate-300">
                      {user.organization?.name ?? "No organization"}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-xs text-slate-300">
                      {user.createdAt.toDateString()}
                    </TableCell>
                  </TableRow>
                ))}
                {users.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="px-4 py-6 text-center text-sm text-slate-400"
                    >
                      No users found.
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

