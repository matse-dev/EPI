import { getRevenueForecastBaseline } from "@/app/data/demo/services/revenueForecastBaselineService";
import RevenueForecastClient from "./RevenueForecastClient";

export default async function RevenueForecastChart() {
  const forecasts = await getRevenueForecastBaseline(12);

  return <RevenueForecastClient data={forecasts} />;
}