export default function CustomerConfigurationPanel() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Customer Configuration
      </h2>

      <div className="space-y-3 text-slate-700">
        <div>Industry</div>
        <div>Customer Segment</div>
        <div>Tariff Code</div>
        <div>Account Status</div>
        <div>Province</div>
        <div>Town</div>
      </div>
    </div>
  );
}