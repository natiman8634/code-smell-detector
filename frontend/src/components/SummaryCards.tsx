import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import type { AnalysisResult } from "../types";

interface SummaryCardsProps {
  result: AnalysisResult;
}

export function SummaryCards({ result }: SummaryCardsProps) {
  const highCount = result.smells.filter((s) => s.severity === "High").length;
  const scoreColor =
    result.maintainabilityScore >= 80
      ? "text-emerald-400"
      : result.maintainabilityScore >= 50
        ? "text-amber-400"
        : "text-rose-400";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Maintainability Score
          </span>
          <CheckCircle2 className={`h-4 w-4 ${scoreColor}`} />
        </div>
        <p className={`mt-2 text-3xl font-bold ${scoreColor}`}>
          {result.maintainabilityScore}
          <span className="text-sm font-normal text-slate-500"> / 100</span>
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Total Smells Detected
          </span>
          <AlertTriangle className="h-4 w-4 text-amber-400" />
        </div>
        <p className="mt-2 text-3xl font-bold text-white">{result.totalSmells}</p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            High Severity Issues
          </span>
          <ShieldAlert className="h-4 w-4 text-rose-400" />
        </div>
        <p className="mt-2 text-3xl font-bold text-rose-400">{highCount}</p>
      </div>
    </div>
  );
}