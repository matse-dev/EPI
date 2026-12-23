import { NextResponse } from "next/server";
import { loadConsumption } from "@/app/data/demo/loaders/consumptionLoader";

export async function GET() {
  try {
    const records = await loadConsumption();

    const meterDays = new Map<string, Set<string>>();

    for (const row of records) {
      const date = row.ReadingDateTime.slice(0, 10);
      const key = `${row.MeterID}|${date}`;

      if (!meterDays.has(key)) {
        meterDays.set(key, new Set());
      }

      meterDays.get(key)!.add(row.ReadingDateTime);
    }

    const coverage = [...meterDays.values()].map(
      (intervals) => intervals.size
    );

    const distribution = new Map<number, number>();

    for (const count of coverage) {
      distribution.set(
        count,
        (distribution.get(count) ?? 0) + 1
      );
    }

    return NextResponse.json({
      status: "success",
      totalRecords: records.length,
      meterDays: meterDays.size,
      completeMeterDays: coverage.filter(
        (count) => count === 48
      ).length,
      intervalDistribution: [...distribution.entries()]
        .map(([intervals, days]) => ({
          intervals,
          days,
        }))
        .sort((a, b) => a.intervals - b.intervals),
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Diagnostics failed",
      },
      { status: 500 }
    );
  }
}