export default function Navbar({ apiStatus }) {
  const statusStyles = {
    online: "bg-emerald-50 text-emerald-700 border-emerald-200",
    degraded: "bg-amber-50 text-amber-700 border-amber-200",
    offline: "bg-rose-50 text-rose-700 border-rose-200",
    checking: "bg-slate-100 text-slate-600 border-slate-200",
  };

  const dotStyles = {
    online: "bg-emerald-500",
    degraded: "bg-amber-500",
    offline: "bg-rose-500",
    checking: "bg-slate-400 animate-pulse",
  };

  const statusLabels = {
    online: "API & ML Service Online",
    degraded: "Backend Online • ML Offline",
    offline: "Backend Unreachable",
    checking: "Checking Services...",
  };

  const currentStatus = apiStatus || "checking";

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z" />
              <path d="M12 7c0-2.5 1.5-4.5 3.5-5" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
              MindPulse ML
            </p>
            <p className="text-xs text-slate-500">
              Student Mental Health Predictor
            </p>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${statusStyles[currentStatus]}`}
        >
          <span className={`h-2 w-2 rounded-full ${dotStyles[currentStatus]}`} />
          <span>{statusLabels[currentStatus]}</span>
        </div>
      </div>
    </header>
  );
}
