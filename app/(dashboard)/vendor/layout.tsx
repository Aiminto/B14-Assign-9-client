import { RoleGate } from "@/components/dashboard/role-gate"

export default async function VendorLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RoleGate role="vendor">{children}</RoleGate>
}
