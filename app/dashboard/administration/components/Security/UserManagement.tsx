export default function UserManagement() {
  const users = [
    { name: "System Administrator", role: "Admin" },
    { name: "Operations Manager", role: "Manager" },
    { name: "Energy Analyst", role: "Analyst" },
    { name: "Technical Engineer", role: "Engineer" },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        User Management
      </h2>

      <div className="space-y-3">
        {users.map((user) => (
          <div
            key={user.name}
            className="flex justify-between border-b border-slate-200 pb-2"
          >
            <span className="text-slate-800">
              {user.name}
            </span>

            <span className="font-semibold text-slate-600">
              {user.role}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}