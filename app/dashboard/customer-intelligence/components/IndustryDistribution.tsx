import IndustryDistributionClient from "./IndustryDistributionClient";

import {
  getIndustryDistributionData,
} from "@/app/data/demo/services/customerChartService";

export default async function IndustryDistribution() {
  const data =
    await getIndustryDistributionData();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Industry Distribution
      </h2>

      <IndustryDistributionClient
        data={data}
      />
    </div>
  );
}