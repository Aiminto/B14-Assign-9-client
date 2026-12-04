import Link from "next/link"
import { ArrowRight, Search, ShieldCheck, Sparkles } from "lucide-react"

import { AppImage } from "@/components/image-with-fallback"
import { FadeIn, ScaleIn, Stagger, StaggerItem } from "@/components/motion"
import { ServiceCard } from "@/components/service-card"
import { buttonVariants } from "@/components/ui/button"
import { SERVICE_CATEGORIES } from "@/lib/constants"
import { publicQuery } from "@/lib/api"
import type { Service } from "@/lib/types"

/**
 * Photography cropped from the reference screenshots the client supplied.
 * They live in `public/gallery` and are referenced by path so `next/image`
 * can optimise them at request time.
 */
const HERO_STRIP = [
  {
    src: "/gallery/hero-rings.png",
    alt: "Wedding invitation with gold bands",
    w: 138,
    h: 133,
  },
  {
    src: "/gallery/hero-bouquet.png",
    alt: "Engagement ring resting on white orchids",
    w: 140,
    h: 190,
  },
  {
    src: "/gallery/hero-arch.png",
    alt: "Newlyweds beneath a floral ceremony arch",
    w: 188,
    h: 345,
  },
] as const

const GALLERY = [
  {
    src: "/gallery/gallery-1.png",
    alt: "Bride and groom portrait in soft light",
  },
  {
    src: "/gallery/gallery-2.png",
    alt: "Wedding party gathered after the ceremony",
  },
  {
    src: "/gallery/gallery-3.png",
    alt: "Engagement ring set on white orchids",
  },
  {
    src: "/gallery/gallery-4.png",
    alt: "Couple walking hand in hand outdoors",
  },
  { src: "/gallery/gallery-5.png", alt: "Bride holding a cascading bouquet" },
] as const

const JOURNAL = [
  {
    image: "/gallery/story-1.png",
    tag: "Florals",
    title: "Choosing blooms that survive a full day",
    excerpt:
      "How to match your bouquet and arch flowers to the season without blowing the budget.",
  },
  {
    image: "/gallery/story-2.png",
    tag: "Attire",
    title: "Fitting the dress around your venue",
    excerpt:
      "Silhouette, train length and fabric — what actually matters when the room is small.",
  },
  {
    image: "/gallery/story-3.png",
    tag: "Photography",
    title: "A shot list your photographer will thank you for",
    excerpt:
      "The twenty frames couples always wish they had asked for, from getting ready to last dance.",
  },
] as const

/**
 * Home page — banner, featured services, categories, benefits and a short
 * "how it works" explainer.
 *
 * Data is fetched on the server so the first paint already has content.
 */
