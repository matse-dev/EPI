const performance = [
  {
    model: "Revenue Forecast",
    accuracy: "94%",
    rmse: "2.1%",
  },
  {
    model: "Consumption Forecast",
    accuracy: "92%",
    rmse: "3.4%",
  },
  {
    model: "Demand Forecast",
    accuracy: "95%",
    rmse: "1.8%",
  },
  {
    model: "Customer Growth",
    accuracy: "88%",
    rmse: "4.2%",
  },
];

export default function ModelPerformance() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="bg-slate-800 px-5 py-3">
        <h2 className="text-white text-lg font-semibold">
          Model Performance
        </h2>
      </div>

      <table className="w-full">
        <thead className="bg-slate-100">
          <tr>
            <th className="p-4 text-left">Model</th>
            <th className="p-4 text-left">Accuracy</th>
            <th className="p-4 text-left">RMSE</th>
          </tr>
        </thead>

        <tbody>
          {performance.map((item) => (
            <tr
              key={item.model}
              className="border-t border-slate-200"
            >
              <td className="p-4">{item.model}</td>
              <td className="p-4">{item.accuracy}</td>
              <td className="p-4">{item.rmse}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}