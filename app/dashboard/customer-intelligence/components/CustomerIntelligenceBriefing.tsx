import CustomerIntelligenceBriefingFiltered from "./CustomerIntelligenceBriefingFiltered";

export default function CustomerIntelligenceBriefing() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-2xl font-extrabold text-slate-900 mb-4">
        Customer Intelligence Briefing
      </h2>

      <CustomerIntelligenceBriefingFiltered />
    </div>
  );
}