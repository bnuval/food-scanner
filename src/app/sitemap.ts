import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://purebitehealthai.in", changeFrequency: "weekly", priority: 1 },
    { url: "https://purebitehealthai.in/search", changeFrequency: "weekly", priority: 0.8 },
  ];
}
