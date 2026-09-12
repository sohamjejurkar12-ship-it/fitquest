import { describe, expect, it } from "vitest";
import { aiChatInputSchema } from "./fitquest/aiService";

describe("FitQuest AI input", () => {
  it("accepts a bounded non-empty question", () => {
    expect(aiChatInputSchema.parse({ message: "Suggest a 20 minute workout" })).toEqual({
      message: "Suggest a 20 minute workout",
    });
  });

  it("rejects empty or oversized questions", () => {
    expect(() => aiChatInputSchema.parse({ message: "   " })).toThrow();
    expect(() => aiChatInputSchema.parse({ message: "x".repeat(1001) })).toThrow();
  });
});
