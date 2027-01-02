import { EMAIL, PROJECTS, SITE_URL, SOCIALS, type Project } from "@/lib/content";

/** Title, description, share tags and canonical link for one page. */
export function pageHead({
  title,
  description,
  path,
  type = "website",
  schema,
  image = "/og.jpg",
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  schema?: object;
  image?: string;
}) {
  const url = `${SITE_URL}${path}`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { property: "og:url", content: url },
      { property: "og:site_name", content: "Chix.dev" },
      { property: "og:image", content: `${SITE_URL}${image}` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: `${SITE_URL}${image}` },
      ...(schema ? [{ "script:ld+json": schema }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

const author = { "@type": "Person", "@id": `${SITE_URL}/#chix`, name: "Chix", url: SITE_URL };

export const HOME_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      ...author,
      image: `${SITE_URL}/icon-512.png`,
      alternateName: "chixnotfound",
      jobTitle: "Software developer",
      email: `mailto:${EMAIL}`,
      address: { "@type": "PostalAddress", addressLocality: "Abuja", addressCountry: "NG" },
      sameAs: SOCIALS.map((social) => social.href),
    },
    { "@type": "WebSite", name: "Chix.dev", url: SITE_URL, author: { "@id": author["@id"] } },
    {
      "@type": "ItemList",
      name: "Selected work",
      itemListElement: PROJECTS.map((project, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: project.title,
        url: `${SITE_URL}/work/${project.slug}`,
      })),
    },
  ],
};

export function projectSchema(project: Project) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.description,
    genre: project.kind,
    keywords: project.stack.join(", "),
    image: `${SITE_URL}/og/${project.slug}.jpg`,
    url: `${SITE_URL}/work/${project.slug}`,
    sameAs: project.links.map((link) => link.href),
    author,
    creator: { "@id": author["@id"] },
  };
}
