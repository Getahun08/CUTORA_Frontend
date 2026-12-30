import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { AuthNav } from "@/components/ui/auth-nav";
import {
  SparklesIcon,
  ScissorsIcon,
  CalendarDaysIcon,
  QrCodeIcon,
  ShieldCheckIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";

const features = [
  { icon: QrCodeIcon, title: "Scan & Browse", description: "Scan a QR code at your barber shop to instantly browse their full catalog of styles on your phone." },
  { icon: SparklesIcon, title: "AI Recommendations", description: "Get personalized hairstyle suggestions based on your face shape, hair type, and preferences." },
  { icon: CalendarDaysIcon, title: "Easy Booking", description: "Pick your style, choose your barber, and book an appointment — all in under 3 minutes." },
  { icon: ScissorsIcon, title: "Barber Dashboard", description: "Barbers see incoming orders with reference images and instructions in real time." },
  { icon: ShieldCheckIcon, title: "Privacy First", description: "Face photos are deleted after analysis by default. You control your data at every step." },
  { icon: UserGroupIcon, title: "Shop Management", description: "Full admin tools for shop owners: catalog, team, hours, analytics, and QR codes." },
];

const steps = [
  { step: "1", title: "Scan QR Code", description: "Walk into any CUTORA-enabled shop and scan the QR code displayed." },
  { step: "2", title: "Find Your Style", description: "Browse the catalog or let AI recommend styles that suit you." },
  { step: "3", title: "Confirm & Sit Down", description: "Choose your style, add instructions, and your barber gets notified instantly." },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link href="/" aria-label="CUTORA home">
            <Logo variant="full" size="md" />
          </Link>
          <nav className="flex items-center gap-6">
            <AuthNav />
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-line bg-canvas py-20">
          <div className="pointer-events-none absolute left-1/2 top-0 h-[28rem] w-[48rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-[120px]" />
          <div className="relative mx-auto max-w-7xl px-4 text-center">
            <h1 className="text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl">
              Your Style.{" "}
              <span className="text-gold">Your Identity.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
              CUTORA replaces the printed wall of hairstyles with a personalized phone experience.
              Find the perfect cut, powered by AI and your barber&apos;s expertise.
            </p>
            <div className="mt-10 flex justify-center gap-4">
              <Link
                href="/auth/signup"
                className="rounded-lg bg-primary-600 px-8 py-3 text-base font-medium text-ink shadow-sm hover:bg-primary-700"
              >
                Sign Up Free
              </Link>
              <Link
                href="#how-it-works"
                className="rounded-lg border border-gold-dim px-8 py-3 text-base font-medium text-gold transition-colors hover:bg-primary-50"
              >
                How It Works
              </Link>
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4">
            <h2 className="text-center text-3xl font-bold text-gray-900">Everything you need</h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-gray-600">
              From QR scanning to AI recommendations, CUTORA connects customers and barbers seamlessly.
            </p>
            <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => (
                <div key={f.title} className="group rounded-xl border border-line bg-surface p-6 transition-colors duration-200 hover:border-gold-dim">
                  <f.icon className="h-8 w-8 text-gold" />
                  <h3 className="mt-4 text-lg font-semibold text-gray-900">{f.title}</h3>
                  <p className="mt-2 text-sm text-gray-600">{f.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-y border-line bg-surface py-20">
          <div className="mx-auto max-w-7xl px-4">
            <h2 className="text-center text-3xl font-bold text-gray-900">How it works</h2>
            <div className="mt-16 grid gap-12 md:grid-cols-3">
              {steps.map((s) => (
                <div key={s.step} className="text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold-dim bg-primary-50 text-xl font-bold text-gold">
                    {s.step}
                  </div>
                  <h3 className="mt-6 text-lg font-semibold text-gray-900">{s.title}</h3>
                  <p className="mt-2 text-sm text-gray-600">{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden bg-canvas py-16">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />
          <div className="relative mx-auto max-w-7xl px-4 text-center">
            <h2 className="text-3xl font-bold text-gray-900">Ready to transform your shop?</h2>
            <p className="mt-4 text-lg text-gray-500">
              Join CUTORA today and give your customers a modern styling experience.
            </p>
            <Link
              href="/auth/signup"
              className="mt-8 inline-block rounded-lg bg-gold px-8 py-3 text-base font-medium text-ink transition-colors hover:bg-primary-700"
            >
              Get Started
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-canvas py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} CUTORA. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
