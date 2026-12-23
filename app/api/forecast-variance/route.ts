import { NextRequest, NextResponse } from "next/server";

import {
  getForecastVarianceByHierarchy,
} from "@/app/data/demo/services/forecastVarianceService";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;

    const getSelected = (key: string): string[] =>
      params
        .getAll(key)
        .map((value) => value.trim())
        .filter(Boolean);

    const result = await getForecastVarianceByHierarchy({
      regions: getSelected("region"),
      zones: getSelected("zone"),
      substations: getSelected("substation"),
      feeders: getSelected("feeder"),
      transformers: getSelected("transformer"),
      meters: getSelected("meter"),
    });

    return NextResponse.json({
      status: "success",
      ...result,
    });
  } catch (error) {
    console.error("Forecast variance error:", error);

    return NextResponse.json(
      {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to calculate forecast variance.",
      },
      { status: 500 }
    );
  }
}