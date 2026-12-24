import { NextResponse } from "next/server";

import { getGeographicConsumption } from "@/app/data/demo/services/geographicConsumptionService";

export async function GET() {
  try {
    const data = await getGeographicConsumption();

    return NextResponse.json(data);
  } catch (error) {
    console.error(
      "[EPI] Geographic Consumption API error:",
      error
    );

    return NextResponse.json(
      {
        error: "Failed to load geographic consumption data.",
      },
      { status: 500 }
    );
  }
}