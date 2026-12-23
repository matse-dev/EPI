import { NextRequest, NextResponse } from "next/server";

import { getRevenueForecastBaseline } from "@/app/data/demo/services/revenueForecastBaselineService";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;

    const getSelected = (key: string): string[] =>
      params
        .getAll(key)
        .map((value) => value.trim())
        .filter(Boolean);

    const forecasts = await getRevenueForecastBaseline(12, {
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
    console.error("Revenue forecast error:", error);

    return NextResponse.json(
      {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to generate revenue forecast.",
      },
      { status: 500 }
    );
  }
}