import { GoogleGenAI, Type } from "@google/genai";
import { format } from "prettier";

export interface RefactorRequest {
  code: string;
  smellType: string;
  message: string;
  line: number;
}

export interface RefactorResponse {
  explanation: string;
  refactoredCode: string;
}

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

export async function suggestRefactoring(
  input: RefactorRequest
): Promise<RefactorResponse> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing in backend/.env.");
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const ai = new GoogleGenAI({ apiKey });

  const prompt = [
    "You are a senior software engineer helping refactor JavaScript/TypeScript code smells.",
    `Detected smell: ${input.smellType} (Line ${input.line})`,
    `Issue detail: ${input.message}`,
    "Provide a concise explanation of why this smell hurts maintainability and a clean refactored version of the code.",
    "Format refactoredCode as readable multi-line code: one statement per line, proper indentation, and real newline characters. Do not put the whole code on one line.",
    "",
    "Source code:",
    input.code,
  ].join("\n");

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          explanation: { type: Type.STRING },
          refactoredCode: { type: Type.STRING },
        },
        required: ["explanation", "refactoredCode"],
      },
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error("Empty response from AI model.");
  }

  // Strip accidental markdown code fences if a model wraps JSON output
  const cleanedJson = rawText
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleanedJson);
  } catch {
    throw new Error("AI model returned invalid JSON.");
  }

  if (
    !parsed ||
    typeof parsed !== "object" ||
    typeof (parsed as RefactorResponse).explanation !== "string" ||
    typeof (parsed as RefactorResponse).refactoredCode !== "string"
  ) {
    throw new Error("AI response did not match expected RefactorResponse shape.");
  }

  const result = parsed as RefactorResponse;
  result.refactoredCode = await formatCode(result.refactoredCode);

  return result;
}

// Make the AI output follow the same readable structure as the input code.
async function formatCode(code: string): Promise<string> {
  try {
    return await format(code, {
      parser: "typescript",
      printWidth: 80,
      semi: true,
    });
  } catch {
    // If the snippet is not valid on its own, keep the original text.
    return code;
  }
}