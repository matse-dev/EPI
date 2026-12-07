export function applyFilters(
  data: any[],
  filters: any
) {
  let filtered = [...data];

  if (
    filters.level1 &&
    filters.level1 !== "All Regions"
  ) {
    filtered = filtered.filter(
      (item: any) =>
        item.Province === filters.level1
    );
  }

  return filtered;
}