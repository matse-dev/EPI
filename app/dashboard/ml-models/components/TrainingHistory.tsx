const trainingRuns = [
  {
    model: "Revenue Forecast",
    version: "v1.3",
    trained: "2026-11-28",
    accuracy: "94%",
  },
  {
    model: "Consumption Forecast",
    version: "v1.2",
    trained: "2026-11-29",
    accuracy: "92%",
  },
  {
    model: "Demand Forecast",
    version: "v1.4",
    trained: "2026-11-30",
    accuracy: "95%",
  },
  {
    model: "Customer Growth",
    version: "v1.1",
    trained: "2026-11-27",
    accuracy: "88%",
  },
];

export default function TrainingHistory() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="bg-slate-800 px-5 py-3">
        <h2 className="text-white text-lg font-semibold">
          Training History
        </h2>
      </div>

      <table className="w-full">
        <thead className="bg-slate-100">
          <tr>
            <th className="p-4 text-left">Model</th>
            <th className="p-4 text-left">Version</th>
            <th className="p-4 text-left">Last Trained</th>
            <th className="p-4 text-left">Accuracy</th>
          </tr>
        </thead>

        <tbody>
          {trainingRuns.map((run) => (
            <tr
              key={`${run.model}-${run.version}`}
              className="border-t border-slate-200"
            >
              <td className="p-4">{run.model}</td>
              <td className="p-4">{run.version}</td>
              <td className="p-4">{run.trained}</td>
              <td className="p-4">{run.accuracy}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}