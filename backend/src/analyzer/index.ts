import _traverse from "@babel/traverse";
import { parseSourceCode } from "./parser.js";
import {
  evaluateDuplicateSmells,
  evaluateFunctionSmells,
  type CodeSmell,
  type FunctionSignature,
} from "./rules.js";

const traverse =
  typeof _traverse === "function"
    ? _traverse
    : (_traverse as unknown as { default: typeof _traverse }).default;

export interface AnalysisResult {
  maintainabilityScore: number;
  totalSmells: number;
  parseErrors: string[];
  smells: CodeSmell[];
}

export function analyzeCode(sourceCode: string): AnalysisResult {
  const ast = parseSourceCode(sourceCode);
  const lines = sourceCode.split("\n");
  const smells: CodeSmell[] = [];
  const signatures: FunctionSignature[] = [];
  const counter = { value: 0 };

  traverse(ast, {
    Function(path) {
      const found = evaluateFunctionSmells(path, sourceCode, lines, counter, signatures);
      smells.push(...found);
    },
  });

  const duplicateSmells = evaluateDuplicateSmells(signatures, counter);
  smells.push(...duplicateSmells);

  const penalty = smells.reduce((acc, smell) => {
    if (smell.severity === "High") return acc + 20;
    if (smell.severity === "Medium") return acc + 12;
    return acc + 6;
  }, 0);

  const maintainabilityScore = Math.max(0, 100 - penalty);
  const parseErrors = ast.errors?.map((err) => err.message) ?? [];

  return {
    maintainabilityScore,
    totalSmells: smells.length,
    parseErrors,
    smells,
  };
}