export default function ClientOnboardingDashboard() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-6">
        Client Onboarding Dashboard
      </h2>

      <div className="space-y-5">

        <div>
          <div className="flex justify-between mb-1">
            <span className="font-medium text-slate-700">
              Onboarding Progress
            </span>

            <span className="font-bold text-blue-600">
              78%
            </span>
          </div>

          <div className="w-full bg-slate-200 rounded-full h-3">
            <div className="bg-blue-600 h-3 rounded-full w-[78%]"></div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4">

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm text-slate-600">
              Sources Connected
            </p>

            <p className="text-2xl font-bold text-green-600">
              4 / 5
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-slate-600">
              Fields Mapped
            </p>

            <p className="text-2xl font-bold text-blue-600">
              95%
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-sm text-slate-600">
              Validation Status
            </p>

            <p className="text-2xl font-bold text-amber-600">
              Pending
            </p>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <p className="text-sm text-slate-600">
              Go Live Status
            </p>

            <p className="text-2xl font-bold text-purple-600">
              In Progress
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}