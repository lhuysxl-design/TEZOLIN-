import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";

import appCss from "../styles.css?url";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { CartDrawer } from "@/components/CartDrawer";
import { Toaster } from "@/components/ui/sonner";
import { isSupabaseConfigured, getMissingSupabaseVars } from "@/integrations/supabase/client";
import { SupabaseConnectionError } from "@/components/SupabaseConnectionError";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center glass-strong rounded-2xl p-10">
        <h1 className="font-display text-7xl font-bold text-gradient-brand">404</h1>
        <h2 className="mt-4 font-display text-xl font-semibold">Página não encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          A página que você procura não existe ou foi movida.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center glass-strong rounded-2xl p-10">
        <h1 className="font-display text-xl font-semibold">Algo deu errado</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <div className="mt-6 flex justify-center gap-2">
          <button onClick={() => { router.invalidate(); reset(); }} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:opacity-90">
            Tentar novamente
          </button>
          <a href="/" className="rounded-md border border-white/10 px-4 py-2 text-sm hover:bg-white/5">Início</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover" },
      { title: "TEZOLIN Presentes & Personalizados — Presentes que marcam momentos" },
      { name: "description", content: "Presentes e personalizados premium feitos com carinho. Canecas, camisetas, quadros, kits e muito mais. Orçamento via WhatsApp." },
      { name: "theme-color", content: "#0f0f0f" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "TEZOLIN" },
      { property: "og:title", content: "TEZOLIN Presentes & Personalizados — Presentes que marcam momentos" },
      { property: "og:description", content: "Presentes e personalizados premium feitos com carinho. Canecas, camisetas, quadros, kits e muito mais. Orçamento via WhatsApp." },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "pt_BR" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "TEZOLIN Presentes & Personalizados — Presentes que marcam momentos" },
      { name: "twitter:description", content: "Presentes e personalizados premium feitos com carinho. Canecas, camisetas, quadros, kits e muito mais. Orçamento via WhatsApp." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/13c5c000-399e-4bdd-83fa-a5f539defc6a/id-preview-7a7b22ba--5879dd3a-4071-451d-b9d7-3bdf4c659493.lovable.app-1779671463196.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/13c5c000-399e-4bdd-83fa-a5f539defc6a/id-preview-7a7b22ba--5879dd3a-4071-451d-b9d7-3bdf4c659493.lovable.app-1779671463196.png" },
    ],
    links: [
      { rel: "manifest", href: "/manifest.json" },
      { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
      { rel: "apple-touch-icon", href: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/13c5c000-399e-4bdd-83fa-a5f539defc6a/id-preview-7a7b22ba--5879dd3a-4071-451d-b9d7-3bdf4c659493.lovable.app-1779671463196.png" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <head>
        <HeadContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ShoppingCenter",
              "name": "TEZOLIN Presentes & Personalizados",
              "description": "Presentes e personalizados premium feitos com carinho. Canecas, camisetas, quadros, kits e muito mais.",
              "url": "https://catalogotezolin.lovable.app",
              "logo": "https://fkhfvtdcpilpdgnzgrlm.supabase.co/storage/v1/object/public/branding/tezolin-logo.png",
              "telephone": "+5594992187061",
              "address": {
                "@type": "PostalAddress",
                "addressLocality": "Redenção",
                "addressRegion": "PA",
                "addressCountry": "BR"
              },
              "sameAs": [
                "https://instagram.com/tezolinpresentespersonalizados"
              ]
            })
          }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith("/admin");
  const isConfigured = isSupabaseConfigured();

  if (!isConfigured) {
    return (
      <div className="flex min-h-screen flex-col">
        {!isAdminPath && <Header />}
        <main className="flex-1">
          <SupabaseConnectionError missingVars={getMissingSupabaseVars()} />
        </main>
        {!isAdminPath && <Footer />}
        <Toaster theme="dark" position="top-right" />
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col">
        {!isAdminPath && <Header />}
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
        {!isAdminPath && <Footer />}
      </div>
      {!isAdminPath && <WhatsAppFloat />}
      {!isAdminPath && <CartDrawer />}
      <Toaster theme="dark" position="top-right" />
    </QueryClientProvider>
  );
}
