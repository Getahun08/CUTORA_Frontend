import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      {/* One soft light source, consistent with the landing hero. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-gold/[0.07] blur-[120px]"
      />
      <Link href="/" aria-label="CUTORA home" className="relative mb-8">
        <Logo variant="full" size="lg" />
      </Link>
      <main className="relative w-full max-w-md">{children}</main>
      <p className="relative mt-8 text-xs text-faint">
        &copy; {new Date().getFullYear()} CUTORA
      </p>
    </div>
  );
}
