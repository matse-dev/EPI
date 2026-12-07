import { loadConsumption } from "./consumptionLoader";

async function run() {
  const data: any[] = await loadConsumption();

  console.log("First Record:", data[0]);

  console.log("Kwh:", data[0].Kwh);

  console.log("Type:", typeof data[0].Kwh);

  const total = data.reduce(
    (sum, row) => sum + Number(row.Kwh),
    0
  );

  console.log("Total KWh:", total);
}

run();