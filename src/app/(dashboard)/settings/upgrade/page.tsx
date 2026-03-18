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

const PLANS = [
  {
    id: "FREE",
    label: "Free",
    price: "$0",
    description: "Perfect for small teams getting started.",
    features: ["Up to 100 students", "Basic reports", "Email support"],
  },
  {
    id: "PRO",
    label: "Pro",
    price: "$39 / mo",
    description: "For schools and teams that need more power.",
    features: ["Up to 1,000 students", "Advanced analytics", "Priority support"],
  },
  {
    id: "ENTERPRISE",
    label: "Enterprise",
    price: "Contact us",
    description: "Custom solutions for large organizations.",
    features: ["Unlimited students", "Custom SLAs", "Dedicated success manager"],
  },
]

export default async function UpgradePage() {
  const { orgId } = await requireOrgContext()
  const org = await db.organization.findUnique({
    where: { id: orgId },
    select: { name: true, plan: true },
  })

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="space-y-1">
        <h2 className="text-3xl font-bold tracking-tight">Upgrade plan</h2>
        <p className="text-sm text-muted-foreground">
          Choose the plan that fits your organization. This is a billing-ready UI; hook it to your
          payment provider when you&apos;re ready to charge customers.
        </p>
      </div>

      {org && (
        <Card className="rounded-xl border border-slate-800 bg-slate-950/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-sm font-semibold text-slate-100">
                Current plan for {org.name}
              </CardTitle>
            </div>
            <Badge className="bg-slate-800 text-slate-100">{org.plan}</Badge>
          </CardHeader>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.map((plan) => {
          const isCurrent = org?.plan === plan.id
          return (
            <Card
              key={plan.id}
              className="flex flex-col justify-between rounded-xl shadow-md hover:shadow-lg transition"
            >
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                  <span>{plan.label}</span>
                  {isCurrent && <Badge className="bg-emerald-600 text-slate-50">Current</Badge>}
                </CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <p className="text-2xl font-semibold">{plan.price}</p>
                <ul className="list-disc space-y-1 pl-4 text-sm text-muted-foreground">
                  {plan.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                {isCurrent ? (
                  <Button className="mt-2 w-full rounded-xl" disabled>
                    Current plan
                  </Button>
                ) : (
                  <Button asChild className="mt-2 w-full rounded-xl">
                    <a href="/settings/billing">Go to billing to upgrade</a>
                  </Button>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

