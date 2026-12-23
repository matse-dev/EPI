import { NextRequest, NextResponse } from "next/server";

import {
  getEnergyDeliveredForecastVsActual,
  getEnergyConsumptionForecastVsActual,
} from "@/app/data/demo/services/forecastVsActualService";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;

    const getSelected = (key: string): string[] =>
      params
        .getAll(key)
        .map((value) => value.trim())
        .filter(Boolean);

    const filters = {
      regions: getSelected("region"),
      zones: getSelected("zone"),
      substations: getSelected("substation"),
      feeders: getSelected("feeder"),
      transformers: getSelected("transformer"),
      meters: getSelected("meter"),
    };

    const metric = params.get("metric") ?? "delivered";

    const result =
      metric === "consumption"
        ? await getEnergyConsumptionForecastVsActual(filters)
        : await getEnergyDeliveredForecastVsActual(filters);

    return NextResponse.json({
      status: "success",
      ...result,
    });
  } catch (error) {
    console.error("Forecast vs Actual error:", error);

    return NextResponse.json(
      {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to generate forecast comparison.",
      },
      { status: 500 }
    );
  }
}