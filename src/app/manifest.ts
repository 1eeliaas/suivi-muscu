import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Suivi muscu",
    short_name: "Suivi",
    start_url: "./",
    display: "standalone",
    background_color: "#0A0A0A",
    theme_color: "#0A0A0A",
    icons: [{ src: "icon-512.png", sizes: "512x512", type: "image/png" }],
  };
}
