export default function ClientProfilePanel() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Client Profile
      </h2>

      <div className="space-y-4">

        <div className="flex justify-between border-b pb-2">
          <span>Client</span>
          <span className="font-semibold">
            Eskom Distribution
          </span>
        </div>

        <div className="flex justify-between border-b pb-2">
          <span>Clusters</span>
          <span className="font-semibold">
            6
          </span>
        </div>

        <div className="flex justify-between border-b pb-2">
          <span>Regions</span>
          <span className="font-semibold">
            28
          </span>
        </div>

        <div className="flex justify-between border-b pb-2">
          <span>Zones</span>
          <span className="font-semibold">
            124
          </span>
        </div>

        <div className="flex justify-between border-b pb-2">
          <span>Substations</span>
          <span className="font-semibold">
            1,350
          </span>
        </div>

        <div className="flex justify-between border-b pb-2">
          <span>Feeders</span>
          <span className="font-semibold">
            8,700
          </span>
        </div>

        <div className="flex justify-between">
          <span>Refresh Schedule</span>
          <span className="font-semibold text-green-600">
            Daily
          </span>
        </div>

      </div>
    </div>
  );
}