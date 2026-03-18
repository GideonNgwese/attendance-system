import { db } from "@/lib/db/prisma"
import { requireOrgContext } from "@/lib/org"

export async function notify(userId: string, message: string, type = "INFO") {
  const ctx = await requireOrgContext()
  await db.notification.create({
    data: {
      userId,
      organizationId: ctx.orgId,
      message,
      type,
    },
  })
}

