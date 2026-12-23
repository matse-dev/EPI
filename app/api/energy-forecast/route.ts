import { NextRequest, NextResponse } from "next/server";

import { getEnergyForecastBaseline } from "@/app/data/demo/services/energyForecastBaselineService";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;

    const getSelected = (key: string): string[] =>
      params
        .getAll(key)
        .map((value) => value.trim())
        .filter(Boolean);

    const regions = getSelected("region");
    const zones = getSelected("zone");
    const feeders = getSelected("feeder");

    const forecasts = await getEnergyForecastBaseline(30, {
      regions,
      zones,
      feeders,
    });

    return NextResponse.json({
      status: "success",

      // Temporary diagnostic information
      receivedFilters: {
        regions,
        zones,
        feeders,
      },

      forecasts,
    });
  } catch (error) {
    console.error("Energy forecast error:", error);

    return NextResponse.json(
      {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to generate energy forecast.",
      },
      { status: 500 }
    );
  }
}