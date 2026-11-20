
function StatCard({
  title,
  value,
  icon: Icon,
  color,
  description
}) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md">

      <div className="flex items-center justify-between gap-2">

        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className={`shrink-0 rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>

      </div>

      <h2
        title={String(value)}
        className="mt-4 wrap-break-word text-xl font-bold tracking-tight text-slate-900 2xl:text-2xl"
      >
        {value}
      </h2>

      <p className="mt-2 wrap-break-word text-xs leading-relaxed text-slate-500">
        {description}
      </p>

    </div>
  )
}

export default StatCard
