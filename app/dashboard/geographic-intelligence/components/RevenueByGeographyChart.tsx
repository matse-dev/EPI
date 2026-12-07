import RevenueByGeographyChartClient from "./RevenueByGeographyChartClient";

import {
  getRevenueByGeographyData,
} from "@/app/data/demo/services/geographicChartService";

export default async function RevenueByGeographyChart() {
  const data =
    await getRevenueByGeographyData();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Revenue by Geography
      </h2>

      <RevenueByGeographyChartClient
        data={data}
      />
    </div>
  );
}