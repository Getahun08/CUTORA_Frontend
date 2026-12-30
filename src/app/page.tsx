import Link from "next/link";
import {
  SparklesIcon,
  ScissorsIcon,
  CalendarDaysIcon,
  QrCodeIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  ArrowRightIcon,
  StarIcon,
} from "@heroicons/react/24/outline";
import { Logo } from "@/components/ui/logo";
import { AuthNav } from "@/components/ui/auth-nav";

const pillars = [
  { icon: ScissorsIcon, label: "AI Style\nRecommendation" },
  { icon: CalendarDaysIcon, label: "Online\nReservation" },
  { icon: ShieldCheckIcon, label: "Privacy\nFirst" },
  { icon: StarIcon, label: "Premium\nExperience" },
];

const features = [
  {
    icon: QrCodeIcon,
    title: "Scan & Browse",
    description:
      "Scan the code on the mirror and the shop's full catalogue opens on your phone — no app, no queue for the style book.",
  },
  {
    icon: SparklesIcon,
    title: "AI Recommendations",
    description:
      "Three photos and a few questions. CUTORA reads your face shape and proportions, then suggests cuts that genuinely suit you.",
  },
  {
    icon: CalendarDaysIcon,
    title: "Book in Minutes",
    description:
      "Pick the style, the barber and the slot. Your barber sees the reference image before you sit down.",
  },
  {
    icon: ScissorsIcon,
    title: "Barber Dashboard",
    description:
      "Incoming orders with reference photos and notes, today's schedule and the full day's queue in one view.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Privacy by Default",
    description:
      "Face photos are deleted after analysis unless you choose otherwise. Export or erase your data at any time.",
  },
  {
    icon: UserGroupIcon,
    title: "Run the Whole Shop",
    description:
      "Catalogue, team, opening hours, services, QR codes and analytics — the operational side, handled.",
  },
];

