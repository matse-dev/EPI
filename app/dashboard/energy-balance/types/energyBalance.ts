export interface EnergyBalanceData {
  deliveredKwh: number;
  consumedKwh: number;
  varianceKwh: number;
  lossPercent: number;
  customerCount: number;
  feederCount: number;
}