import { requireOrgContext } from "@/lib/org"
import { db } from "@/lib/db/prisma"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export const dynamic = "force-dynamic"

export default async function BillingPage() {
  const { orgId } = await requireOrgContext()

  const org = await db.organization.findUnique({
    where: { id: orgId },
    select: {
      name: true,
      plan: true,
      maxStudents: true,
      maxStaff: true,
      createdAt: true,
      _count: {
        select: {
          students: { where: { isDeleted: false } },
          users: true,
        },
      },
    },
  })

  if (!org) {
    return (
      <div className="flex-1 p-4 md:p-8 pt-6">
        <p className="text-sm text-muted-foreground">No organization found for this account.</p>
      </div>
    )
  }

  const usedStudents = org._count.students
  const usedStaff = org._count.users

  const planColor =
    org.plan === "FREE"
      ? "bg-slate-800 text-slate-100"
      : org.plan === "PRO"
      ? "bg-sky-600 text-slate-50"
      : "bg-emerald-600 text-slate-50"

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="space-y-1">
        <h2 className="text-3xl font-bold tracking-tight">Billing</h2>
        <p className="text-sm text-muted-foreground">
          View your current plan, usage, and limits. This is UI-only; connect to your billing
          provider when ready.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2 rounded-xl shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base font-semibold">{org.name}</CardTitle>
              <CardDescription>Organization billing overview.</CardDescription>
            </div>
            <Badge className={planColor}>{org.plan}</Badge>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2 text-sm">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Students</p>
              <p className="font-semibold">
                {usedStudents}
                {org.maxStudents ? ` / ${org.maxStudents}` : ""}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Staff</p>
              <p className="font-semibold">
                {usedStaff}
                {org.maxStaff ? ` / ${org.maxStaff}` : ""}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Created</p>
              <p className="font-semibold">{org.createdAt.toDateString()}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Next steps</p>
              <p className="text-xs text-muted-foreground">
                When you add a billing provider (Stripe, etc.), wire this page to show invoices,
                payment method, and upgrade options.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl shadow-md">
          <CardHeader>
            <CardTitle className="text-base">Upgrade plan</CardTitle>
            <CardDescription>Unlock higher limits and advanced features.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <ul className="list-disc pl-4 space-y-1">
              <li>Higher student and staff limits</li>
              <li>Priority support</li>
              <li>Advanced analytics and exports</li>
            </ul>
            <Button
              className="w-full rounded-xl"
              asChild
            >
              <a
                href="https://dashboard.stripe.com/"
                target="_blank"
                rel="noreferrer"
              >
                Connect billing provider
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

