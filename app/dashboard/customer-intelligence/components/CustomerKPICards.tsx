import { getCustomers } from "@/app/data/demo/services/customersService";

export default async function CustomerKPICards() {
  const customers: any[] =
    await getCustomers();

  const totalCustomers = customers.length;

  const activeCustomers = customers.filter(
    (c) =>
      String(c.AccountStatus).toLowerCase() ===
      "active"
  ).length;

  const residentialCustomers =
    customers.filter(
      (c) =>
        String(
          c.CustomerSegment
        ).toLowerCase() ===
        "residential"
    ).length;

  const commercialCustomers =
    customers.filter(
      (c) =>
        String(
          c.CustomerSegment
        ).toLowerCase() ===
        "commercial"
    ).length;

  const industrialCustomers =
    customers.filter(
      (c) =>
        String(
          c.CustomerSegment
        ).toLowerCase() ===
        "industrial"
    ).length;

  const activePercent =
    totalCustomers > 0
      ? (
          (activeCustomers /
            totalCustomers) *
          100
        ).toFixed(1)
      : "0";

  const residentialPercent =
    totalCustomers > 0
      ? (
          (residentialCustomers /
            totalCustomers) *
          100
        ).toFixed(1)
      : "0";

  const commercialPercent =
    totalCustomers > 0
      ? (
          (commercialCustomers /
            totalCustomers) *
          100
        ).toFixed(1)
      : "0";

  const industrialPercent =
    totalCustomers > 0
      ? (
          (industrialCustomers /
            totalCustomers) *
          100
        ).toFixed(1)
      : "0";

  const kpis = [
    {
      label: "Total Customers",
      value:
        totalCustomers.toLocaleString(),
    },
    {
      label: "Active Customers",
      value: `${activePercent}%`,
    },
    {
      label: "Residential",
      value: `${residentialPercent}%`,
    },
    {
      label: "Commercial",
      value: `${commercialPercent}%`,
    },
    {
      label: "Industrial",
      value: `${industrialPercent}%`,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="bg-white rounded-lg shadow border border-slate-200 p-4"
        >
          <p className="text-sm text-slate-600">
            {kpi.label}
          </p>

          <p className="text-2xl font-bold text-slate-900 mt-2">
            {kpi.value}
          </p>
        </div>
      ))}
    </div>
  );
}