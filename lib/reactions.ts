export const REACTIONS = [
  "smiling-face-with-hearts",
  "star-struck",
  "grinning-face-with-smiling-eyes",
  "pleading-face",
  "confused-face",
] as const;

export type ReactionName = (typeof REACTIONS)[number];
export type ReactionCounts = Partial<Record<ReactionName, number>>;

// per visitor, per post, per emoji
export const MAX_REACTIONS_PER_VISITOR = 10;

export function isReaction(name: unknown): name is ReactionName {
  return typeof name === "string" && (REACTIONS as readonly string[]).includes(name);
}
