import { getEnergyDeliveredQuality } from "@/app/data/demo/services/energyDeliveredQualityService";

type QualityData = Awaited<
  ReturnType<typeof getEnergyDeliveredQuality>
>;

const formatNumber = (value: number) =>
  value.toLocaleString("en-ZA");

const formatPercent = (value: number) =>
  `${value.toFixed(2)}%`;

function QualityCard({
  title,
  value,
  description,
  colour = "blue",
}: {
  title: string;
  value: string;
  description: string;
  colour?: "blue" | "green" | "amber" | "red";
}) {
  const colours = {
    blue: "text-blue-700",
    green: "text-green-700",
    amber: "text-amber-700",
    red: "text-red-700",
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow p-5">
      <p className="text-sm font-medium text-slate-600">
        {title}
      </p>

      <p
        className={`text-2xl font-bold mt-2 ${colours[colour]}`}
      >
        {value}
      </p>

      <p className="text-xs text-slate-500 mt-2">
        {description}
      </p>
    </div>
  );
}

function DistributionTable({
  title,
  data,
}: {
  title: string;
  data: Record<string, number>;
}) {
  const entries = Object.entries(data).sort(
    (a, b) => b[1] - a[1]
  );

  const total = entries.reduce(
    (sum, [, count]) => sum + count,
    0
  );

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow p-5">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">
        {title}
      </h3>

      {entries.length === 0 ? (
        <p className="text-sm text-slate-500">
          No records available.
        </p>
      ) : (
        <div className="space-y-4">
          {entries.map(([label, count]) => {
            const percent =
              total > 0 ? (count / total) * 100 : 0;

            return (
              <div key={label}>
                <div className="flex justify-between gap-3 text-sm mb-1">
                  <span className="text-slate-700 break-words">
                    {label}
                  </span>

                  <span className="font-semibold text-slate-900 whitespace-nowrap">
                    {formatNumber(count)}
                    {" "}
                    ({percent.toFixed(1)}%)
                  </span>
                </div>

                <div
                  className="w-full bg-slate-100 rounded-full h-2"
                  role="progressbar"
                  aria-label={`${label} percentage`}
                  aria-valuenow={percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, percent)
                      )}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-slate-100 last:border-b-0">
      <span className="text-sm text-slate-600">
        {label}
      </span>

      <span className="text-sm font-semibold text-slate-900 text-right">
        {typeof value === "number"
          ? formatNumber(value)
          : value}
      </span>
    </div>
  );
}

function QualityDashboard({
  quality,
}: {
  quality: QualityData;
}) {
  const {
    validation,
    hierarchyCoverage,
    meterCoverage,
    monthlyCoverage,
    qualityIndicators,
  } = quality;

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="bg-white rounded-lg border border-slate-200 shadow p-6">
        <h2 className="text-xl font-bold text-slate-900">
          Energy Delivered Data Quality & Coverage
        </h2>

        <p className="text-sm text-slate-600 mt-2">
          Measurement completeness, hierarchy matching,
          meter coverage and reading quality.
        </p>
      </div>

      {/* Quality KPI cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <QualityCard
          title="Hierarchy Coverage"
          value={formatPercent(
            hierarchyCoverage.coveragePercent
          )}
          description="Delivery records matched to the network hierarchy"
          colour="green"
        />

        <QualityCard
          title="Meter Master Coverage"
          value={formatPercent(
            meterCoverage.coveragePercent
          )}
          description="Delivery meter IDs matched to Meter Master"
          colour="blue"
        />

        <QualityCard
          title="Monthly Reading Coverage"
          value={formatPercent(
            monthlyCoverage.coveragePercent
          )}
          description="Available readings against expected meter-month combinations"
          colour="green"
        />

        <QualityCard
          title="Excluded Records"
          value={formatNumber(
            validation.excludedRecords
          )}
          description="Raw records excluded by the existing delivery loader"
          colour={
            validation.excludedRecords > 0
              ? "red"
              : "green"
          }
        />
      </div>

      {/* Detailed coverage */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-slate-200 shadow p-5">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">
            Hierarchy Matching
          </h3>

          <DetailRow
            label="Total Delivery Records"
            value={hierarchyCoverage.totalRecords}
          />

          <DetailRow
            label="Matched Records"
            value={hierarchyCoverage.matchedRecords}
          />

          <DetailRow
            label="Unmatched Records"
            value={hierarchyCoverage.unmatchedRecords}
          />

          <DetailRow
            label="Coverage"
            value={formatPercent(
              hierarchyCoverage.coveragePercent
            )}
          />
        </div>

        <div className="bg-white rounded-lg border border-slate-200 shadow p-5">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">
            Meter Coverage
          </h3>

          <DetailRow
            label="Meter Master Records"
            value={meterCoverage.masterMeters}
          />

          <DetailRow
            label="Delivery Meters"
            value={meterCoverage.deliveryMeters}
          />

          <DetailRow
            label="Matched Meters"
            value={meterCoverage.matchedMeters}
          />

          <DetailRow
            label="Unmatched Meters"
            value={meterCoverage.unmatchedMeters}
          />

          <DetailRow
            label="Master Meters Without Readings"
            value={meterCoverage.metersWithoutReadings}
          />
        </div>
      </div>

      {/* Monthly completeness */}
      <div className="bg-white rounded-lg border border-slate-200 shadow p-5">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">
          Monthly Reading Completeness
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          <QualityCard
            title="Expected Readings"
            value={formatNumber(
              monthlyCoverage.expectedReadings
            )}
            description="Expected meter-month combinations"
          />

          <QualityCard
            title="Available Readings"
            value={formatNumber(
              monthlyCoverage.availableReadings
            )}
            description="Meter-month combinations with readings"
            colour="green"
          />

          <QualityCard
            title="Missing Readings"
            value={formatNumber(
              monthlyCoverage.missingReadings
            )}
            description="Expected combinations without readings"
            colour={
              monthlyCoverage.missingReadings > 0
                ? "amber"
                : "green"
            }
          />
        </div>

        <h4 className="text-sm font-semibold text-slate-800 mb-3">
          Missing Readings by Month
        </h4>

        <div className="max-h-[350px] overflow-y-auto">
          <div className="space-y-2">
            {monthlyCoverage.missingReadingsByMonth.length ===
            0 ? (
              <p className="text-sm text-slate-500">
                No reporting months available.
              </p>
            ) : (
              monthlyCoverage.missingReadingsByMonth.map(
                (item) => (
                  <DetailRow
                    key={item.month}
                    label={String(item.month)}
                    value={item.missing}
                  />
                )
              )
            )}
          </div>
        </div>
      </div>

      {/* Data validation */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-slate-200 shadow p-5">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">
            Raw Data Validation
          </h3>

          <DetailRow
            label="Raw Records"
            value={validation.rawRecords}
          />

          <DetailRow
            label="Accepted Records"
            value={validation.acceptedRecords}
          />

          <DetailRow
            label="Excluded Records"
            value={validation.excludedRecords}
          />

          <DetailRow
            label="Missing Meter IDs"
            value={validation.missingMeterIDs}
          />

          <DetailRow
            label="Invalid Numeric Month Values"
            value={validation.invalidMonthValues}
          />

          <DetailRow
            label="Invalid Energy Values"
            value={validation.invalidEnergyValues}
          />

          <DetailRow
            label="Negative Energy Values"
            value={validation.negativeEnergyValues}
          />

          <DetailRow
            label="Accepted Rate"
            value={formatPercent(
              validation.acceptedRatePercent
            )}
          />
        </div>

        <div className="bg-white rounded-lg border border-slate-200 shadow p-5">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">
            Duplicate Reading Detection
          </h3>

          <DetailRow
            label="Duplicate Meter-Month Groups"
            value={monthlyCoverage.duplicateReadingGroups}
          />

          <DetailRow
            label="Additional Duplicate Records"
            value={monthlyCoverage.duplicateReadingRecords}
          />

          <p className="text-xs text-slate-500 mt-4">
            Duplicate detection identifies multiple
            readings associated with the same MeterID
            and reporting month.
          </p>
        </div>
      </div>

      {/* Reading quality distributions */}
      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-4">
          Reading Quality Indicators
        </h3>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <DistributionTable
            title="Quality Flags"
            data={qualityIndicators.qualityFlags}
          />

          <DistributionTable
            title="Reading Status"
            data={qualityIndicators.readingStatuses}
          />

          <DistributionTable
            title="Reading Types"
            data={qualityIndicators.readingTypes}
          />

          <DistributionTable
            title="Data Origins"
            data={qualityIndicators.dataOrigins}
          />
        </div>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-amber-700">
        Demonstration data only. Quality and coverage
        indicators are calculated from the available
        delivery records. Monthly completeness assumes
        one expected reading per delivery meter per
        reporting month. Percentages do not constitute
        verified measurement accuracy.
      </p>
    </div>
  );
}

export default async function EnergyDeliveredQuality() {
  const quality = await getEnergyDeliveredQuality();

  return <QualityDashboard quality={quality} />;
}