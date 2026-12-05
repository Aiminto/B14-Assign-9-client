"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { authClient } from "@/lib/auth-client"
import { dashboardForRole } from "@/lib/roles"
import { safeLocalPath } from "@/lib/safe-local-path"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"

interface SignInFormProps {
    /**
     * Whether Better Auth has a Google provider configured.
     *
     * Decided on the server from `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`
     * so the button can never advertise a provider that answers
     * `PROVIDER_NOT_FOUND` when clicked.
     */
    googleEnabled: boolean
}

const SignInFormInner = ({ googleEnabled }: SignInFormProps) => {
    const router = useRouter()
    const searchParams = useSearchParams()
    const next = safeLocalPath(searchParams.get("next"))
    const [errorMsg, setErrorMsg] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)
    const [googlePending, setGooglePending] = useState(false)

    const handleSignInForm = async(e:React.FormEvent<HTMLFormElement>)=>{
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const user = {
            email: String(formData.get("email") ?? ""),
            password: String(formData.get("password") ?? ""),
        }

        setErrorMsg(null)
        setSubmitting(true)

        try {
            const { data, error } = await authClient.signIn.email(user)

            if (error) {
                setErrorMsg(error.message ?? "Invalid email or password.")
                return
            }

            if (data) {
                router.push(next ?? dashboardForRole(data.user.role))
                router.refresh()
            }
        } catch (cause) {
            setErrorMsg(
                cause instanceof Error && cause.message
                    ? cause.message
                    : "Unable to sign in. Please try again."
            )
        } finally {
            setSubmitting(false)
        }
    }

    const handleGoogleSignIn = async () => {
        setErrorMsg(null)
        setGooglePending(true)

        try {
            const { error } = await authClient.signIn.social({
                provider: "google",
                callbackURL: next ?? "/dashboard",
            })
            if (error) {
                setErrorMsg(error.message ?? "Google sign-in could not be started.")
            }
        } catch (cause) {
            setErrorMsg(
                cause instanceof Error && cause.message
                    ? cause.message
                    : "Google sign-in could not be started."
            )
        } finally {
            setGooglePending(false)
        }
    }

    return (
        <form onSubmit={handleSignInForm}>
          <FieldGroup>
            <Field>
                <h2 className="text-2xl font-semibold">Sign in</h2>
                <FieldDescription>
                    Welcome back. Log in with the account you created.
                </FieldDescription>
            </Field>
            <Field>
                <FieldLabel htmlFor="sign-in-email">Email</FieldLabel>
                <Input
                    id="sign-in-email"
                    type="email"
                    name="email"
                    placeholder="name@example.com"
                    autoComplete="email"
                    required
                />
            </Field>
            <Field>
                <FieldLabel htmlFor="sign-in-password">Password</FieldLabel>
                <Input
                    id="sign-in-password"
                    name="password"
                    type="password"
                    placeholder="Your password"
                    autoComplete="current-password"
                    required
                />
            </Field>
            {errorMsg && (
                <p className="text-center text-sm text-destructive">{errorMsg}</p>
            )}
            <Field orientation="horizontal">
                <Button type="submit" disabled={submitting}>
                    {submitting ? "Signing in..." : "Sign in"}
                </Button>
                <FieldDescription className="text-center">
                    No account?{" "}
                    <Link
                        href={
                            next
                                ? `/sign-up?next=${encodeURIComponent(next)}`
                                : "/sign-up"
                        }
                    >
                        Sign up
                    </Link>
                </FieldDescription>
            </Field>
            {googleEnabled && (
                <Button
                    type="button"
                    variant="outline"
                    disabled={submitting || googlePending}
                    onClick={handleGoogleSignIn}
                >
                    {googlePending ? "Connecting..." : "Continue with Google"}
                </Button>
            )}
          </FieldGroup>
        </form>
    );
}

const SignInForm = ({ googleEnabled }: SignInFormProps) => (
    <Suspense fallback={null}>
        <SignInFormInner googleEnabled={googleEnabled} />
    </Suspense>
)

export { SignInForm }
