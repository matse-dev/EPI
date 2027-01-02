import { NextResponse } from "next/server";

import {
  exportMLPythonTrainingData,
} from "@/app/data/demo/services/mlPythonTrainingExportService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Temporarily disable unauthenticated export mutations.
// Re-enable once EPI authentication and role permissions exist.

export async function POST() {
  return NextResponse.json(
    {
      Success: false,
      Error:
        "ML training-data export requires an authorised administrator.",
      Status: "AUTHENTICATION_REQUIRED",
    },
    {
      status: 403,
    }
  );
}