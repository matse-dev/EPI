export default function InvestigationQueue() {
  const investigations = [
    {
      id: "INV-001",
      feeder: "Feeder 17",
      priority: "High",
      status: "Assigned",
    },
    {
      id: "INV-002",
      feeder: "Feeder 08",
      priority: "Medium",
      status: "Open",
    },
    {
      id: "INV-003",
      feeder: "Feeder 32",
      priority: "High",
      status: "In Progress",
    },
    {
      id: "INV-004",
      feeder: "Feeder 21",
      priority: "Low",
      status: "Pending",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Investigation Queue
      </h2>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left pb-2">Case</th>
            <th className="text-left pb-2">Location</th>
            <th className="text-left pb-2">Priority</th>
            <th className="text-left pb-2">Status</th>
          </tr>
        </thead>

        <tbody>
          {investigations.map((item) => (
            <tr key={item.id} className="border-b">
              <td className="py-3 font-semibold">
                {item.id}
              </td>

              <td>{item.feeder}</td>

              <td>{item.priority}</td>

              <td>{item.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
