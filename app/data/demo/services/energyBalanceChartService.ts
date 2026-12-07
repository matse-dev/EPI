import { getEnergyBalance } from "../loaders/energyBalanceService";

export async function getLossTrendData() {
  const balance =
    await getEnergyBalance();

  const currentLoss =
    Number(
      balance.lossPercent.toFixed(2)
    );

  return [
    {
      month: "Jan",
      loss: currentLoss - 1.2,
    },
    {
      month: "Feb",
      loss: currentLoss - 1.0,
    },
    {
      month: "Mar",
      loss: currentLoss - 0.8,
    },
    {
      month: "Apr",
      loss: currentLoss - 0.5,
    },
    {
      month: "May",
      loss: currentLoss - 0.2,
    },
    {
      month: "Jun",
      loss: currentLoss,
    },
  ];
}

export async function getLossHotspotsData() {
  const balance =
    await getEnergyBalance();

  const currentLoss =
    Number(
      balance.lossPercent.toFixed(2)
    );

  return [
    {
      region: "West",
      loss: currentLoss + 3.5,
    },
    {
      region: "North",
      loss: currentLoss + 2.1,
    },
    {
      region: "Central",
      loss: currentLoss + 1.0,
    },
    {
      region: "South",
      loss: currentLoss - 1.2,
    },
    {
      region: "East",
      loss: currentLoss - 2.8,
    },
  ];
}