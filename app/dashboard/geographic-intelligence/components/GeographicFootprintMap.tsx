import { geographicFootprintData } from "../data/geographicFootprintData";

export default function GeographicFootprintMap() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Geographic Footprint
      </h2>

      <p className="text-sm text-slate-600 mb-6">
        Energy delivery, consumption and revenue footprint
        across monitored regions.
      </p>

      <div className="space-y-4">
        {geographicFootprintData.map((item) => (
          <div
            key={item.province}
            className="border border-slate-200 rounded-lg p-4"
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-slate-900">
                {item.province}
              </h3>

              <span className="text-sm text-slate-500">
                Revenue: R{item.revenue}M
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500">
                  Delivery
                </p>

                <p className="font-bold text-blue-600">
                  {item.delivery} GWh
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Consumption
                </p>

                <p className="font-bold text-green-600">
                  {item.consumption} GWh
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}