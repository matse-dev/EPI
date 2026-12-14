import RevenueKPICards from "./components/RevenueKPICards";
import RevenueByProvinceChart from "./components/RevenueByProvinceChart";
import CollectionRateByProvinceChart from "./components/CollectionRateByProvinceChart";
import OutstandingDebtByProvinceChart from "./components/OutstandingDebtByProvinceChart";
import RevenueByTariffChart from "./components/RevenueByTariffChart";

import {
  getRevenueByProvinceData,
  getCollectionRateByProvinceData,
  getOutstandingDebtByProvinceData,
  getRevenueByTariffData,
} from "@/app/data/demo/services/revenueService";

export default async function RevenueIntelligencePage() {
  const revenueByProvince =
    await getRevenueByProvinceData();

  const collectionRateByProvince =
    await getCollectionRateByProvinceData();

  const outstandingDebtByProvince =
    await getOutstandingDebtByProvinceData();

  const revenueByTariff =
    await getRevenueByTariffData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">
          Revenue Intelligence
        </h1>

        <p className="text-slate-500 mt-1">
          Revenue performance, collections, debt exposure,
          losses and recovery insights.
        </p>
      </div>

      <RevenueKPICards />

      <RevenueByProvinceChart
        data={revenueByProvince}
      />

      <CollectionRateByProvinceChart
        data={collectionRateByProvince}
      />

      <OutstandingDebtByProvinceChart
        data={outstandingDebtByProvince}
      />

      <RevenueByTariffChart
        data={revenueByTariff}
      />
    </div>
  );
}