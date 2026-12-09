import AccountStatusIntelligenceFiltered from "./AccountStatusIntelligenceFiltered";

export default function AccountStatusIntelligence() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Account Status Share (%)
      </h2>

      <AccountStatusIntelligenceFiltered />
    </div>
  );
}