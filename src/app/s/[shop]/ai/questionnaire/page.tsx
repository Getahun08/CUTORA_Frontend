"use client";

import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { aiApi } from "@/lib/api/endpoints";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "sonner";

const schema = z.object({
  hair_type: z.string().min(1, "Required"),
  hair_thickness: z.string().min(1, "Required"),
  desired_length: z.string().min(1, "Required"),
  styling_willingness: z.string().min(1, "Required"),
  has_beard: z.string().min(1, "Required"),
});

type FormValues = z.infer<typeof schema>;

export default function QuestionnairePage() {
  const params = useParams();
  const router = useRouter();
  const shopSlug = params.shop as string;

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormValues) => {
    try {
      const formData = new FormData();
      formData.append("shop", shopSlug);
      formData.append("questionnaire", JSON.stringify(data));

      const session = await aiApi.createSession(formData);
      toast.success("Analysis started!");
      router.push(`/s/${shopSlug}/ai/results/${session.id}`);
    } catch {
      toast.error("Failed to submit questionnaire");
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Hair Questionnaire" />
      <p className="mt-1 text-gray-600">
        Tell us about your hair and preferences to get personalized recommendations.
      </p>

      <Card className="mt-6">
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Select
              label="Hair Type"
              options={[
                { value: "STRAIGHT", label: "Straight" },
                { value: "WAVY", label: "Wavy" },
                { value: "CURLY", label: "Curly" },
                { value: "COILY", label: "Coily" },
              ]}
              placeholder="Select your hair type"
              error={errors.hair_type?.message}
              {...register("hair_type")}
            />

            <Select
              label="Hair Thickness"
              options={[
                { value: "THIN", label: "Thin / Fine" },
                { value: "MEDIUM", label: "Medium" },
                { value: "THICK", label: "Thick" },
              ]}
              placeholder="Select thickness"
              error={errors.hair_thickness?.message}
              {...register("hair_thickness")}
            />

            <Select
              label="Desired Length"
              options={[
                { value: "BUZZ", label: "Buzz / Very Short" },
                { value: "SHORT", label: "Short" },
                { value: "MEDIUM", label: "Medium" },
                { value: "LONG", label: "Long" },
              ]}
              placeholder="Select desired length"
              error={errors.desired_length?.message}
              {...register("desired_length")}
            />

            <Select
              label="Daily Styling Effort"
              options={[
                { value: "NONE", label: "None — wash and go" },
                { value: "LOW", label: "Low — a minute or two" },
                { value: "MEDIUM", label: "Medium — some product and styling" },
                { value: "HIGH", label: "High — full routine" },
              ]}
              placeholder="How much styling effort?"
              error={errors.styling_willingness?.message}
              {...register("styling_willingness")}
            />

            <Select
              label="Beard"
              options={[
                { value: "YES", label: "Yes" },
                { value: "NO", label: "No" },
              ]}
              placeholder="Do you have a beard?"
              error={errors.has_beard?.message}
              {...register("has_beard")}
            />

            <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
              Get Recommendations
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
