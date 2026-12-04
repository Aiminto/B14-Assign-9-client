import { RoleGate } from "@/components/dashboard/role-gate"

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RoleGate role="admin">{children}</RoleGate>
}
