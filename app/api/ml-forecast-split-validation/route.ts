import { NextResponse } from "next/server";

import {
  getMLForecastSplitData,
  MLForecastSplitRecord,
  MLForecastSplitType,
} from "@/app/data/demo/services/mlForecastSplitService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type EnergyType = "DELIVERY" | "CONSUMPTION";

function validateSplit(
  records: MLForecastSplitRecord[],
  energyType: EnergyType
) {
  const filtered = records.filter(
    (record) => record.EnergyType === energyType
  );

  const training = filtered.filter(
    (record) => record.Split === "TRAIN"
  );

  const validation = filtered.filter(
    (record) => record.Split === "VALIDATION"
  );

  const testing = filtered.filter(
    (record) => record.Split === "TEST"
  );

  const uniqueDates = (
    split: MLForecastSplitType
  ) =>
    new Set(
      filtered
        .filter((record) => record.Split === split)
        .map((record) => record.Date)
    );

  const trainDates = uniqueDates("TRAIN");
  const validationDates = uniqueDates("VALIDATION");
  const testDates = uniqueDates("TEST");

  const dateOverlap =
    [...trainDates].some(
      (date) =>
        validationDates.has(date) ||
        testDates.has(date)
    ) ||
    [...validationDates].some(
      (date) => testDates.has(date)
    );

  const invalidEnergy = filtered.filter(
    (record) =>
      !Number.isFinite(record.EnergyKWh) ||
      record.EnergyKWh < 0
  ).length;

  const mockTowns = filtered.filter(
    (record) =>
      /^Town_\d+$/i.test(record.Town.trim())
  ).length;

  const ineligibleRecords = filtered.filter(
    (record) => !record.TrainingEligible
  ).length;

  return {
    EnergyType: energyType,

    TotalRecords: filtered.length,

    SplitCounts: {
      Training: training.length,
      Validation: validation.length,
      Testing: testing.length,
    },

    UniqueDates: {
      Training: trainDates.size,
      Validation: validationDates.size,
      Testing: testDates.size,
    },

    ValidationChecks: {
      NoDateOverlap: !dateOverlap,
      NoInvalidEnergy: invalidEnergy === 0,
      NoMockTownNames: mockTowns === 0,
      AllRecordsEligible: ineligibleRecords === 0,
      AllSplitsPopulated:
        training.length > 0 &&
        validation.length > 0 &&
        testing.length > 0,
    },

    SampleRecords: {
      Training: training.slice(0, 2),
      Validation: validation.slice(0, 2),
      Testing: testing.slice(0, 2),
    },
  };
}

export async function GET() {
  try {
    const result = await getMLForecastSplitData();

    const delivery = validateSplit(
      result.Records,
      "DELIVERY"
    );

    const consumption = validateSplit(
      result.Records,
      "CONSUMPTION"
    );

    const allChecksPassed = [
      delivery,
      consumption,
    ].every((summary) =>
      Object.values(
        summary.ValidationChecks
      ).every(Boolean)
    );

    return NextResponse.json({
      success: true,

      AllChecksPassed: allChecksPassed,

      SplitSummary: result.Summary,

      ValidationResults: {
        DELIVERY: delivery,
        CONSUMPTION: consumption,
      },

      ModelStatus: {
        ModelsTrained: false,
        ForecastsGenerated: false,
        MLOutputsGenerated: false,
      },
    });
  } catch (error) {
    console.error(
      "ML Forecast Split Validation Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "ML forecast split validation failed",
      },
      { status: 500 }
    );
  }
}