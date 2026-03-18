import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function RootPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-50">
      <div className="mx-auto flex max-w-5xl flex-col gap-12 px-4 pb-16 pt-12 md:px-8 md:pt-20">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/10 ring-1 ring-sky-500/40">
              <span className="text-sm font-semibold text-sky-400">WT</span>
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight">WISE TECH</p>
              <p className="text-xs text-slate-400">Smart Attendance Platform</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" className="text-sm text-slate-200 hover:text-white">
              <Link href="/login">Log in</Link>
            </Button>
          </div>
        </header>

        <section className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/5 px-3 py-1 text-xs font-medium text-sky-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Live analytics · Multi-tenant SaaS
            </div>
            <div>
              <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
                Smart Attendance
                <span className="block bg-gradient-to-r from-sky-400 via-emerald-400 to-indigo-400 bg-clip-text text-transparent">
                  for modern schools & teams
                </span>
              </h1>
              <p className="mt-4 max-w-xl text-balance text-sm leading-relaxed text-slate-300 sm:text-base">
                Real-time attendance tracking, rich analytics dashboards, student report cards, and
                calendar insights — all in one clean, enterprise-ready platform.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                asChild
                className="rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/30 hover:bg-sky-400"
              >
                <Link href="/login">Get started</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="rounded-xl border-slate-700 bg-slate-900/60 text-sm text-slate-100 backdrop-blur hover:bg-slate-800"
              >
                <Link href="/dashboard">View demo dashboard</Link>
              </Button>
              <p className="text-xs text-slate-400">No credit card. Designed for WISE TECH.</p>
            </div>
            <div className="grid gap-4 text-xs text-slate-300 sm:grid-cols-3">
              <div className="space-y-1 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <p className="font-semibold text-slate-100">Real-time analytics</p>
                <p className="text-slate-400">
                  See live attendance, trends, and insights for every organization.
                </p>
              </div>
              <div className="space-y-1 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <p className="font-semibold text-slate-100">Report cards</p>
                <p className="text-slate-400">
                  Generate premium PDF report cards for students in one click.
                </p>
              </div>
              <div className="space-y-1 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <p className="font-semibold text-slate-100">SaaS-ready</p>
                <p className="text-slate-400">
                  Multi-tenant, role-based access, and billing-ready architecture.
                </p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="pointer-events-none absolute -inset-10 rounded-3xl bg-sky-500/10 blur-3xl" />
            <div className="relative space-y-4 rounded-3xl border border-slate-800 bg-slate-900/80 p-4 shadow-2xl shadow-sky-500/20">
              <p className="text-xs font-medium text-slate-400">Snapshot</p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="space-y-1 rounded-2xl bg-slate-950/60 p-3">
                  <p className="text-slate-400">Today&apos;s attendance</p>
                  <p className="text-lg font-semibold text-emerald-400">92%</p>
                  <p className="text-[11px] text-emerald-300/80">+4% vs last week</p>
                </div>
                <div className="space-y-1 rounded-2xl bg-slate-950/60 p-3">
                  <p className="text-slate-400">Active students</p>
                  <p className="text-lg font-semibold text-sky-300">1,240</p>
                  <p className="text-[11px] text-slate-400">Across all organizations</p>
                </div>
                <div className="space-y-1 rounded-2xl bg-slate-950/60 p-3">
                  <p className="text-slate-400">Best attendance day</p>
                  <p className="text-sm font-semibold text-slate-100">Mondays</p>
                  <p className="text-[11px] text-slate-400">Consistently highest turnout</p>
                </div>
                <div className="space-y-1 rounded-2xl bg-slate-950/60 p-3">
                  <p className="text-slate-400">Features</p>
                  <p className="text-[11px] text-slate-300">
                    • Calendar heatmaps
                    <br />
                    • Audit logs
                    <br />
                    • Exports &amp; reports
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
