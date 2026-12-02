export default function EnergyFlowDiagram() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-6">
        Energy Balance Flow
      </h2>

      <div className="grid grid-cols-4 gap-4 text-center">
        <div className="p-4 border border-slate-200 rounded-lg">
          <p className="text-sm font-medium text-slate-600">
            Delivered
          </p>
          <p className="text-2xl font-bold text-slate-900">
            125 GWh
          </p>
        </div>

        <div className="p-4 border border-slate-200 rounded-lg">
          <p className="text-sm font-medium text-slate-600">
            Consumed
          </p>
          <p className="text-2xl font-bold text-slate-900">
            115 GWh
          </p>
        </div>

        <div className="p-4 border border-slate-200 rounded-lg">
          <p className="text-sm font-medium text-slate-600">
            Total Losses
          </p>
          <p className="text-2xl font-bold text-red-600">
            10 GWh
          </p>
        </div>

        <div className="p-4 border border-slate-200 rounded-lg">
          <p className="text-sm font-medium text-slate-600">
            Revenue At Risk
          </p>
          <p className="text-2xl font-bold text-orange-600">
            R14.6M
          </p>
        </div>
      </div>
    </div>
  );
}