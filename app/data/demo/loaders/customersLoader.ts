import * as XLSX from "xlsx";
import fs from "fs";

let cachedCustomers: any[] | null = null;

export async function loadCustomers() {
  if (cachedCustomers) {
    return cachedCustomers;
  }

  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\customers.xlsx";

  const buffer =
    fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const sheetName =
    workbook.SheetNames[0];

  const worksheet =
    workbook.Sheets[sheetName];

  cachedCustomers =
    XLSX.utils.sheet_to_json(
      worksheet
    );

  return cachedCustomers;
}