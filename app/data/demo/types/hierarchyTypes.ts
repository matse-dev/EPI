export interface HierarchyNode {
  Cluster: string;
  CNC: string;
  Province: string;
  Town: string;

  SubstationID: string;
  Substation: string;
  SubstationLatitude: number;
  SubstationLongitude: number;

  FeederID: string;
  Feeder: string;
  FeederLatitude: number;
  FeederLongitude: number;

  TransformerID: string;
  Transformer: string;
  TransformerLatitude: number;
  TransformerLongitude: number;
}