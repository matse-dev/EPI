import TariffIntelligenceFiltered from "./TariffIntelligenceFiltered";

export default function TariffIntelligence() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-2xl font-extrabold text-slate-900 mb-4">
        Tariff Intelligence
      </h2>

      <TariffIntelligenceFiltered />
    </div>
  );
}