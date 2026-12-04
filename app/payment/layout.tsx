import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

/**
 * Layout for the checkout flow (`/payment`, `/payment/booking`).
 *
 * These routes sit outside the `(marketing)` group, so they declare their own
 * header and footer here to match the rest of the public site.
 */
export default function PaymentLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
