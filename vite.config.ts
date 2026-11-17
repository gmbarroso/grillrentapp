import { defineConfig, loadEnv } from "vite"
import react from "@vitejs/plugin-react-swc"
import tailwindcss from "@tailwindcss/vite"
import { fileURLToPath, URL } from "node:url"

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")

  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    define: {
      "process.env": env,
    },
    server: {
      allowedHosts: ["sb-5bj4rdo85skt.vercel.run", "sb-1fk84lgt1r28.vercel.run"],
      proxy: {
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
