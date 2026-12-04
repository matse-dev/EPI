export const forecastOutputsConfiguration = [
  {
    forecast: "Demand Forecast",
    businessPurpose: "Predict future energy demand",
    drivers: [
      "Weather",
      "Population Growth",
      "Customer Growth",
    ],
  },
  {
    forecast: "Consumption Forecast",
    businessPurpose: "Predict future energy consumption",
    drivers: [
      "Weather",
      "GDP",
      "Tariff Changes",
    ],
  },
  {
    forecast: "Revenue Forecast",
    businessPurpose: "Predict future revenue performance",
    drivers: [
      "GDP",
      "Inflation",
      "Tariff Changes",
      "Consumption Forecast",
    ],
  },
  {
    forecast: "Customer Growth Forecast",
    businessPurpose: "Predict future customer growth",
    drivers: [
      "Population Growth",
      "Economic Activity",
    ],
  },
];