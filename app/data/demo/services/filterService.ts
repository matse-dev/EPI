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
    (item) =>
      item.Province === province
  );
}

export function filterByTown(
  data: any[],
  town?: string
) {
  if (
    !town ||
    town === "All Zones"
  ) {
    return data;
  }

  return data.filter(
    (item) =>
      item.Town === town
  );
}

export function filterByTransformer(
  data: any[],
  transformer?: string
) {
  if (
    !transformer ||
    transformer === "All Substations"
  ) {
    return data;
  }

  return data.filter(
    (item) =>
      item.TransformerID === transformer
  );
}