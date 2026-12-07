export function filterByProvince(
  data: any[],
  province?: string
) {
  if (
    !province ||
    province === "All Regions"
  ) {
    return data;
  }

  return data.filter(
    (item) => item.Province === province
  );
}