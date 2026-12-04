import Link from "next/link"
import { Gem, Mail, MapPin, Phone } from "lucide-react"

import { FOOTER_CONTACT, FOOTER_NAV_LINKS, FOOTER_SOCIALS } from "@/lib/constants"

/**
 * Site footer for every public page.
 *
 * Self-contained on purpose: it only depends on `next/link`, `lucide-react`
 * and `lib/constants`, so it keeps rendering even while other shared
 * components are being rebuilt.
 *
 * Sections: brand + short description, navigation links, contact details,
 * social links, copyright.
 */
export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-background/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Brand + short description */}
        <div className="max-w-xs">
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 outline-none"
            aria-label="WedPlan home"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:-rotate-6">
              <Gem className="size-5" aria-hidden />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-heading text-xl font-semibold tracking-tight text-foreground">
                WedPlan
              </span>
              <span className="mt-0.5 text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                Wedding Marketplace
              </span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            WedPlan brings couples and trusted wedding vendors together —
            venues, photographers, decorators, caterers and more, all in one
            place.
          </p>
        </div>

        {/* Important navigation links */}
        <nav aria-label="Footer">
          <h3 className="text-sm font-semibold text-foreground uppercase">
            Explore
          </h3>
          <ul className="mt-4 space-y-2.5">
            {FOOTER_NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact information */}
        <div>
          <h3 className="text-sm font-semibold text-foreground uppercase">
            Contact
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex gap-2.5">
              <MapPin
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden
              />
              <span>
                {FOOTER_CONTACT.address}
                <br />
                {FOOTER_CONTACT.city}
              </span>
            </li>
            <li className="flex gap-2.5">
              <Phone
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden
              />
              <a
                href={`tel:${FOOTER_CONTACT.phone.replace(/[^+\d]/g, "")}`}
                className="transition-colors hover:text-primary"
              >
                {FOOTER_CONTACT.phone}
              </a>
            </li>
            <li className="flex gap-2.5">
              <Mail
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden
              />
              <a
                href={`mailto:${FOOTER_CONTACT.email}`}
                className="transition-colors hover:text-primary"
              >
                {FOOTER_CONTACT.email}
              </a>
            </li>
          </ul>
        </div>

        {/* Social media links */}
        <div>
          <h3 className="text-sm font-semibold text-foreground uppercase">
            Follow us
          </h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {FOOTER_SOCIALS.map((social) => (
              <li key={social.href}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>
            © {new Date().getFullYear()} WedPlan. All rights reserved.
          </p>
          <p>Wedding planning, simplified.</p>
        </div>
      </div>
    </footer>
  )
}
