import { NextRequest, NextResponse } from "next/server";

import {
  exportMLPythonTrainingData,
} from "@/app/data/demo/services/mlPythonTrainingExportService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { Success: false, Error: "Development only." },
      { status: 404 }
    );
  }

  const host = request.headers.get("host") ?? "";
  const hostname = host.split(":")[0].toLowerCase();

  if (!["localhost", "127.0.0.1"].includes(hostname)) {
    return NextResponse.json(
      { Success: false, Error: "Local access only." },
      { status: 403 }
    );
  }

  const expectedToken = process.env.EPI_DEV_STAGING_TOKEN;
  const suppliedToken = request.headers.get("x-epi-dev-token");

  if (
    !expectedToken ||
    expectedToken.length < 32 ||
    !suppliedToken ||
    suppliedToken !== expectedToken
  ) {
    return NextResponse.json(
      { Success: false, Error: "Not authorised." },
      { status: 403 }
    );
  }

  try {
    const result = await exportMLPythonTrainingData({
      staging: true,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("[EPI DEV STAGING]", error);

    return NextResponse.json(
      {
        Success: false,
        Error: "Staged training export failed.",
      },
      { status: 500 }
    );
  }
}