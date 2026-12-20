import { useState } from "react";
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
  High: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  Medium: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Low: "bg-sky-500/15 text-sky-400 border-sky-500/30",
};

export function SmellList({ sourceCode, smells }: SmellListProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [fixes, setFixes] = useState<Record<string, RefactorSuggestion>>({});
  const [fixErrors, setFixErrors] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSuggestFix = async (smell: CodeSmell) => {
    setLoadingId(smell.id);
    setFixErrors((prev) => ({ ...prev, [smell.id]: "" }));

    try {
      const res = await fetch("http://localhost:5000/api/refactor", {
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

      setFixes((prev) => ({ ...prev, [smell.id]: data as RefactorSuggestion }));
    } catch (err) {
      setFixErrors((prev) => ({
        ...prev,
        [smell.id]: err instanceof Error ? err.message : "Request failed.",
      }));
    } finally {
      setLoadingId(null);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  if (smells.length === 0) {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
        <p className="text-sm font-medium text-emerald-300">
          No code smells detected! Your code looks clean.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-slate-200">
        Detected Issues ({smells.length})
      </h2>

      {smells.map((smell) => {
        const suggestion = fixes[smell.id];
        const fixError = fixErrors[smell.id];
        const isLoading = loadingId === smell.id;

        return (
          <div
            key={smell.id}
            className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-indigo-400" />
                <span className="font-semibold text-white">{smell.type}</span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${severityStyles[smell.severity]}`}
                >
                  {smell.severity}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-300">
                  Line {smell.line}
                </span>
                <button
                  type="button"
                  onClick={() => handleSuggestFix(smell)}
                  disabled={isLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600/90 px-3 py-1 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50 transition cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {isLoading ? "Thinking..." : "Suggest Fix"}
                </button>
              </div>
            </div>

            <p className="text-sm text-slate-300">{smell.message}</p>

            <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-300">
              <code>{smell.snippet}</code>
            </pre>

            {fixError && (
              <p className="text-xs text-rose-400">{fixError}</p>
            )}

            {suggestion && (
              <div className="rounded-lg border border-indigo-500/30 bg-indigo-950/30 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-indigo-300">
                    AI Refactoring Suggestion
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(smell.id, suggestion.refactoredCode)}
                    className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-xs text-slate-200 hover:bg-slate-700 cursor-pointer"
                  >
                    {copiedId === smell.id ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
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
                <p className="text-xs leading-relaxed text-slate-200">
                  {suggestion.explanation}
                </p>
                <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-emerald-300">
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