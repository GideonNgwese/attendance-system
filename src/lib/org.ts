import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db/prisma"

export async function getOrgContext() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return null
  const user = session.user as any
  return {
    userId: user.id as string,
    orgId: (user.organizationId ?? null) as string | null,
    role: (user.role ?? "ADMIN") as "SUPER_ADMIN" | "ADMIN" | "STAFF",
  }
}

export async function requireOrgContext() {
  const base = await getOrgContext()
  if (!base) {
    throw new Error("No organization context available for this user")
  }

  // If the user has no organization yet (e.g. legacy account), attach them to a default org.
  if (!base.orgId) {
    const userId = base.userId

    // Try to find or create a default organization.
    const org =
      (await db.organization.findFirst()) ??
      (await db.organization.create({
        data: {
          name: "Default Organization",
          slug: "default-org",
          plan: "FREE",
        },
      }))

    await db.user.update({
      where: { id: userId },
      data: { organizationId: org.id },
    })

    const fixed = {
      userId,
      orgId: org.id as string,
      role: base.role,
    }
    return fixed
  }

  return {
    userId: base.userId,
    orgId: base.orgId as string,
    role: base.role,
  }
}


