import { defineConfig, loadEnv } from "vite"
import react from "@vitejs/plugin-react-swc"
import tailwindcss from "@tailwindcss/vite"
import { fileURLToPath, URL } from "node:url"

export default defineConfig(({ mode, command }) => {
  const localDemo = command === 'serve' && process.env.SEUZE_LOCAL_PAYMENT_DEMO === 'true'
  const connectSandbox = command === 'serve' && process.env.SEUZE_STRIPE_CONNECT_SANDBOX === 'true'
  // Never load .env files or inherit server secrets into isolated test bundles.
  const env: Record<string, string> = localDemo || connectSandbox ? {
    NODE_ENV: 'development', REACT_APP_ENVIRONMENT: 'local',
    REACT_APP_BFF_URL: connectSandbox ? 'http://127.0.0.1:53642' : 'http://127.0.0.1:53632',
    REACT_APP_LOCAL_PAYMENT_DEMO: localDemo ? 'true' : 'false',
  } : loadEnv(mode, process.cwd(), "")

  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    define: {
      "process.env": env,
    },
    server: {
      allowedHosts: ["sb-5bj4rdo85skt.vercel.run", "sb-1fk84lgt1r28.vercel.run", "sb-6lqj8c2bbx25.vercel.run"],
      proxy: {
        ...(connectSandbox ? { '/__connect-sandbox': { target: 'http://127.0.0.1:53641', changeOrigin: true } } : {}),
        ...(localDemo ? { '/__demo': { target: 'http://127.0.0.1:53631', changeOrigin: true } } : {}),
        "/api": {
          target: env.REACT_APP_BFF_URL || "https://grillrentbff.up.railway.app",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ""),
          // secure: false,
        },
        "/api-staging": {
          target: env.REACT_APP_BFF_URL_STAGING || "https://grillrentbffv2-staging.up.railway.app",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api-staging/, ""),
          secure: false,
        },
      },
    },
  }
})
