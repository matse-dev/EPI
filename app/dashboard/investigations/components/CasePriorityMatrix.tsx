export default function CasePriorityMatrix() {
  const priorities = [
    {
      priority: "High",
      cases: 32,
      colour: "bg-red-100 border-red-300 text-red-700",
    },
    {
      priority: "Medium",
      cases: 78,
      colour: "bg-amber-100 border-amber-300 text-amber-700",
    },
    {
      priority: "Low",
      cases: 135,
      colour: "bg-green-100 border-green-300 text-green-700",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Case Priority Matrix
      </h2>

      <div className="space-y-4">
        {priorities.map((item) => (
          <div
            key={item.priority}
            className={`border rounded-lg p-4 ${item.colour}`}
          >
            <div className="flex justify-between items-center">
              <span className="font-semibold">
                {item.priority} Priority
              </span>

              <span className="text-2xl font-bold">
                {item.cases}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}