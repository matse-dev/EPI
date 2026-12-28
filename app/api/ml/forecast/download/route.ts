import { NextRequest, NextResponse } from "next/server";

import fs from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DATA_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS";

const FORECAST_FILE = path.join(
  DATA_DIRECTORY,
  "MLOutputs",
  "forecasts_epi_generated.xlsx"
);

export async function GET(request: NextRequest) {
  try {
    const generatedAt = request.nextUrl.searchParams.get(
      "generatedAt"
    );

    if (!generatedAt) {
      return NextResponse.json(
        {
          success: false,
          error: "Forecast generation timestamp is required.",
        },
        { status: 400 }
      );
    }

    const timestamp = new Date(generatedAt);

    if (Number.isNaN(timestamp.getTime())) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid forecast generation timestamp.",
        },
        { status: 400 }
      );
    }

    if (!fs.existsSync(FORECAST_FILE)) {
      return NextResponse.json(
        {
          success: false,
          error: "No generated forecast file found.",
        },
        { status: 404 }
      );
    }

    const stats = fs.statSync(FORECAST_FILE);

    // Reject files older than the requested generation.
    if (stats.mtimeMs < timestamp.getTime()) {
      return NextResponse.json(
        {
          success: false,
          error: "The requested forecast is no longer available.",
        },
        { status: 409 }
      );
    }

    const buffer = fs.readFileSync(FORECAST_FILE);

    const date = generatedAt.slice(0, 10);

    const filename = `EPI_Forecast_${date}.xlsx`;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

        "Content-Disposition":
          `attachment; filename="${filename}"`,

        "Content-Length":
          String(buffer.length),

        "Cache-Control":
          "no-store",
      },
    });
  } catch (error) {
    console.error("Forecast download failed:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to download forecast.",
      },
      { status: 500 }
    );
  }
}