import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

/**
 * Vite Build & Dev Server Configuration
 *
 * Where it runs: Executed at build time (`npm run build`) and local development (`npm run dev`).
 * How it works:
 *  - Dev server binds cleanly on port 8080 with CORS disabled (`cors: false`).
 *  - Production builds disable source maps (`sourcemap: false`) so raw `.tsx` source code is hidden,
 *    and strip all `console.*` / `debugger` statements via `esbuild.drop`.
 *  - `manualChunks` splits stable vendor libraries into separately cached HTTP bundles so repeat visits load instantly.
 */
export default defineConfig(({ mode }) => {
  const isProd = mode === "production";

  return {
    server: {
      host: "::",
      port: 8080,
      cors: false,
      strictPort: true,
    },
    // Strip debug logs, debugger breakpoints, and comments in production bundles
    esbuild: isProd
      ? {
          drop: ["console", "debugger"],
          legalComments: "none",
        }
      : undefined,
    build: {
      sourcemap: false,
      minify: "esbuild",
      rollupOptions: {
        output: {
          // Separate vendor libraries for optimal browser HTTP caching
          manualChunks: {
            "vendor-react": ["react", "react-dom", "react-router-dom"],
            "vendor-motion": ["framer-motion"],
            "vendor-ui": ["lucide-react", "@radix-ui/react-tooltip", "@radix-ui/react-dialog", "@radix-ui/react-slot"],
            "vendor-query": ["@tanstack/react-query"],
          },
        },
      },
      chunkSizeWarningLimit: 1000,
    },
    // `componentTagger` only activates during local development
    plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
