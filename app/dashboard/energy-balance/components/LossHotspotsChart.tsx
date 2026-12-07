import LossHotspotsChartClient from "./LossHotspotsChartClient";

import {
  getLossHotspotsData,
} from "@/app/data/demo/services/energyBalanceChartService";

export default async function LossHotspotsChart() {
  const data =
    await getLossHotspotsData();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Loss Hotspots
      </h2>

      <LossHotspotsChartClient
        data={data}
      />
    </div>
  );
}