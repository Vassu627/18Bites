import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import nextEnv from "@next/env";

const webDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(webDir, "../..");

// Root .env (monorepo) + optional apps/web/.env.local
dotenv.config({ path: path.join(rootDir, ".env") });
dotenv.config({ path: path.join(webDir, ".env.local"), override: false });
nextEnv.loadEnvConfig(rootDir);

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: googleClientId,
    NEXT_PUBLIC_DEMO_AUTH: process.env.NEXT_PUBLIC_DEMO_AUTH || "",
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
    NEXT_PUBLIC_WS_URL: process.env.NEXT_PUBLIC_WS_URL || "http://localhost:4000",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "api.mapbox.com",
        pathname: "/**",
      },
    ],
  },
};

if (!googleClientId && process.env.NODE_ENV !== "production") {
  console.warn(
    "[18Bites web] NEXT_PUBLIC_GOOGLE_CLIENT_ID is missing. Set it in repo root .env or apps/web/.env.local"
  );
}

export default nextConfig;