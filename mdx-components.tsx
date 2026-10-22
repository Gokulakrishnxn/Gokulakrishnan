import type { MDXComponents } from "mdx/types";

const components: MDXComponents = {
  a: ({ href = "", ...props }) =>
    /^https?:/.test(href) ? (
      <a href={href} target="_blank" rel="noreferrer" {...props} />
    ) : (
      <a href={href} {...props} />
    ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
