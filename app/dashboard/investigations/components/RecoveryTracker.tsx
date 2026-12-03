import { recoveryTrackerData } from "../data/recoveryTrackerData";

export default function RecoveryTracker() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Recovery Tracker
      </h2>

      <div className="grid grid-cols-2 gap-4">
        {recoveryTrackerData.map((item) => (
          <div
            key={item.label}
            className={`${item.background} border rounded-lg p-4`}
          >
            <p className="text-sm text-slate-600">
              {item.label}
            </p>

            <p className={`text-3xl font-bold ${item.colour}`}>
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}