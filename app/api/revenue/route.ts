import { NextResponse } from "next/server";
import { loadRevenue } from "@/app/data/demo/loaders/revenueLoader";

export async function GET() {
  const revenue = await loadRevenue();

  return NextResponse.json(revenue);
}