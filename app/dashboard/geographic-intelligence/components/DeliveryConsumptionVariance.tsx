import DeliveryConsumptionVarianceClient from "./DeliveryConsumptionVarianceClient";

import {
  getDeliveryConsumptionVarianceData,
} from "@/app/data/demo/services/geographicChartService";

export default async function DeliveryConsumptionVariance() {
  const data =
    await getDeliveryConsumptionVarianceData();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Delivery vs Consumption Variance
      </h2>

      <p className="text-sm text-slate-500 mb-4">
        Compare delivered and consumed energy by province.
      </p>

      <DeliveryConsumptionVarianceClient
        data={data}
      />
    </div>
  );
}