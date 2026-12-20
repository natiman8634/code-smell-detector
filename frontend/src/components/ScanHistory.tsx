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
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <History className="h-4 w-4 text-indigo-400" />
        <h2 className="text-sm font-semibold text-slate-200">
          Recent Scans ({records.length})
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {records.map((record) => (
          <button
            key={record.id}
            type="button"
            onClick={() => onSelectScan(record)}
            className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-3 py-2.5 text-left hover:border-indigo-500/50 transition cursor-pointer"
          >
            <div>
              <p className="text-xs font-semibold text-white">
                Score: {record.result.maintainabilityScore}/100
              </p>
              <p className="text-[11px] text-slate-400">
                {record.result.totalSmells} smells • {record.timestamp}
              </p>
            </div>
            <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-indigo-300">
              Load
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}