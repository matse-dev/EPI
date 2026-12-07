import { loadForecasts } from "./forecastsLoader";

export async function getForecastSummary() {
  const forecasts: any[] = await loadForecasts();

  const averageConsumption =
    forecasts.reduce(
      (sum, row) =>
        sum +
        Number(row.ConsumptionForecastMWh || 0),
      0
    ) / forecasts.length;

  const averageDemand =
    forecasts.reduce(
      (sum, row) =>
        sum +
        Number(row.DemandForecastMW || 0),
      0
    ) / forecasts.length;

  const averageConfidence =
    forecasts.reduce(
      (sum, row) =>
        sum + Number(row.ConfidenceScore || 0),
      0
    ) / forecasts.length;

  const latestForecast =
    forecasts[forecasts.length - 1];

  return {
    recordCount: forecasts.length,
    averageConsumption,
    averageDemand,
    averageConfidence,
    latestForecast,
  };
}