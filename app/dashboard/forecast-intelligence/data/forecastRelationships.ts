export const forecastRelationships = {
  demandForecast: [
    "Weather",
    "Population Growth",
    "Customer Growth",
  ],

  consumptionForecast: [
    "Weather",
    "GDP",
    "Tariff Changes",
  ],

  revenueForecast: [
    "GDP",
    "Inflation",
    "Tariff Changes",
    "Consumption Forecast",
  ],

  customerGrowthForecast: [
    "Population Growth",
    "Economic Activity",
  ],
};