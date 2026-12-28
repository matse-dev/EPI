import { NextResponse } from "next/server";

import {
  generateMLForecastOutputs,
} from "@/app/data/demo/services/mlForecastOutputService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const result = await generateMLForecastOutputs();

    return NextResponse.json(result, {
      status: 200,
    });
  } catch (error) {
    console.error(
      "ML forecast generation failed:",
      error
    );

    return NextResponse.json(
      {
        Success: false,
        Error:
          error instanceof Error
            ? error.message
            : "Unknown ML forecast error",
      },
      {
        status: 500,
      }
    );
  }
}