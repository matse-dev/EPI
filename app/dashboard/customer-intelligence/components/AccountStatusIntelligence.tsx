import { loadCustomers } from "@/app/data/demo/loaders/customersLoader";

export default async function AccountStatusIntelligence() {
  const customers: any[] = await loadCustomers();

  const totalCustomers = customers.length;

  const statuses = [
    "Active",
    "Inactive",
    "Pending",
    "Suspended",
  ];

  const accountStatusData = statuses.map(
    (status) => {
      const count = customers.filter(
        (c) =>
          String(c.AccountStatus).toLowerCase() ===
          status.toLowerCase()
      ).length;

      const percentage =
        totalCustomers > 0
          ? Number(
              (
                (count / totalCustomers) *
                100
              ).toFixed(1)
            )
          : 0;

      return {
        status,
        customers: percentage,
      };
    }
  );

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Account Status Share (%)
      </h2>

      <div className="space-y-3">
        {accountStatusData.map((item) => (
          <div
            key={item.status}
            className="flex justify-between border-b border-slate-200 pb-2"
          >
            <span>{item.status}</span>

            <span className="font-bold">
              {item.customers}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}