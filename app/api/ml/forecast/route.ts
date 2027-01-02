import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Model evaluation mutations require authentication.
// This endpoint remains disabled until authorised
// administrator access is implemented.

export async function POST() {
  return NextResponse.json(
    {
      Success: false,
      Status: "AUTHENTICATION_REQUIRED",
      Error:
        "ML model evaluation requires an authorised administrator.",
    },
    {
      status: 403,
    }
  );
}