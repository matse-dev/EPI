import { loadCustomers } from "./customersLoader";

async function run() {
  const customers = await loadCustomers();

  console.log(customers.length);

  console.log(customers[0]);
}

run();