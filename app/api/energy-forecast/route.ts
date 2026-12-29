import "server-only";

import { NextRequest, NextResponse } from "next/server";

import * as XLSX from "xlsx";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FORECAST_FILE = path.join(
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS",
  "MLOutputs",
  "ml_future_delivery_forecast.xlsx"
);

interface MLDeliveryForecastRecord {
  ForecastDate: string;
  Province: string;
  Town: string;
  EnergyType: string;

  ForecastMWh: number;
  ForecastMethod: string;
  ForecastQuality: string;
  ApprovalStatus: string;
}

interface EnergyForecastRecord {
  ForecastDate: string;
  EnergyDeliveredForecastMWh: number;
  Method: string;
  HistoricalDays: number;
}

function normalise(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function getSelected(
  params: URLSearchParams,
  key: string
): string[] {
  return params
    .getAll(key)
    .map((value) => normalise(value))
    .filter(Boolean);
}

function matches(
  selected: string[],
  value: string
): boolean {
  return (
    selected.length === 0 ||
    selected.includes(normalise(value))
  );
}

function loadMLDeliveryForecasts(): MLDeliveryForecastRecord[] {
  if (!fs.existsSync(FORECAST_FILE)) {
    throw new Error(
      "ML delivery forecast file not found. Generate forecasts first."
    );
  }

  const buffer = fs.readFileSync(FORECAST_FILE);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const worksheet =
    workbook.Sheets["DeliveryForecast"] ??
    workbook.Sheets[workbook.SheetNames[0]];

  if (!worksheet) {
    throw new Error(
      "ML delivery forecast worksheet not found."
    );
  }

  return XLSX.utils.sheet_to_json<MLDeliveryForecastRecord>(
    worksheet,
    {
      defval: "",
    }
  );
}

function getApprovedForecasts(
  records: MLDeliveryForecastRecord[],
  regions: string[],
  zones: string[]
): EnergyForecastRecord[] {
  const dailyTotals = new Map<string, number>();

  for (const record of records) {
    if (
      normalise(record.EnergyType) !== "delivery"
    ) {
      continue;
    }

    // Only observed-history forecasts
    // are eligible for the EPI dashboard.
    if (
      record.ForecastQuality !== "OBSERVED_HISTORY"
    ) {
      continue;
    }

    if (
      !matches(regions, record.Province) ||
      !matches(zones, record.Town)
    ) {
      continue;
    }

    const forecastDate = String(
      record.ForecastDate ?? ""
    ).slice(0, 10);

    const energy = Number(record.ForecastMWh);

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(forecastDate) ||
      !Number.isFinite(energy) ||
      energy < 0
    ) {
      continue;
    }

    dailyTotals.set(
      forecastDate,
      (dailyTotals.get(forecastDate) ?? 0) + energy
    );
  }

  return [...dailyTotals.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, energy]) => ({
      ForecastDate: date,

      EnergyDeliveredForecastMWh:
        Number(energy.toFixed(6)),

      Method:
        "Ridge Linear Regression",

      HistoricalDays: 30,
    }));
}

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;

    const regions = getSelected(params, "region");
    const zones = getSelected(params, "zone");
    const feeders = getSelected(params, "feeder");

    // ML forecasts are currently aggregated
    // by Province and Town.
    // Feeder-level attribution is not available.
    if (feeders.length > 0) {
      return NextResponse.json({
        status: "success",

        forecasts: [],

        message:
          "Feeder-level ML forecasts are not available yet.",

        receivedFilters: {
          regions,
          zones,
          feeders,
        },
      });
    }

    const records = loadMLDeliveryForecasts();

    const forecasts = getApprovedForecasts(
      records,
      regions,
      zones
    );

    return NextResponse.json(
      {
        status: "success",

        source: "ML_RIDGE_REGRESSION",

        receivedFilters: {
          regions,
          zones,
          feeders,
        },

        forecasts,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error(
      "ML energy delivery forecast error:",
      error
    );

    return NextResponse.json(
      {
        status: "error",

        message:
          error instanceof Error
            ? error.message
            : "Failed to load ML delivery forecasts.",
      },
      { status: 500 }
    );
  }
}
