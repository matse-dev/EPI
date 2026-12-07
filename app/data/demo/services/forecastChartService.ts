import { loadForecasts } from "../loaders/forecastsLoader";

export async function getForecastConfidenceData() {
  const forecasts: any[] = await loadForecasts();

  const latest =
    forecasts[forecasts.length - 1];

  const confidence =
    Number(latest?.ConfidenceScore || 0);

  return [
    {
      model: "Demand",
      confidence,
    },
    {
      model: "Revenue",
      confidence,
    },
    {
      model: "Consumption",
      confidence,
    },
    {
      model: "Customer Growth",
      confidence,
    },
  ];
}

export async function getDemandForecastData() {
  const forecasts: any[] =
    await loadForecasts();

  const grouped: Record<string, number[]> =
    {};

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

export async function getForecastVarianceData() {
  const forecasts: any[] =
    await loadForecasts();

  const grouped: Record<string, number[]> =
    {};

  forecasts.forEach((row) => {
    const province =
      row.Province || "Unknown";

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