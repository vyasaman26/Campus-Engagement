const BarChart = ({ data }) => {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-3">
      {data.map((item, idx) => (
        <div key={idx} className="flex items-center gap-3">
          <span className="w-24 flex-shrink-0 text-right text-sm text-gray-600">
            {item.label}
          </span>
          <div className="flex flex-1 items-center gap-2">
            <div className="h-4 flex-1 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${(item.value / maxValue) * 100}%`,
                  backgroundColor: item.color || "#3b82f6",
                }}
              />
            </div>
            <span className="w-10 text-right text-sm font-medium text-gray-700">
              {item.value}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

const PieChart = ({ data }) => {
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  return (
    <div className="flex flex-col items-center gap-4">
      <svg width="120" height="120" viewBox="0 0 100 100">
        {data.map((item, idx) => {
          const percent = item.value / total;
          const offset = cumulativePercent * circumference;
          const dashLength = percent * circumference;
          cumulativePercent += percent;

          return (
            <circle
              key={idx}
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={item.color || "#3b82f6"}
              strokeWidth="12"
              strokeDasharray={`${dashLength} ${circumference - dashLength}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 50 50)"
              className="transition-all duration-500"
            />
          );
        })}
        <circle
          cx="50"
          cy="50"
          r={radius - 6}
          fill="white"
        />
      </svg>
      <div className="flex flex-wrap justify-center gap-3">
        {data.map((item, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: item.color || "#3b82f6" }}
            />
            <span className="text-xs text-gray-600">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const StatDisplay = ({ data }) => (
  <div className="grid grid-cols-2 gap-4">
    {data.map((item, idx) => (
      <div key={idx} className="text-center">
        <p className="text-2xl font-bold text-gray-900">{item.value}</p>
        <p className="mt-1 text-xs text-gray-500">{item.label}</p>
      </div>
    ))}
  </div>
);

const chartComponents = {
  bar: BarChart,
  pie: PieChart,
  stat: StatDisplay,
};

const AnalyticsCharts = ({ data, type, title }) => {
  const ChartComponent = chartComponents[type] || chartComponents.stat;

  if (!data || data.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        {title && (
          <h3 className="mb-4 text-lg font-semibold text-gray-900">
            {title}
          </h3>
        )}
        <p className="py-4 text-center text-sm text-gray-400">No data</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      {title && (
        <h3 className="mb-4 text-lg font-semibold text-gray-900">{title}</h3>
      )}
      <ChartComponent data={data} />
    </div>
  );
};

export default AnalyticsCharts;
