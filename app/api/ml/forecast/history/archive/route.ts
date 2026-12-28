import "server-only";

import { NextRequest, NextResponse } from "next/server";

import {
  archiveMonthlyForecast,
} from "@/app/data/demo/services/mlForecastHistoryService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    // Only the authorised scheduler may trigger archiving.
    const archiveSecret = process.env.ML_ARCHIVE_SECRET;

    if (!archiveSecret) {
      console.error(
        "ML_ARCHIVE_SECRET is not configured."
      );

      return NextResponse.json(
        {
          success: false,
          error: "Archive service is not configured.",
        },
        { status: 503 }
      );
    }

    const authorization =
      request.headers.get("authorization");

    if (
      authorization !== `Bearer ${archiveSecret}`
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorised archive request.",
        },
        { status: 401 }
      );
    }

    // The history service checks whether the current
    // time is the last day of the month at 23:59 SAST.
    const result = archiveMonthlyForecast();

    return NextResponse.json(
      {
        success: result.Success,
        archived: result.Archived,
        message: result.Message,
        month: result.Month,
        filePath: result.FilePath,
        archivedAt: result.ArchivedAt,
      },
      {
        status: result.Success ? 200 : 500,
      }
    );
  } catch (error) {
    console.error(
      "Monthly forecast archive failed:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        archived: false,
        error:
          error instanceof Error
            ? error.message
            : "Monthly forecast archiving failed.",
      },
      { status: 500 }
    );
  }
}