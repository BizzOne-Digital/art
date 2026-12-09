import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import {
  getPricing,
  getPrograms,
  getServices,
  getSettings,
  getTestimonials,
  replacePricing,
  replacePrograms,
  replaceServices,
  replaceTestimonials,
  updateSettings,
} from "@/lib/data";
import type {
  PricingPlan,
  Service,
  SiteSettings,
  Testimonial,
  TrainingProgram,
} from "@/lib/types";

export const runtime = "nodejs";

/** Admin-only: save site settings, pricing, services, programs and testimonials. */
export async function PUT(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  if (body.settings) await updateSettings(body.settings as Partial<SiteSettings>);
  if (body.pricing) await replacePricing(body.pricing as PricingPlan[]);
  if (body.services) await replaceServices(body.services as Service[]);
  if (body.programs) await replacePrograms(body.programs as TrainingProgram[]);
  if (body.testimonials) await replaceTestimonials(body.testimonials as Testimonial[]);

  return NextResponse.json({
    settings: await getSettings(),
    pricing: await getPricing(),
    services: await getServices(),
    programs: await getPrograms(),
    testimonials: await getTestimonials(),
  });
}
