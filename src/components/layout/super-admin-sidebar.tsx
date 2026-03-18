"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Building2,
  Users,
  BarChart3,
  CreditCard,
  FileText,
  LogOut,
} from "lucide-react"
import { signOut } from "next-auth/react"

const routes = [
  { label: "Overview", icon: LayoutDashboard, href: "/super-admin", color: "text-sky-500" },
  { label: "Organizations", icon: Building2, href: "/super-admin/organizations", color: "text-emerald-500" },
  { label: "Users", icon: Users, href: "/super-admin/users", color: "text-violet-500" },
  { label: "Analytics", icon: BarChart3, href: "/super-admin/analytics", color: "text-amber-500" },
  { label: "Billing", icon: CreditCard, href: "/super-admin/billing", color: "text-pink-500" },
  { label: "Logs", icon: FileText, href: "/super-admin/logs", color: "text-slate-300" },
]

export function SuperAdminSidebar() {
  const pathname = usePathname()

  return (
    <div className="flex h-full flex-col border-r bg-slate-950 text-slate-50">
      <div className="flex-1 space-y-4 px-3 py-4">
        <Link href="/super-admin" className="mb-10 flex items-center pl-2">
          <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-xl border border-sky-500/40 bg-sky-500/10">
            <span className="text-sm font-semibold text-sky-400">SA</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight">WISE TECH</span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-sky-400">
              Super Admin
            </span>
          </div>
        </Link>

        <div className="space-y-1">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                "group flex w-full cursor-pointer items-center rounded-lg p-2 text-sm font-medium transition hover:bg-slate-800 hover:text-white",
                pathname === route.href ? "bg-slate-800 text-white" : "text-slate-400"
              )}
            >
              <route.icon className={cn("mr-3 h-4 w-4", route.color)} />
              <span>{route.label}</span>
            </Link>
          ))}
        </div>
      </div>
      <div className="border-t border-slate-800 px-3 py-3">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="group flex w-full items-center rounded-lg p-2 text-sm font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white"
        >
          <LogOut className="mr-3 h-4 w-4 text-red-400" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )
}

