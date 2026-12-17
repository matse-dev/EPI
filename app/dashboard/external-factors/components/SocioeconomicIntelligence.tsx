import { getSocioeconomicIntelligence } from "@/app/data/demo/services/socioeconomicService";

import SocioeconomicTrendsClient from "./SocioeconomicTrendsClient";
import LSMIntelligenceClient from "./LSMIntelligenceClient";
import EmploymentIntelligenceClient from "./EmploymentIntelligenceClient";

export default async function SocioeconomicIntelligence() {
  const { historicalData, indicators, years, lsmData } =
    await getSocioeconomicIntelligence();

  const provincialRecords = historicalData.filter(
    (row) => row.geographyLevel === "Province"
  );

  const latestYear = years.length
    ? years[years.length - 1]
    : null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Socioeconomic Intelligence
        </h2>

        <p className="text-sm text-slate-600 mt-1">
          Socioeconomic drivers influencing energy consumption,
          affordability, revenue exposure and energy-loss forecasting.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg bg-blue-50 p-4">
          <p className="text-sm text-slate-600">
            Historical Records
          </p>
          <p className="text-2xl font-bold text-blue-700">
            {historicalData.length.toLocaleString()}
          </p>
        </div>

        <div className="rounded-lg bg-green-50 p-4">
          <p className="text-sm text-slate-600">
            Socioeconomic Indicators
          </p>
          <p className="text-2xl font-bold text-green-700">
            {indicators.length}
          </p>
        </div>

        <div className="rounded-lg bg-purple-50 p-4">
          <p className="text-sm text-slate-600">
            Provincial Records
          </p>
          <p className="text-2xl font-bold text-purple-700">
            {provincialRecords.length.toLocaleString()}
          </p>
        </div>

        <div className="rounded-lg bg-orange-50 p-4">
          <p className="text-sm text-slate-600">
            Latest Reference Year
          </p>
          <p className="text-2xl font-bold text-orange-700">
            {latestYear ?? "N/A"}
          </p>
        </div>
      </div>

      <div className="rounded-lg bg-slate-50 p-4">
        <h3 className="font-semibold text-slate-900">
          Living Standards Intelligence
        </h3>

        <p className="text-sm text-slate-600 mt-1">
          {lsmData.length} national LSM observations available.
          National LSM statistics are kept separate from
          provincial measurements.
        </p>
      </div>

      <LSMIntelligenceClient data={lsmData} />

      <SocioeconomicTrendsClient data={historicalData} />

      <EmploymentIntelligenceClient data={historicalData} />
    </div>
  );
}