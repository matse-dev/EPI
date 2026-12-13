import * as XLSX from "xlsx";
import fs from "fs";

let cachedConsumption: any[] | null = null;

export async function loadConsumption() {
  if (cachedConsumption) {
    return cachedConsumption;
  }

  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\consumption.xlsx";

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  cachedConsumption =
    XLSX.utils.sheet_to_json(worksheet);

  return cachedConsumption;
}