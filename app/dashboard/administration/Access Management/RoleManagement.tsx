import { getRoles } from "@/app/data/demo/services/administrationService";

export default async function RoleManagement() {
  const roles = await getRoles();

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Role Management
      </h2>

      <div className="space-y-3">
        {roles.map((role) => (
          <div
            key={role}
            className="border-b border-slate-200 pb-2 text-slate-700"
          >
            {role}
          </div>
        ))}
      </div>
    </div>
  );
}
