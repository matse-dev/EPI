import TariffImpactIntelligenceClient from "./TariffImpactIntelligenceClient";

import {
  getTariffImpactData,
} from "@/app/data/demo/services/tariffService";

export default async function TariffImpactIntelligence() {
  const data =
    await getTariffImpactData();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Tariff Impact Intelligence
      </h2>

      <TariffImpactIntelligenceClient
        data={data}
      />
    </div>
  );
}