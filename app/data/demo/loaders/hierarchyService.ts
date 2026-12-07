import { loadHierarchy } from "./hierarchyLoader";
import { HierarchyNode } from "../types/hierarchyTypes";

export async function getHierarchySummary() {
  const hierarchy =
    (await loadHierarchy()) as HierarchyNode[];

  return {
    records: hierarchy.length,

    clusters: [
      ...new Set(
        hierarchy.map((h) => h.Cluster)
      ),
    ],

    cncList: [
      ...new Set(
        hierarchy.map((h) => h.CNC)
      ),
    ],

    provinces: [
      ...new Set(
        hierarchy.map((h) => h.Province)
      ),
    ],

    towns: [
      ...new Set(
        hierarchy.map((h) => h.Town)
      ),
    ],

    substations: [
      ...new Set(
        hierarchy.map((h) => h.Substation)
      ),
    ],

    feeders: [
      ...new Set(
        hierarchy.map((h) => h.Feeder)
      ),
    ],

    transformers: [
      ...new Set(
        hierarchy.map((h) => h.Transformer)
      ),
    ],

    hierarchy,
  };
}