import type { Metadata } from "next";
import type { Post } from "@/content/posts";
import { site } from "@/lib/site";

// Structured data (schema.org JSON-LD) so search engines know who the site is about,
// plus a canonical URL per page. Every page with its own metadata uses `alternates(path)`.

const PERSON_ID = `${site.url}/#person`;
const WEBSITE_ID = `${site.url}/#website`;

export const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: site.name,
  alternateName: ["Gokul", "Gokulakrishnan S", site.handle],
  url: site.url,
  image: `${site.url}/gokul.jpg`,
  jobTitle: "AI Engineer",
  description: site.description,
  worksFor: { "@type": "Organization", name: "Bnry Labs, The Binary Holdings" },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Hindustan Institute of Technology and Science",
    url: "https://www.hindustanuniv.ac.in",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: site.location.city,
    addressCountry: "IN",
  },
  knowsAbout: ["Artificial intelligence", "Retrieval-augmented generation", "Web development", "Mobile apps", "Design"],
  sameAs: [site.links.github, site.links.x, site.links.linkedin],
};

export const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: site.name,
  url: site.url,
  description: site.description,
  inLanguage: "en",
  publisher: { "@id": PERSON_ID },
};

// home: the profile page about Gokul
export function homeGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      person,
      website,
      {
        "@type": "ProfilePage",
        "@id": `${site.url}/#profile`,
        url: site.url,
        name: `${site.name} · AI Engineer`,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
        dateModified: site.updated,
      },
    ],
  };
}

export function postGraph(post: Post) {
  const url = `${site.url}/blog/${post.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#post`,
        headline: post.title,
        description: post.summary,
        url,
        mainEntityOfPage: url,
        datePublished: post.date,
        dateModified: post.date,
        articleSection: post.category,
        inLanguage: "en",
        image: `${url}/opengraph-image`,
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
      },
      person,
      website,
    ],
  };
}

// the blog index: a Blog with every post, so search engines read it as a list of articles
export function blogGraph(posts: Post[]) {
  const url = `${site.url}/blog`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${url}#blog`,
        name: `${site.name}'s blog`,
        description: "Notes on building products, AI and design.",
        url,
        inLanguage: "en",
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        blogPost: posts.map((post) => ({
          "@type": "BlogPosting",
          "@id": `${url}/${post.slug}#post`,
          headline: post.title,
          description: post.summary,
          url: `${url}/${post.slug}`,
          datePublished: post.date,
          author: { "@id": PERSON_ID },
        })),
      },
      person,
      website,
    ],
  };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // `<` escaped so content can never close the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

// a page's canonical URL; keeps the RSS link the root layout declares
export function alternates(path: string): Metadata["alternates"] {
  return {
    canonical: path || "/",
    types: { "application/rss+xml": [{ url: "/rss.xml", title: `${site.name}'s blog` }] },
  };
}
