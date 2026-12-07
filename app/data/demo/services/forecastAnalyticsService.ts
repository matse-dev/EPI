import { loadForecasts } from "../loaders/forecastsLoader";

export async function getForecastAnalytics() {
  const forecasts: any[] =
    await loadForecasts();

  const latest =
    forecasts[forecasts.length - 1];

  return {
    forecasts,
    latest,
  };
}