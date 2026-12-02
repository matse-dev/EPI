import { networkHealthData } from "../data/networkHealthData";

export default function NetworkHealthIndex() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Network Health Index
      </h2>

      <div className="flex items-center justify-between h-[300px]">
        <div className="space-y-5 pl-4 min-w-[200px]">
          {networkHealthData.indicators.map((indicator) => (
            <div
              key={indicator.category}
              className="flex justify-between items-center"
            >
              <span className="font-medium text-slate-700">
                {indicator.category}
              </span>

              <span
                className={`font-bold text-lg ${indicator.colour}`}
              >
                {indicator.score}
              </span>
            </div>
          ))}
        </div>

        <div className="flex-1 flex justify-center">
          <div className="w-40 h-40 rounded-full border-[12px] border-green-500 flex items-center justify-center">
            <div className="text-center">
              <p className="text-5xl font-bold text-slate-900">
                {networkHealthData.overallScore}
              </p>

              <p className="text-sm font-medium text-slate-500">
                out of 100
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}