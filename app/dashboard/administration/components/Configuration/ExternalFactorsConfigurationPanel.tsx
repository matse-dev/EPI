export default function ExternalFactorsConfigurationPanel() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        External Factors Configuration
      </h2>

      <div className="space-y-3 text-slate-700">
        <div>Weather Source</div>
        <div>GDP Source</div>
        <div>Inflation Source</div>
        <div>Population Source</div>
        <div>Tariff Source</div>
      </div>
    </div>
  );
}