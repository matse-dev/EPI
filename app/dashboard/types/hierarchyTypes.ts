export interface HierarchyLevel {
  level1: string;
  level2: string;
  level3: string;
  level4: string;
}

export interface TimeFilter {
  period: string;
}

export interface HierarchyConfiguration {
  level1Label: string;
  level2Label: string;
  level3Label: string;
  level4Label: string;

  level1Values: string[];
  level2Values: string[];
  level3Values: string[];
  level4Values: string[];
}