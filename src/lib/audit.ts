import { db } from "@/lib/db/prisma"
import { requireOrgContext } from "@/lib/org"

export async function logAudit(action: string, metadata: Record<string, any> = {}) {
  const ctx = await requireOrgContext()
  await db.auditLog.create({
    data: {
      userId: ctx.userId,
      organizationId: ctx.orgId,
      action,
      metadata,
    },
  })
}

