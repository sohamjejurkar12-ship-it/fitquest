export const XP_TARGET = 3000;

export function getXpProgress(xp: number): number {
  return Math.min(100, Math.max(0, Math.round((xp / XP_TARGET) * 100)));
}

export function getQuestProgress(completed: boolean): number {
  return completed ? 100 : 70;
}
