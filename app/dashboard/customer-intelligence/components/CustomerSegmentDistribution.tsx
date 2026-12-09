import CustomerSegmentDistributionFiltered from "./CustomerSegmentDistributionFiltered";

export default function CustomerSegmentDistribution() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px]">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Customer Segment Share (%)
      </h2>

      <CustomerSegmentDistributionFiltered />
    </div>
  );
}