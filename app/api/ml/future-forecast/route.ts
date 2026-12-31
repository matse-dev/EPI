import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  generateMLFutureForecasts,
} from "@/app/data/demo/services/mlFutureForecastService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_FORECAST_YEARS = 1;
const MAX_FORECAST_YEARS = 5;

const AVAILABLE_FORECAST_YEARS = Array.from(
  { length: MAX_FORECAST_YEARS },
  (_, index) => ({
    Value: index + 1,
    Label:
      index === 0
        ? "1 Year"
        : `${index + 1} Years`,
  })
);

function parseForecastYears(
  value: string | null
): number {
  if (value === null) {
    return DEFAULT_FORECAST_YEARS;
  }

  const years = Number(value);

  if (
    !Number.isInteger(years) ||
    years < 1 ||
    years > MAX_FORECAST_YEARS
  ) {
    throw new Error(
      "Forecast years must be between 1 and 5."
    );
  }

  return years;
}

export async function GET(
  request: NextRequest
) {
  try {
    const { searchParams } = new URL(
      request.url
    );

    const forecastYears =
      parseForecastYears(
        searchParams.get("years")
      );

    const result =
      await generateMLFutureForecasts(
        forecastYears
      );

    return NextResponse.json(
      {
        Success: true,

        SelectedForecastYears:
          forecastYears,

        SelectedForecastLabel:
          forecastYears === 1
            ? "1 Year"
            : `${forecastYears} Years`,

        AvailableForecastYears:
          AVAILABLE_FORECAST_YEARS,

        ...result,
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