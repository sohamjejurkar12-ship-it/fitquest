import { describe, expect, it } from "vitest";
import { getQuestProgress, getXpProgress, XP_TARGET } from "../client/src/lib/fitquest";

describe("FitQuest progress helpers", () => {
  it("keeps XP progress within the 0–100 range", () => {
    expect(getXpProgress(0)).toBe(0);
    expect(getXpProgress(XP_TARGET)).toBe(100);
    expect(getXpProgress(4200)).toBe(100);
    expect(getXpProgress(-20)).toBe(0);
  });

  it("returns the active and completed quest states", () => {
    expect(getQuestProgress(false)).toBe(70);
    expect(getQuestProgress(true)).toBe(100);
  });
});
