export type SmellSeverity = "Low" | "Medium" | "High";

export type SmellType =
  | "Too Many Parameters"
  | "Deep Nesting"
  | "Long Function"
  | "High Cyclomatic Complexity"
  | "Duplicate Code";

export interface CodeSmell {
  id: string;
  type: SmellType;
  severity: SmellSeverity;
  line: number;
  message: string;
  snippet: string;
}

export interface AnalysisResult {
  maintainabilityScore: number;
  totalSmells: number;
  parseErrors: string[];
  smells: CodeSmell[];
}