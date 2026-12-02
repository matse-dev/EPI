import { assetRiskMatrixData } from "../data/assetRiskMatrixData";

export default function AssetRiskMatrix() {
  const { matrix, likelihood, impact } =
    assetRiskMatrixData;

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[420px]">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Asset Risk Matrix
      </h2>

      <p className="text-slate-800 font-medium mb-4">
        Likelihood vs Impact Distribution
      </p>

      <div className="overflow-auto">
        <table className="w-full text-center border-collapse">
          <thead>
            <tr>
              <th className="p-3"></th>

              {impact.map((item) => (
                <th
                  key={item}
                  className="p-3 font-bold text-slate-900"
                >
                  {item} Impact
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {matrix.map((row, rowIndex) => (
              <tr key={rowIndex}>
                <td className="font-bold text-slate-900 p-3">
                  {likelihood[rowIndex]} Risk
                </td>

                {row.map((value, cellIndex) => {
                  let colour =
                    "bg-green-300 text-slate-900";

                  if (Number(value) >= 10)
                    colour =
                      "bg-amber-300 text-slate-900";

                  if (Number(value) >= 20)
                    colour =
                      "bg-red-400 text-white";

                  return (
                    <td key={cellIndex} className="p-2">
                      <div
                        className={`${colour} rounded-lg p-4 font-bold text-lg`}
                      >
                        {value}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}