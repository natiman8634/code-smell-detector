import { useState } from "react";
import { CodeEditor } from "./components/CodeEditor";
import { SummaryCards } from "./components/SummaryCards";
import { SmellList } from "./components/SmellList";
import { ScanHistory, type ScanRecord } from "./components/ScanHistory";
import { SAMPLE_PRESETS, type SamplePreset } from "./data/samples";
import type { AnalysisResult } from "./types";

export function App() {
  const [code, setCode] = useState<string>(SAMPLE_PRESETS[0]?.code ?? "");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ScanRecord[]>([]);

  const handleSelectSample = (preset: SamplePreset) => {
    setCode(preset.code);
    setError(null);
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch("http://localhost:5000/api/analyze", {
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
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Code Smell & Anti-Pattern Detector
          </h1>
          <p className="text-sm text-slate-400">
            Static AST analysis + AI-assisted refactoring suggestions.
          </p>
        </header>

        <CodeEditor
          code={code}
          onChange={setCode}
          onAnalyze={handleAnalyze}
          onSelectSample={handleSelectSample}
          isAnalyzing={isAnalyzing}
        />

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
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