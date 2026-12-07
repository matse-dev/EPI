import { loadHierarchy } from "../loaders/hierarchyLoader";

export async function getGeographicRiskData() {
  const hierarchy: any[] =
    await loadHierarchy();

  const grouped = hierarchy.reduce(
    (acc: Record<string, number>, row) => {
      const province =
        row.Province || "Unknown";

      acc[province] =
        (acc[province] || 0) + 1;

      return acc;
    },
    {}
  );

  return Object.entries(grouped).map(
    ([name, count]) => ({
      name,
      risk:
        count > 700
          ? "High"
          : count > 400
          ? "Medium"
          : "Low",
      colour:
        count > 700
          ? "bg-red-500"
          : count > 400
          ? "bg-amber-500"
          : "bg-green-500",
    })
  );
}