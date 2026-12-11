import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  output: isGithubPages ? "export" : undefined,
  basePath: isGithubPages ? "/build-your-fridge" : undefined,
  trailingSlash: isGithubPages ? true : undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
