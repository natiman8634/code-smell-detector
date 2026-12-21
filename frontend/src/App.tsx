import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { CodeEditor } from "./components/CodeEditor";
import { SummaryCards } from "./components/SummaryCards";
import { SmellList } from "./components/SmellList";
import { ScanHistory, type ScanRecord } from "./components/ScanHistory";
import { SAMPLE_PRESETS, type SamplePreset } from "./data/samples";
import type { AnalysisResult } from "./types";

type Theme = "dark" | "light";

function getInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Ignore storage errors and fall back to the default theme.
  }
  return "dark";
}

export function App() {
  const [code, setCode] = useState<string>(SAMPLE_PRESETS[0]?.code ?? "");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ScanRecord[]>([]);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Ignore storage errors.
    }
  }, [theme]);

  const handleSelectSample = (preset: SamplePreset) => {
    setCode(preset.code);
    setError(null);
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Analysis request failed.");
      }

      const parsedResult = data as AnalysisResult;
      setResult(parsedResult);

      const newRecord: ScanRecord = {
        id: `${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        code,
        result: parsedResult,
      };
      setHistory((prev) => [newRecord, ...prev].slice(0, 6));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach backend server.");
      setResult(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectScan = (record: ScanRecord) => {
    setCode(record.code);
    setResult(record.result);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-sky-50 via-indigo-50 to-violet-100 text-slate-800 p-6 transition-colors dark:bg-none dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight bg-linear-to-r from-indigo-600 via-violet-600 to-sky-600 bg-clip-text text-transparent dark:from-white dark:via-indigo-200 dark:to-sky-200">
              Code Smell & Anti-Pattern Detector
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Static AST analysis + AI-assisted refactoring suggestions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-medium text-indigo-700 shadow-sm hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:shadow-none dark:hover:bg-slate-800 transition cursor-pointer"
          >
            {theme === "dark" ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
                Light mode
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
                Dark mode
              </>
            )}
          </button>
        </header>

        <CodeEditor
          code={code}
          onChange={setCode}
          onAnalyze={handleAnalyze}
          onSelectSample={handleSelectSample}
          isAnalyzing={isAnalyzing}
        />

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 shadow-sm dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:shadow-none">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-6">
            <SummaryCards result={result} />
            <SmellList sourceCode={code} smells={result.smells} />
          </div>
        )}

        <ScanHistory records={history} onSelectScan={handleSelectScan} />
      </div>
    </div>
  );
}

export default App;
