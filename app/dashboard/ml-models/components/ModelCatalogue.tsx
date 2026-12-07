import { getMlModelSummary }
from "@/app/data/demo/loaders/mlModelService";

export default async function ModelCatalogue() {
  const result =
    await getMlModelSummary();

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="bg-slate-800 px-5 py-3">
        <h2 className="text-white text-lg font-semibold">
          Model Catalogue
        </h2>
      </div>

      <table className="w-full">
        <thead className="bg-slate-100">
          <tr>
            <th className="p-4 text-left">
              Model
            </th>

            <th className="p-4 text-left">
              Accuracy
            </th>

            <th className="p-4 text-left">
              Confidence
            </th>

            <th className="p-4 text-left">
              Status
            </th>

            <th className="p-4 text-left">
              Last Trained
            </th>
          </tr>
        </thead>

        <tbody>
          {result.models.map((model: any) => (
            <tr
              key={model.ModelName}
              className="border-t border-slate-200"
            >
              <td className="p-4">
                {model.ModelName}
              </td>

              <td className="p-4">
                {model.Accuracy}%
              </td>

              <td className="p-4">
                {model.ConfidenceScore}%
              </td>

              <td className="p-4">
                <span
                  className={`px-2 py-1 rounded ${
                    model.Status === "Active"
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {model.Status}
                </span>
              </td>

              <td className="p-4">
                {model.LastTrained}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}