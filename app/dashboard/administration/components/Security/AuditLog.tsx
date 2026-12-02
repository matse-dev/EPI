export default function AuditLog() {
  const logs = [
    "User login successful",
    "Role updated for Energy Analyst",
    "Asset Management dashboard accessed",
    "Revenue report exported",
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Audit Log
      </h2>

      <div className="space-y-3">
        {logs.map((log) => (
          <div
            key={log}
            className="border-b border-slate-200 pb-2 text-slate-700"
          >
            {log}
          </div>
        ))}
      </div>
    </div>
  );
}