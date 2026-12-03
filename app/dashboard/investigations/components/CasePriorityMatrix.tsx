import { casePriorityMatrixData } from "../data/casePriorityMatrixData";

export default function CasePriorityMatrix() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Case Priority Matrix
      </h2>

      <div className="space-y-4">
        {casePriorityMatrixData.map((item) => (
          <div
            key={item.priority}
            className={`border rounded-lg p-4 ${item.colour}`}
          >
            <div className="flex justify-between items-center">
              <span className="font-semibold">
                {item.priority} Priority
              </span>

              <span className="text-2xl font-bold">
                {item.cases}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}