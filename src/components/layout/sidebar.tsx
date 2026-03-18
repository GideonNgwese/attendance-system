"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  History,
  BarChart3,
  LogOut,
  Settings,
} from "lucide-react"
import { signOut } from "next-auth/react"

const routes = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
    color: "text-sky-500",
  },
  {
    label: "Students",
    icon: Users,
    href: "/students",
    color: "text-violet-500",
  },
  {
    label: "New Attendance",
    icon: CalendarCheck,
    href: "/attendance/new",
    color: "text-pink-700",
  },
  {
    label: "Bulk Entry",
    icon: CalendarCheck,
    href: "/attendance/bulk",
    color: "text-blue-700",
  },
  {
    label: "Attendance History",
    icon: History,
    href: "/attendance/history",
    color: "text-orange-700",
  },
  {
    label: "Reports",
    icon: BarChart3,
    href: "/reports",
    color: "text-emerald-500",
  },
  {
    label: "Settings",
    icon: Settings,
    href: "/settings",
    color: "text-slate-300",
  },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="space-y-4 py-4 flex flex-col h-full bg-slate-900 text-white border-r">
      <div className="px-3 py-2 flex-1">
        <Link href="/dashboard" className="flex items-center pl-3 mb-14">
          <div className="relative w-10 h-10 mr-3 flex items-center justify-center rounded-xl bg-sky-500/20 border border-sky-500/30">
            <CalendarCheck className="w-6 h-6 text-sky-500" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold tracking-tight">WISE TECH</h1>
            <span className="text-[10px] uppercase tracking-widest text-sky-500 font-semibold -mt-1">Attendance Pro</span>
          </div>
        </Link>
        <div className="space-y-1">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-white hover:bg-white/10 rounded-lg transition",
                pathname === route.href ? "text-white bg-white/10" : "text-zinc-400"
              )}
            >
              <div className="flex items-center flex-1">
                <route.icon className={cn("h-5 w-5 mr-3", route.color)} />
                {route.label}
              </div>
            </Link>
          ))}
        </div>
      </div>
      <div className="px-3 py-2 border-t border-slate-800">
        <button
          onClick={async () => {
            await signOut({ callbackUrl: "/login", redirect: true })
          }}
          className="text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-white hover:bg-white/10 rounded-lg transition text-zinc-400"
        >
          <div className="flex items-center flex-1 text-red-400">
            <LogOut className="h-5 w-5 mr-3" />
            Logout
          </div>
        </button>
      </div>
    </div>
  )
}
