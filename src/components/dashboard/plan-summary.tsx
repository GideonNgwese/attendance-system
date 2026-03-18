import { db } from "@/lib/db/prisma"
import { requireOrgContext } from "@/lib/org"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export async function PlanSummary() {
  const { orgId } = await requireOrgContext()

  const org = await db.organization.findUnique({
    where: { id: orgId },
    select: {
      name: true,
      plan: true,
      maxStudents: true,
      maxStaff: true,
      _count: {
        select: {
          students: { where: { isDeleted: false } },
          users: true,
        },
      },
    },
  })

  if (!org) return null

  const usedStudents = org._count.students
  const usedStaff = org._count.users

  const planColor =
    org.plan === "FREE"
      ? "bg-slate-800 text-slate-100"
      : org.plan === "PRO"
      ? "bg-sky-600 text-slate-50"
      : "bg-emerald-600 text-slate-50"

  const nearingLimit =
    (org.maxStudents && usedStudents / org.maxStudents > 0.8) ||
    (org.maxStaff && usedStaff / org.maxStaff > 0.8)

  return (
    <Card className="rounded-xl border border-slate-800 bg-slate-950/60 shadow-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div>
          <CardTitle className="text-sm font-semibold text-slate-100">
            Plan & usage for {org.name}
          </CardTitle>
        </div>
        <Badge className={planColor}>{org.plan}</Badge>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-xs text-slate-300 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p>
            Students:{" "}
            <span className="font-semibold text-slate-50">
              {usedStudents}
              {org.maxStudents ? ` / ${org.maxStudents}` : ""}
            </span>
          </p>
          <p>
            Staff:{" "}
            <span className="font-semibold text-slate-50">
              {usedStaff}
              {org.maxStaff ? ` / ${org.maxStaff}` : ""}
            </span>
          </p>
          {nearingLimit && (
            <p className="text-[11px] text-amber-300">
              You&apos;re nearing your plan limits. Consider upgrading to unlock more capacity.
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            asChild
            variant="outline"
            className="rounded-xl border-slate-700 bg-slate-900/60 text-xs text-slate-100 hover:bg-slate-800"
          >
            <a href="/settings/billing">View billing</a>
          </Button>
          <Button
            asChild
            className="rounded-xl bg-sky-500 px-3 text-xs font-semibold text-slate-950 hover:bg-sky-400"
          >
            <a href="/settings/upgrade">Upgrade plan</a>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

