import { notFound } from "next/navigation"

import { PageHeader } from "@/components/dashboard/page-header"
import { ServiceForm } from "@/components/dashboard/service-form"
import { authedQuery } from "@/lib/server-api"
import { requireRole } from "@/lib/session"
import type { Service } from "@/lib/types"

interface EditServicePageProps {
  params: Promise<{ id: string }>
}

/**
 * Edit one of the vendor's own listings.
 *
 * The fetch uses `optionalAuth`, so a vendor can open their own pending or
 * rejected service here — but anyone else's id resolves to a 404 and the
 * Express API independently rejects writes that aren't theirs.
 */
export default async function EditServicePage({ params }: EditServicePageProps) {
  await requireRole("vendor")
  const { id } = await params

  let service: Service | null = null

  try {
    const data = await authedQuery<{ service: Service }>(
      `/services/${encodeURIComponent(id)}`
    )
    service = data.service ?? null
  } catch {
    notFound()
  }

  if (!service) notFound()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit Service"
        description="Update the listing. Approval status is managed by our reviewers and can't be changed here."
      />
      <ServiceForm service={service} />
    </div>
  )
}
