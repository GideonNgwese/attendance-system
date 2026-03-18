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
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export const dynamic = "force-dynamic"

export default async function SuperAdminOrganizationsPage({
  searchParams,
}: {
  searchParams?: { q?: string; plan?: string }
}) {
  const q = searchParams?.q?.toLowerCase() ?? ""
  const plan = searchParams?.plan as "FREE" | "PRO" | "ENTERPRISE" | undefined

  const orgs = await db.organization.findMany({
    include: {
      _count: {
        select: {
          users: true,
          students: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  })

  const filtered = orgs.filter((o) => {
    const matchesSearch =
      !q ||
      o.name.toLowerCase().includes(q) ||
      o.slug.toLowerCase().includes(q)
    const matchesPlan = !plan || o.plan === plan
    return matchesSearch && matchesPlan
  })

  return (
    <div className="flex-1 space-y-6 bg-slate-950 p-4 text-slate-50 md:p-8 pt-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Organizations</h2>
          <p className="text-sm text-slate-400">
            Manage all organizations across the platform. (Actions are UI-only; wire to mutations when ready.)
          </p>
        </div>
      </div>

      <Card className="rounded-2xl border border-slate-800 bg-slate-900">
        <CardHeader>
          <CardTitle className="text-base">All organizations</CardTitle>
          <CardDescription>Search, filter by plan, and review usage.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="flex flex-col gap-3 md:flex-row md:items-center">
            <Input
              name="q"
              defaultValue={q}
              placeholder="Search by name or slug..."
              className="rounded-xl bg-slate-950 border-slate-800 md:max-w-sm"
            />
            <select
              name="plan"
              defaultValue={plan ?? ""}
              className="h-9 rounded-xl border border-slate-800 bg-slate-950 px-3 text-sm text-slate-100"
            >
              <option value="">All plans</option>
              <option value="FREE">Free</option>
              <option value="PRO">Pro</option>
              <option value="ENTERPRISE">Enterprise</option>
            </select>
            <Button type="submit" variant="outline" className="rounded-xl border-slate-700">
              Apply
            </Button>
          </form>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <Table className="min-w-full text-sm">
              <TableHeader className="sticky top-0 z-10">
                <TableRow className="bg-slate-900">
                  <TableHead className="px-4 py-3">Name</TableHead>
                  <TableHead className="px-4 py-3">Slug</TableHead>
                  <TableHead className="px-4 py-3">Plan</TableHead>
                  <TableHead className="px-4 py-3 text-right">Users</TableHead>
                  <TableHead className="px-4 py-3 text-right">Students</TableHead>
                  <TableHead className="px-4 py-3">Created</TableHead>
                  <TableHead className="px-4 py-3 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((org) => (
                  <TableRow key={org.id} className="odd:bg-slate-900 even:bg-slate-950/80">
                    <TableCell className="px-4 py-3">
                      <div className="font-medium">{org.name}</div>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-xs text-slate-300">{org.slug}</TableCell>
                    <TableCell className="px-4 py-3">
                      <Badge variant="outline" className="rounded-full border-slate-700 text-xs">
                        {org.plan}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">{org._count.users}</TableCell>
                    <TableCell className="px-4 py-3 text-right">{org._count.students}</TableCell>
                    <TableCell className="px-4 py-3 text-xs text-slate-300">
                      {org.createdAt.toDateString()}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="outline" size="sm" className="h-7 rounded-full border-slate-700">
                          View
                        </Button>
                        <Button variant="outline" size="sm" className="h-7 rounded-full border-slate-700">
                          Edit
                        </Button>
                        <Button variant="outline" size="sm" className="h-7 rounded-full border-amber-500/70 text-amber-300">
                          Suspend
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="px-4 py-6 text-center text-sm text-slate-400"
                    >
                      No organizations match the current filters.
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

