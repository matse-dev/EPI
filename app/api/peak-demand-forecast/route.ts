import { NextRequest, NextResponse } from "next/server";

import { getPeakDemandForecast } from "@/app/data/demo/services/peakDemandForecastService";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;

    const getSelected = (key: string): string[] =>
      params
        .getAll(key)
        .map((value) => value.trim())
        .filter(Boolean);

    const forecasts = await getPeakDemandForecast(30, {
      regions: getSelected("region"),
      zones: getSelected("zone"),
      transformers: getSelected("transformer"),
      meters: getSelected("meter"),
    });

    return NextResponse.json({
      status: "success",
      forecasts,
    });
  } catch (error) {
    console.error("Peak demand forecast error:", error);

    return NextResponse.json(
      {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to generate peak demand forecast.",
      },
      { status: 500 }
    );
  }
}