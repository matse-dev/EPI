export default function DataValidationPanel() {
  const validations = [
    {
      metric: "Records Loaded",
      value: "2.4M",
      colour: "text-green-600",
    },
    {
      metric: "Records Rejected",
      value: "1,238",
      colour: "text-red-600",
    },
    {
      metric: "Validation Pass Rate",
      value: "98.6%",
      colour: "text-green-600",
    },
    {
      metric: "Duplicate Detection",
      value: "0.8%",
      colour: "text-amber-600",
    },
    {
      metric: "Last Load Status",
      value: "Successful",
      colour: "text-green-600",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Data Validation
      </h2>

      <div className="space-y-4">
        {validations.map((item) => (
          <div
            key={item.metric}
            className="flex justify-between items-center border-b pb-2"
          >
            <span className="font-medium text-slate-700">
              {item.metric}
            </span>

            <span className={`font-bold ${item.colour}`}>
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}