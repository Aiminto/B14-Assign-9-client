"use client"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { authClient } from "@/lib/auth-client"
import {
  isPublicUserRole,
  type PublicUserRole,
} from "@/lib/auth-fields"
import { dashboardForRole } from "@/lib/roles"
import { safeLocalPath } from "@/lib/safe-local-path"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

const ROLE_OPTIONS: {
  value: PublicUserRole
  label: string
  description: string
}[] =
  [
    {
      value: "customer",
      label: "Customer",
      description: "Book services for my event",
    },
    {
      value: "vendor",
      label: "Vendor",
      description: "Sell my services on WedPlan",
    },
  ]

type SignUpFormProps = {
  /** Role requested by the sign-up link, already validated server-side. */
  initialRole: PublicUserRole
  next: string | null
}

export function SignUpForm({ initialRole, next }: SignUpFormProps) {
  const router = useRouter()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [role, setRole] = useState<PublicUserRole>(initialRole)

  const handleSignUpForm = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const image = String(formData.get("image") ?? "").trim()
    const user = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      image: image || undefined,
    }

    setErrorMsg(null)
    setSubmitting(true)

    try {
      const { data, error } = await authClient.signUp.email({
        ...user,
        registrationRole: role,
      })

      if (error) {
        setErrorMsg(error.message ?? "Sign up failed. Please try again.")
        return
      }

      if (data) {
        router.push(
          safeLocalPath(next) ?? dashboardForRole(data.user.role ?? role)
        )
        router.refresh()
      }
    } catch (cause) {
      setErrorMsg(
        cause instanceof Error && cause.message
          ? cause.message
          : "Unable to sign up. Please try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSignUpForm}>
      <FieldGroup>
        <Field>
          <h2 className="text-2xl font-semibold">Create an account</h2>
          <FieldDescription>
            Pick how you plan to use WedPlan, then fill in your details.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="sign-up-name">Username</FieldLabel>
          <Input
            id="sign-up-name"
            name="name"
            type="text"
            placeholder="enter your name"
            autoComplete="name"
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="sign-up-email">Email</FieldLabel>
          <Input
            id="sign-up-email"
            name="email"
            type="email"
            placeholder="email"
            autoComplete="email"
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="sign-up-image">PhotoUrl</FieldLabel>
          <Input
            id="sign-up-image"
            name="image"
            type="url"
            placeholder="photourl"
            autoComplete="url"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="sign-up-password">Password</FieldLabel>
          <Input
            id="sign-up-password"
            name="password"
            type="password"
            placeholder="password"
            autoComplete="new-password"
            required
          />
        </Field>
        <FieldSet>
          <FieldLegend variant="label">I am a...</FieldLegend>
          <RadioGroup
            name="role"
            value={role}
            onValueChange={(value) => {
              if (isPublicUserRole(value)) setRole(value)
            }}
            className="grid grid-cols-3 gap-2"
          >
            {ROLE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer flex-col gap-0.5 rounded-lg border border-input px-3 py-2.5 text-sm transition-colors hover:bg-muted/50 has-data-checked:border-primary has-data-checked:bg-primary/5 dark:has-data-checked:border-primary/20 dark:has-data-checked:bg-primary/10"
              >
                <span className="flex items-center gap-2 font-medium">
                  <RadioGroupItem value={option.value} />
                  {option.label}
                </span>
                <span className="text-xs text-muted-foreground">
                  {option.description}
                </span>
              </label>
            ))}
          </RadioGroup>
        </FieldSet>
        {errorMsg && (
          <p className="text-center text-sm text-destructive">{errorMsg}</p>
        )}
        <Field orientation="horizontal">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Signing up..." : "Sign up"}
          </Button>
          <FieldDescription className="text-center">
            Have an account?{" "}
            <Link
              href={
                next
                  ? `/sign-in?next=${encodeURIComponent(next)}`
                  : "/sign-in"
              }
            >
              Sign in
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
