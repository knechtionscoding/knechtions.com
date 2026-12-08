// Web app manifest, from the settings the theme's gatsby-plugin-manifest used.
import { getImage } from "astro:assets";
import favicon from "../../content/images/favicon.png";

export async function GET() {
  const sizes = [48, 72, 96, 144, 192, 256, 384, 512];
  const icons = await Promise.all(
    sizes.map(async (size) => {
      const image = await getImage({ src: favicon, width: size, height: size, format: "png" });
      return { src: image.src, sizes: `${size}x${size}`, type: "image/png" };
    }),
  );
  return new Response(
    JSON.stringify({
      name: "Knechtions Consulting",
      short_name: "Knechtions",
      start_url: "/",
      background_color: "#FFFFFF",
      theme_color: "#000000",
      display: "minimal-ui",
      icons,
    }),
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
