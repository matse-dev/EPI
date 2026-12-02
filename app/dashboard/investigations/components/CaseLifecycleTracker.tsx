export default function InvestigationAssignmentBoard() {
  const assignments = [
    {
      caseId: "INV-001",
      assignedTo: "Revenue Protection",
      priority: "High",
      status: "Assigned",
      dueDate: "15 Dec",
    },
    {
      caseId: "INV-002",
      assignedTo: "Field Services",
      priority: "Medium",
      status: "Open",
      dueDate: "18 Dec",
    },
    {
      caseId: "INV-003",
      assignedTo: "Technical Team",
      priority: "High",
      status: "In Progress",
      dueDate: "12 Dec",
    },
    {
      caseId: "INV-004",
      assignedTo: "Operations",
      priority: "Low",
      status: "Pending",
      dueDate: "20 Dec",
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Investigation Assignment Board
      </h2>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left pb-2">Case</th>
            <th className="text-left pb-2">Assigned To</th>
            <th className="text-left pb-2">Priority</th>
            <th className="text-left pb-2">Status</th>
            <th className="text-left pb-2">Due Date</th>
          </tr>
        </thead>

        <tbody>
          {assignments.map((item) => (
            <tr key={item.caseId} className="border-b">
              <td className="py-3 font-semibold">
                {item.caseId}
              </td>

              <td>{item.assignedTo}</td>

              <td>{item.priority}</td>

              <td>{item.status}</td>

              <td>{item.dueDate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}