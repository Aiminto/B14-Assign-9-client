import { ShieldAlert } from "lucide-react"

export function BlockedScreen({ email }: { email: string }) {
  return (
    <div className="grid min-h-screen place-items-center bg-muted/30 px-4">
      <div className="w-full max-w-md rounded-2xl bg-card p-8 text-center ring-1 ring-foreground/10">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="size-6" aria-hidden />
        </span>
        <h1 className="mt-4 font-heading text-xl font-semibold">
          Your account has been blocked
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This account ({email}) has been suspended by an administrator, so it
          can&apos;t access the dashboard. Contact support if you believe this
          is a mistake.
        </p>
        <form
          action={async () => {
            "use server"
            const { headers } = await import("next/headers")
            const { auth } = await import("@/lib/auth")
            await auth.api.signOut({ headers: await headers() })
          }}
          className="mt-6"
        >
          <button
            type="submit"
            className="inline-flex h-8 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  )
}
