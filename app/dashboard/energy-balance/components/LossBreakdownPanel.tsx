import { lossBreakdownData } from "../data/lossBreakdownData";

export default function LossBreakdownPanel() {
  return (
    <div className="text-slate-800">
      <h2 className="text-xl font-bold mb-4 text-slate-900">
        Loss Breakdown
      </h2>

      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-red-600">
            Technical Losses
          </h3>

          <ul className="list-disc list-inside text-sm mt-2 text-slate-700">
            {lossBreakdownData.technicalLosses.map(
              (item) => (
                <li key={item.category}>
                  {item.category}: {item.value}
                </li>
              )
            )}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-orange-600">
            Non-Technical Losses
          </h3>

          <ul className="list-disc list-inside text-sm mt-2 text-slate-700">
            {lossBreakdownData.nonTechnicalLosses.map(
              (item) => (
                <li key={item.category}>
                  {item.category}: {item.value}
                </li>
              )
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}