import { useEffect, useRef, useState } from "react";
import { Check, Code2, Copy, Sparkles } from "lucide-react";
import type { CodeSmell, SmellSeverity } from "../types";

export interface RefactorSuggestion {
  explanation: string;
  refactoredCode: string;
}

interface SmellListProps {
  sourceCode: string;
  smells: CodeSmell[];
}

const severityStyles: Record<SmellSeverity, string> = {
  High: "bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30",
  Medium: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30",
  Low: "bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-500/30",
};

export function SmellList({ sourceCode, smells }: SmellListProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [fixes, setFixes] = useState<Record<string, RefactorSuggestion>>({});
  const [fixErrors, setFixErrors] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const versionRef = useRef(0);

  // Clear old suggestions when the code or the analysis changes.
  useEffect(() => {
    versionRef.current += 1;
    setFixes({});
    setFixErrors({});
    setLoadingId(null);
    setCopiedId(null);
  }, [sourceCode, smells]);

  const handleSuggestFix = async (smell: CodeSmell) => {
    const version = versionRef.current;
    setLoadingId(smell.id);
    setFixErrors((prev) => ({ ...prev, [smell.id]: "" }));

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/refactor`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: sourceCode,
          smellType: smell.type,
          message: smell.message,
          line: smell.line,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch AI suggestion.");
      }

      if (versionRef.current !== version) return;
      setFixes((prev) => ({ ...prev, [smell.id]: data as RefactorSuggestion }));
    } catch (err) {
      if (versionRef.current !== version) return;
      setFixErrors((prev) => ({
        ...prev,
        [smell.id]: err instanceof Error ? err.message : "Request failed.",
      }));
    } finally {
      if (versionRef.current === version) setLoadingId(null);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  if (smells.length === 0) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-linear-to-br from-emerald-50 to-white p-6 text-center shadow-sm shadow-emerald-100/60 dark:border-emerald-500/30 dark:bg-none dark:bg-emerald-500/10 dark:shadow-none">
        <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
          No code smells detected! Your code looks clean.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-indigo-900 dark:text-slate-200">
        Detected Issues ({smells.length})
      </h2>

      {smells.map((smell) => {
        const suggestion = fixes[smell.id];
        const fixError = fixErrors[smell.id];
        const isLoading = loadingId === smell.id;

        return (
          <div
            key={smell.id}
            className="rounded-xl border border-indigo-100 bg-white p-4 space-y-3 shadow-sm shadow-indigo-100/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
                <span className="font-semibold text-slate-900 dark:text-white">
                  {smell.type}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${severityStyles[smell.severity]}`}
                >
                  {smell.severity}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-mono text-xs text-indigo-700 dark:bg-slate-800 dark:text-slate-300">
                  Line {smell.line}
                </span>
                <button
                  type="button"
                  onClick={() => handleSuggestFix(smell)}
                  disabled={isLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-linear-to-r from-indigo-600 to-violet-600 px-3 py-1 text-xs font-medium text-white hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 transition cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {isLoading ? "Thinking..." : "Suggest Fix"}
                </button>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300">{smell.message}</p>

            <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <code>{smell.snippet}</code>
            </pre>

            {fixError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{fixError}</p>
            )}

            {suggestion && (
              <div className="rounded-lg border border-violet-200 bg-violet-50 p-3 space-y-2 dark:border-indigo-500/30 dark:bg-indigo-950/30">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-violet-700 dark:text-indigo-300">
                    AI Refactoring Suggestion
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(smell.id, suggestion.refactoredCode)}
                    className="inline-flex items-center gap-1 rounded bg-violet-100 px-2 py-1 text-xs font-medium text-violet-700 hover:bg-violet-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    {copiedId === smell.id ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy Code
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {suggestion.explanation}
                </p>
                <pre className="whitespace-pre-wrap break-words rounded-lg border border-violet-200 bg-white p-3 font-mono text-xs text-emerald-700 dark:border-slate-800 dark:bg-slate-950 dark:text-emerald-300">
                  <code>{suggestion.refactoredCode}</code>
                </pre>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
