import IndustryDistributionFiltered from "./IndustryDistributionFiltered";

export default function IndustryDistribution() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Industry Distribution
      </h2>

      <IndustryDistributionFiltered />
    </div>
  );
}