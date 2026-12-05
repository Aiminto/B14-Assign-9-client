import { SignInForm } from "./sign-in-form"

/**
 * Sign-in entry point.
 *
 * Google OAuth is optional, so whether the provider exists is decided here on
 * the server — `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` are private env
 * vars and are never inlined into the client bundle. The form only renders the
 * Google button when both are set, which keeps it in step with `lib/auth.ts`
 * (it registers the `google` provider under exactly the same condition) and
 * stops the button from advertising a provider that would answer
 * `PROVIDER_NOT_FOUND`.
 */
export default function SignInPage() {
    const googleEnabled = Boolean(
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    )

    return <SignInForm googleEnabled={googleEnabled} />
}
