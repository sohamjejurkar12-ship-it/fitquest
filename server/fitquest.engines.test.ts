import { describe, expect, it } from "vitest";
import { calculateLevel, calculateXp, classifyActivity, normalizeSimulatorInput } from "./fitquest/engines";
import { simulateActivity } from "./fitquest/activityService";

describe("FitQuest backend engines", () => {
  it("awards trusted XP and derives levels server-side", () => {
    const activity = normalizeSimulatorInput({ type: "STEPS", value: 1000 });
    expect(classifyActivity(activity)).toBe("VERIFIED");
    expect(calculateXp(activity, "VERIFIED")).toBe(20);
    expect(calculateLevel(3000)).toBe(7);
  });

  it("rejects suspiciously large activity input", () => {
    const activity = normalizeSimulatorInput({ type: "STEPS", value: 60001 });
    expect(classifyActivity(activity)).toBe("SUSPICIOUS");
    expect(calculateXp(activity, "SUSPICIOUS")).toBe(0);
  });

  it("routes simulator input through the activity service", async () => {
    const result = await simulateActivity(Math.floor(Math.random() * 900000) + 10000, { type: "RUN", value: 30 });
    expect(result.activity.provider).toBe("SIMULATOR");
    expect(result.activity.status).toBe("VERIFIED");
    expect(result.activity.xpAwarded).toBe(120);
    expect(result.xpTotal).toBeGreaterThan(2480);
  });
});
