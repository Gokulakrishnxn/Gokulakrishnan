import { isValidElement, type ReactNode } from "react";
import type { MDXComponents } from "mdx/types";
import { YouTubeEmbed } from "@/components/youtube-embed";
import { parseYouTube } from "@/lib/youtube";

// a paragraph that is only a YouTube link, bare or as [text](url), becomes the player
function youtubeIn(children: ReactNode) {
  const only = Array.isArray(children) ? (children.length === 1 ? children[0] : null) : children;
  if (typeof only === "string") return parseYouTube(only);
  if (isValidElement<{ href?: string }>(only) && typeof only.props.href === "string") return parseYouTube(only.props.href);
  return null;
}

export const mdxComponents: MDXComponents = {
  p: ({ children, ...props }) => {
    const video = youtubeIn(children);
    return video ? <YouTubeEmbed {...video} /> : <p {...props}>{children}</p>;
  },
  a: ({ href = "", ...props }) =>
    /^https?:/.test(href) ? (
      <a href={href} target="_blank" rel="noreferrer" {...props} />
    ) : (
      <a href={href} {...props} />
    ),
  // post images: plain, lazy, sized by CSS
  // eslint-disable-next-line @next/next/no-img-element -- images come from Markdown with no known size
  img: ({ src, alt }) => <img src={src} alt={alt ?? ""} loading="lazy" decoding="async" />,
};

export function useMDXComponents(): MDXComponents {
  return mdxComponents;
}
