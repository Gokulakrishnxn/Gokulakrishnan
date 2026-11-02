import type { MDXComponents } from "mdx/types";

export const mdxComponents: MDXComponents = {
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
