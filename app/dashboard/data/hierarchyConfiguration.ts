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
    "Town_6",
    "Town_15",
    "Town_24",
    "Town_33",
    "Town_42",
    "Town_51",
    "Town_60",
    "Town_69",
  ],

  level4Values: [
    "All Substations",
    "TR000006",
    "TR000015",
    "TR000024",
    "TR000033",
    "TR000042",
    "TR000051",
    "TR000060",
    "TR000069",
  ],
};
