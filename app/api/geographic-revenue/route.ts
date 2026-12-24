import { NextResponse } from "next/server";

import { getGeographicRevenue } from "@/app/data/demo/services/geographicRevenueService";

export async function GET() {
  try {
    const data = await getGeographicRevenue();

    return NextResponse.json(data);
  } catch (error) {
    console.error(
      "[EPI] Geographic Revenue API error:",
      error
    );

    return NextResponse.json(
      {
        error: "Failed to load geographic revenue data.",
      },
      { status: 500 }
    );
  }
}