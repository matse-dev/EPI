import { NextResponse } from "next/server";

import {
  getMLTrainingData,
} from "@/app/data/demo/services/mlTrainingDataService";

export const runtime = "nodejs";

export async function GET() {
  try {
    const records = await getMLTrainingData();

    const total = records.length;

    const percentage = (value: number) =>
      total > 0
        ? Number(((value / total) * 100).toFixed(2))
        : 0;

    const eligible = records.filter(
      (record) => record.TrainingEligible
    ).length;

    const geographicMatched = records.filter(
      (record) =>
        record.GeographicMatchStatus === "MATCHED"
    ).length;

    const geographicMismatched = records.filter(
      (record) =>
        record.GeographicMatchStatus === "MISMATCHED"
    ).length;

    const geographicNotFound = records.filter(
      (record) =>
        record.GeographicMatchStatus === "NOT_FOUND"
    ).length;

    const exclusionMap = new Map<string, number>();

    for (const record of records) {
      for (const reason of record.TrainingExclusionReasons) {
        exclusionMap.set(
          reason,
          (exclusionMap.get(reason) ?? 0) + 1
        );
      }
    }

    const exclusionSummary = Array.from(
      exclusionMap.entries()
    )
      .map(([reason, count]) => ({
        Reason: reason,
        Records: count,
        Percentage: percentage(count),
      }))
      .sort((a, b) => b.Records - a.Records);

    const geographicMismatchMap = new Map<
      string,
      {
        TransformerID: string;
        ConsumptionProvince: string | null;
        ConsumptionTown: string | null;
        HierarchyProvince: string;
        HierarchyTown: string;
        Records: number;
      }
    >();

    for (const record of records) {
      if (
        record.GeographicMatchStatus !== "MISMATCHED"
      ) {
        continue;
      }

      const key = [
        record.TransformerID,
        record.OriginalConsumptionProvince,
        record.OriginalConsumptionTown,
        record.Province,
        record.Town,
      ].join("|");

      const existing = geographicMismatchMap.get(key);

      if (existing) {
        existing.Records += 1;
      } else {
        geographicMismatchMap.set(key, {
          TransformerID: record.TransformerID,
          ConsumptionProvince:
            record.OriginalConsumptionProvince,
          ConsumptionTown:
            record.OriginalConsumptionTown,
          HierarchyProvince: record.Province,
          HierarchyTown: record.Town,
          Records: 1,
        });
      }
    }

    const geographicMismatches = Array.from(
      geographicMismatchMap.values()
    ).sort((a, b) => b.Records - a.Records);

    return NextResponse.json({
      success: true,

      TotalRecords: total,

      TrainingReadiness: {
        EligibleRecords: eligible,
        EligiblePercentage: percentage(eligible),

        ExcludedRecords: total - eligible,
        ExcludedPercentage:
          percentage(total - eligible),
      },

      GeographicValidation: {
        MatchedRecords: geographicMatched,
        MatchedPercentage:
          percentage(geographicMatched),

        MismatchedRecords: geographicMismatched,
        MismatchedPercentage:
          percentage(geographicMismatched),

        NotFoundRecords: geographicNotFound,

        UniqueGeographicMismatches:
          geographicMismatches.length,
      },

      ExclusionSummary: exclusionSummary,

      GeographicMismatchSamples:
        geographicMismatches.slice(0, 20),

      SampleRecords: records.slice(0, 3).map(
        (record) => ({
          Date: record.Date,
          TransformerID: record.TransformerID,

          ConsumptionTown:
            record.OriginalConsumptionTown,

          HierarchyTown: record.Town,

          GeographicMatchStatus:
            record.GeographicMatchStatus,

          TrainingEligible:
            record.TrainingEligible,

          TrainingExclusionReasons:
            record.TrainingExclusionReasons,
        })
      ),
    });
  } catch (error) {
    console.error(
      "ML Training Validation Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "ML training validation failed",
      },
      { status: 500 }
    );
  }
}