const steps = [
  {
    n: "01",
    title: "Scan the code",
    description: "Every CUTORA shop has a QR code at the chair. One scan opens their catalogue.",
  },
  {
    n: "02",
    title: "Find your style",
    description: "Browse by length, upkeep and hair type — or let the AI narrow it down for you.",
  },
  {
    n: "03",
    title: "Sit down ready",
    description: "Confirm the cut and add notes. Your barber has the reference before you arrive.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* ── Navigation ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-line/80 bg-canvas/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="CUTORA home" className="shrink-0">
            <Logo variant="full" size="md" />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {[
              ["Styles", "#features"],
              ["How it works", "#how-it-works"],
              ["For barbers", "#for-barbers"],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="rounded-control px-3 py-2 text-sm text-muted transition-colors hover:bg-surface hover:text-ivory"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <AuthNav />
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ── Hero ─────────────────────────────────────────────────── */}
        <section className="relative isolate overflow-hidden border-b border-line">
          {/* A single warm glow behind the headline. One light source, not a
              field of glowing boxes. */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-40 left-1/2 h-[32rem] w-[64rem] -translate-x-1/2 rounded-full bg-gold/[0.07] blur-[140px]"
          />

          <div className="mx-auto max-w-7xl px-4 pb-20 pt-20 sm:px-6 lg:px-8 lg:pb-28 lg:pt-28">
            <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">
              {/* Copy */}
              <div className="relative max-w-xl">
                <p className="eyebrow">Premium digital barber studio</p>

                <h1 className="mt-5 text-[2.75rem] font-bold leading-[1.03] tracking-[-0.035em] text-ivory sm:text-6xl">
                  Your Style.
                  <br />
                  <span className="text-gold">Your Identity.</span>
                </h1>

                <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
                  CUTORA replaces the printed wall of hairstyles with a
                  personalised phone experience — the right cut for your face,
                  booked with your barber in minutes.
                </p>

                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/auth/signup"
                    className="group inline-flex h-12 items-center justify-center gap-2 rounded-control bg-gold px-7 text-[0.9375rem] font-medium text-ink shadow-gold transition-colors hover:bg-gold-light"
                  >
                    Explore Styles
                    <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                  <a
                    href="#how-it-works"
                    className="inline-flex h-12 items-center justify-center rounded-control px-7 text-[0.9375rem] font-medium text-ivory ring-1 ring-line-strong transition-colors hover:bg-surface hover:ring-gold-dim/60"
                  >
                    How it works
                  </a>
                </div>
              </div>

              {/* Portrait placeholder. Deliberately not a stock photo: the
                  shop's own imagery belongs here, and a tasteful frame beats
                  a generic face. */}
              <div className="relative">
                <div className="relative aspect-[4/5] overflow-hidden rounded-feature border border-line bg-gradient-to-br from-surface via-elevated to-surface sm:aspect-[5/5] lg:aspect-[4/5]">
                  <div
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent"
                  />
                  <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                    <ScissorsIcon className="size-10 text-gold-dim" />
                    <p className="max-w-[18rem] text-sm leading-relaxed text-faint">
                      Shop photography appears here. Upload a hero image in
                      Shop&nbsp;Settings, or a style from the catalogue is used.
                    </p>
                  </div>
                  {/* Corner brackets, echoing the AI capture frame. */}
                  {[
                    "left-5 top-5 border-l-2 border-t-2",
                    "right-5 top-5 border-r-2 border-t-2",
                    "bottom-5 left-5 border-b-2 border-l-2",
                    "bottom-5 right-5 border-b-2 border-r-2",
                  ].map((pos) => (
                    <span key={pos} aria-hidden className={`absolute size-7 border-gold/35 ${pos}`} />
                  ))}
                </div>
              </div>
            </div>

            {/* Pillar strip */}
            <ul className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line lg:grid-cols-4">
              {pillars.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-3.5 bg-surface px-5 py-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-50 ring-1 ring-gold-dim/30">
                    <Icon className="size-[1.125rem] text-gold" />
                  </span>
                  <span className="whitespace-pre-line text-[0.8125rem] font-medium leading-snug text-ivory">
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Features ─────────────────────────────────────────────── */}
        <section id="features" className="border-b border-line py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="eyebrow">The platform</p>
              <h2 className="mt-4 text-h1 font-semibold text-ivory">
                Everything a modern shop needs
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                From the QR code at the chair to the analytics at the end of the
                month — one system for customers and the people cutting.
              </p>
            </div>

            <div className="mt-14 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, description }) => (
                <article
                  key={title}
                  className="group bg-surface p-7 transition-colors duration-200 hover:bg-elevated"
                >
                  <span className="inline-flex size-11 items-center justify-center rounded-card bg-primary-50 ring-1 ring-gold-dim/25 transition-colors group-hover:ring-gold-dim/60">
                    <Icon className="size-5 text-gold" />
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-ivory">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── How it works ─────────────────────────────────────────── */}
        <section id="how-it-works" className="border-b border-line bg-sunken py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="eyebrow">For customers</p>
              <h2 className="mt-4 text-h1 font-semibold text-ivory">Three steps to the chair</h2>
            </div>

            <ol className="mt-14 grid gap-10 md:grid-cols-3">
              {steps.map(({ n, title, description }) => (
                <li key={n} className="relative border-t border-line pt-7">
                  <span
                    aria-hidden
                    className="absolute -top-px left-0 h-px w-12 bg-gold"
                  />
                  <span className="font-mono text-[0.8125rem] font-semibold tracking-widest text-gold">
                    {n}
                  </span>
                  <h3 className="mt-4 text-h3 font-semibold text-ivory">{title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── For barbers ──────────────────────────────────────────── */}
        <section id="for-barbers" className="border-b border-line py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div className="max-w-xl">
              <p className="eyebrow">For barbers &amp; shop owners</p>
              <h2 className="mt-4 text-h1 font-semibold text-ivory">
                Less explaining. More cutting.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-muted">
                Customers arrive knowing what they want, with a reference image
                already attached to the booking. You keep the catalogue, the
                team and the schedule in one place.
              </p>
              <ul className="mt-8 space-y-3.5">
                {[
                  "Orders arrive with the reference photo and the customer's notes",
                  "Per-barber availability, time off and shop opening hours",
                  "QR codes per chair, with scan statistics",
                  "Your own catalogue, or start from the shared style library",
                ].map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-relaxed text-muted">
                    <span
                      aria-hidden
                      className="mt-[0.4375rem] size-1.5 shrink-0 rounded-full bg-gold"
                    />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/auth/signup"
                className="group mt-9 inline-flex h-11 items-center gap-2 rounded-control px-5 text-sm font-medium text-gold ring-1 ring-gold-dim/60 transition-colors hover:bg-primary-50"
              >
                Set up your shop
                <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>

            {/* Dashboard sketch — structure, not a fake screenshot. */}
            <div className="rounded-feature border border-line bg-surface p-6 shadow-raised">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <p className="text-sm font-medium text-ivory">Today</p>
                <span className="text-xs text-faint">Kings Cut · Bole</span>
              </div>
              <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-card border border-line bg-line">
                {[
                  ["Pending", "3"],
                  ["In progress", "1"],
                  ["Completed", "4"],
                ].map(([label, value]) => (
                  <div key={label} className="bg-elevated px-4 py-5">
                    <dt className="text-[0.6875rem] uppercase tracking-wider text-faint">
                      {label}
                    </dt>
                    <dd className="mt-1.5 text-stat font-semibold text-ivory">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 space-y-2.5">
                {[
                  ["09:00", "Full Grooming Package", "Checked in"],
                  ["11:30", "Haircut + Beard", "Confirmed"],
                  ["14:00", "Classic Side Part", "Confirmed"],
                ].map(([time, service, status]) => (
                  <div
                    key={time}
                    className="flex items-center justify-between gap-3 rounded-control bg-elevated px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="font-mono text-xs text-gold">{time}</span>
                      <span className="truncate text-sm text-bright">{service}</span>
                    </div>
                    <span className="shrink-0 text-[0.6875rem] text-faint">{status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Closing CTA ──────────────────────────────────────────── */}
        <section className="relative isolate overflow-hidden py-24">
          <div aria-hidden className="rule-gold absolute inset-x-0 top-0" />
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-80 w-[48rem] -translate-x-1/2 rounded-full bg-gold/[0.06] blur-[120px]"
          />
          <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
            <h2 className="text-h1 font-semibold text-ivory">
              Ready to transform your shop?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted">
              Join CUTORA and give your customers a styling experience that
              matches the quality of your work.
            </p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/auth/signup"
                className="inline-flex h-12 items-center justify-center rounded-control bg-gold px-8 text-[0.9375rem] font-medium text-ink shadow-gold transition-colors hover:bg-gold-light"
              >
                Get started
              </Link>
              <Link
                href="/auth/login"
                className="inline-flex h-12 items-center justify-center rounded-control px-8 text-[0.9375rem] font-medium text-ivory ring-1 ring-line-strong transition-colors hover:bg-surface"
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer className="border-t border-line bg-sunken">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <Logo variant="full" size="sm" />
          <p className="text-xs text-faint">
            &copy; {new Date().getFullYear()} CUTORA. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
