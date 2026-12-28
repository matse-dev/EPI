import { NextResponse } from "next/server";

import {
  getMLForecastTrainingData,
  MLForecastTrainingRecord,
} from "@/app/data/demo/services/mlForecastTrainingService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type EnergyType = MLForecastTrainingRecord["EnergyType"];

function percentage(
  value: number,
  total: number
): number {
  return total > 0
    ? Number(((value / total) * 100).toFixed(2))
    : 0;
}

function summarise(
  records: MLForecastTrainingRecord[]
) {
  const total = records.length;

  const eligible = records.filter(
    (record) => record.TrainingEligible
  ).length;

  const locations = new Set(
    records.map((record) =>
      JSON.stringify([
        record.Province,
        record.Town,
      ])
    )
  );

  const dates = records
    .map((record) => record.Date)
    .sort();

  const missingLag1 = records.filter(
    (record) => record.Lag1DayKWh === null
  ).length;

  const missingLag7 = records.filter(
    (record) => record.Lag7DaysKWh === null
  ).length;

  const missingLag30 = records.filter(
    (record) => record.Lag30DaysKWh === null
  ).length;

  const missingRolling7 = records.filter(
    (record) =>
      record.Rolling7DayAverageKWh === null
  ).length;

  const missingRolling30 = records.filter(
    (record) =>
      record.Rolling30DayAverageKWh === null
  ).length;

  const mockTownNames = records.filter(
    (record) =>
      /^Town_\d+$/i.test(record.Town.trim())
  ).length;

  const invalidEnergy = records.filter(
    (record) =>
      !Number.isFinite(record.EnergyKWh) ||
      record.EnergyKWh < 0
  ).length;

  return {
    TotalRecords: total,

    EligibleRecords: eligible,
    EligiblePercentage: percentage(
      eligible,
      total
    ),

    ExcludedRecords: total - eligible,

    UniqueLocations: locations.size,

    DateRange: {
      Start: dates[0] ?? null,
      End: dates[dates.length - 1] ?? null,
    },

    MissingFeatures: {
      Lag1Day: missingLag1,
      Lag7Days: missingLag7,
      Lag30Days: missingLag30,
      Rolling7Days: missingRolling7,
      Rolling30Days: missingRolling30,
    },

    DataQuality: {
      MockTownNameRecords: mockTownNames,
      InvalidEnergyRecords: invalidEnergy,
    },

    SampleRecords: records.slice(0, 3),
  };
}

export async function GET() {
  try {
    const records =
      await getMLForecastTrainingData();

    const delivery = records.filter(
      (record) => record.EnergyType === "DELIVERY"
    );

    const consumption = records.filter(
      (record) =>
        record.EnergyType === "CONSUMPTION"
    );

    const byYear = new Map<
      string,
      {
        Delivery: number;
        Consumption: number;
      }
    >();

    for (const record of records) {
      const year = String(record.Year);

      if (!byYear.has(year)) {
        byYear.set(year, {
          Delivery: 0,
          Consumption: 0,
        });
      }

      const summary = byYear.get(year)!;

      if (record.EnergyType === "DELIVERY") {
        summary.Delivery += 1;
      } else {
        summary.Consumption += 1;
      }
    }

    const recordsByYear = Array.from(
      byYear.entries()
    )
      .map(([year, summary]) => ({
        Year: year,
        ...summary,
      }))
      .sort((a, b) =>
        a.Year.localeCompare(b.Year)
      );

    return NextResponse.json({
      success: true,

      TotalTrainingRecords: records.length,

      TrainingSummary: {
        DELIVERY: summarise(delivery),
        CONSUMPTION: summarise(consumption),
      },

      RecordsByYear: recordsByYear,

      TrainingStatus: {
        DataPrepared: records.length > 0,
        DeliveryPrepared: delivery.length > 0,
        ConsumptionPrepared:
          consumption.length > 0,

        ModelsTrained: false,
        ForecastsGenerated: false,
      },
    });
  } catch (error) {
    console.error(
      "ML Forecast Training Validation Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "ML forecast training validation failed",
      },
      { status: 500 }
    );
  }
}