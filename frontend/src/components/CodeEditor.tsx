import { Play, Sparkles, Trash2 } from "lucide-react";
import { SAMPLE_PRESETS, type SamplePreset } from "../data/samples";

interface CodeEditorProps {
  code: string;
  onChange: (value: string) => void;
  onAnalyze: () => void;
  onSelectSample: (preset: SamplePreset) => void;
  isAnalyzing: boolean;
}

export function CodeEditor({
  code,
  onChange,
  onAnalyze,
  onSelectSample,
  isAnalyzing,
}: CodeEditorProps) {
  const lineCount = code.split("\n").length;

  return (
    <div className="flex flex-col rounded-xl border border-indigo-100 bg-white shadow-lg shadow-indigo-100/60 overflow-hidden dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/30">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 bg-indigo-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-wrap items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="text-sm font-semibold text-indigo-900 dark:text-slate-200">
            Source Code Input (JavaScript / TypeScript)
          </span>
          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-slate-800 dark:text-slate-400">
            {lineCount} {lineCount === 1 ? "line" : "lines"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {SAMPLE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectSample(preset)}
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-medium text-indigo-700 shadow-sm hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:shadow-none dark:hover:bg-slate-700 transition cursor-pointer"
            >
              <Sparkles className="h-3 w-3 text-amber-500 dark:text-amber-400" />
              {preset.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => onChange("")}
            disabled={!code || isAnalyzing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:shadow-none dark:hover:bg-slate-700 transition cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>

          <button
            type="button"
            onClick={onAnalyze}
            disabled={!code.trim() || isAnalyzing}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm shadow-indigo-300 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 dark:from-indigo-600 dark:to-violet-600 dark:shadow-none transition cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            {isAnalyzing ? "Analyzing..." : "Analyze Code"}
          </button>
        </div>
      </div>

      {/* Code Textarea */}
      <textarea
        value={code}
        onChange={(e) => onChange(e.target.value)}
        placeholder="// Paste JavaScript or TypeScript code here, or click a sample button above..."
        spellCheck={false}
        rows={16}
        className="w-full resize-y bg-white p-4 font-mono text-sm leading-relaxed text-slate-800 placeholder-slate-400 focus:outline-none dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500"
      />
    </div>
  );
}
