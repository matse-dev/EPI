export default function DataLineagePanel() {
  const lineage = [
    "AMI Metering",
    "Staging Area",
    "Validation Engine",
    "Transformation Layer",
    "EPI Analytics",
    "Dashboards & Reports",
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Data Lineage
      </h2>

      <div className="space-y-3">
        {lineage.map((step, index) => (
          <div key={step}>
            <div className="bg-slate-100 rounded-lg p-3 text-center font-medium">
              {step}
            </div>

            {index < lineage.length - 1 && (
              <div className="text-center text-slate-400 py-1">
                ↓
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}