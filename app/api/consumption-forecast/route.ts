import { NextRequest, NextResponse } from "next/server";

import { getEnergyConsumptionForecastBaseline } from "@/app/data/demo/services/energyConsumptionForecastBaselineService";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;

    const getSelected = (key: string): string[] =>
      params
        .getAll(key)
        .map((value) => value.trim())
        .filter(Boolean);

    const forecasts =
      await getEnergyConsumptionForecastBaseline(30, {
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
    console.error("Consumption forecast error:", error);

    return NextResponse.json(
      {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to generate consumption forecast.",
      },
      { status: 500 }
    );
  }
}