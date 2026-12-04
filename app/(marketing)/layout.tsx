import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

/**
 * Layout for every public page: sticky site header, the page itself, and the
 * site footer.
 */
export default function MarketingLayout({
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
