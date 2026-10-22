// LinkedIn-style reaction set, drawn with Apple emoji
export const REACTIONS = ["like", "celebrate", "support", "love", "insightful", "funny"] as const;

export const REACTION_EMOJI = {
  baseUrl: "https://em-content.zobj.net/source/apple/419/",
  emojis: {
    like: "thumbs-up_1f44d.png",
    celebrate: "clapping-hands_1f44f.png",
    support: "heart-hands_1faf6.png",
    love: "red-heart_2764-fe0f.png",
    insightful: "light-bulb_1f4a1.png",
    funny: "face-with-tears-of-joy_1f602.png",
  },
} satisfies { baseUrl: string; emojis: Record<(typeof REACTIONS)[number], string> };

export type ReactionName = (typeof REACTIONS)[number];
export type ReactionCounts = Partial<Record<ReactionName, number>>;

// per visitor, per post, per emoji
export const MAX_REACTIONS_PER_VISITOR = 10;

export function isReaction(name: unknown): name is ReactionName {
  return typeof name === "string" && (REACTIONS as readonly string[]).includes(name);
}
