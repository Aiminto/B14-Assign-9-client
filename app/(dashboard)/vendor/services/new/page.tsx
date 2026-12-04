import { PageHeader } from "@/components/dashboard/page-header"
import { ServiceForm } from "@/components/dashboard/service-form"

/**
 * Create a listing. New services are stored with `status: "pending"` and only
 * appear on Browse Services after an administrator approves them.
 */
export default function NewServicePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Add Service"
        description="Fill in the details below — your listing goes live once a WedPlan reviewer approves it."
      />
      <ServiceForm />
    </div>
  )
}
