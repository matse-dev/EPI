import BreadcrumbNavigation from "../components/BreadcrumbNavigation";
import DashboardHeader from "../components/DashboardHeader";

import RevenueKPICards from "./components/RevenueKPICards";
import RevenueByProvinceContainer from "./components/RevenueByProvinceContainer";
import CollectionRateByProvinceChart from "./components/CollectionRateByProvinceChart";
import OutstandingDebtByProvinceChart from "./components/OutstandingDebtByProvinceChart";
import RevenueByTariffChart from "./components/RevenueByTariffChart";
import RevenueByPaymentStatusChart from "./components/RevenueByPaymentStatusChart";
import RevenueByInvoiceStatusChart from "./components/RevenueByInvoiceStatusChart";
import TopRevenueCustomersChart from "./components/TopRevenueCustomersChart";
import RevenueByTownChart from "./components/RevenueByTownChart";
import RevenueByTransformerChart from "./components/RevenueByTransformerChart";

import {
  getCollectionRateByProvinceData,
  getOutstandingDebtByProvinceData,
  getRevenueByTariffData,
  getRevenueByPaymentStatusData,
  getRevenueByInvoiceStatusData,
  getTopRevenueCustomersData,
  getRevenueByTownData,
  getRevenueByTransformerData,
} from "@/app/data/demo/services/revenueService";

export default async function RevenueIntelligencePage() {
  const collectionRateByProvince =
    await getCollectionRateByProvinceData();

  const outstandingDebtByProvince =
    await getOutstandingDebtByProvinceData();

  const revenueByTariff =
    await getRevenueByTariffData();

  const revenueByPaymentStatus =
    await getRevenueByPaymentStatusData();

  const revenueByInvoiceStatus =
    await getRevenueByInvoiceStatusData();

  const topRevenueCustomers =
    await getTopRevenueCustomersData();

  const revenueByTown =
    await getRevenueByTownData();

  const revenueByTransformer =
    await getRevenueByTransformerData();

  return (
    <main className="min-h-screen bg-slate-100 p-6 space-y-6">
      <BreadcrumbNavigation />
      <DashboardHeader />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Revenue Intelligence
        </h1>

        <p className="text-slate-800 mt-2">
          Revenue performance, collections, debt exposure,
          losses and recovery insights.
        </p>
      </div>

      <RevenueKPICards />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <RevenueByProvinceContainer />

        <CollectionRateByProvinceChart
          data={collectionRateByProvince}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <OutstandingDebtByProvinceChart
          data={outstandingDebtByProvince}
        />

        <RevenueByTariffChart
          data={revenueByTariff}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <RevenueByPaymentStatusChart
          data={revenueByPaymentStatus}
        />

        <RevenueByInvoiceStatusChart
          data={revenueByInvoiceStatus}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <TopRevenueCustomersChart
          data={topRevenueCustomers}
        />

        <RevenueByTownChart
          data={revenueByTown}
        />
      </div>

      <RevenueByTransformerChart
        data={revenueByTransformer}
      />
    </main>
  );
}