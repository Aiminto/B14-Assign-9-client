import Link from "next/link"

import { Logo } from "@/components/logo"

/** Centered shell for the sign-in / sign-up screens. */
export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-hidden">
      <div
        className="absolute inset-0 -z-10 bg-cover bg-center"
        style={{ backgroundImage: "url(/section.png)" }}
        aria-hidden
      />
      <div
        className="absolute inset-0 -z-10 bg-background/85 backdrop-blur-sm"
        aria-hidden
      />

      <header className="flex items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <Link
          href="/"
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          ← Back to home
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="px-4 pb-6 text-center text-xs text-muted-foreground sm:px-6">
        © {new Date().getFullYear()} WedPlan · Wedding Marketplace
      </footer>
    </div>
  )
}
