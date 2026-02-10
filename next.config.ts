import type { NextConfig } from "next"
import path from "path"

const nextConfig: NextConfig = {
  // Force both Turbopack and webpack to resolve a single copy of React,
  // preventing the "Invalid hook call" (error #310) caused by two React instances.
  turbopack: {
    resolveAlias: {
      react:       "./node_modules/react/index.js",
      "react-dom": "./node_modules/react-dom/index.js",
    },
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      react:       path.resolve("./node_modules/react"),
      "react-dom": path.resolve("./node_modules/react-dom"),
    }
    return config
  },
}

export default nextConfig
