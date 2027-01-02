import { loadForecasts } from "../loaders/forecastsLoader";

interface ForecastRecord {
  ForecastDate?: string;
  ForecastYear?: number;
  Province?: string;
  DemandForecastMW?: number | string;
  ConfidenceScore?: number | string | null;
  [key: string]: unknown;
}

function validNumber(value: unknown): number | null {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
}

// ======================================================
// FORECAST CONFIDENCE
// ======================================================

export async function getForecastConfidenceData() {
  const forecasts =
    (await loadForecasts()) as ForecastRecord[];

  const scores = forecasts
    .map((row) => validNumber(row.ConfidenceScore))
    .filter(
      (score): score is number =>
        score !== null &&
        score >= 0 &&
        score <= 100
    );

  const confidence =
    scores.length > 0
      ? scores.reduce(
          (sum, score) => sum + score,
          0
        ) / scores.length
      : null;

  return [
    {
      model: "Overall Forecast",
      confidence:
        confidence === null
          ? null
          : Number(confidence.toFixed(2)),
    },
  ];
}

// ======================================================
// DEMAND FORECAST
// ======================================================

export async function getDemandForecastData() {
  const forecasts =
    (await loadForecasts()) as ForecastRecord[];

  const grouped: Record<string, number[]> = {};

  forecasts.forEach((row) => {
    const month = String(
      row.ForecastDate ?? ""
    ).slice(0, 7);

    const demand = validNumber(
      row.DemandForecastMW
    );

    if (!/^\d{4}-\d{2}$/.test(month) || demand === null) {
      return;
    }

    if (!grouped[month]) {
      grouped[month] = [];
    }

    grouped[month].push(demand);
  });

  return Object.entries(grouped)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, values]) => ({
      month,
      demand:
        values.reduce(
          (sum, value) => sum + value,
          0
        ) / values.length,
    }));
}

// ======================================================
// FORECAST VARIANCE
// ======================================================

export async function getForecastVarianceData() {
  // Forecast variance requires actual and forecast
  // values for matching periods and locations.
  //
  // ConfidenceScore is not forecast variance.
  //
  // Until the actual-versus-forecast service is
  // connected, return no fabricated variance data.

  return [] as {
    area: string;
    variance: number;
  }[];
}