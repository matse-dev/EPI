export default function TariffConfigurationPanel() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Tariff Configuration
      </h2>

      <div className="space-y-3 text-slate-700">
        <div>Residential</div>
        <div>Commercial</div>
        <div>Industrial</div>
        <div>Municipal</div>
      </div>
    </div>
  );
}