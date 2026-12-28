import { NextRequest, NextResponse } from "next/server";

import {
  generateMLFutureForecasts,
} from "@/app/data/demo/services/mlFutureForecastService";

import {
  getMLForecastTrainingData,
} from "@/app/data/demo/services/mlForecastTrainingService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_FORECAST_MONTHS = 1;
const MAX_FORECAST_MONTHS = 12;

const AVAILABLE_FORECAST_MONTHS = Array.from(
  { length: MAX_FORECAST_MONTHS },
  (_, index) => ({
    Value: index + 1,
    Label:
      index === 0
        ? "1 Month"
        : `${index + 1} Months`,
  })
);

function parseForecastMonths(
  value: string | null
): number {
  if (value === null) {
    return DEFAULT_FORECAST_MONTHS;
  }

  const months = Number(value);

  if (
    !Number.isInteger(months) ||
    months < 1 ||
    months > MAX_FORECAST_MONTHS
  ) {
    throw new Error(
      "Forecast months must be between 1 and 12."
    );
  }

  return months;
}

function parseUTCDate(
  value: string
): Date {
  const date = new Date(
    `${value}T00:00:00Z`
  );

  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new Error(
      `Invalid historical date: ${value}`
    );
  }

  return date;
}

function addCalendarMonths(
  date: Date,
  months: number
): Date {
  const result = new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth() + months,
      1
    )
  );

  const originalDay =
    date.getUTCDate();

  const lastDayOfTargetMonth =
    new Date(
      Date.UTC(
        result.getUTCFullYear(),
        result.getUTCMonth() + 1,
        0
      )
    ).getUTCDate();

  result.setUTCDate(
    Math.min(
      originalDay,
      lastDayOfTargetMonth
    )
  );

  return result;
}

function calculateForecastDays(
  latestHistoricalDate: string,
  months: number
): number {
  const startDate = parseUTCDate(
    latestHistoricalDate
  );

  const endDate = addCalendarMonths(
    startDate,
    months
  );

  const millisecondsPerDay =
    24 * 60 * 60 * 1000;

  return Math.round(
    (endDate.getTime() -
      startDate.getTime()) /
      millisecondsPerDay
  );
}

export async function GET(
  request: NextRequest
) {
  try {
    const { searchParams } = new URL(
      request.url
    );

    const forecastMonths =
      parseForecastMonths(
        searchParams.get("months")
      );

    const trainingData =
      await getMLForecastTrainingData();

    if (trainingData.length === 0) {
      throw new Error(
        "No historical energy data available for forecasting."
      );
    }

    const latestHistoricalDate =
      trainingData.reduce(
        (latest, record) =>
          record.Date > latest
            ? record.Date
            : latest,
        trainingData[0].Date
      );

    const forecastDays =
      calculateForecastDays(
        latestHistoricalDate,
        forecastMonths
      );

    const result =
      await generateMLFutureForecasts(
        forecastDays
      );

    return NextResponse.json(
      {
        Success: true,

        SelectedForecastMonths:
          forecastMonths,

        SelectedForecastLabel:
          forecastMonths === 1
            ? "1 Month"
            : `${forecastMonths} Months`,

        AvailableForecastMonths:
          AVAILABLE_FORECAST_MONTHS,
...result,

LatestHistoricalDate:
  latestHistoricalDate,
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error(
      "ML future forecast generation failed:",
      error
    );

    return NextResponse.json(
      {
        Success: false,

        Error:
          error instanceof Error
            ? error.message
            : "Unknown ML future forecast error",
      },
      {
        status: 500,
      }
    );
  }
}