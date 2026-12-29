import "server-only";

import { NextResponse } from "next/server";

import {
  getMLRevenueForecast,
} from "@/app/data/demo/services/mlRevenueForecastService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await getMLRevenueForecast();

    const totalConsumption =
      result.TotalForecastConsumptionKWh;

    const allocatedConsumption =
      result.TotalAllocatedConsumptionKWh;

    const allocationPercentage =
      totalConsumption > 0
        ? Number(
            (
              (allocatedConsumption /
                totalConsumption) *
              100
            ).toFixed(2)
          )
        : 0;

    // ===================================================
    // ANNUAL REVENUE AGGREGATION
    // ===================================================

    const annualTotals = new Map<
      number,
      {
        ForecastYear: number;
        ForecastPeriodStart: string;
        ForecastPeriodEnd: string;
        RevenueForecast: number;
        ForecastConsumptionKWh: number;
        AllocatedConsumptionKWh: number;
      }
    >();

    for (const record of result.Records) {
      const year = Number(
        record.ForecastYear
      );

      if (
        !Number.isInteger(year) ||
        year < 1 ||
        year > 5
      ) {
        continue;
      }

      if (!annualTotals.has(year)) {
        annualTotals.set(year, {
          ForecastYear: year,

          ForecastPeriodStart:
            record.ForecastPeriodStart,

          ForecastPeriodEnd:
            record.ForecastPeriodEnd,

          RevenueForecast: 0,

          ForecastConsumptionKWh: 0,

          AllocatedConsumptionKWh: 0,
        });
      }

      const annual = annualTotals.get(year)!;

      annual.RevenueForecast +=
        record.RevenueForecast;

      annual.ForecastConsumptionKWh +=
        record.ForecastConsumptionKWh;

      annual.AllocatedConsumptionKWh +=
        record.AllocatedConsumptionKWh;
    }

    const annualSummary = [
      ...annualTotals.values(),
    ]
      .sort(
        (a, b) =>
          a.ForecastYear -
          b.ForecastYear
      )
      .map((record) => ({
        ForecastYear:
          record.ForecastYear,

        ForecastPeriodStart:
          record.ForecastPeriodStart,

        ForecastPeriodEnd:
          record.ForecastPeriodEnd,

        RevenueForecast:
          Number(
            record.RevenueForecast.toFixed(2)
          ),

        ForecastConsumptionKWh:
          Number(
            record.ForecastConsumptionKWh.toFixed(4)
          ),

        AllocatedConsumptionKWh:
          Number(
            record.AllocatedConsumptionKWh.toFixed(4)
          ),
      }));

    // ===================================================
    // RESPONSE
    // ===================================================

    return NextResponse.json(
      {
        success: true,

        source:
          "ML_CONSUMPTION_DERIVED_REVENUE_SCENARIO",

        summary: {
          TotalRevenueForecast:
            result.TotalRevenueForecast,

          TotalForecastConsumptionKWh:
            totalConsumption,

          TotalAllocatedConsumptionKWh:
            allocatedConsumption,

          AllocationPercentage:
            allocationPercentage,

          ForecastRecords:
            result.Records.length,

          ForecastYears:
            result.ForecastYears,
        },

        annualSummary:
          annualSummary,

        excludedTariffCodes:
          result.ExcludedTariffCodes,

        warnings:
          result.Warnings,

        records:
          result.Records,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error(
      "ML annual revenue forecast error:",
      error
    );

    return NextResponse.json(
      {
        success: false,

        error:
          error instanceof Error
            ? error.message
            : "Failed to calculate annual ML-driven revenue forecast.",
      },
      { status: 500 }
    );
  }
}