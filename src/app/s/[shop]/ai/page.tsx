"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { aiApi } from "@/lib/api/endpoints";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand-assets";
import { toast } from "sonner";
import {
  SparklesIcon,
  CameraIcon,
  ShieldCheckIcon,
  TrashIcon,
  ClipboardDocumentListIcon,
} from "@heroicons/react/24/outline";

/* The three things a reasonable person wants to know before pointing a
   camera at their face: what is measured, what happens to it, and how to
   undo it. Stated plainly, not buried in a policy link. */
const assurances = [
  {
    icon: CameraIcon,
    title: "What we measure",
    body: "Three photos — front, left and right. We measure proportions: face length and width, jaw angle, cheekbone position. No identity recognition, no matching against anyone else.",
  },
  {
    icon: ShieldCheckIcon,
    title: "What happens to the photos",
    body: "They are stored privately and deleted once the analysis finishes. You can choose to keep them for up to 30 days. Nobody else — including your barber — can see them.",
  },
  {
    icon: TrashIcon,
    title: "You stay in control",
    body: "Delete the analysis, the photos and the results whenever you like from your account, and withdraw consent at any point.",
  },
];

const stages = ["Capture", "Questionnaire", "Analysis", "Your styles"];

export default function AILandingPage() {
  const params = useParams();
  const router = useRouter();
  const shopSlug = params.shop as string;
  const { isAuthenticated } = useAuth();
  const [consenting, setConsenting] = useState(false);

  const handleConsent = async () => {
    if (!isAuthenticated) {
      router.push(`/auth/login?next=/s/${shopSlug}/ai`);
      return;
    }
    setConsenting(true);
    try {
      await aiApi.createConsent("FACE_ANALYSIS", "1.0");
      router.push(`/s/${shopSlug}/ai/capture`);
    } catch {
      toast.error("Could not record your consent. Please try again.");
    } finally {
      setConsenting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      {/* Hero */}
      <div className="relative isolate overflow-hidden rounded-feature border border-line bg-surface px-6 py-12 text-center">
        <div aria-hidden className="rule-gold absolute inset-x-0 top-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 h-56 w-96 -translate-x-1/2 rounded-full bg-gold/[0.08] blur-[90px]"
        />
        <div className="relative">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-primary-50 ring-1 ring-gold-dim/40">
            <SparklesIcon className="size-7 text-gold" />
          </span>
          <h1 className="mt-5 text-h1 font-semibold text-ivory">Find your perfect hairstyle</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            A short guided scan reads your face shape and proportions, then
            matches them against this shop&apos;s catalogue.
          </p>

          {/* The three shots we ask for, so expectations are set before the
              camera opens. */}
          <div className="mt-8 flex items-end justify-center gap-3">
            {(["front", "left", "right"] as const).map((view) => (
              <figure key={view} className="w-20 sm:w-24">
                <div className="overflow-hidden rounded-card border border-line bg-elevated">
                  <img
                    src={BRAND.aiExamples[view]}
                    alt={`Example ${view} capture`}
                    loading="lazy"
                    className="aspect-[3/4] w-full object-cover"
                  />
                </div>
                <figcaption className="mt-1.5 text-[0.6875rem] capitalize text-faint">
                  {view}
                </figcaption>
              </figure>
            ))}
          </div>

          {/* What the journey looks like, before it starts. */}
          <ol className="mt-8 flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-xs">
            {stages.map((stage, i) => (
              <li key={stage} className="flex items-center gap-2">
                <span className="rounded-full bg-elevated px-3 py-1.5 font-medium text-muted ring-1 ring-line-strong">
                  {stage}
                </span>
                {i < stages.length - 1 && (
                  <span aria-hidden className="text-line-strong">
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Consent detail */}
      <div className="mt-8 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
        {assurances.map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex items-start gap-4 p-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-elevated">
              <Icon className="size-[1.125rem] text-gold" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-ivory">{title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 space-y-3">
        <Button size="lg" fullWidth onClick={handleConsent} loading={consenting}>
          {!consenting && <CameraIcon />}
          I agree — start the camera
        </Button>
        <Button
          size="lg"
          variant="outline"
          fullWidth
          onClick={() =>
            router.push(
              isAuthenticated
                ? `/s/${shopSlug}/ai/questionnaire`
                : `/auth/login?next=/s/${shopSlug}/ai/questionnaire`,
            )
          }
        >
          <ClipboardDocumentListIcon />
          Skip the camera — answer questions
        </Button>
        <p className="pt-1 text-center text-xs text-faint">
          Agreeing records your consent for face analysis. No photo is taken until
          you press the shutter.
        </p>
      </div>
    </div>
  );
}
