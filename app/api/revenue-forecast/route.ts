import { NextResponse } from "next/server";

import {
  getMLRevenueForecast,
} from "@/app/data/demo/services/mlRevenueForecastService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await getMLRevenueForecast();

    const annualTotals = new Map<string, number>();

    for (const record of result.Records) {
      const year = String(
        record.ForecastMonth
      ).slice(0, 4);

      const revenue = Number(
        record.RevenueForecast
      );

      if (
        !/^\d{4}$/.test(year) ||
        !Number.isFinite(revenue) ||
        revenue < 0
      ) {
        continue;
      }

      annualTotals.set(
        year,
        (annualTotals.get(year) ?? 0) + revenue
      );
    }

    const forecasts = [...annualTotals.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([year, revenue]) => ({
        ForecastYear: Number(year),
        ForecastMonth: year,
        RevenueForecast: Number(revenue.toFixed(2)),
      }));

    return NextResponse.json({
      status: "success",
      success: true,

      Records: result.Records,
      forecasts,

      TotalRevenueForecast:
        result.TotalRevenueForecast,

      TotalForecastConsumptionKWh:
        result.TotalForecastConsumptionKWh,

      TotalAllocatedConsumptionKWh:
        result.TotalAllocatedConsumptionKWh,

      ExcludedTariffCodes:
        result.ExcludedTariffCodes,

      Warnings: result.Warnings,
    });
  } catch (error) {
    console.error(
      "ML revenue forecast error:",
      error
    );

    return NextResponse.json(
      {
        status: "error",
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate ML revenue forecast.",
      },
      { status: 500 }
    );
  }
}