import { investigationQueueData } from "../data/investigationQueueData";

export default function InvestigationQueue() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Investigation Queue
      </h2>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left pb-2">Case</th>
            <th className="text-left pb-2">Location</th>
            <th className="text-left pb-2">Priority</th>
            <th className="text-left pb-2">Status</th>
          </tr>
        </thead>

        <tbody>
          {investigationQueueData.map((item) => (
            <tr
              key={item.id}
              className="border-b"
            >
              <td className="py-3 font-semibold">
                {item.id}
              </td>

              <td>{item.feeder}</td>

              <td>{item.priority}</td>

              <td>{item.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}