export default async function HomePage() {
  let featured: Service[] = []
  let failedToLoad = false

  try {
    const data = await publicQuery<{ services: Service[] }>("/services", {
      limit: 6,
    })
    featured = data.services ?? []
  } catch {
    failedToLoad = true
  }

  return (
    <>
      {/* ------------------------------------------------------------ hero */}
      <section className="relative isolate overflow-hidden">
        <div
          className="absolute inset-0 -z-10 bg-cover bg-center"
          style={{ backgroundImage: "url(/hero.png)" }}
          aria-hidden
        />
        <div
          className="absolute inset-0 -z-10 bg-linear-to-r from-background via-background/85 to-background/40"
          aria-hidden
        />

        <div className="mx-auto max-w-7xl px-4 pt-20 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:pt-36 lg:pb-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <FadeIn className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-background/80 px-3 py-1 text-xs font-medium text-primary backdrop-blur">
                <Sparkles className="size-3.5" aria-hidden />
                The wedding marketplace couples actually finish planning on
              </span>

              <h1 className="mt-6 font-heading text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                Find the vendors who will make your{" "}
                <span className="text-primary">big day</span> unforgettable.
              </h1>

              <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
                Browse verified photographers, venues, caterers, stylists and
                more — compare prices, check availability and book with
                confidence all in one place.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/browse-services"
                  className={buttonVariants({ size: "lg" })}
                >
                  Explore Wedding Services
                  <ArrowRight />
                </Link>
                <Link
                  href="/sign-up?role=vendor"
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  Become a Vendor
                </Link>
              </div>

              <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-border pt-6">
                {[
                  { value: "6", label: "Service categories" },
                  { value: "Verified", label: "Vendors only" },
                  { value: "Free", label: "To get started" },
                ].map((item) => (
                  <div key={item.label}>
                    <dt className="sr-only">{item.label}</dt>
                    <dd className="font-heading text-xl font-semibold text-primary sm:text-2xl">
                      {item.value}
                    </dd>
                    <dd className="mt-1 text-xs text-muted-foreground sm:text-sm">
                      {item.label}
                    </dd>
                  </div>
                ))}
              </dl>
            </FadeIn>

            {/* ------------------------------------ image 1: hero portrait */}
            <FadeIn delay={0.15} className="relative">
              <div className="relative mx-auto aspect-4/5 w-full max-w-sm overflow-hidden rounded-[2.5rem] bg-muted shadow-2xl ring-1 shadow-primary/15 ring-foreground/10 sm:max-w-md lg:max-w-lg">
                <AppImage
                  fill
                  priority
                  src="/gallery/hero-couple.png"
                  alt="Newlyweds embracing beneath a floral arch"
                  sizes="(max-width: 1024px) 80vw, 40vw"
                />
              </div>
            </FadeIn>
          </div>

          {/* ------------------------------ image 2: strip below the hero */}
          <FadeIn delay={0.1} className="mt-14">
            <div className="flex items-end justify-center gap-3 overflow-hidden sm:gap-4">
              {HERO_STRIP.map((photo) => (
                <div
                  key={photo.src}
                  className="relative h-28 shrink-0 overflow-hidden rounded-xl bg-muted shadow-lg ring-1 shadow-primary/5 ring-foreground/10 sm:h-44 lg:h-64"
                >
                  <AppImage
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.w}
                    height={photo.h}
                    className="h-full w-auto"
                  />
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ------------------------------------------------------- featured */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <FadeIn className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Handpicked for you
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">
              Featured Wedding Services
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
              Approved, active listings from vendors our couples love.
            </p>
          </div>
          <Link
            href="/browse-services"
            className={buttonVariants({ variant: "outline" })}
          >
            View all services
            <ArrowRight />
          </Link>
        </FadeIn>

        <div className="mt-8">
          {failedToLoad ? (
            <div className="rounded-2xl border border-dashed bg-card/60 px-6 py-12 text-center text-sm text-muted-foreground">
              We couldn&apos;t reach the marketplace right now. Please refresh
              in a moment.
            </div>
          ) : featured.length === 0 ? (
            <div className="rounded-2xl border border-dashed bg-card/60 px-6 py-12 text-center text-sm text-muted-foreground">
              No services have been published yet — check back soon.
            </div>
          ) : (
            <Stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((service) => (
                <StaggerItem key={service.id}>
                  <ServiceCard service={service} />
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </div>
      </section>

      {/* --------------------------------------------------------- gallery */}
      <section className="border-t border-border bg-sage-soft/50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <FadeIn className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Real weddings
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">
              Moments from days we helped plan
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Ceremonies, portraits and quiet details — captured by the
              photographers listed on WedPlan.
            </p>
          </FadeIn>

          <Stagger className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
            {GALLERY.map((photo) => (
              <StaggerItem key={photo.src}>
                <div className="relative aspect-3/4 overflow-hidden rounded-2xl bg-muted ring-1 ring-foreground/10">
                  <AppImage
                    fill
                    src={photo.src}
                    alt={photo.alt}
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  />
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ------------------------------------------------------ categories */}
      <section className="bg-sage-soft/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <FadeIn className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Explore by category
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">
              Wedding Service Categories
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Start with the category you&apos;re planning for and narrow it
              down from there.
            </p>
          </FadeIn>

          <Stagger className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_CATEGORIES.map((category) => (
              <StaggerItem key={category.value}>
                <Link
                  href={`/browse-services?category=${encodeURIComponent(category.value)}`}
                  className="group relative block overflow-hidden rounded-2xl ring-1 ring-foreground/10 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={category.image}
                    alt=""
                    className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-foreground/85 via-foreground/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-heading text-lg font-semibold text-background">
                      {category.label}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-sm text-background/80">
                      {category.blurb}
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ----------------------------------------------------------- why */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <FadeIn className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Why choose WedPlan?
          </p>
          <h2 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">
            Planning a wedding is hard. Finding help shouldn&apos;t be.
          </h2>
        </FadeIn>

        <Stagger className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Verified vendors",
              body: "Every listing is reviewed by our team before it goes live, so you only see vendors who are genuinely available for your date.",
            },
            {
              icon: Search,
              title: "Search that actually works",
              body: "Filter by category, location, name and price — then sort ascending or descending to fit your budget in a couple of clicks.",
            },
            {
              icon: Sparkles,
              title: "One request, zero chasing",
              body: "Send a booking request with your date and venue, then track its status from pending to accepted right inside your dashboard.",
            },
          ].map((benefit) => (
            <StaggerItem key={benefit.title}>
              <div className="h-full rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
                <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground">
                  <benefit.icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-heading text-lg font-semibold">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {benefit.body}
                </p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* -------------------------------------------------------- journal */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <FadeIn className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                The journal
              </p>
              <h2 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">
                Our latest wedding notes
              </h2>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
                Short, practical reads from vendors who work weddings every
                weekend.
              </p>
            </div>
          </FadeIn>

          <Stagger className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {JOURNAL.map((post) => (
              <StaggerItem key={post.title}>
                <article className="group h-full overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10">
                  <div className="relative aspect-16/10 overflow-hidden bg-muted">
                    <AppImage
                      fill
                      src={post.image}
                      alt=""
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
                      {post.tag}
                    </p>
                    <h3 className="mt-2 font-heading text-lg leading-snug font-semibold">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {post.excerpt}
                    </p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ------------------------------------------------ how it works */}
      <section className="border-t border-border bg-lavender-soft/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <FadeIn className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              How WedPlan works
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">
              From search to booked in three steps
            </h2>
          </FadeIn>

          <Stagger className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Browse & compare",
                body: "Search approved services by category, location and price to build a shortlist you love.",
              },
              {
                step: "02",
                title: "Send a request",
                body: "Share your event date, venue and a short message so the vendor knows exactly what you need.",
              },
              {
                step: "03",
                title: "Track the reply",
                body: "Watch the request move from pending to accepted or rejected, and cancel while it's still pending.",
              },
            ].map((item) => (
              <StaggerItem key={item.step}>
                <div className="relative h-full rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
                  <span className="font-heading text-3xl font-semibold text-primary/30">
                    {item.step}
                  </span>
                  <h3 className="mt-3 font-heading text-lg font-semibold">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {item.body}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>

          <ScaleIn className="mt-10 flex justify-center">
            <Link
              href="/browse-services"
              className={buttonVariants({ size: "lg" })}
            >
              Start exploring services
              <ArrowRight />
            </Link>
          </ScaleIn>
        </div>
      </section>
    </>
  )
}
