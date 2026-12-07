import DemandContributionBySegmentClient from "./DemandContributionBySegmentClient";

import {
  getDemandContributionBySegmentData,
} from "@/app/data/demo/services/executiveChartService";

export default async function DemandContributionBySegment() {
  const data =
    await getDemandContributionBySegmentData();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Demand Contribution by Segment
      </h2>

      <DemandContributionBySegmentClient
        data={data}
      />
    </div>
  );
}