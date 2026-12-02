export default function RecoveryTracker() {
  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
      <h2 className="text-xl font-bold text-slate-900 mb-4">
        Recovery Tracker
      </h2>

      <div className="grid grid-cols-2 gap-4">

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Cases Open
          </p>

          <p className="text-3xl font-bold text-blue-600">
            245
          </p>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Verified Cases
          </p>

          <p className="text-3xl font-bold text-green-600">
            127
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Recovery Actions
          </p>

          <p className="text-3xl font-bold text-amber-600">
            82
          </p>
        </div>

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <p className="text-sm text-slate-600">
            Recovered Value
          </p>

          <p className="text-3xl font-bold text-purple-600">
            R9.2M
          </p>
        </div>

      </div>
    </div>
  );
}