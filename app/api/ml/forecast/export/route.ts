import { NextRequest, NextResponse } from "next/server";

import {
  exportMLFutureForecasts,
} from "@/app/data/demo/services/mlForecastExportService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const years = Number(body?.years);

    if (
      !Number.isInteger(years) ||
      years < 1 ||
      years > 5
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Select a forecast period between 1 and 5 years.",
        },
        { status: 400 }
      );
    }

    const result = await exportMLFutureForecasts(years);

    return NextResponse.json({
      success: true,
      message:
        "ML annual forecasts generated successfully.",
      ...result,
    });
  } catch (error) {
    console.error(
      "ML annual forecast export failed:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate annual ML forecasts.",
      },
      { status: 500 }
    );
  }
}