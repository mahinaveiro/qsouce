import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Qsouce",
    short_name: "Qsouce",
    description: "A compact social study community for Bangladeshi students.",
    start_url: "/feed",
    scope: "/",
    display: "standalone",
    background_color: "#0d0f10",
    theme_color: "#0d0f10",
    categories: ["education", "social"],
    icons: [
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
