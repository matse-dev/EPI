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

export function filterByIndustry(
  data: any[],
  industry?: string
) {
  if (
    !industry ||
    industry === "All Industries"
  ) {
    return data;
  }

  return data.filter(
    (item) =>
      item.Industry === industry
  );
}

export function filterByAssetStatus(
  data: any[],
  assetStatus?: string
) {
  if (
    !assetStatus ||
    assetStatus ===
      "All Asset Statuses"
  ) {
    return data;
  }

  return data.filter(
    (item) =>
      item.AssetStatus ===
      assetStatus
  );
}

export function filterByMeter(
  data: any[],
  meter?: string
) {
  if (
    !meter ||
    meter === "All Meters"
  ) {
    return data;
  }

  return data.filter(
    (item) =>
      item.MeterID === meter
  );
}