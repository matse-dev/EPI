import { HierarchyConfiguration } from "../types/hierarchyTypes";

export const hierarchyConfiguration: HierarchyConfiguration = {
  level1Label: "Cluster",
  level2Label: "Region",
  level3Label: "Zone",
  level4Label: "Substation",

  level1Values: [
    "All Clusters",
    "Gauteng",
    "KZN",
    "Western Cape",
    "Eastern Cape",
  ],

  level2Values: [
    "All Regions",
    "Gauteng",
    "Limpopo",
    "Mpumalanga",
    "North West",
  ],

  level3Values: [
    "All Zones",
    "Zone 1",
    "Zone 2",
    "Zone 3",
  ],

  level4Values: [
    "All Substations",
    "SUB-0001",
    "SUB-0002",
    "SUB-0003",
  ],
};