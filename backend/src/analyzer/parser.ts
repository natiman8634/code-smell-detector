import { parse, type ParseResult } from "@babel/parser";
import type { File } from "@babel/types";

export function parseSourceCode(code: string): ParseResult<File> {
  return parse(code, {
    sourceType: "unambiguous",
    errorRecovery: true,
    plugins: ["typescript", "jsx"],
  });
}