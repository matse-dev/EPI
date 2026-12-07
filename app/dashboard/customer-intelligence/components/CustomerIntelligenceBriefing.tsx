import { getCustomers } from "@/app/data/demo/services/customersService";

export default async function CustomerIntelligenceBriefing() {
  const customers: any[] =
    await getCustomers();

  const totalCustomers =
    customers.length;

  const activeCustomers =
    customers.filter(
      (c) =>
        String(
          c.AccountStatus
        ).toLowerCase() === "active"
    ).length;

  const provinceMap =
    customers.reduce(
      (
        acc: Record<string, number>,
        customer
      ) => {
        const province =
          customer.Province ||
          "Unknown";

        acc[province] =
          (acc[province] || 0) + 1;

        return acc;
      },
      {}
    );

  const topProvince =
    Object.entries(
      provinceMap
    ).sort(
      (a, b) =>
        Number(b[1]) -
        Number(a[1])
    )[0];

  const tariffCount = new Set(
    customers.map(
      (c) => c.TariffCode
    )
  ).size;

  const industryCount = new Set(
    customers.map(
      (c) => c.Industry
    )
  ).size;

  const insights = [
    {
      category: "Customer Base",
      description: `${totalCustomers.toLocaleString()} customers are currently registered in the platform.`,
    },
    {
      category: "Account Health",
      description: `${activeCustomers.toLocaleString()} customer accounts are currently active.`,
    },
    {
      category: "Geographic Footprint",
      description: `Highest customer concentration is in ${topProvince?.[0]}.`,
    },
    {
      category: "Tariff Coverage",
      description: `${tariffCount} tariff categories are represented across the customer base.`,
    },
    {
      category: "Industry Coverage",
      description: `${industryCount} industry categories are represented in the dataset.`,
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Customer Intelligence Briefing
      </h2>

      <div className="space-y-3">
        {insights.map((item, index) => (
          <div
            key={index}
            className="border-l-4 border-indigo-500 bg-slate-50 p-3"
          >
            <div className="font-semibold mb-1">
              {item.category}
            </div>

            <div className="text-sm text-slate-700">
              {item.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}