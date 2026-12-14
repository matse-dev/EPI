import { loadRevenue } from "@/app/data/demo/loaders/revenueLoader";

export async function getRevenueByProvinceData() {
  const revenue: any[] = await loadRevenue();

  const grouped = new Map<
    string,
    {
      revenue: number;
      collected: number;
      outstanding: number;
    }
  >();

  revenue.forEach((row) => {
    const province = row.Province || "Unknown";

    if (!grouped.has(province)) {
      grouped.set(province, {
        revenue: 0,
        collected: 0,
        outstanding: 0,
      });
    }

    const current = grouped.get(province)!;

    current.revenue += Number(row.RevenueAmount || 0);
    current.collected += Number(row.CollectedAmount || 0);
    current.outstanding += Number(row.OutstandingAmount || 0);
  });

  return Array.from(grouped.entries()).map(([province, values]) => ({
    province,
    revenue: Number(values.revenue.toFixed(2)),
    collected: Number(values.collected.toFixed(2)),
    outstanding: Number(values.outstanding.toFixed(2)),
  }));
}

export async function getCollectionRateByProvinceData() {
  const revenue: any[] = await loadRevenue();

  const grouped = new Map<
    string,
    {
      totalRate: number;
      count: number;
    }
  >();

  revenue.forEach((row) => {
    const province = row.Province || "Unknown";

    if (!grouped.has(province)) {
      grouped.set(province, {
        totalRate: 0,
        count: 0,
      });
    }

    const current = grouped.get(province)!;

    current.totalRate += Number(row.CollectionRate || 0);
    current.count += 1;
  });

  return Array.from(grouped.entries()).map(([province, values]) => ({
    province,
    collectionRate:
      values.count > 0
        ? Number((values.totalRate / values.count).toFixed(2))
        : 0,
  }));
}

export async function getOutstandingDebtByProvinceData() {
  const revenue: any[] = await loadRevenue();

  const grouped = new Map<string, number>();

  revenue.forEach((row) => {
    const province = row.Province || "Unknown";

    if (!grouped.has(province)) {
      grouped.set(province, 0);
    }

    grouped.set(
      province,
      grouped.get(province)! + Number(row.OutstandingAmount || 0)
    );
  });

  return Array.from(grouped.entries()).map(
    ([province, outstanding]) => ({
      province,
      outstanding: Number(outstanding.toFixed(2)),
    })
  );
}

export async function getRevenueByTariffData() {
  const revenue: any[] = await loadRevenue();

  const grouped = new Map<string, number>();

  revenue.forEach((row) => {
    const tariff = row.TariffCode || "Unknown";

    if (!grouped.has(tariff)) {
      grouped.set(tariff, 0);
    }

    grouped.set(
      tariff,
      grouped.get(tariff)! + Number(row.RevenueAmount || 0)
    );
  });

  return Array.from(grouped.entries()).map(
    ([tariff, revenue]) => ({
      tariff,
      revenue: Number(revenue.toFixed(2)),
    })
  );
}