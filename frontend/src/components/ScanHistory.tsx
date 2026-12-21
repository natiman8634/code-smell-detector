import { History } from "lucide-react";
import type { AnalysisResult } from "../types";

export interface ScanRecord {
  id: string;
  timestamp: string;
  code: string;
  result: AnalysisResult;
}

interface ScanHistoryProps {
  records: ScanRecord[];
  onSelectScan: (record: ScanRecord) => void;
}

export function ScanHistory({ records, onSelectScan }: ScanHistoryProps) {
  if (records.length === 0) return null;

  return (
    <div className="rounded-xl border border-indigo-100 bg-white p-4 space-y-3 shadow-sm shadow-indigo-100/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
      <div className="flex items-center gap-2">
        <History className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
        <h2 className="text-sm font-semibold text-indigo-900 dark:text-slate-200">
          Recent Scans ({records.length})
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {records.map((record) => (
          <button
            key={record.id}
            type="button"
            onClick={() => onSelectScan(record)}
            className="flex items-center justify-between rounded-lg border border-indigo-100 bg-indigo-50/60 px-3 py-2.5 text-left hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-indigo-500/50 dark:hover:bg-slate-950 transition cursor-pointer"
          >
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Score: {record.result.maintainabilityScore}/100
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {record.result.totalSmells} smells • {record.timestamp}
              </p>
            </div>
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-slate-800 dark:text-indigo-300">
              Load
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
