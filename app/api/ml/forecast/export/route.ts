import { NextRequest, NextResponse } from "next/server";

import {
  exportMLFutureForecasts,
} from "@/app/data/demo/services/mlForecastExportService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const months = Number(body?.months);

    if (
      !Number.isInteger(months) ||
      months < 1 ||
      months > 12
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Select a forecast period between 1 and 12 months.",
        },
        { status: 400 }
      );
    }

    const result = await exportMLFutureForecasts(months);

    return NextResponse.json({
      success: true,
      message: "ML future forecasts generated successfully.",
      ...result,
    });
  } catch (error) {
    console.error("ML forecast export failed:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate ML forecasts.",
      },
      { status: 500 }
    );
  }
}