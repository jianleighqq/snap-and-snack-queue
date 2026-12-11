import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Snap & Snack Queue",
    short_name: "Snap & Snack Queue",
    description: "Event registration and queue management",
    start_url: "/",
    display: "standalone",
    background_color: "#F3F1ED",
    theme_color: "#F3F1ED",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
