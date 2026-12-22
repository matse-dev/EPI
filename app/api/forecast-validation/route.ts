import { NextResponse } from "next/server";

import { validateEnergyForecastBaseline } from "@/app/data/demo/services/energyForecastValidationService";

export async function GET() {
  try {
    const validation = await validateEnergyForecastBaseline();

    return NextResponse.json({
      status: "success",
      ...validation,
    });
  } catch (error) {
    console.error("Forecast validation error:", error);

    return NextResponse.json(
      {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Forecast validation failed.",
      },
      { status: 500 }
    );
  }
}