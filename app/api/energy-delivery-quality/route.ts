import { NextResponse } from "next/server";
import { getEnergyDeliveryDataQuality } from "@/app/data/demo/services/energyDeliveryDataQualityService";

export async function GET() {
  try {
    const quality = await getEnergyDeliveryDataQuality();

    return NextResponse.json({
      status: "success",
      ...quality,
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Data quality check failed",
      },
      { status: 500 }
    );
  }
}