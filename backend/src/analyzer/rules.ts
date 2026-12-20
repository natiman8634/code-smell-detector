import type { NodePath } from "@babel/traverse";
import type { Function as BabelFunction } from "@babel/types";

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

export interface FunctionSignature {
  name: string;
  line: number;
  snippet: string;
  normalizedBody: string;
}

export function getFunctionName(path: NodePath<BabelFunction>): string {
  if (path.isFunctionDeclaration() && path.node.id) {
    return path.node.id.name;
  }
  const parent = path.parent;
  if (parent && parent.type === "VariableDeclarator" && parent.id.type === "Identifier") {
    return parent.id.name;
  }
  return "anonymous function";
}

function measureMaxNesting(path: NodePath<BabelFunction>): number {
  let maxDepth = 0;

  function walk(node: unknown, depth: number) {
    if (!node || typeof node !== "object") return;
    const record = node as Record<string, unknown>;
    const type = record.type;

    const isBlockScope =
      type === "IfStatement" ||
      type === "ForStatement" ||
      type === "ForInStatement" ||
      type === "ForOfStatement" ||
      type === "WhileStatement" ||
      type === "DoWhileStatement" ||
      type === "SwitchStatement";

    const nextDepth = isBlockScope ? depth + 1 : depth;
    if (nextDepth > maxDepth) {
      maxDepth = nextDepth;
    }

    for (const value of Object.values(record)) {
      if (Array.isArray(value)) {
        value.forEach((child) => walk(child, nextDepth));
      } else if (value && typeof value === "object") {
        walk(value, nextDepth);
      }
    }
  }

  walk(path.node.body, 0);
  return maxDepth;
}

function calculateCyclomaticComplexity(path: NodePath<BabelFunction>): number {
  let complexity = 1; // Base path

  function walk(node: unknown) {
    if (!node || typeof node !== "object") return;
    const record = node as Record<string, unknown>;
    const type = record.type;

    if (
      type === "IfStatement" ||
      type === "ConditionalExpression" ||
      type === "ForStatement" ||
      type === "ForInStatement" ||
      type === "ForOfStatement" ||
      type === "WhileStatement" ||
      type === "DoWhileStatement" ||
      type === "CatchClause" ||
      type === "SwitchCase"
    ) {
      complexity += 1;
    } else if (type === "LogicalExpression") {
      const op = record.operator;
      if (op === "&&" || op === "||" || op === "??") {
        complexity += 1;
      }
    }

    for (const value of Object.values(record)) {
      if (Array.isArray(value)) {
        value.forEach(walk);
      } else if (value && typeof value === "object") {
        walk(value);
      }
    }
  }

  walk(path.node.body);
  return complexity;
}

function normalizeBodyCode(code: string, path: NodePath<BabelFunction>): string {
  const start = path.node.body.start;
  const end = path.node.body.end;
  if (typeof start !== "number" || typeof end !== "number") return "";
  return code
    .slice(start, end)
    .replace(/\/\/.*$/gm, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function evaluateFunctionSmells(
  path: NodePath<BabelFunction>,
  sourceCode: string,
  lines: string[],
  counter: { value: number },
  signatures: FunctionSignature[]
): CodeSmell[] {
  const smells: CodeSmell[] = [];
  const startLine = path.node.loc?.start.line ?? 1;
  const endLine = path.node.loc?.end.line ?? startLine;
  const fnName = getFunctionName(path);
  const snippet = lines.slice(startLine - 1, Math.min(endLine, startLine + 4)).join("\n");

  // Rule 1: Too Many Parameters (> 4)
  const paramCount = path.node.params.length;
  if (paramCount > 4) {
    counter.value += 1;
    smells.push({
      id: `smell-${counter.value}`,
      type: "Too Many Parameters",
      severity: paramCount >= 6 ? "High" : "Medium",
      line: startLine,
      message: `Function "${fnName}" has ${paramCount} parameters (recommended maximum is 4).`,
      snippet,
    });
  }

  // Rule 2: Deep Nesting (> 3 levels)
  const maxNesting = measureMaxNesting(path);
  if (maxNesting > 3) {
    counter.value += 1;
    smells.push({
      id: `smell-${counter.value}`,
      type: "Deep Nesting",
      severity: maxNesting >= 5 ? "High" : "Medium",
      line: startLine,
      message: `Function "${fnName}" has a nesting depth of ${maxNesting} levels (recommended maximum is 3).`,
      snippet,
    });
  }

  // Rule 3: Long Function (> 25 lines)
  const length = endLine - startLine + 1;
  if (length > 25) {
    counter.value += 1;
    smells.push({
      id: `smell-${counter.value}`,
      type: "Long Function",
      severity: length >= 40 ? "High" : "Low",
      line: startLine,
      message: `Function "${fnName}" spans ${length} lines; consider extracting smaller helpers.`,
      snippet,
    });
  }

  // Rule 4: High Cyclomatic Complexity (> 8)
  const complexity = calculateCyclomaticComplexity(path);
  if (complexity > 8) {
    counter.value += 1;
    smells.push({
      id: `smell-${counter.value}`,
      type: "High Cyclomatic Complexity",
      severity: complexity >= 14 ? "High" : "Medium",
      line: startLine,
      message: `Function "${fnName}" has a cyclomatic complexity of ${complexity} (recommended maximum is 8).`,
      snippet,
    });
  }

  // Record normalized body for duplicate check
  const normalizedBody = normalizeBodyCode(sourceCode, path);
  if (normalizedBody.length >= 40) {
    signatures.push({
      name: fnName,
      line: startLine,
      snippet,
      normalizedBody,
    });
  }

  return smells;
}

export function evaluateDuplicateSmells(
  signatures: FunctionSignature[],
  counter: { value: number }
): CodeSmell[] {
  const smells: CodeSmell[] = [];
  const seen = new Map<string, FunctionSignature>();

  for (const sig of signatures) {
    const firstMatch = seen.get(sig.normalizedBody);
    if (firstMatch) {
      counter.value += 1;
      smells.push({
        id: `smell-${counter.value}`,
        type: "Duplicate Code",
        severity: "Medium",
        line: sig.line,
        message: `Function "${sig.name}" duplicates logic already seen in "${firstMatch.name}" (line ${firstMatch.line}).`,
        snippet: sig.snippet,
      });
    } else {
      seen.set(sig.normalizedBody, sig);
    }
  }

  return smells;
}