export default function AccessControl() {
  const permissions = [
    "Energy Balance Access",
    "Asset Management Access",
    "Statistics & Intelligence Access",
    "Executive Dashboard Access",
    "System Administration Access",
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Access Control
      </h2>

      <div className="space-y-3">
        {permissions.map((permission) => (
          <div
            key={permission}
            className="border-b border-slate-200 pb-2 text-slate-700"
          >
            {permission}
          </div>
        ))}
      </div>
    </div>
  );
}