import LossTrendChartClient from "./LossTrendChartClient";

import {
  getLossTrendData,
} from "@/app/data/demo/services/energyBalanceChartService";

export default async function LossTrendChart() {
  const data =
    await getLossTrendData();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Energy Loss Trend
      </h2>

      <LossTrendChartClient
        data={data}
      />
    </div>
  );
}