import { RoleGate } from "@/components/dashboard/role-gate"

export default async function CustomerLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RoleGate role="customer">{children}</RoleGate>
}
