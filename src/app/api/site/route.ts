import { NextResponse } from "next/server";
import {
  getPricing,
  getPrograms,
  getServices,
  getSettings,
  getTestimonials,
} from "@/lib/data";

export async function GET() {
  return NextResponse.json({
    settings: await getSettings(),
    pricing: await getPricing(),
    services: await getServices(),
    programs: await getPrograms(),
    testimonials: await getTestimonials(),
  });
}
