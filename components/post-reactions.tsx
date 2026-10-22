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
  const [mine, setMine] = useState<ReactionName | null>(null);
  // latest pick for the callbacks below, so held-down repeats can be ignored
  const mineRef = useRef<ReactionName | null>(null);
  useEffect(() => {
    mineRef.current = mine;
  }, [mine]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/reactions/${slug}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { counts: ReactionCounts; mine: ReactionName | null } | null) => {
        if (cancelled || !data) return;
        setCounts(data.counts);
        setMine(data.mine);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [slug]);

  // One reaction per person, like LinkedIn: set a new one, switch it, or clear it (null)
  const choose = useCallback(
    (next: ReactionName | null) => {
      const previous = mineRef.current;
      if (previous === next) return;
      playSound("toggle", { direction: next ? "forward" : "back" });
      // optimistic, then reconcile with the server's totals
      setCounts((prev) => {
        const updated = { ...prev };
        if (previous) updated[previous] = Math.max(0, (updated[previous] ?? 0) - 1);
        if (next) updated[next] = (updated[next] ?? 0) + 1;
        return updated;
      });
      mineRef.current = next;
      setMine(next);
      fetch(`/api/reactions/${slug}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ emoji: next }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { counts: ReactionCounts } | null) => {
          if (data && Object.keys(data.counts).length > 0) setCounts(data.counts);
        })
        .catch(() => {});
    },
    [slug],
  );

  // the picker repeats while an emoji is held; choose() ignores repeats of the same pick
  const onPick = useCallback((name: string) => isReaction(name) && choose(name), [choose]);

  const shown = REACTIONS.filter((name) => (counts[name] ?? 0) > 0);

  return (
    <div className="space-y-2.5" data-no-tap>
      <div className="flex flex-wrap items-center gap-2">
        <EmojiReaction
          emojis={[...REACTIONS]}
          emojiData={REACTION_EMOJI}
          value={mine}
          onReact={onPick}
          size="sm"
          align="left"
        />
        {shown.map((name) => {
          const isMine = name === mine;
          return (
            <button
              key={name}
              type="button"
              onClick={() => choose(isMine ? null : name)}
              aria-pressed={isMine}
              aria-label={`${title(name)}, ${counts[name]}${isMine ? ", your reaction. Tap to remove" : ""}`}
              title={isMine ? `${title(name)} · tap to remove` : title(name)}
              className={cn(
                "t-reveal inline-flex h-8 items-center gap-1.5 rounded-full pr-3 pl-1.5 text-[0.8125rem] tabular-nums transition-[transform,background-color,color,box-shadow] duration-150 hover:scale-[1.04] active:scale-95",
                isMine
                  ? "bg-[#1D9BF0]/12 text-[#1D9BF0] ring-1 ring-[#1D9BF0]/40 ring-inset"
                  : "bg-[#F4F4F9] text-muted-foreground dark:bg-[#262626]",
              )}
            >
              <Image src={emojiSrc(name)} alt="" width={20} height={20} unoptimized draggable={false} />
              <AnimatedNumber value={counts[name] ?? 0} />
            </button>
          );
        })}
        {shown.length === 0 && (
          <span className="text-[0.8125rem] text-muted-foreground">Leave a reaction</span>
        )}
      </div>
      {mine && (
        <p className="text-xs text-muted-foreground">
          You reacted <span className="text-foreground">{title(mine)}</span>. Tap it again to remove, or pick
          another to switch.
        </p>
      )}
    </div>
  );
}
