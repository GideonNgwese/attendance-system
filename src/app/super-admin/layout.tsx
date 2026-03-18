import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { SuperAdminSidebar } from "@/components/layout/super-admin-sidebar"

export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session || (session.user as any)?.role !== "SUPER_ADMIN") {
    redirect("/dashboard")
  }

  return (
    <div className="relative h-full">
      <div className="fixed inset-y-0 hidden h-full w-72 flex-col bg-slate-950 md:flex">
        <SuperAdminSidebar />
      </div>
      <main className="md:pl-72">{children}</main>
    </div>
  )
}

