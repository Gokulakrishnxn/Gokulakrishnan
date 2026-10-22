"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatedNumber } from "@/components/animated-number";
import { EmojiReaction } from "@/components/ui/emoji-reaction";
import { REACTION_EMOJI, REACTIONS, type ReactionCounts, type ReactionName, isReaction } from "@/lib/reactions";
import { playSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const emojiSrc = (name: ReactionName) => `${REACTION_EMOJI.baseUrl}${REACTION_EMOJI.emojis[name]}`;
const title = (name: ReactionName) => name[0].toUpperCase() + name.slice(1);

export function PostReactions({ slug }: { slug: string }) {
  const [counts, setCounts] = useState<ReactionCounts>({});
  const lastSound = useRef(0);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/reactions/${slug}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { counts: ReactionCounts } | null) => {
        if (!cancelled && data) setCounts(data.counts);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const react = useCallback(
    (name: string) => {
      if (!isReaction(name)) return;
      // holding an emoji sends a burst; one sound per burst is enough
      if (performance.now() - lastSound.current > 600) playSound("toggle");
      lastSound.current = performance.now();
      // optimistic, then reconcile with the server's totals
      setCounts((prev) => ({ ...prev, [name]: (prev[name] ?? 0) + 1 }));
      fetch(`/api/reactions/${slug}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ emoji: name }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { counts: ReactionCounts } | null) => {
          if (data && Object.keys(data.counts).length > 0) setCounts(data.counts);
        })
        .catch(() => {});
    },
    [slug],
  );

  const shown = REACTIONS.filter((name) => (counts[name] ?? 0) > 0);

  return (
    <div className="flex flex-wrap items-center gap-2" data-no-tap>
      <EmojiReaction emojis={[...REACTIONS]} emojiData={REACTION_EMOJI} onReact={react} size="sm" align="left" />
      {shown.map((name) => (
        <button
          key={name}
          type="button"
          onClick={() => react(name)}
          aria-label={`${title(name)}, ${counts[name]} so far`}
          title={title(name)}
          className={cn(
            "t-reveal inline-flex h-8 items-center gap-1.5 rounded-full bg-[#F4F4F9] pr-3 pl-1.5 text-[0.8125rem] text-muted-foreground transition-transform duration-150 hover:scale-[1.04] active:scale-95 dark:bg-[#262626]",
          )}
        >
          <Image src={emojiSrc(name)} alt="" width={20} height={20} unoptimized draggable={false} />
          <AnimatedNumber value={counts[name] ?? 0} />
        </button>
      ))}
      {shown.length === 0 && (
        <span className="text-[0.8125rem] text-muted-foreground">Leave a reaction</span>
      )}
    </div>
  );
}
