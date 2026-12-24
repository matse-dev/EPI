import { NextResponse } from "next/server";

import { getGeographicEnergyVariance } from "@/app/data/demo/services/geographicEnergyVarianceService";

export async function GET() {
  try {
    const data = await getGeographicEnergyVariance();

    return NextResponse.json(data);
  } catch (error) {
    console.error(
      "[EPI] Geographic Energy Variance API error:",
      error
    );

    return NextResponse.json(
      {
        error: "Failed to load geographic energy variance data.",
      },
      { status: 500 }
    );
  }
}