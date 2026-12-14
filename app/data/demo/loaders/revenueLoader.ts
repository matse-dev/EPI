import * as XLSX from "xlsx";
import fs from "fs";

export async function loadRevenue() {
  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\revenue.xlsx";

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const sheetName = workbook.SheetNames[0];

  const data = XLSX.utils.sheet_to_json(
    workbook.Sheets[sheetName]
  );

  return data;
}