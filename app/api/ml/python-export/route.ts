import { NextResponse } from "next/server";

import {
  exportMLPythonTrainingData,
} from "@/app/data/demo/services/mlPythonTrainingExportService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const result = await exportMLPythonTrainingData();

    return NextResponse.json(result, {
      status: 200,
    });
  } catch (error) {
    console.error(
      "[ML PYTHON EXPORT API] Failed:",
      error
    );

    return NextResponse.json(
      {
        Success: false,
        Error:
          error instanceof Error
            ? error.message
            : "Python training data export failed.",
      },
      {
        status: 500,
      }
    );
  }
}