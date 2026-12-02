import { predictiveAlertsData } from "../data/predictiveAlertsData";

export default function PredictiveAlerts() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Predictive Alerts
      </h2>

      <div className="space-y-3">
        {predictiveAlertsData.map((alert) => (
          <div
            key={alert}
            className="border-b border-slate-200 pb-2 text-slate-700"
          >
            {alert}
          </div>
        ))}
      </div>
    </div>
  );
}