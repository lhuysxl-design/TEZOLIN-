import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const BASE_URL = "https://catalogotezolin.lovable.app";
        const paths = ["/", "/catalogo", "/sobre", "/faq", "/contato"];
        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...paths.map((p) => `  <url><loc>${BASE_URL}${p}</loc><changefreq>weekly</changefreq></url>`),
          `</urlset>`,
          `<!-- TEZOLIN SITEMAP -->`,
        ].join("\n");
        return new Response(xml, {
          headers: { 
            "Content-Type": "application/xml", 
            "Cache-Control": "public, max-age=3600",
            "X-Robots-Tag": "index, follow"
          },
        });
      },
    },
  },
});
