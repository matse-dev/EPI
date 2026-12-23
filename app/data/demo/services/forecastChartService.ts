import { loadForecasts } from "../loaders/forecastsLoader";

// ======================================================
// FORECAST CONFIDENCE
// ======================================================

export async function getForecastConfidenceData() {
  const forecasts: any[] = await loadForecasts();

  const scores = forecasts
    .map((row) => Number(row.ConfidenceScore))
    .filter(
      (score) =>
        Number.isFinite(score) &&
        score >= 0 &&
        score <= 100
    );

  const confidence =
    scores.length > 0
      ? scores.reduce((sum, score) => sum + score, 0) /
        scores.length
      : 0;

  return [
    {
      model: "Overall Forecast",
      confidence: Number(confidence.toFixed(2)),
    },
  ];
}

// ======================================================
// DEMAND FORECAST
// ======================================================

export async function getDemandForecastData() {
  const forecasts: any[] = await loadForecasts();

  const grouped: Record<string, number[]> = {};

  forecasts.forEach((row) => {
    const month = String(
      row.ForecastDate || ""
    ).slice(0, 7);

    if (!grouped[month]) {
      grouped[month] = [];
    }

    grouped[month].push(
      Number(row.DemandForecastMW || 0)
    );
  });

  return Object.entries(grouped).map(
    ([month, values]) => ({
      month,
      demand:
        values.reduce(
          (sum, value) => sum + value,
          0
        ) / values.length,
    })
  );
}

// ======================================================
// FORECAST VARIANCE
// ======================================================

export async function getForecastVarianceData() {
  const forecasts: any[] = await loadForecasts();

  const grouped: Record<string, number[]> = {};

  forecasts.forEach((row) => {
    const province = row.Province || "Unknown";

    if (!grouped[province]) {
      grouped[province] = [];
    }

    grouped[province].push(
      Number(row.ConfidenceScore || 0)
    );
  });

  return Object.entries(grouped).map(
    ([area, scores]) => ({
      area,
      variance:
        100 -
        scores.reduce(
          (sum, value) => sum + value,
          0
        ) /
          scores.length,
    })
  );
}