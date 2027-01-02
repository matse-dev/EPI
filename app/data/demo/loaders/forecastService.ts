import { loadForecasts } from "./forecastsLoader";

interface ForecastRecord {
  ForecastDate?: string;
  ForecastYear?: number;
  ConsumptionForecastMWh?: number | string;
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

function average(
  values: Array<number | null>
): number | null {
  const valid = values.filter(
    (value): value is number => value !== null
  );

  if (valid.length === 0) {
    return null;
  }

  return (
    valid.reduce((sum, value) => sum + value, 0) /
    valid.length
  );
}

export async function getForecastSummary() {
  const forecasts =
    (await loadForecasts()) as ForecastRecord[];

  if (forecasts.length === 0) {
    return {
      recordCount: 0,
      averageConsumption: null,
      averageDemand: null,
      averageConfidence: null,
      latestForecast: null,
    };
  }

  const averageConsumption = average(
    forecasts.map((row) =>
      validNumber(row.ConsumptionForecastMWh)
    )
  );

  const averageDemand = average(
    forecasts.map((row) =>
      validNumber(row.DemandForecastMW)
    )
  );

  const averageConfidence = average(
    forecasts.map((row) =>
      validNumber(row.ConfidenceScore)
    )
  );

  const latestForecast = [...forecasts].sort(
    (a, b) =>
      String(b.ForecastDate ?? "").localeCompare(
        String(a.ForecastDate ?? "")
      )
  )[0];

  return {
    recordCount: forecasts.length,
    averageConsumption,
    averageDemand,
    averageConfidence,
    latestForecast,
  };
}