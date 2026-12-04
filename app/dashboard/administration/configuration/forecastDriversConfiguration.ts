export const forecastDriversConfiguration = [
  {
    driver: "Weather",
    enabled: true,
    impacts: [
      "Demand Forecast",
      "Consumption Forecast",
    ],
  },
  {
    driver: "GDP",
    enabled: true,
    impacts: [
      "Revenue Forecast",
      "Consumption Forecast",
    ],
  },
  {
    driver: "Inflation",
    enabled: true,
    impacts: [
      "Revenue Forecast",
      "Customer Growth Forecast",
    ],
  },
  {
    driver: "Population Growth",
    enabled: true,
    impacts: [
      "Demand Forecast",
      "Customer Growth Forecast",
    ],
  },
  {
    driver: "Tariff Changes",
    enabled: true,
    impacts: [
      "Revenue Forecast",
      "Consumption Forecast",
    ],
  },
];