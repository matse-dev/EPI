import { NextResponse } from "next/server";

import {
  getMLWeatherValidation,
} from "@/app/data/demo/services/mlWeatherValidationService";

export const runtime = "nodejs";

export async function GET() {
  try {
    const validation = await getMLWeatherValidation();

    return NextResponse.json({
      success: true,
      ...validation,
    });
  } catch (error) {
    console.error(
      "ML Weather Validation Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Weather validation failed",
      },
      { status: 500 }
    );
  }
}