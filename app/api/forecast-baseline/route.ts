import { NextResponse } from "next/server";

import { getEnergyForecastBaseline } from "@/app/data/demo/services/energyForecastBaselineService";

export async function GET() {
  try {
    const forecasts = await getEnergyForecastBaseline(30);

    return NextResponse.json({
      status: "success",
      method: "7-Day Moving Average",
      forecastDays: forecasts.length,
      forecasts,
    });
  } catch (error) {
    console.error("Forecast baseline error:", error);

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