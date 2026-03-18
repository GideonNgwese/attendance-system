import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export const dynamic = "force-dynamic"

export default function SettingsIndexPage() {
  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="space-y-1">
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-sm text-muted-foreground">
          Manage your profile, organization, billing, and preferences.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="rounded-xl shadow-md hover:shadow-lg transition">
          <CardHeader>
            <CardTitle className="text-base">Billing</CardTitle>
            <CardDescription>Plan, limits, and invoices.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="rounded-xl">
              <Link href="/settings/billing">View billing</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-xl shadow-md hover:shadow-lg transition">
          <CardHeader>
            <CardTitle className="text-base">Plan & upgrades</CardTitle>
            <CardDescription>Upgrade to PRO or ENTERPRISE.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="rounded-xl">
              <Link href="/settings/upgrade">Upgrade plan</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

