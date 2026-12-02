export default function EnergyFlowChart() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-8">
        Energy Flow Overview
      </h2>

      <div className="flex items-center justify-center gap-4 flex-wrap">

        <div className="w-48 p-4 text-center rounded-xl bg-blue-50 border border-blue-200">
          <p className="text-sm text-slate-600">Delivered</p>
          <p className="text-3xl font-bold text-blue-700">
            125 GWh
          </p>
        </div>

        <div className="text-3xl text-slate-400">→</div>

        <div className="w-48 p-4 text-center rounded-xl bg-green-50 border border-green-200">
          <p className="text-sm text-slate-600">Consumed</p>
          <p className="text-3xl font-bold text-green-700">
            115 GWh
          </p>
        </div>

        <div className="text-3xl text-slate-400">→</div>

        <div className="w-48 p-4 text-center rounded-xl bg-red-50 border border-red-200">
          <p className="text-sm text-slate-600">Losses</p>
          <p className="text-3xl font-bold text-red-600">
            10 GWh
          </p>
        </div>

        <div className="text-3xl text-slate-400">→</div>

        <div className="w-48 p-4 text-center rounded-xl bg-amber-50 border border-amber-200">
          <p className="text-sm text-slate-600">
            Revenue At Risk
          </p>
          <p className="text-3xl font-bold text-amber-600">
            R14.6M
          </p>
        </div>

      </div>
    </div>
  );
}