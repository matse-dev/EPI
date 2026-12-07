import RevenueContributionByIndustryClient from "./RevenueContributionByIndustryClient";

import {
  getRevenueContributionByIndustryData,
} from "@/app/data/demo/services/executiveChartService";

export default async function RevenueContributionByIndustry() {
  const data =
    await getRevenueContributionByIndustryData();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Revenue Contribution by Industry
      </h2>

      <RevenueContributionByIndustryClient
        data={data}
      />
    </div>
  );
}